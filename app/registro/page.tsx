import type { Metadata } from "next";
import { getSiteTexts } from "@/lib/site-settings";
import AuthCard from "@/components/auth/AuthCard";
import { RegistrationForm } from "@/components/auth/AuthForms";

export const metadata: Metadata = {
  title: "Crear cuenta",
  description: "Crea tu cuenta para gestionar tu perfil.",
};

export default async function RegistrationPage() {
  const texts = await getSiteTexts();

  return (
    <AuthCard
      eyebrow={texts.register_label}
      title={texts.register_title}
      description={texts.register_text}
    >
      <RegistrationForm />
    </AuthCard>
  );
}
