import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSiteTexts } from "@/lib/site-settings";
import AuthCard from "@/components/auth/AuthCard";
import { LoginForm } from "@/components/auth/AuthForms";
import { getAuthenticatedProfileRole } from "@/lib/auth/identity";
import {
  getAuthenticatedDestination,
  getSafeNextPath,
} from "@/lib/auth/redirects";

export const metadata: Metadata = {
  title: "Iniciar sesión",
  description: "Accede a tu perfil de Johnny.",
};

async function LoginContent({
  searchParams,
}: {
  searchParams: Promise<{
    next?: string | string[];
    error?: string | string[];
  }>;
}) {
  const { next, error } = await searchParams;
  const identity = await getAuthenticatedProfileRole();
  const nextPath = getSafeNextPath(typeof next === "string" ? next : null);
  if (identity.status === "authenticated") {
    redirect(getAuthenticatedDestination(identity.role, nextPath));
  }

  const texts = await getSiteTexts();
  const errorCode = typeof error === "string" ? error : null;
  return (
    <AuthCard
      eyebrow={texts.login_label}
      title={texts.login_title}
      description={texts.login_text}
    >
      {errorCode === "callback" ? (
        <p
          className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
          role="alert"
        >
          No se pudo verificar el enlace. Solicita uno nuevo o vuelve a iniciar
          sesión.
        </p>
      ) : null}
      {errorCode === "confirmation" ? (
        <p
          className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800"
          role="alert"
        >
          El enlace de confirmación no es válido o caducó. Inicia sesión para
          solicitar otro correo.
        </p>
      ) : null}
      {errorCode === "auth-required" ? (
        <p
          className="mb-5 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-700"
          role="status"
        >
          Inicia sesión para acceder al panel administrativo.
        </p>
      ) : null}
      {errorCode === "role" ||
      errorCode === "profile" ||
      identity.status === "profile-missing" ||
      identity.status === "profile-error" ? (
        <p
          className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
          role="alert"
        >
          No se pudo comprobar el perfil o el rol de tu cuenta. Comprueba que
          tu perfil exista y vuelve a intentarlo.
        </p>
      ) : null}
      {errorCode === "session" ||
      identity.status === "claims-error" ? (
        <p
          className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
          role="alert"
        >
          No se pudo verificar la sesión. Inténtalo nuevamente más tarde.
        </p>
      ) : null}
      {errorCode === "connection" ||
      identity.status === "connection-error" ? (
        <p
          className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
          role="alert"
        >
          El servicio de autenticación no está disponible temporalmente.
          Inténtalo más tarde.
        </p>
      ) : null}
      <LoginForm nextPath={nextPath ?? undefined} />
    </AuthCard>
  );
}

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{
    next?: string | string[];
    error?: string | string[];
  }>;
}) {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-white px-4 py-16 text-center text-slate-700 sm:px-6 sm:py-24">
          Cargando acceso…
        </main>
      }
    >
      <LoginContent searchParams={searchParams} />
    </Suspense>
  );
}
