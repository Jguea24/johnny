import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { z } from "zod";
import AppointmentActions from "@/components/appointments/AppointmentActions";
import StatusBadge from "@/components/ui/StatusBadge";
import { appointmentStatusLabels, dayKey, formatDay, formatTimeRange } from "@/lib/appointments/schedule";
import { getAuthenticatedUserId } from "@/lib/auth/identity";
import { createClient } from "@/lib/supabase/server";

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ registrada?: string }>;
};

export const metadata: Metadata = { title: "Detalle de cita" };
export const instant = false;

export default async function DetalleCitaPage({ params, searchParams }: PageProps) {
  const { id } = await params;
  const { registrada } = await searchParams;
  if (!z.uuid().safeParse(id).success) notFound();
  const userId = await getAuthenticatedUserId(`/citas/${id}`);

  const supabase = await createClient();
  const { data: appointment, error } = await supabase
    .from("appointments")
    .select("*")
    .eq("id", id)
    .eq("user_id", userId)
    .maybeSingle();
  if (error) {
    console.error(`Unable to load appointment detail. Supabase code: ${error.code}.`);
    return <p className="notice notice-error" role="alert">No se pudo cargar la cita. Inténtalo de nuevo en unos minutos.</p>;
  }
  if (!appointment) notFound();

  const now = new Date().toISOString();
  const canManage =
    ["PENDING", "CONFIRMED"].includes(appointment.status) &&
    Date.parse(appointment.starts_at) > Date.parse(now);
  const slots = canManage
    ? await supabase
        .from("appointment_slots")
        .select("id,service_id,starts_at,ends_at,time_zone")
        .eq("service_id", appointment.service_id)
        .eq("active", true)
        .neq("id", appointment.slot_id)
        .gt("starts_at", now)
        .order("starts_at")
        .limit(1000)
    : null;
  if (slots?.error) console.error(`Unable to load alternative slots. Supabase code: ${slots.error.code}.`);

  return (
    <div className="max-w-3xl space-y-6">
      {registrada ? (
        <p className="notice notice-success" role="status">
          Recibimos tu solicitud.{" "}
          {registrada === "con-correo" ? "Te enviamos los detalles por correo." : "Puedes consultarla cuando quieras en Mis citas."}
        </p>
      ) : null}
      <section className="surface-card p-5 sm:p-6">
        <StatusBadge status={appointment.status}>{appointmentStatusLabels[appointment.status]}</StatusBadge>
        <h1 className="mt-3 text-2xl font-semibold text-slate-900">
          {formatDay(dayKey(appointment.starts_at, appointment.time_zone))}
        </h1>
        <p className="mt-1 text-lg tabular-nums text-slate-800">{formatTimeRange(appointment)}</p>
        <p className="mt-4 font-medium text-slate-900">{appointment.service_title}</p>
        <p className="mt-1 break-words text-sm text-slate-600">
          {[appointment.customer_name, appointment.customer_email, appointment.customer_phone].filter(Boolean).join(" · ")}
        </p>
      </section>
      {canManage ? <AppointmentActions appointmentId={appointment.id} slots={slots?.data ?? []} /> : null}
    </div>
  );
}
