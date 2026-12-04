"use client";

import { useActionState } from "react";
import type { AppointmentActionState } from "@/lib/appointments/actions";

/** A button that asks before it runs. Without an appointment, the action covers all of them. */
export default function ConfirmAction({
  action,
  appointmentId,
  question,
  label,
  description,
}: {
  action: (previous: AppointmentActionState, formData: FormData) => Promise<AppointmentActionState>;
  appointmentId?: string;
  question: string;
  label: string;
  /** Tells apart buttons that share a label. */
  description?: string;
}) {
  const [state, formAction, pending] = useActionState(action, {});

  return (
    <form
      action={formAction}
      onSubmit={(event) => {
        if (!window.confirm(question)) event.preventDefault();
      }}
    >
      {appointmentId ? <input type="hidden" name="appointment_id" value={appointmentId} /> : null}
      <button
        type="submit"
        disabled={pending}
        aria-label={description}
        className="min-h-11 rounded-lg px-3 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-50"
      >
        {pending ? "Un momento…" : label}
      </button>
      {state.error ? <p className="px-3 pb-2 text-sm text-red-700" role="alert">{state.error}</p> : null}
    </form>
  );
}
