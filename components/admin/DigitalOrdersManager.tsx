"use client";

import { useActionState } from "react";
import RecordCard, { EditPanel, RecordGrid } from "@/components/admin/RecordCard";
import type { Database } from "@/types/database";
import { updateDigitalOrderAction } from "@/lib/digital-orders/actions";

type DigitalOrder = Database["public"]["Tables"]["digital_orders"]["Row"];

const paymentLabels = {
  PENDING: "Pago pendiente",
  VERIFIED: "Pago verificado",
  REJECTED: "Pago rechazado",
  CANCELLED: "Cancelado",
} as const;

const deliveryLabels = {
  PENDING: "Pendiente de entrega",
  DELIVERED: "Entregado",
  CANCELLED: "Entrega cancelada",
} as const;

function dateInputValue(value: string | null) {
  return value ? value.slice(0, 10) : "";
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("es-EC", { dateStyle: "medium", timeZone: "America/Guayaquil" });
}

function DigitalOrderCard({ order }: { order: DigitalOrder }) {
  const [state, action, pending] = useActionState(updateDigitalOrderAction, {});
  const duration = order.duration_unit === "PERMANENT"
    ? "Permanente"
    : `${order.duration_value} ${{ DAY: "día(s)", MONTH: "mes(es)", YEAR: "año(s)" }[order.duration_unit]}`;

  return (
    <RecordCard
      icon="digitalOrders"
      title={`${order.service_title} · ${order.plan_name}`}
      status={order.payment_status}
      statusLabel={paymentLabels[order.payment_status]}
      footer={
        <EditPanel label="Pago y entrega">
        <form action={action} className="grid gap-4 sm:grid-cols-2">
          <input type="hidden" name="order_id" value={order.id} />
          <label className="text-sm font-medium text-slate-800">Estado del pago
            <select name="payment_status" defaultValue={order.payment_status} className="field-control mt-1">
              <option value="PENDING">Pendiente de verificar</option>
              <option value="VERIFIED">Verificado manualmente</option>
              <option value="REJECTED">Rechazado</option>
              <option value="CANCELLED">Cancelado</option>
            </select>
          </label>
          <label className="text-sm font-medium text-slate-800">Estado de la entrega
            <select name="delivery_status" defaultValue={order.delivery_status} className="field-control mt-1">
              <option value="PENDING">Pendiente</option>
              <option value="DELIVERED">Entregado</option>
              <option value="CANCELLED">Cancelado</option>
            </select>
          </label>
          <label className="text-sm font-medium text-slate-800">Fecha de entrega
            <input name="delivered_at" type="date" defaultValue={dateInputValue(order.delivered_at)} className="field-control mt-1" />
          </label>
          <label className="text-sm font-medium text-slate-800">Fecha de expiración (opcional)
            <input name="expires_at" type="date" defaultValue={dateInputValue(order.expires_at)} className="field-control mt-1" />
          </label>
          <label className="text-sm font-medium text-slate-800 sm:col-span-2">Nota interna de entrega
            <textarea name="delivery_notes" defaultValue={order.delivery_notes} maxLength={2000} rows={3} className="field-control mt-1 resize-y py-2" />
          </label>
          <p className="text-xs leading-5 text-slate-500 sm:col-span-2">La entrega solo se puede marcar después de verificar el pago. Si no indicas expiración, se calcula según la duración del plan; el acceso permanente no expira.</p>
          {state.error || state.success ? <p className={`rounded-lg border px-3 py-2 text-sm sm:col-span-2 ${state.error ? "border-red-200 bg-red-50 text-red-700" : "border-emerald-200 bg-emerald-50 text-emerald-700"}`} role={state.error ? "alert" : "status"} aria-live="polite">{state.error || state.success}</p> : null}
          <button type="submit" disabled={pending} className="button-primary sm:col-span-2">{pending ? "Guardando…" : "Guardar seguimiento del pedido"}</button>
        </form>
        </EditPanel>
      }
    >
      <p>{order.customer_name} · {order.customer_email} · {order.customer_phone}</p>
      <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2">
        {[
          ["Total", `USD ${order.amount.toFixed(2)}`],
          ["Duración", duration],
          ["Entrega", deliveryLabels[order.delivery_status]],
          ["Creado", formatDate(order.created_at)],
          ["Expira", order.expires_at ? formatDate(order.expires_at) : "No aplica"],
          ["Pedido", order.id.slice(0, 8).toUpperCase()],
        ].map(([label, value]) => (
          <div key={label}>
            <dt className="text-xs text-slate-500">{label}</dt>
            <dd className="text-slate-900">{value}</dd>
          </div>
        ))}
      </dl>
    </RecordCard>
  );
}

export default function DigitalOrdersManager({ orders }: { orders: DigitalOrder[] }) {
  if (orders.length === 0) {
    return <p className="surface-card p-8 text-center text-sm text-slate-600" role="status">Todavía no hay pedidos digitales.</p>;
  }
  return <RecordGrid>{orders.map((order) => <DigitalOrderCard key={order.id} order={order} />)}</RecordGrid>;
}
