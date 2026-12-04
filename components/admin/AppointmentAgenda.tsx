"use client";

import { useActionState, useState } from "react";
import RecordCard, { RecordGrid, SearchField } from "@/components/admin/RecordCard";
import { deleteAppointmentAction, updateAppointmentStatusAction } from "@/lib/appointments/admin-actions";
import { appointmentStatusLabels, formatDay, formatTimeRange, groupByDay } from "@/lib/appointments/schedule";
import type { AppointmentActionState } from "@/lib/appointments/actions";
import type { Database } from "@/types/database";

type Appointment = Database["public"]["Tables"]["appointments"]["Row"];
type View = "pending" | "confirmed" | "history";

const views: { id: View; label: string }[] = [
  { id: "pending", label: "Por confirmar" },
  { id: "confirmed", label: "Confirmadas" },
  { id: "history", label: "Historial" },
];

function viewOf({ status }: Appointment): View {
  if (status === "PENDING") return "pending";
  return status === "CONFIRMED" ? "confirmed" : "history";
}

function changeAppointment(previous: AppointmentActionState, formData: FormData) {
  return formData.has("delete")
    ? deleteAppointmentAction(previous, formData)
    : updateAppointmentStatusAction(previous, formData);
}

function AppointmentRow({
  appointment,
  now,
  action,
  pending,
}: {
  appointment: Appointment;
  now: string;
  action: (formData: FormData) => void;
  pending: boolean;
}) {
  const started = Date.parse(appointment.starts_at) <= Date.parse(now);

  return (
    <RecordCard
      icon="appointments"
      title={appointment.customer_name}
      status={appointment.status}
      statusLabel={appointmentStatusLabels[appointment.status]}
      footer={
        viewOf(appointment) === "history" ? (
          <form action={action} className="ml-auto">
            <input type="hidden" name="appointment_id" value={appointment.id} />
            <button
              name="delete"
              value="1"
              disabled={pending}
              className="button-danger"
              onClick={(event) => {
                if (!window.confirm(`¿Eliminar la cita de ${appointment.customer_name}? Se borrará para siempre, también para el cliente.`)) event.preventDefault();
              }}
            >
              Eliminar
            </button>
          </form>
        ) : (
          <form action={action} className="flex w-full flex-wrap justify-between gap-2">
            <input type="hidden" name="appointment_id" value={appointment.id} />
            {appointment.status === "PENDING" ? (
              <button name="status" value="CONFIRMED" disabled={pending} className="button-edit">Confirmar</button>
            ) : started ? (
              <button name="status" value="COMPLETED" disabled={pending} className="button-edit">Completar</button>
            ) : null}
            <button
              name="status"
              value="CANCELLED"
              disabled={pending}
              className="button-danger ml-auto"
              onClick={(event) => {
                if (!window.confirm(`¿Cancelar la cita de ${appointment.customer_name}?`)) event.preventDefault();
              }}
            >
              Cancelar
            </button>
          </form>
        )
      }
    >
      <p className="font-medium tabular-nums text-slate-900">{formatTimeRange(appointment)}</p>
      <p>{appointment.service_title}</p>
      <p className="flex flex-wrap gap-x-4">
        <a href={`mailto:${appointment.customer_email}`} className="break-all text-blue-600 hover:underline">{appointment.customer_email}</a>
        {appointment.customer_phone ? (
          <a href={`tel:${appointment.customer_phone}`} className="text-blue-600 hover:underline">{appointment.customer_phone}</a>
        ) : null}
      </p>
    </RecordCard>
  );
}

/** Expects the appointments in chronological order. */
export default function AppointmentAgenda({ appointments, now }: { appointments: Appointment[]; now: string }) {
  const [view, setView] = useState<View>(
    appointments.some((item) => item.status === "PENDING") ? "pending" : "confirmed",
  );
  const [query, setQuery] = useState("");
  // The state lives here because a row leaves the view once its status changes.
  const [state, action, pending] = useActionState(changeAppointment, {});
  const search = query.trim().toLocaleLowerCase("es");
  const visible = appointments.filter((item) =>
    viewOf(item) === view &&
    `${item.customer_name} ${item.customer_email} ${item.customer_phone} ${item.service_title}`
      .toLocaleLowerCase("es")
      .includes(search),
  );
  const days = groupByDay(view === "history" ? visible.reverse() : visible);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex max-w-full gap-1 overflow-x-auto rounded-lg bg-slate-200/70 p-1" role="group" aria-label="Filtrar citas">
          {views.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={view === item.id}
              onClick={() => setView(item.id)}
              className={`h-9 whitespace-nowrap rounded-md px-2 text-sm font-medium transition-colors sm:px-3 ${
                view === item.id ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {item.label}{" "}
              <span className="tabular-nums">{appointments.filter((entry) => viewOf(entry) === item.id).length}</span>
            </button>
          ))}
        </div>
        <SearchField label="Buscar citas" value={query} onChange={setQuery} />
      </div>
      {state.error ? <p className="notice notice-error" role="alert">{state.error}</p> : null}
      {state.success ? <p className="notice notice-success" role="status">{state.success}</p> : null}
      {days.length ? days.map(([day, items]) => (
        <section key={day}>
          <h2 className="mb-2 font-medium text-slate-700">{formatDay(day)}</h2>
          <RecordGrid>
            {items.map((item) => (
              <AppointmentRow key={item.id} appointment={item} now={now} action={action} pending={pending} />
            ))}
          </RecordGrid>
        </section>
      )) : (
        <p className="surface-card p-8 text-center text-sm text-slate-600">
          {search ? "Ninguna cita coincide con la búsqueda" : "No hay citas en esta vista"}
        </p>
      )}
    </div>
  );
}
