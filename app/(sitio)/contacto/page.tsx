import type { Metadata } from "next";
import { getSiteTexts } from "@/lib/site-settings";
import Contact from "@/components/sections/Contact";
import { PageTransition } from "@/components/animations/Transitions";

export async function generateMetadata(): Promise<Metadata> {
  const texts = await getSiteTexts();
  return { title: texts.seo_contact_title, description: texts.seo_contact_text };
}

export default function ContactPage() {
  return (
    <PageTransition>
      <main>
        <Contact heading="h1" />
      </main>
    </PageTransition>
  );
}
