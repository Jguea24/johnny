import type { Metadata } from "next";
import { Suspense } from "react";
import { getSiteTexts } from "@/lib/site-settings";
import AuthCard from "@/components/auth/AuthCard";
import { RegistrationForm } from "@/components/auth/AuthForms";
import { getSafeNextPath } from "@/lib/auth/redirects";

export const metadata: Metadata = {
  title: "Crear cuenta",
  description: "Crea tu cuenta para gestionar tu perfil.",
};

type SearchParams = Promise<{ next?: string | string[] }>;

async function Registration({ searchParams }: { searchParams: SearchParams }) {
  const { next } = await searchParams;
  return <RegistrationForm nextPath={getSafeNextPath(next) ?? undefined} />;
}

export default async function RegistrationPage({ searchParams }: { searchParams: SearchParams }) {
  const texts = await getSiteTexts();

  return (
    <AuthCard
      eyebrow={texts.register_label}
      title={texts.register_title}
      description={texts.register_text}
    >
      <Suspense fallback={<RegistrationForm />}>
        <Registration searchParams={searchParams} />
      </Suspense>
    </AuthCard>
  );
}
