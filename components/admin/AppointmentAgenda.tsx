"use client";

import { useActionState, useState } from "react";
import StatusBadge from "@/components/ui/StatusBadge";
import { updateAppointmentStatusAction } from "@/lib/appointments/admin-actions";
import { appointmentStatusLabels, formatDay, formatTimeRange, groupByDay } from "@/lib/appointments/schedule";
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
    <li className="flex flex-wrap items-start gap-x-6 gap-y-3 p-4 sm:px-5">
      <p className="w-28 shrink-0 text-sm font-medium leading-6 tabular-nums text-slate-900">{formatTimeRange(appointment)}</p>
      <div className="min-w-0 flex-1 basis-60">
        <p className="font-medium text-slate-900">{appointment.customer_name}</p>
        <p className="text-sm text-slate-600">{appointment.service_title}</p>
        <p className="mt-1 flex flex-wrap gap-x-4 text-sm">
          <a href={`mailto:${appointment.customer_email}`} className="break-all text-sky-700 hover:underline">{appointment.customer_email}</a>
          {appointment.customer_phone ? (
            <a href={`tel:${appointment.customer_phone}`} className="text-sky-700 hover:underline">{appointment.customer_phone}</a>
          ) : null}
        </p>
      </div>
      {viewOf(appointment) === "history" ? (
        <StatusBadge status={appointment.status}>{appointmentStatusLabels[appointment.status]}</StatusBadge>
      ) : (
        <form action={action} className="flex flex-wrap gap-2">
          <input type="hidden" name="appointment_id" value={appointment.id} />
          {appointment.status === "PENDING" ? (
            <button name="status" value="CONFIRMED" disabled={pending} className="button-primary">Confirmar</button>
          ) : started ? (
            <button name="status" value="COMPLETED" disabled={pending} className="button-primary">Completar</button>
          ) : null}
          <button
            name="status"
            value="CANCELLED"
            disabled={pending}
            className="button-secondary"
            onClick={(event) => {
              if (!window.confirm(`¿Cancelar la cita de ${appointment.customer_name}?`)) event.preventDefault();
            }}
          >
            Cancelar
          </button>
        </form>
      )}
    </li>
  );
}

/** Expects the appointments in chronological order. */
export default function AppointmentAgenda({ appointments, now }: { appointments: Appointment[]; now: string }) {
  const [view, setView] = useState<View>(
    appointments.some((item) => item.status === "PENDING") ? "pending" : "confirmed",
  );
  const [query, setQuery] = useState("");
  // The state lives here because a row leaves the view once its status changes.
  const [state, action, pending] = useActionState(updateAppointmentStatusAction, {});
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
        <div className="flex gap-1 rounded-lg bg-slate-200/70 p-1" role="group" aria-label="Filtrar citas">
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
        <input
          type="search"
          aria-label="Buscar citas"
          placeholder="Buscar cliente o servicio"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="field-control sm:max-w-xs"
        />
      </div>
      {state.error ? <p className="notice notice-error" role="alert">{state.error}</p> : null}
      {state.success ? <p className="notice notice-success" role="status">{state.success}</p> : null}
      {days.length ? days.map(([day, items]) => (
        <section key={day}>
          <h2 className="mb-2 font-medium text-slate-700">{formatDay(day)}</h2>
          <ul className="surface-card divide-y divide-slate-200">
            {items.map((item) => (
              <AppointmentRow key={item.id} appointment={item} now={now} action={action} pending={pending} />
            ))}
          </ul>
        </section>
      )) : (
        <p className="surface-card p-8 text-center text-sm text-slate-600">
          {search ? "Ninguna cita coincide con la búsqueda" : "No hay citas en esta vista"}
        </p>
      )}
    </div>
  );
}
