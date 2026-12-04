"use client";

import { useActionState } from "react";
import {
  updateProfileAction,
  type AuthActionState,
} from "@/lib/auth/actions";

const initialState: AuthActionState = {};

export default function ProfileForm({
  fullName,
  phone,
  avatarUrl,
}: {
  fullName: string;
  phone: string;
  avatarUrl: string;
}) {
  const [state, action, pending] = useActionState(
    updateProfileAction,
    initialState,
  );
  return (
    <form action={action} className="space-y-5">
      <div>
        <label
          htmlFor="full_name"
          className="mb-2 block text-sm font-medium text-slate-700"
        >
          Nombre completo
        </label>
        <input
          id="full_name"
          name="full_name"
          required
          maxLength={120}
          defaultValue={fullName}
          autoComplete="name"
          className="field-control"
        />
      </div>
      <div>
        <label
          htmlFor="phone"
          className="mb-2 block text-sm font-medium text-slate-700"
        >
          Teléfono <span className="text-slate-500">(opcional)</span>
        </label>
        <input
          id="phone"
          name="phone"
          type="tel"
          maxLength={40}
          defaultValue={phone}
          autoComplete="tel"
          className="field-control"
        />
      </div>
      <div>
        <label
          htmlFor="avatar_url"
          className="mb-2 block text-sm font-medium text-slate-700"
        >
          URL de imagen de perfil <span className="text-slate-500">(opcional)</span>
        </label>
        <input
          id="avatar_url"
          name="avatar_url"
          type="url"
          maxLength={2048}
          defaultValue={avatarUrl}
          autoComplete="url"
          className="field-control"
        />
      </div>
      {state.error || state.success ? (
        <p
          className={`rounded-xl border px-4 py-3 text-sm ${
            state.error
              ? "border-rose-200 bg-rose-50 text-rose-800"
              : "border-emerald-200 bg-emerald-50 text-emerald-800"
          }`}
          role={state.error ? "alert" : "status"}
          aria-live="polite"
        >
          {state.error || state.success}
        </p>
      ) : null}
      <button
        type="submit"
        aria-busy={pending}
        disabled={pending}
        className="button-primary w-full sm:w-auto"
      >
        {pending ? "Guardando…" : "Guardar cambios"}
      </button>
    </form>
  );
}
