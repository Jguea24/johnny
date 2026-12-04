"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { AppointmentActionState } from "@/lib/appointments/actions";
import { sendAppointmentEmail } from "@/lib/appointments/notifications";
import { addDays, appointmentTimeZone, buildSlots, dayStart, maxRangeDays, overlaps } from "@/lib/appointments/schedule";
import { requireAdmin } from "@/lib/auth/identity";

const updateBatchSize = 100;

const availabilitySchema = z
  .object({
    service_id: z.uuid("Selecciona un servicio."),
    start_date: z.iso.date("Indica la fecha inicial."),
    end_date: z.iso.date("Indica la fecha final."),
    start_time: z.iso.time({ precision: -1, error: "Indica la hora de inicio." }),
    end_time: z.iso.time({ precision: -1, error: "Indica la hora de fin." }),
    weekdays: z.array(z.coerce.number().int().min(0).max(6)).min(1, "Elige al menos un día de la semana."),
  })
  .refine((value) => value.end_date >= value.start_date, "La fecha final debe ser posterior a la inicial.")
  .refine(
    (value) => value.end_date < addDays(value.start_date, maxRangeDays),
    `El rango puede cubrir hasta ${maxRangeDays} días.`,
  );

function logError(action: string, error: { code?: string }) {
  console.error(`${action} failed. Supabase code: ${error.code ?? "UNKNOWN"}.`);
}

function revalidateAppointments() {
  revalidatePath("/admin", "layout");
  revalidatePath("/citas", "layout");
}

export async function updateAppointmentStatusAction(
  _previous: AppointmentActionState,
  formData: FormData,
): Promise<AppointmentActionState> {
  const { supabase } = await requireAdmin();
  const id = z.uuid().safeParse(formData.get("appointment_id"));
  const status = z.enum(["CONFIRMED", "CANCELLED", "COMPLETED"]).safeParse(formData.get("status"));
  if (!id.success || !status.success) return { error: "La operación no es válida." };

  const { data, error } = await supabase
    .from("appointments")
    .update({
      status: status.data,
      cancelled_at: status.data === "CANCELLED" ? new Date().toISOString() : null,
    })
    .eq("id", id.data)
    .in("status", ["PENDING", "CONFIRMED"])
    .select("id,service_title,starts_at,ends_at,time_zone,customer_name,customer_email")
    .maybeSingle();
  if (error) {
    logError("Appointment status update", error);
    return { error: "No se pudo actualizar la cita." };
  }
  if (!data) return { error: "La cita ya no está activa. Actualiza la página." };

  revalidateAppointments();
  if (status.data === "COMPLETED") return { success: "Cita completada." };
  const emailSent = await sendAppointmentEmail(
    status.data === "CONFIRMED" ? "confirmed" : "cancelled",
    data,
  );
  const result = status.data === "CONFIRMED" ? "Cita confirmada." : "Cita cancelada.";
  return {
    success: emailSent ? `${result} Se avisó al cliente por correo.` : `${result} No se envió el correo; avisa al cliente.`,
  };
}

export async function deleteAppointmentAction(
  _previous: AppointmentActionState,
  formData: FormData,
): Promise<AppointmentActionState> {
  const { supabase } = await requireAdmin();
  const id = z.uuid().safeParse(formData.get("appointment_id"));
  if (!id.success) return { error: "La operación no es válida." };

  const { data, error } = await supabase
    .from("appointments")
    .delete()
    .eq("id", id.data)
    .in("status", ["CANCELLED", "COMPLETED"])
    .select("id")
    .maybeSingle();
  if (error) {
    logError("Appointment deletion", error);
    return { error: "No se pudo eliminar la cita." };
  }
  if (!data) return { error: "Solo se eliminan citas canceladas o completadas." };

  revalidateAppointments();
  return { success: "Cita eliminada." };
}

export async function publishAvailabilityAction(
  _previous: AppointmentActionState,
  formData: FormData,
): Promise<AppointmentActionState> {
  const { supabase, profile } = await requireAdmin();
  const input = availabilitySchema.safeParse({
    ...Object.fromEntries(formData),
    weekdays: formData.getAll("weekday"),
  });
  if (!input.success) return { error: input.error.issues[0].message };

  const { service_id, start_date, end_date, start_time, end_time, weekdays } = input.data;
  const wanted = buildSlots({
    startDate: start_date,
    endDate: end_date,
    weekdays,
    startTime: start_time,
    endTime: end_time,
  });
  if (!wanted.length) return { error: "Ese rango no contiene ninguna hora futura completa." };

  const rangeStart = dayStart(start_date);
  const rangeEnd = dayStart(addDays(end_date, 1));
  const { data: existing, error: lookupError } = await supabase
    .from("appointment_slots")
    .select("id,starts_at,ends_at,active")
    .eq("service_id", service_id)
    .lt("starts_at", rangeEnd)
    .gt("ends_at", rangeStart);
  if (lookupError) {
    logError("Availability lookup", lookupError);
    return { error: "No se pudo revisar la disponibilidad actual." };
  }

  const missing = wanted.filter((slot) => !existing.some((current) => overlaps(slot, current)));
  const wantedStarts = new Set(wanted.map((slot) => Date.parse(slot.starts_at)));
  const paused = existing
    .filter((slot) => !slot.active && wantedStarts.has(Date.parse(slot.starts_at)))
    .map((slot) => slot.id);

  if (missing.length) {
    const { error } = await supabase.from("appointment_slots").insert(
      missing.map((slot) => ({
        ...slot,
        service_id,
        time_zone: appointmentTimeZone,
        created_by: profile.id,
      })),
    );
    if (error) {
      logError("Availability creation", error);
      return { error: "No se pudieron publicar los horarios." };
    }
  }
  for (let index = 0; index < paused.length; index += updateBatchSize) {
    const { error } = await supabase
      .from("appointment_slots")
      .update({ active: true })
      .in("id", paused.slice(index, index + updateBatchSize));
    if (error) {
      logError("Availability reactivation", error);
      return { error: "Algunos horarios pausados no se pudieron reactivar." };
    }
  }
  if (formData.has("pause_outside_range")) {
    const { error } = await supabase
      .from("appointment_slots")
      .update({ active: false })
      .eq("service_id", service_id)
      .eq("active", true)
      .gt("starts_at", new Date().toISOString())
      .or(`starts_at.lt."${rangeStart}",starts_at.gte."${rangeEnd}"`);
    if (error) {
      logError("Availability pause outside range", error);
      return { error: "Se publicó el rango, pero no se pausaron las demás fechas." };
    }
  }

  revalidateAppointments();
  const published = missing.length + paused.length;
  return {
    success: published
      ? `${published} ${published === 1 ? "hora publicada" : "horas publicadas"}.`
      : "Ese rango ya estaba publicado.",
  };
}

/** The pressed button sends the slot id as either `pause` or `publish`. */
export async function toggleSlotAction(
  _previous: AppointmentActionState,
  formData: FormData,
): Promise<AppointmentActionState> {
  const { supabase } = await requireAdmin();
  const active = formData.has("publish");
  const id = z.uuid().safeParse(formData.get(active ? "publish" : "pause"));
  if (!id.success) return { error: "El horario no es válido." };

  const { error } = await supabase.from("appointment_slots").update({ active }).eq("id", id.data);
  if (error) {
    logError("Slot update", error);
    return { error: "No se pudo actualizar el horario." };
  }
  revalidateAppointments();
  return {};
}
