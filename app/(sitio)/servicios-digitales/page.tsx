import type { Metadata } from "next";
import { getSiteTexts } from "@/lib/site-settings";
import DigitalServiceCatalog from "@/components/catalog/DigitalServiceCatalog";
import { CatalogSkeleton } from "@/components/ui/Skeleton";
import { LoadingTransition, PageTransition } from "@/components/animations/Transitions";
import { getPublicCategories, getPublicServices } from "@/lib/portfolio";

export async function generateMetadata(): Promise<Metadata> {
  const texts = await getSiteTexts();
  return { title: texts.seo_digital_title, description: texts.seo_digital_text };
}

async function Catalog() {
  const [services, categories] = await Promise.all([getPublicServices("DIGITAL"), getPublicCategories("SERVICE")]);
  return <DigitalServiceCatalog services={services} categories={categories} />;
}

export default async function DigitalServicesPage() {
  const texts = await getSiteTexts();

  return (
    <PageTransition>
      <main className="min-h-screen">
        <header className="bg-cyan-100">
          <div className="page-container py-12 lg:py-16">
            <h1 className="section-title">{texts.digital_page_title}</h1>
            <p className="mt-4 max-w-2xl text-lg leading-8 text-slate-700">{texts.digital_page_text}</p>
          </div>
        </header>
        <div className="page-container py-10">
          <LoadingTransition fallback={<CatalogSkeleton />}>
            <Catalog />
          </LoadingTransition>
        </div>
      </main>
    </PageTransition>
  );
}
