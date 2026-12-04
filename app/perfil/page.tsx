import type { Metadata } from "next";
import { getSiteTexts } from "@/lib/site-settings";
import { Suspense } from "react";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import Link from "next/link";
import ProfileForm from "@/components/auth/ProfileForm";
import AuthCard from "@/components/auth/AuthCard";
import { signOutAction } from "@/lib/auth/actions";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Mi perfil",
  description: "Consulta y actualiza la información de tu perfil.",
};

async function ProfileContent({
  searchParams,
}: {
  searchParams: Promise<{ error?: string | string[] }>;
}) {
  await io();

  const { error: searchError } = await searchParams;
  const errorCode = typeof searchError === "string" ? searchError : null;
  const supabase = await createClient();
  const { data: claimsData, error: claimsError } =
    await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub;
  if (claimsError || typeof userId !== "string") {
    redirect("/login?next=%2Fperfil");
  }

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("id,full_name,email,phone,avatar_url,role")
    .eq("id", userId)
    .maybeSingle();

  if (error || !profile) {
    return (
      <AuthCard
        eyebrow="Perfil"
        title="No se pudo cargar tu perfil"
        description="El perfil se crea automáticamente al registrar la cuenta mediante el trigger de Auth. No se crea desde el navegador."
      >
        <p className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800" role="alert">
          {error
            ? "La consulta fue bloqueada o falló. Revisa la política profiles_read_own_or_admin para permitir la lectura de la fila cuyo id coincide con auth.uid()."
            : "No se encontró el perfil asociado. Revisa el trigger on_auth_user_created y la sincronización del esquema."}
        </p>
        <Link
          href="/"
          className="mt-5 inline-block font-semibold text-blue-700 hover:text-blue-900"
        >
          Volver al inicio
        </Link>
      </AuthCard>
    );
  }
  const texts = await getSiteTexts();

  return (
    <main className="min-h-screen bg-white px-4 py-12 text-ink sm:px-6 sm:py-16">
      <div className="mx-auto max-w-3xl">
        <header className="flex flex-wrap items-start justify-between gap-5">
          <div>
            <Link href="/" className="text-sm text-blue-700 hover:text-blue-900">
              ← Inicio
            </Link>
            <p className="mt-8 text-sm font-semibold text-blue-700">
              Cuenta
            </p>
            <h1 className="mt-2 text-3xl font-semibold sm:text-4xl">{texts.profile_title}</h1>
          </div>
          <form action={signOutAction}>
            <button
              type="submit"
              className="min-h-11 rounded-xl border border-slate-200 px-4 text-sm font-medium text-slate-700 transition hover:border-slate-400 hover:bg-slate-50"
            >
              Cerrar sesión
            </button>
          </form>
        </header>
        <section className="mt-8 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-8">
          {errorCode === "forbidden" ? (
            <p
              className="mb-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
              role="alert"
            >
              Tu cuenta no tiene permisos para acceder al panel administrativo.
            </p>
          ) : null}
          {errorCode === "role" ? (
            <p
              className="mb-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
              role="alert"
            >
              Iniciaste sesión, pero no fue posible verificar tu rol. El acceso
              administrativo permanece bloqueado; inténtalo de nuevo más tarde.
            </p>
          ) : null}
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6">
            <div>
              <p className="text-sm text-slate-600">Correo de la cuenta</p>
              <p className="mt-1 break-all font-medium text-ink">{profile.email}</p>
            </div>
            <span className="rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
              {profile.role === "ADMIN" ? "Administrador" : "Usuario"}
            </span>
          </div>
          <ProfileForm
            fullName={profile.full_name ?? ""}
            phone={profile.phone ?? ""}
            avatarUrl={profile.avatar_url ?? ""}
          />
        </section>
      </div>
    </main>
  );
}

export default function ProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string | string[] }>;
}) {
  return (
    <Suspense
      fallback={
        <main
          className="min-h-screen bg-white px-4 py-16 text-center text-slate-700 sm:px-6 sm:py-24"
          aria-busy="true"
        >
          Cargando perfil…
        </main>
      }
    >
      <ProfileContent searchParams={searchParams} />
    </Suspense>
  );
}
