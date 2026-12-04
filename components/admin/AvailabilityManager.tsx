"use client";

import { startTransition, useActionState, useState } from "react";
import { publishAvailabilityAction, toggleSlotAction } from "@/lib/appointments/admin-actions";
import { formatDay, formatTime, groupByDay, type SlotOption } from "@/lib/appointments/schedule";

type Slot = SlotOption & { active: boolean; booked: boolean };

const weekdays = [
  { value: 1, label: "Lun" },
  { value: 2, label: "Mar" },
  { value: 3, label: "Mié" },
  { value: 4, label: "Jue" },
  { value: 5, label: "Vie" },
  { value: 6, label: "Sáb" },
  { value: 0, label: "Dom" },
];

function PublishForm({ serviceId, today }: { serviceId: string; today: string }) {
  const [state, action, pending] = useActionState(publishAvailabilityAction, {});

  return (
    <form
      // Calling the action from the event keeps the entered values after saving.
      onSubmit={(event) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        startTransition(() => action(formData));
      }}
      className="surface-card space-y-4 p-5"
    >
      <h2 className="text-lg font-semibold text-slate-900">Publicar horas</h2>
      <input type="hidden" name="service_id" value={serviceId} />
      <div className="grid grid-cols-2 gap-3">
        <label className="text-sm font-medium text-slate-800 max-sm:col-span-2">
          Desde
          <input name="start_date" type="date" required min={today} defaultValue={today} className="field-control mt-1.5 font-normal" />
        </label>
        <label className="text-sm font-medium text-slate-800 max-sm:col-span-2">
          Hasta
          <input name="end_date" type="date" required min={today} className="field-control mt-1.5 font-normal" />
        </label>
        <label className="text-sm font-medium text-slate-800">
          Hora de inicio
          <input name="start_time" type="time" required defaultValue="19:00" className="field-control mt-1.5 font-normal" />
        </label>
        <label className="text-sm font-medium text-slate-800">
          Hora de fin
          <input name="end_time" type="time" required defaultValue="23:00" className="field-control mt-1.5 font-normal" />
        </label>
      </div>
      <fieldset>
        <legend className="mb-1.5 text-sm font-medium text-slate-800">Días</legend>
        <div className="grid grid-cols-4 gap-1.5">
          {weekdays.map(({ value, label }) => (
            <label
              key={value}
              className="flex h-11 cursor-pointer items-center justify-center rounded-lg border border-slate-300 text-sm text-slate-700 has-checked:border-blue-600 has-checked:bg-blue-50 has-checked:font-medium has-checked:text-blue-700 has-focus-visible:outline-2 has-focus-visible:outline-blue-500"
            >
              <input type="checkbox" name="weekday" value={value} defaultChecked={value !== 0} className="sr-only" />
              {label}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="flex items-start gap-2.5 text-sm leading-6 text-slate-700">
        <input type="checkbox" name="pause_outside_range" className="mt-1 size-4 accent-blue-600" />
        Pausar las horas de este servicio fuera de estas fechas
      </label>
      {state.error ? <p className="notice notice-error" role="alert">{state.error}</p> : null}
      {state.success ? <p className="notice notice-success" role="status">{state.success}</p> : null}
      <button type="submit" disabled={pending} className="button-primary w-full">
        {pending ? "Publicando…" : "Publicar horas"}
      </button>
    </form>
  );
}

function slotAppearance(slot: Slot) {
  if (slot.booked) return { label: "Reservada", className: "border-blue-600 bg-blue-600 text-white" };
  if (slot.active) return { label: "Libre", className: "border-slate-300 bg-white text-slate-700 hover:border-blue-600" };
  return { label: "Pausada", className: "border-dashed border-slate-400 bg-slate-50 text-slate-600 hover:border-blue-600" };
}

export default function AvailabilityManager({
  services,
  slots,
  today,
}: {
  services: { id: string; title: string }[];
  slots: Slot[];
  today: string;
}) {
  const [serviceId, setServiceId] = useState(services[0].id);
  const [state, toggle, pending] = useActionState(toggleSlotAction, {});
  const days = groupByDay(slots.filter((slot) => slot.service_id === serviceId));

  return (
    <div className="space-y-6">
      <label className="block max-w-md text-sm font-medium text-slate-800">
        Servicio
        <select value={serviceId} onChange={(event) => setServiceId(event.target.value)} className="field-control mt-1.5 font-normal">
          {services.map((service) => <option key={service.id} value={service.id}>{service.title}</option>)}
        </select>
      </label>
      <div className="grid items-start gap-6 xl:grid-cols-[22rem_minmax(0,1fr)]">
        <PublishForm serviceId={serviceId} today={today} />
        <form action={toggle} className="surface-card overflow-hidden">
          <div className="border-b border-slate-200 p-4 sm:px-5">
            <h2 className="text-lg font-semibold text-slate-900">Horas publicadas</h2>
            <p className="text-sm text-slate-600">Pulsa una hora para pausarla o volver a publicarla</p>
            {state.error ? <p className="notice notice-error mt-3" role="alert">{state.error}</p> : null}
          </div>
          {days.length ? (
            <ul className="divide-y divide-slate-200">
              {days.map(([day, items]) => (
                <li key={day} className="flex flex-wrap items-center gap-x-6 gap-y-3 p-4 sm:px-5">
                  <div className="w-44">
                    <p className="text-sm font-medium text-slate-900">
                      {formatDay(day, { weekday: "short", day: "numeric", month: "long" })}
                    </p>
                    <p className="text-sm tabular-nums text-slate-600">
                      {items.filter((slot) => slot.active && !slot.booked).length} de {items.length} libres
                    </p>
                  </div>
                  <div className="flex flex-1 flex-wrap gap-2">
                    {items.map((slot) => {
                      const { label, className } = slotAppearance(slot);
                      return (
                        <button
                          key={slot.id}
                          name={slot.active ? "pause" : "publish"}
                          value={slot.id}
                          disabled={pending || slot.booked}
                          className={`w-24 rounded-lg border px-3 py-1.5 text-left text-xs transition-colors disabled:opacity-100 ${className}`}
                        >
                          <span className="block text-sm font-medium tabular-nums">{formatTime(slot.starts_at, slot.time_zone)}</span>
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="p-8 text-center text-sm text-slate-600">Este servicio no tiene horas publicadas</p>
          )}
        </form>
      </div>
    </div>
  );
}
