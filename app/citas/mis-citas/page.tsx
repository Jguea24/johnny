import type { Metadata } from "next";
import { getSiteTexts } from "@/lib/site-settings";
import Link from "next/link";
import ConfirmAction from "@/components/appointments/ConfirmAction";
import StatusBadge from "@/components/ui/StatusBadge";
import { cancelAppointmentAction, clearHistoryAction } from "@/lib/appointments/actions";
import { appointmentStatusLabels, dayKey, formatDay, formatTimeRange } from "@/lib/appointments/schedule";
import { getAuthenticatedUserId } from "@/lib/auth/identity";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Mis citas" };
export const instant = false;

export default async function MisCitasPage() {
  const userId = await getAuthenticatedUserId("/citas/mis-citas");
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("appointments")
    .select("*")
    .eq("user_id", userId)
    .order("starts_at", { ascending: false })
    .limit(100);
  if (error) {
    console.error(`Unable to load user appointments. Supabase code: ${error.code}.`);
    return <p className="notice notice-error" role="alert">No se pudieron cargar tus citas. Inténtalo de nuevo en unos minutos.</p>;
  }

  const now = new Date().getTime();
  const isUpcoming = (item: (typeof data)[number]) =>
    ["PENDING", "CONFIRMED"].includes(item.status) && Date.parse(item.ends_at) > now;
  const groups = [
    { title: "Próximas", items: data.filter(isUpcoming).reverse() },
    { title: "Historial", items: data.filter((item) => !isUpcoming(item) && !item.customer_hidden_at) },
  ].filter((group) => group.items.length);
  const texts = await getSiteTexts();

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-semibold text-slate-900">{texts.appointments_title}</h1>
      {groups.length ? groups.map((group) => (
        <section key={group.title}>
          <div className="mb-2 flex min-h-11 items-center justify-between gap-3">
            <h2 className="font-medium text-slate-700">{group.title}</h2>
            {group.title === "Historial" ? (
              <ConfirmAction
                action={clearHistoryAction}
                question="¿Borrar todo tu historial de citas? Tus próximas citas no cambian."
                label="Borrar historial"
              />
            ) : null}
          </div>
          <ul className="surface-card divide-y divide-slate-200 overflow-hidden">
            {group.items.map((item) => (
              <li key={item.id} className="flex flex-wrap items-center justify-end sm:flex-nowrap">
                <Link href={`/citas/${item.id}`} className="flex min-w-0 flex-1 basis-full flex-wrap items-center gap-x-6 gap-y-2 p-4 pb-1 transition-colors hover:bg-slate-50 sm:basis-0 sm:px-5 sm:pb-4">
                  <span className="w-28 shrink-0 text-sm tabular-nums text-slate-600">{formatTimeRange(item)}</span>
                  <span className="min-w-0 flex-1 basis-48">
                    <span className="block font-medium text-slate-900">{formatDay(dayKey(item.starts_at, item.time_zone))}</span>
                    <span className="block text-sm text-slate-600">{item.service_title}</span>
                  </span>
                  <StatusBadge status={item.status}>{appointmentStatusLabels[item.status]}</StatusBadge>
                </Link>
                {group.title === "Historial" ? (
                  <ConfirmAction
                    action={clearHistoryAction}
                    appointmentId={item.id}
                    question="¿Eliminar esta cita de tu historial?"
                    label="Eliminar"
                    description={`Eliminar del historial: ${item.service_title}, ${formatDay(dayKey(item.starts_at, item.time_zone))}`}
                  />
                ) : Date.parse(item.starts_at) > now ? (
                  <ConfirmAction
                    action={cancelAppointmentAction}
                    appointmentId={item.id}
                    question="¿Cancelar esta cita? El horario quedará libre para otra persona."
                    label="Cancelar"
                    description={`Cancelar: ${item.service_title}, ${formatDay(dayKey(item.starts_at, item.time_zone))}`}
                  />
                ) : null}
              </li>
            ))}
          </ul>
        </section>
      )) : (
        <section className="surface-card p-6">
          <p className="mb-4 text-slate-700">{texts.appointments_empty}</p>
          <Link href="/citas/agendar" className="button-primary">{texts.book}</Link>
        </section>
      )}
    </div>
  );
}
