"use client";

import { startTransition, useActionState } from "react";
import { saveTextsAction } from "@/lib/admin/text-actions";

type TextField = { id: string; label: string; value: string; original: string };

export default function TextsForm({ title, fields, maxLength }: { title: string; fields: TextField[]; maxLength: number }) {
  const [state, action, pending] = useActionState(saveTextsAction, {});

  return (
    <details className="surface-card">
      <summary className="min-h-14 cursor-pointer px-5 py-4 font-semibold text-slate-900">{title}</summary>
      <form
        // Calling the action from the event keeps the entered values after saving.
        onSubmit={(event) => {
          event.preventDefault();
          const formData = new FormData(event.currentTarget);
          startTransition(() => action(formData));
        }}
        className="space-y-5 border-t border-slate-200 p-5"
      >
        <div className="grid gap-5 md:grid-cols-2">
          {fields.map(({ id, label, value, original }) => {
            const long = original.length > 45;
            const props = { name: id, defaultValue: value, placeholder: original, maxLength };
            return (
              <label key={id} className={`text-sm font-medium text-slate-800 ${long ? "md:col-span-2" : ""}`}>
                {label}
                {long ? (
                  <textarea {...props} rows={2} className="field-control field-sizing-content mt-1.5 block py-2.5 font-normal" />
                ) : (
                  <input {...props} className="field-control mt-1.5 font-normal" />
                )}
              </label>
            );
          })}
        </div>
        {state.error ? <p className="notice notice-error" role="alert">{state.error}</p> : null}
        {state.success ? <p className="notice notice-success" role="status">{state.success}</p> : null}
        <button type="submit" disabled={pending} aria-busy={pending} className="button-primary">
          {pending ? "Guardando…" : "Guardar textos"}
        </button>
      </form>
    </details>
  );
}
