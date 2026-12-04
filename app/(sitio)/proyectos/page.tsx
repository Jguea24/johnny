import type { Metadata } from "next";
import { getSiteTexts } from "@/lib/site-settings";
import ProjectCatalog from "@/components/catalog/ProjectCatalog";
import { CatalogSkeleton } from "@/components/ui/Skeleton";
import { LoadingTransition, PageTransition } from "@/components/animations/Transitions";
import { getPublicCategories, getPublicProjects } from "@/lib/portfolio";

export async function generateMetadata(): Promise<Metadata> {
  const texts = await getSiteTexts();
  return { title: texts.seo_projects_title, description: texts.seo_projects_text };
}

async function Catalog() {
  const [projects, categories] = await Promise.all([getPublicProjects(), getPublicCategories()]);
  return <ProjectCatalog projects={projects} categories={categories} />;
}

export default async function ProjectsPage() {
  const texts = await getSiteTexts();

  return (
    <PageTransition>
      <main className="min-h-screen">
        <header className="bg-ink">
          <div className="page-container py-12 lg:py-16">
            <h1 className="section-title text-white">{texts.projects_page_title}</h1>
            <p className="mt-4 max-w-2xl text-lg leading-8 text-slate-300">{texts.projects_page_text}</p>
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
