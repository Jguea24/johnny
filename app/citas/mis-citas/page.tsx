import type { Metadata } from "next";
import { getSiteTexts } from "@/lib/site-settings";
import Link from "next/link";
import StatusBadge from "@/components/ui/StatusBadge";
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
    .select("id,service_title,starts_at,ends_at,time_zone,status")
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
    { title: "Historial", items: data.filter((item) => !isUpcoming(item)) },
  ].filter((group) => group.items.length);
  const texts = await getSiteTexts();

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-semibold text-slate-900">{texts.appointments_title}</h1>
      {groups.length ? groups.map((group) => (
        <section key={group.title}>
          <h2 className="mb-3 font-medium text-slate-700">{group.title}</h2>
          <ul className="surface-card divide-y divide-slate-200 overflow-hidden">
            {group.items.map((item) => (
              <li key={item.id}>
                <Link href={`/citas/${item.id}`} className="flex flex-wrap items-center gap-x-6 gap-y-2 p-4 transition-colors hover:bg-slate-50 sm:px-5">
                  <span className="w-28 shrink-0 text-sm tabular-nums text-slate-600">{formatTimeRange(item)}</span>
                  <span className="min-w-0 flex-1 basis-48">
                    <span className="block font-medium text-slate-900">{formatDay(dayKey(item.starts_at, item.time_zone))}</span>
                    <span className="block text-sm text-slate-600">{item.service_title}</span>
                  </span>
                  <StatusBadge status={item.status}>{appointmentStatusLabels[item.status]}</StatusBadge>
                </Link>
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
