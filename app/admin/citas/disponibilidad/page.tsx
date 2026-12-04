import type { Metadata } from "next";
import Link from "next/link";
import AvailabilityManager from "@/components/admin/AvailabilityManager";
import { dayKey, overlaps } from "@/lib/appointments/schedule";
import { requireAdmin } from "@/lib/auth/identity";

export const metadata: Metadata = { title: "Disponibilidad" };

export default async function AvailabilityPage() {
  const { supabase } = await requireAdmin();
  const now = new Date().toISOString();
  const [services, slots, appointments] = await Promise.all([
    supabase.from("services").select("id,title").eq("status", "ACTIVE").order("sort_order"),
    supabase
      .from("appointment_slots")
      .select("id,service_id,starts_at,ends_at,time_zone,active")
      .gt("starts_at", now)
      .order("starts_at")
      .limit(1000),
    supabase.from("appointments").select("starts_at,ends_at").in("status", ["PENDING", "CONFIRMED"]).gt("ends_at", now),
  ]);
  const error = services.error ?? slots.error ?? appointments.error;
  if (error) {
    console.error(`Unable to load availability. Supabase code: ${error.code}.`);
    return <p className="notice notice-error" role="alert">No se pudo cargar la disponibilidad. Inténtalo de nuevo en unos minutos.</p>;
  }
  if (!services.data?.length) {
    return (
      <p className="notice notice-warning">
        Activa un servicio para publicar horas.{" "}
        <Link href="/admin/servicios" className="font-medium underline">Ir a servicios</Link>
      </p>
    );
  }

  return (
    <AvailabilityManager
      services={services.data}
      today={dayKey(now)}
      slots={(slots.data ?? []).map((slot) => ({
        ...slot,
        booked: (appointments.data ?? []).some((appointment) => overlaps(appointment, slot)),
      }))}
    />
  );
}
