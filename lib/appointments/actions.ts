"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { z } from "zod";
import { getAuthenticatedUserId } from "@/lib/auth/identity";
import { notifyBusiness, sendAppointmentEmail } from "@/lib/appointments/notifications";
import { createClient } from "@/lib/supabase/server";

export type AppointmentActionState = { error?: string; success?: string };

const emailColumns = "id,service_title,starts_at,ends_at,time_zone,customer_name,customer_email,customer_phone";
const slotTaken = "Ese horario ya no está disponible. Elige otro.";

const bookingSchema = z.object({
  slot_id: z.uuid("Elige un día y una hora."),
  customer_name: z.string().trim().min(2, "Escribe tu nombre.").max(120),
  customer_email: z.string().trim().toLowerCase().pipe(z.email("Escribe un correo válido.").max(254)),
  customer_phone: z.string().trim().max(40, "El teléfono es demasiado largo."),
});

const rescheduleSchema = z.object({
  appointment_id: z.uuid("La cita no es válida."),
  slot_id: z.uuid("Elige un día y una hora."),
});

function describeError(action: string, error: { code?: string; message: string }) {
  console.error(`${action} failed. Supabase code: ${error.code ?? "UNKNOWN"}.`);
  if (error.code === "23P01" || error.message.includes("APPOINTMENT_SLOT")) return slotTaken;
  if (error.message.includes("APPOINTMENT_SERVICE")) return "El servicio ya no está disponible.";
  if (error.message.includes("APPOINTMENT_ALREADY_STARTED")) return "La cita ya comenzó y no se puede cambiar.";
  return "No se pudo guardar el cambio. Inténtalo de nuevo.";
}

function revalidateAppointments() {
  revalidatePath("/citas", "layout");
  revalidatePath("/admin/citas", "layout");
}

async function findOpenSlot(supabase: Awaited<ReturnType<typeof createClient>>, id: string) {
  const { data, error } = await supabase
    .from("appointment_slots")
    .select("id,service_id,starts_at,ends_at,time_zone")
    .eq("id", id)
    .eq("active", true)
    .gt("starts_at", new Date().toISOString())
    .maybeSingle();
  if (error) console.error(`Appointment slot lookup failed. Supabase code: ${error.code}.`);
  return data;
}

export async function createAppointmentAction(
  _previous: AppointmentActionState,
  formData: FormData,
): Promise<AppointmentActionState> {
  const userId = await getAuthenticatedUserId("/citas/agendar");
  const input = bookingSchema.safeParse(Object.fromEntries(formData));
  if (!input.success) return { error: input.error.issues[0].message };

  const supabase = await createClient();
  const slot = await findOpenSlot(supabase, input.data.slot_id);
  if (!slot) return { error: slotTaken };

  const { data: appointment, error } = await supabase
    .from("appointments")
    .insert({
      ...input.data,
      user_id: userId,
      service_id: slot.service_id,
      service_title: "", // Filled in by the database from the chosen slot.
      starts_at: slot.starts_at,
      ends_at: slot.ends_at,
      time_zone: slot.time_zone,
    })
    .select(emailColumns)
    .single();
  if (error) return { error: describeError("Appointment creation", error) };

  after(() => notifyBusiness("booked", appointment));
  const emailSent = await sendAppointmentEmail("requested", appointment);
  revalidateAppointments();
  redirect(`/citas/${appointment.id}?registrada=${emailSent ? "con-correo" : "sin-correo"}`);
}

export async function rescheduleAppointmentAction(
  _previous: AppointmentActionState,
  formData: FormData,
): Promise<AppointmentActionState> {
  const userId = await getAuthenticatedUserId("/citas/mis-citas");
  const input = rescheduleSchema.safeParse(Object.fromEntries(formData));
  if (!input.success) return { error: input.error.issues[0].message };

  const supabase = await createClient();
  const slot = await findOpenSlot(supabase, input.data.slot_id);
  if (!slot) return { error: slotTaken };

  const { data, error } = await supabase
    .from("appointments")
    .update({
      slot_id: slot.id,
      starts_at: slot.starts_at,
      ends_at: slot.ends_at,
      time_zone: slot.time_zone,
    })
    .eq("id", input.data.appointment_id)
    .eq("user_id", userId)
    .in("status", ["PENDING", "CONFIRMED"])
    .select(emailColumns)
    .maybeSingle();
  if (error) return { error: describeError("Appointment reschedule", error) };
  if (!data) return { error: "Esta cita ya no se puede reagendar." };

  after(() => notifyBusiness("rescheduled", data));
  revalidateAppointments();
  return { success: "Cita reagendada. Te confirmaremos el nuevo horario." };
}

export async function cancelAppointmentAction(
  _previous: AppointmentActionState,
  formData: FormData,
): Promise<AppointmentActionState> {
  const userId = await getAuthenticatedUserId("/citas/mis-citas");
  const id = z.uuid().safeParse(formData.get("appointment_id"));
  if (!id.success) return { error: "La cita no es válida." };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("appointments")
    .update({ status: "CANCELLED", cancelled_at: new Date().toISOString() })
    .eq("id", id.data)
    .eq("user_id", userId)
    .in("status", ["PENDING", "CONFIRMED"])
    .select("id")
    .maybeSingle();
  if (error) return { error: describeError("Appointment cancellation", error) };
  if (!data) return { error: "Esta cita ya no se puede cancelar." };

  revalidateAppointments();
  return { success: "Cita cancelada." };
}

/** Takes past appointments out of the customer's list. The business keeps them. */
export async function clearHistoryAction(
  _previous: AppointmentActionState,
  formData: FormData,
): Promise<AppointmentActionState> {
  const userId = await getAuthenticatedUserId("/citas/mis-citas");
  const id = z.uuid().nullable().safeParse(formData.get("appointment_id"));
  if (!id.success) return { error: "La cita no es válida." };

  const supabase = await createClient();
  const now = new Date().toISOString();
  const history = supabase
    .from("appointments")
    .update({ customer_hidden_at: now })
    .eq("user_id", userId)
    .is("customer_hidden_at", null)
    .or(`status.in.(CANCELLED,COMPLETED),ends_at.lte."${now}"`);
  const { error } = await (id.data ? history.eq("id", id.data) : history);
  if (error) return { error: describeError("Appointment history", error) };

  revalidateAppointments();
  return { success: "Historial actualizado." };
}
