import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublicCategories, getPublicProject } from "@/lib/portfolio";
import { DetailSkeleton } from "@/components/ui/Skeleton";
import { LoadingTransition, PageTransition } from "@/components/animations/Transitions";
import { getSiteTexts } from "@/lib/site-settings";
import { isValidSlug } from "@/lib/slug";
import ProjectGallery from "@/components/portfolio/ProjectGallery";
import ProjectImage from "@/components/portfolio/ProjectImage";
import { parseYouTubeLink, safeHttpUrl } from "@/lib/portfolio-links";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  if (!isValidSlug(slug)) return { title: "Proyecto no encontrado" };
  const result = await getPublicProject(slug);
  if (result.status !== "ready") return { title: "Proyecto no encontrado" };
  return {
    title: result.data.title,
    description: result.data.short_description,
  };
}

async function ProjectDetailContent({ params }: PageProps) {
  const texts = await getSiteTexts();
  const { slug } = await params;
  if (!isValidSlug(slug)) notFound();
  const result = await getPublicProject(slug);
  if (result.status === "not-found") notFound();
  if (result.status !== "ready") {
    return (
      <main className="min-h-screen bg-transparent px-4 py-16 text-ink sm:px-6 sm:py-24">
        <div className="surface-card mx-auto max-w-3xl p-5 sm:p-8">
          <h1 className="text-2xl font-semibold">Proyecto no disponible</h1>
          <p className="mt-3 text-slate-700" role="alert">
            No fue posible consultar este proyecto en este momento. Inténtalo
            más tarde.
          </p>
          <Link
            href="/proyectos"
            className="mt-6 inline-flex min-h-11 items-center font-semibold text-blue-700 hover:text-blue-900"
          >
            ← Volver a proyectos
          </Link>
        </div>
      </main>
    );
  }

  const project = result.data;
  const youtube = parseYouTubeLink(project.demo_url);
  const demoUrl = safeHttpUrl(project.demo_url);
  const repositoryUrl = safeHttpUrl(project.repository_url);
  const categories = await getPublicCategories();
  const category = categories.find((item) => item.id === project.category_id);
  const gallery = project.images.filter(
    (image) => image.image_url !== project.main_image,
  );

  return (
    <main className="min-h-screen bg-transparent text-ink">
      <article className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <Link
          href="/proyectos"
          className="inline-flex min-h-11 items-center rounded-sm text-sm font-medium text-blue-700 hover:text-blue-900"
        >
          ← Todos los proyectos
        </Link>
        {project.main_image || youtube?.thumbnailUrl ? (
          <div className="relative mt-8 aspect-video overflow-hidden rounded-2xl border border-slate-200">
            <ProjectImage
              src={project.main_image || youtube?.thumbnailUrl}
              alt={`Imagen de ${project.title}`}
              sizes="(max-width: 768px) 100vw, 64rem"
            />
          </div>
        ) : null}
        <header className="mt-10">
          <div className="flex flex-wrap items-center gap-3">
            {category ? (
              <p className="text-sm font-semibold text-blue-700">
                {category.name}
              </p>
            ) : null}
            {project.featured ? (
              <span className="rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
                Proyecto destacado
              </span>
            ) : null}
            {youtube ? (
              <span className="rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-xs font-medium text-rose-800">
                {texts.youtube}
              </span>
            ) : null}
          </div>
          <h1 className="mt-4 break-words text-[clamp(2rem,5vw,3rem)] font-semibold leading-[1.12]">
            {project.title}
          </h1>
          <p className="mt-5 text-xl leading-8 text-slate-700">
            {project.short_description}
          </p>
        </header>
        <div className="mt-10 whitespace-pre-line leading-8 text-slate-700">
          {project.description}
        </div>
        {project.technologies.length > 0 ? (
          <section className="mt-10" aria-labelledby="project-tech">
            <h2 id="project-tech" className="text-lg font-semibold">
              Tecnologías
            </h2>
            <ul className="mt-4 flex flex-wrap gap-2">
              {project.technologies.map((technology) => (
                <li
                  key={technology}
                  className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm text-slate-700"
                >
                  {technology}
                </li>
              ))}
            </ul>
          </section>
        ) : null}
        {demoUrl || repositoryUrl ? (
          <nav aria-label="Enlaces del proyecto" className="mt-8 flex flex-wrap gap-5">
            {demoUrl ? (
              <a
                href={demoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-blue-700 hover:text-blue-900"
              >
                {youtube ? "Ver tutorial en YouTube" : "Ver demostración"} <span aria-hidden="true">↗</span>
              </a>
            ) : null}
            {repositoryUrl ? (
              <a
                href={repositoryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-blue-700 hover:text-blue-900"
              >
                Ver repositorio <span aria-hidden="true">↗</span>
              </a>
            ) : null}
          </nav>
        ) : null}
        {gallery.length > 0 ? (
          <section className="mt-14" aria-labelledby="project-gallery">
            <h2 id="project-gallery" className="text-2xl font-semibold">
              Galería
            </h2>
            <ProjectGallery
              images={gallery.map((image) => ({
                id: image.id,
                src: image.image_url,
                alt: image.alt_text || `Imagen de ${project.title}`,
              }))}
            />
          </section>
        ) : null}
      </article>
    </main>
  );
}

export default function ProjectDetailPage({ params }: PageProps) {
  return (
    <PageTransition>
      <LoadingTransition fallback={<DetailSkeleton />}>
        <ProjectDetailContent params={params} />
      </LoadingTransition>
    </PageTransition>
  );
}
