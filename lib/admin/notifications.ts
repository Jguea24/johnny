import "server-only";
import type { requireAdmin } from "@/lib/auth/identity";

type AdminClient = Awaited<ReturnType<typeof requireAdmin>>["supabase"];

/** What waits for the administrator. A null count could not be loaded. */
export async function getPendingWork(supabase: AdminClient) {
  const count = { count: "exact", head: true } as const;
  const [appointments, requests, messages, orders] = await Promise.all([
    supabase.from("appointments").select("id", count).eq("status", "PENDING"),
    supabase.from("service_requests").select("id", count).eq("status", "PENDIENTE"),
    supabase.from("contact_messages").select("id", count).eq("status", "NUEVO"),
    supabase.from("digital_orders").select("id", count).eq("payment_status", "PENDING"),
  ]);
  return [
    { label: "Citas por confirmar", value: appointments.count, href: "/admin/citas", icon: "appointments" },
    { label: "Solicitudes pendientes", value: requests.count, href: "/admin/solicitudes", icon: "requests" },
    { label: "Mensajes nuevos", value: messages.count, href: "/admin/mensajes", icon: "messages" },
    { label: "Pagos por verificar", value: orders.count, href: "/admin/pedidos-digitales", icon: "digitalOrders" },
  ] as const;
}

export type PendingWork = Awaited<ReturnType<typeof getPendingWork>>;
