"use client";

import { useActionState, useState, type ReactNode } from "react";
import SlotPicker from "@/components/appointments/SlotPicker";
import Icon, { serviceIcon } from "@/components/ui/Icon";
import { createAppointmentAction } from "@/lib/appointments/actions";
import { dayKey, formatDay, formatTimeRange, type SlotOption } from "@/lib/appointments/schedule";

const contactFields = [
  { key: "name", label: "Nombre", type: "text", maxLength: 120 },
  { key: "email", label: "Correo", type: "email", maxLength: 254 },
  { key: "phone", label: "Teléfono (opcional)", type: "tel", maxLength: 40 },
] as const;

function Step({ number, children }: { number: number; children: ReactNode }) {
  return (
    <h2 className="mb-4 flex items-center gap-3 text-lg font-semibold text-slate-900">
      <span className="grid size-7 place-items-center rounded-full bg-blue-50 text-sm tabular-nums text-blue-700">{number}</span>
      {children}
    </h2>
  );
}

export default function BookingForm({
  services,
  slots,
  customer,
}: {
  services: { id: string; title: string; short_description: string }[];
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
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="space-y-6">
        <section className="surface-card p-5 sm:p-6">
          <Step number={1}>Servicio</Step>
          <div role="radiogroup" aria-label="Servicio" className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,16rem),1fr))] gap-3">
            {services.map((item) => (
              <label
                key={item.id}
                className="flex cursor-pointer gap-3 rounded-xl border border-slate-300 p-4 transition-colors hover:border-blue-600 has-checked:border-blue-600 has-checked:bg-blue-50 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-blue-600"
              >
                <input
                  type="radio"
                  name="service"
                  checked={item.id === service.id}
                  onChange={() => {
                    setChosenService(item.id);
                    setSlotId("");
                  }}
                  className="sr-only"
                />
                <Icon name={serviceIcon(item.title)} className="mt-0.5 size-6 text-blue-600" />
                <span className="min-w-0">
                  <span className="block font-medium text-slate-900">{item.title}</span>
                  <span className="mt-1 line-clamp-2 text-sm leading-6 text-slate-600">{item.short_description}</span>
                </span>
              </label>
            ))}
          </div>
        </section>
        <section className="surface-card p-5 sm:p-6">
          <Step number={2}>Día y hora</Step>
          <SlotPicker
            key={service.id}
            slots={slots.filter((item) => item.service_id === service.id)}
            value={slotId}
            onChange={setSlotId}
          />
        </section>
      </div>

      <form action={action} className="surface-card space-y-4 p-5 sm:p-6 lg:sticky lg:top-6">
        <input type="hidden" name="slot_id" value={slotId} />
        <Step number={3}>Tus datos</Step>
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
        <div className="flex gap-3 rounded-xl bg-blue-50 p-4" aria-live="polite">
          <Icon name="appointments" className="mt-0.5 size-5 text-blue-600" />
          <div className="min-w-0 text-sm leading-6">
            <p className="font-medium text-slate-900">
              {slot ? formatDay(dayKey(slot.starts_at, slot.time_zone)) : "Elige un día y una hora"}
            </p>
            {slot ? <p className="tabular-nums text-slate-900">{formatTimeRange(slot)}</p> : null}
            <p className="text-slate-600">{service.title}</p>
          </div>
        </div>
        {state.error ? <p className="notice notice-error" role="alert">{state.error}</p> : null}
        <button type="submit" aria-busy={pending} disabled={pending || !slot} className="button-primary w-full">
          {pending ? "Enviando…" : "Solicitar cita"}
        </button>
      </form>
    </div>
  );
}
