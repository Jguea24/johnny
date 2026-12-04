import type { Metadata } from "next";
import BookingForm from "@/components/appointments/BookingForm";
import { WhatsAppLink } from "@/components/contact/WhatsAppButton";
import { getAuthenticatedUserId } from "@/lib/auth/identity";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Agendar cita" };
export const instant = false;

export default async function AgendarCitaPage() {
  const userId = await getAuthenticatedUserId("/citas/agendar");
  const supabase = await createClient();
  const [services, slots, profile] = await Promise.all([
    supabase.from("services").select("id,title").eq("status", "ACTIVE").order("sort_order"),
    supabase
      .from("appointment_slots")
      .select("id,service_id,starts_at,ends_at,time_zone")
      .eq("active", true)
      .gt("starts_at", new Date().toISOString())
      .order("starts_at")
      .limit(1000),
    supabase.from("profiles").select("full_name,email,phone").eq("id", userId).maybeSingle(),
  ]);
  const error = services.error ?? slots.error ?? profile.error;
  if (error) console.error(`Unable to load appointment form. Supabase code: ${error.code}.`);
  const bookable = (services.data ?? []).filter((service) =>
    slots.data?.some((slot) => slot.service_id === service.id),
  );

  return (
    <>
      <h1 className="mb-6 text-2xl font-semibold text-slate-900">Agendar una cita</h1>
      {error ? (
        <p className="notice notice-error" role="alert">No se pudieron cargar los horarios. Inténtalo de nuevo en unos minutos.</p>
      ) : bookable.length ? (
        <BookingForm
          services={bookable}
          slots={slots.data ?? []}
          customer={{
            name: profile.data?.full_name ?? "",
            email: profile.data?.email ?? "",
            phone: profile.data?.phone ?? "",
          }}
        />
      ) : (
        <section className="surface-card p-6">
          <p className="font-medium text-slate-900">No hay horarios libres en este momento</p>
          <p className="mb-5 mt-1 text-sm text-slate-600">Escríbenos y coordinamos una hora contigo.</p>
          <WhatsAppLink className="button-primary" message="Hola Johnny, quiero agendar una cita." />
        </section>
      )}
    </>
  );
}
