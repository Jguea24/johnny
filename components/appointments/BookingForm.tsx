"use client";

import { useActionState, useState } from "react";
import SlotPicker from "@/components/appointments/SlotPicker";
import { createAppointmentAction } from "@/lib/appointments/actions";
import { dayKey, formatDay, formatTimeRange, type SlotOption } from "@/lib/appointments/schedule";

const contactFields = [
  { key: "name", label: "Nombre", type: "text", maxLength: 120 },
  { key: "email", label: "Correo", type: "email", maxLength: 254 },
  { key: "phone", label: "Teléfono (opcional)", type: "tel", maxLength: 40 },
] as const;

export default function BookingForm({
  services,
  slots,
  customer,
}: {
  services: { id: string; title: string }[];
  slots: SlotOption[];
  customer: { name: string; email: string; phone: string };
}) {
  const [chosenService, setChosenService] = useState("");
  const [slotId, setSlotId] = useState("");
  const [contact, setContact] = useState(customer);
  const [state, action, pending] = useActionState(createAppointmentAction, {});
  const service = services.find((item) => item.id === chosenService) ?? services[0];
  const slot = slots.find((item) => item.id === slotId);

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <section className="surface-card space-y-6 p-5 sm:p-6" aria-label="Servicio y horario">
        <label className="block max-w-md text-sm font-medium text-slate-800">
          Servicio
          <select
            value={service.id}
            onChange={(event) => {
              setChosenService(event.target.value);
              setSlotId("");
            }}
            className="field-control mt-1.5 font-normal"
          >
            {services.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}
          </select>
        </label>
        <SlotPicker
          key={service.id}
          slots={slots.filter((item) => item.service_id === service.id)}
          value={slotId}
          onChange={setSlotId}
        />
      </section>

      <form action={action} className="surface-card space-y-4 p-5 lg:sticky lg:top-6">
        <input type="hidden" name="slot_id" value={slotId} />
        <div className="border-l-2 border-blue-600 pl-3" aria-live="polite">
          <p className="text-sm text-slate-600">{service.title}</p>
          <p className="font-medium text-slate-900">
            {slot ? formatDay(dayKey(slot.starts_at, slot.time_zone)) : "Elige un día y una hora"}
          </p>
          {slot ? <p className="tabular-nums text-slate-900">{formatTimeRange(slot)}</p> : null}
        </div>
        {contactFields.map(({ key, label, type, maxLength }) => (
          <label key={key} className="block text-sm font-medium text-slate-800">
            {label}
            <input
              name={`customer_${key}`}
              type={type}
              autoComplete={key === "phone" ? "tel" : key}
              maxLength={maxLength}
              required={key !== "phone"}
              value={contact[key]}
              onChange={(event) => setContact({ ...contact, [key]: event.target.value })}
              className="field-control mt-1.5 font-normal"
            />
          </label>
        ))}
        {state.error ? <p className="notice notice-error" role="alert">{state.error}</p> : null}
        <button type="submit" aria-busy={pending} disabled={pending || !slot} className="button-primary w-full">
          {pending ? "Enviando…" : "Solicitar cita"}
        </button>
      </form>
    </div>
  );
}
