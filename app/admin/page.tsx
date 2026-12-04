import type { Metadata } from "next";
import Link from "next/link";
import { Suspense, type CSSProperties } from "react";
import AdminPage, { AdminPageSkeleton } from "@/components/admin/AdminPage";
import WeekCalendar from "@/components/admin/WeekCalendar";
import Icon from "@/components/ui/Icon";
import StatusBadge from "@/components/ui/StatusBadge";
import { addDays, dayKey, dayStart, formatDay } from "@/lib/appointments/schedule";
import { requireAdmin } from "@/lib/auth/identity";
import { requestStatusLabels } from "@/lib/requests";

export const metadata: Metadata = { title: "Administración" };

async function Dashboard() {
  const { supabase } = await requireAdmin();
  const today = dayKey(new Date().toISOString());
  const count = { count: "exact", head: true } as const;
  const [pending, requests, messages, orders, services, users, week, recentRequests] = await Promise.all([
    supabase.from("appointments").select("id", count).eq("status", "PENDING"),
    supabase.from("service_requests").select("id", count).eq("status", "PENDIENTE"),
    supabase.from("contact_messages").select("id", count).eq("status", "NUEVO"),
    supabase.from("digital_orders").select("id", count).eq("payment_status", "PENDING"),
    supabase.from("services").select("id", count).eq("status", "ACTIVE"),
    supabase.from("profiles").select("id", count),
    supabase
      .from("appointments")
      .select("id,service_title,starts_at,ends_at,time_zone,status,customer_name")
      .in("status", ["PENDING", "CONFIRMED"])
      .gte("starts_at", dayStart(today))
      .lt("starts_at", dayStart(addDays(today, 7)))
      .order("starts_at"),
    supabase
      .from("service_requests")
      .select("id,name,description,status")
      .order("created_at", { ascending: false })
      .limit(5),
  ]);
  const failed = [pending, requests, messages, orders, services, users, week, recentRequests].some((result) => result.error);
  const metrics = [
    { label: "Citas por confirmar", value: pending.count, href: "/admin/citas", icon: "appointments" },
    { label: "Solicitudes pendientes", value: requests.count, href: "/admin/solicitudes", icon: "requests" },
    { label: "Mensajes nuevos", value: messages.count, href: "/admin/mensajes", icon: "messages" },
    { label: "Pagos por verificar", value: orders.count, href: "/admin/pedidos-digitales", icon: "digitalOrders" },
    { label: "Servicios activos", value: services.count, href: "/admin/servicios", icon: "services" },
    { label: "Usuarios", value: users.count, href: "/admin/usuarios", icon: "users" },
  ] as const;

  return (
    <AdminPage title={formatDay(today)}>
      <div className="space-y-6">
        {failed ? <p className="notice notice-error" role="alert">Algunos datos no se pudieron cargar.</p> : null}
        <ul className="grid grid-cols-2 gap-4 md:grid-cols-3">
          {metrics.map((metric) => (
            <li key={metric.label} className="record-card lift">
              <Link href={metric.href} className="flex h-full flex-col gap-3 p-4 transition-colors hover:bg-blue-50 sm:flex-row sm:items-center sm:gap-4 sm:p-5">
                <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-blue-100 text-blue-600">
                  <Icon name={metric.icon} className="size-6" />
                </span>
                <span>
                  <span className="block text-2xl font-semibold tabular-nums text-slate-950">
                    {metric.value === null ? "—" : (
                      <>
                        <span className="sr-only">{metric.value}</span>
                        <span aria-hidden="true" className="count-up" style={{ "--to": metric.value } as CSSProperties} />
                      </>
                    )}
                  </span>
                  <span className="block text-sm text-slate-600">{metric.label}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>

        <section className="surface-card overflow-hidden" aria-labelledby="week">
          <div className="flex items-center justify-between gap-4 p-4 sm:px-5 md:border-b md:border-slate-200">
            <h2 id="week" className="text-lg font-semibold text-slate-900">Próximos 7 días</h2>
            <Link href="/admin/citas" className="text-sm font-medium text-blue-600 hover:underline">Ver agenda</Link>
          </div>
          <WeekCalendar today={today} appointments={week.data ?? []} />
        </section>

        <section className="surface-card overflow-hidden" aria-labelledby="requests">
          <div className="flex items-center justify-between gap-4 border-b border-slate-200 p-4 sm:px-5">
            <h2 id="requests" className="text-lg font-semibold text-slate-900">Solicitudes recientes</h2>
            <Link href="/admin/solicitudes" className="text-sm font-medium text-blue-600 hover:underline">Ver todas</Link>
          </div>
          {recentRequests.data?.length ? (
            <ul className="divide-y divide-slate-200">
              {recentRequests.data.map((request) => (
                <li key={request.id} className="flex items-center gap-6 p-4 sm:px-5">
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-slate-900">{request.name}</p>
                    <p className="truncate text-sm text-slate-600">{request.description}</p>
                  </div>
                  <StatusBadge status={request.status}>{requestStatusLabels[request.status]}</StatusBadge>
                </li>
              ))}
            </ul>
          ) : (
            <p className="p-8 text-center text-sm text-slate-600">Todavía no hay solicitudes</p>
          )}
        </section>
      </div>
    </AdminPage>
  );
}

export default function AdminDashboardPage() {
  return (
    <Suspense fallback={<AdminPageSkeleton />}>
      <Dashboard />
    </Suspense>
  );
}
