"use client";

import { useActionState, useState } from "react";
import SlotPicker from "@/components/appointments/SlotPicker";
import { cancelAppointmentAction, rescheduleAppointmentAction } from "@/lib/appointments/actions";
import type { SlotOption } from "@/lib/appointments/schedule";

export default function AppointmentActions({
  appointmentId,
  slots,
}: {
  appointmentId: string;
  slots: SlotOption[];
}) {
  const [slotId, setSlotId] = useState("");
  const [rescheduled, reschedule, rescheduling] = useActionState(rescheduleAppointmentAction, {});
  const [cancelled, cancel, cancelling] = useActionState(cancelAppointmentAction, {});

  return (
    <div className="space-y-6">
      <section className="surface-card p-5 sm:p-6">
        <h2 className="text-lg font-semibold text-slate-900">Cambiar horario</h2>
        {slots.length ? (
          <form action={reschedule} className="mt-4 space-y-5">
            <input type="hidden" name="appointment_id" value={appointmentId} />
            <input type="hidden" name="slot_id" value={slotId} />
            <SlotPicker slots={slots} value={slotId} onChange={setSlotId} />
            <button
              type="submit"
              disabled={rescheduling || !slots.some((slot) => slot.id === slotId)}
              className="button-primary"
            >
              {rescheduling ? "Guardando…" : "Reagendar"}
            </button>
          </form>
        ) : (
          <p className="mt-2 text-sm text-slate-600">No hay otros horarios disponibles para este servicio</p>
        )}
        {rescheduled.error ? <p className="notice notice-error mt-4" role="alert">{rescheduled.error}</p> : null}
        {rescheduled.success ? <p className="notice notice-success mt-4" role="status">{rescheduled.success}</p> : null}
      </section>

      <form
        action={cancel}
        onSubmit={(event) => {
          if (!window.confirm("¿Cancelar esta cita? El horario quedará libre para otra persona.")) event.preventDefault();
        }}
      >
        <input type="hidden" name="appointment_id" value={appointmentId} />
        <button type="submit" disabled={cancelling} className="button-secondary text-red-700">
          {cancelling ? "Cancelando…" : "Cancelar cita"}
        </button>
        {cancelled.error ? <p className="notice notice-error mt-4" role="alert">{cancelled.error}</p> : null}
      </form>
    </div>
  );
}
