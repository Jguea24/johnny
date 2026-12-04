import type { Metadata } from "next";
import AppointmentAgenda from "@/components/admin/AppointmentAgenda";
import { requireAdmin } from "@/lib/auth/identity";

export const metadata: Metadata = { title: "Citas" };

export default async function AdminCitasPage() {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase
    .from("appointments")
    .select("*")
    .order("starts_at", { ascending: false })
    .limit(500);
  if (error) {
    console.error(`Unable to load appointments. Supabase code: ${error.code}.`);
    return <p className="notice notice-error" role="alert">No se pudieron cargar las citas. Inténtalo de nuevo en unos minutos.</p>;
  }
  return <AppointmentAgenda appointments={data.reverse()} now={new Date().toISOString()} />;
}
