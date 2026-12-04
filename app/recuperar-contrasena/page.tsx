import type { Metadata } from "next";
import { Suspense } from "react";
import { getSiteTexts } from "@/lib/site-settings";
import AuthCard from "@/components/auth/AuthCard";
import {
  PasswordRecoveryForm,
  SetNewPasswordForm,
} from "@/components/auth/AuthForms";

export const metadata: Metadata = {
  title: "Recuperar contraseña",
  description: "Solicita un enlace seguro para recuperar tu contraseña.",
};

async function RecoveryContent({
  searchParams,
}: {
  searchParams: Promise<{ actualizar?: string | string[] }>;
}) {
  const { actualizar } = await searchParams;
  const texts = await getSiteTexts();
  const isUpdatingPassword = actualizar === "1";
  return (
    <AuthCard
      eyebrow={texts.recovery_label}
      title={isUpdatingPassword ? texts.reset_title : texts.recovery_title}
      description={
        isUpdatingPassword
          ? texts.reset_text
          : texts.recovery_text
      }
    >
      {isUpdatingPassword ? <SetNewPasswordForm /> : <PasswordRecoveryForm />}
    </AuthCard>
  );
}

export default function PasswordRecoveryPage({
  searchParams,
}: {
  searchParams: Promise<{ actualizar?: string | string[] }>;
}) {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-white px-4 py-16 text-center text-slate-700 sm:px-6 sm:py-24">
          Cargando recuperación…
        </main>
      }
    >
      <RecoveryContent searchParams={searchParams} />
    </Suspense>
  );
}
