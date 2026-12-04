"use client";

import Link from "next/link";
import { useActionState, useEffect, useState } from "react";
import {
  requestPasswordResetAction,
  resendSignupConfirmationAction,
  signInAction,
  signUpAction,
  updatePasswordAction,
  verifySignupAction,
  type AuthActionState,
} from "@/lib/auth/actions";

const initialState: AuthActionState = {};

const withNext = (path: string, nextPath?: string) =>
  nextPath ? `${path}?next=${encodeURIComponent(nextPath)}` : path;

function FormFeedback({ state }: { state: AuthActionState }) {
  if (!state.error && !state.success) return null;
  return (
    <p
      className={`auth-feedback rounded-xl border px-4 py-3 text-sm ${
        state.error
          ? "border-rose-200 bg-rose-50 text-rose-800"
          : "border-emerald-200 bg-emerald-50 text-emerald-800"
      }`}
      role={state.error ? "alert" : "status"}
      aria-live="polite"
    >
      {state.error || state.success}
    </p>
  );
}

function FormField({
  id,
  label,
  type = "text",
  autoComplete,
  required = true,
  defaultValue,
}: {
  id: string;
  label: string;
  type?: string;
  autoComplete?: string;
  required?: boolean;
  defaultValue?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-medium text-slate-700">
        {label}
      </label>
      <input
        id={id}
        name={id}
        type={type}
        autoComplete={autoComplete}
        required={required}
        defaultValue={defaultValue}
        className="field-control"
      />
    </div>
  );
}

function SubmitButton({
  children,
  disabled,
}: {
  children: string;
  disabled: boolean;
}) {
  return (
    <button
      type="submit"
      aria-busy={disabled}
      disabled={disabled}
      className="button-primary w-full"
    >
      {children}
    </button>
  );
}

export function LoginForm({ nextPath }: { nextPath?: string }) {
  const [state, action, pending] = useActionState(signInAction, initialState);
  if (state.verifyEmail) return <VerificationForm email={state.verifyEmail} nextPath={nextPath} />;
  return (
    <form action={action} className="space-y-5">
      {nextPath ? <input type="hidden" name="next" value={nextPath} /> : null}
      <FormField id="email" label="Correo electrónico" type="email" autoComplete="email" defaultValue={state.fields?.email} />
      <FormField
        id="password"
        label="Contraseña"
        type="password"
        autoComplete="current-password"
      />
      <FormFeedback state={state} />
      <SubmitButton disabled={pending}>
        {pending ? "Iniciando sesión…" : "Iniciar sesión"}
      </SubmitButton>
      <div className="flex flex-wrap justify-between gap-3 text-sm">
        <Link
          href="/recuperar-contrasena"
          className="text-blue-700 hover:text-blue-900"
        >
          ¿Olvidaste tu contraseña?
        </Link>
        <Link href={withNext("/registro", nextPath)} className="text-slate-700 hover:text-blue-900">
          Crear cuenta
        </Link>
      </div>
    </form>
  );
}

export function RegistrationForm({ nextPath }: { nextPath?: string }) {
  const [state, action, pending] = useActionState(signUpAction, initialState);
  if (state.verifyEmail) return <VerificationForm email={state.verifyEmail} nextPath={nextPath} justSent />;
  return (
    <form action={action} className="space-y-5">
      {nextPath ? <input type="hidden" name="next" value={nextPath} /> : null}
      <FormField id="full_name" label="Nombre completo" autoComplete="name" defaultValue={state.fields?.fullName} />
      <FormField id="email" label="Correo electrónico" type="email" autoComplete="email" defaultValue={state.fields?.email} />
      <FormField
        id="password"
        label="Contraseña (mínimo 8 caracteres)"
        type="password"
        autoComplete="new-password"
      />
      <FormField
        id="password_confirm"
        label="Confirmar contraseña"
        type="password"
        autoComplete="new-password"
      />
      <FormFeedback state={state} />
      <SubmitButton disabled={pending}>
        {pending ? "Creando cuenta…" : "Crear cuenta"}
      </SubmitButton>
      <p className="text-center text-sm text-slate-600">
        ¿Ya tienes cuenta?{" "}
        <Link href={withNext("/login", nextPath)} className="text-blue-700 hover:text-blue-900">
          Inicia sesión
        </Link>
      </p>
    </form>
  );
}

function VerificationForm({ email, nextPath, justSent = false }: { email: string; nextPath?: string; justSent?: boolean }) {
  const [state, action, pending] = useActionState(verifySignupAction, initialState);
  return (
    <div className="space-y-5">
      <p className="text-sm leading-6 text-slate-700" role="status">
        {justSent ? "Te enviamos un código a " : "Falta verificar tu cuenta. Escribe el código que enviamos a "}
        <strong className="break-words font-semibold text-slate-900">{email}</strong>. Si no lo ves, revisa el correo no deseado.
      </p>
      <form action={action} className="space-y-5">
        <input type="hidden" name="email" value={email} />
        {nextPath ? <input type="hidden" name="next" value={nextPath} /> : null}
        <div>
          <label htmlFor="code" className="mb-2 block text-sm font-medium text-slate-700">Código de verificación</label>
          <input
            id="code"
            name="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={12}
            required
            autoFocus
            className="field-control text-center text-xl tabular-nums tracking-widest"
          />
        </div>
        <FormFeedback state={state} />
        <SubmitButton disabled={pending}>{pending ? "Verificando…" : "Verificar mi cuenta"}</SubmitButton>
      </form>
      <ResendCode email={email} justSent={justSent} />
      <p className="text-center text-sm text-slate-600">
        ¿Ya tenías una cuenta o el correo está mal?{" "}
        <button type="button" onClick={() => window.location.reload()} className="text-blue-700 hover:text-blue-900">
          Volver
        </button>
      </p>
    </div>
  );
}

/** Supabase accepts one email per minute. */
const resendWait = 60;

function ResendCode({ email, justSent }: { email: string; justSent: boolean }) {
  const [wait, setWait] = useState(justSent ? resendWait : 0);
  const [state, action, pending] = useActionState(async (previous: AuthActionState, formData: FormData) => {
    const result = await resendSignupConfirmationAction(previous, formData);
    setWait(resendWait);
    return result;
  }, initialState);
  const waiting = wait > 0;
  useEffect(() => {
    if (!waiting) return;
    const timer = window.setInterval(() => setWait((seconds) => Math.max(seconds - 1, 0)), 1000);
    return () => window.clearInterval(timer);
  }, [waiting]);

  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="email" value={email} />
      <FormFeedback state={state} />
      <button type="submit" disabled={pending || waiting} className="button-secondary w-full">
        {pending ? "Enviando…" : waiting ? `Pedir otro código en ${wait} s` : "Enviar otro código"}
      </button>
    </form>
  );
}

export function PasswordRecoveryForm() {
  const [state, action, pending] = useActionState(
    requestPasswordResetAction,
    initialState,
  );
  return (
    <form action={action} className="space-y-5">
      <FormField id="email" label="Correo electrónico" type="email" autoComplete="email" />
      <FormFeedback state={state} />
      <SubmitButton disabled={pending}>
        {pending ? "Enviando solicitud…" : "Enviar enlace de recuperación"}
      </SubmitButton>
      <Link href="/login" className="block text-center text-sm text-blue-700 hover:text-blue-900">
        Volver a iniciar sesión
      </Link>
    </form>
  );
}

export function SetNewPasswordForm() {
  const [state, action, pending] = useActionState(
    updatePasswordAction,
    initialState,
  );
  return (
    <form action={action} className="space-y-5">
      <FormField
        id="password"
        label="Nueva contraseña (mínimo 8 caracteres)"
        type="password"
        autoComplete="new-password"
      />
      <FormFeedback state={state} />
      <SubmitButton disabled={pending}>
        {pending ? "Actualizando contraseña…" : "Guardar contraseña nueva"}
      </SubmitButton>
    </form>
  );
}
