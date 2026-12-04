import Link from "next/link";
import { Suspense } from "react";
import ContactForm from "@/components/contact/ContactForm";
import { WhatsAppLink } from "@/components/contact/WhatsAppButton";
import ContactLinks from "@/components/layout/ContactLinks";
import { getContactFormAvailability } from "@/lib/contact/server";
import { getPublicSiteSettings, getSiteTexts } from "@/lib/site-settings";

export default async function Contact({ heading: Heading = "h2" }: { heading?: "h1" | "h2" }) {
  const [settings, texts] = await Promise.all([getPublicSiteSettings(), getSiteTexts()]);
  const { enabled, turnstileSiteKey } = getContactFormAvailability();

  return (
    <section id="contacto" className="bg-ink">
      <div className="page-container section-space grid gap-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-16">
        <div className="reveal-left">
          <Heading className="section-title text-white">{texts.contact_title}</Heading>
          <p className="mt-4 max-w-md text-lg leading-8 text-slate-300">
            {texts.contact_text}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <WhatsAppLink className="button-primary" />
            <Link href="/citas" className="button-secondary">{texts.book}</Link>
          </div>
          <ul className="mt-6 flex flex-wrap gap-x-6 text-slate-300">
            <ContactLinks settings={settings} className="inline-flex min-h-11 items-center break-all underline underline-offset-4 hover:text-white" />
          </ul>
        </div>
        <div className="reveal-right min-w-0 rounded-2xl bg-white p-5 sm:p-8">
          <Suspense fallback={<p className="text-sm text-slate-600" aria-busy="true">Preparando formulario…</p>}>
            <ContactForm turnstileSiteKey={turnstileSiteKey} enabled={enabled} />
          </Suspense>
        </div>
      </div>
    </section>
  );
}
