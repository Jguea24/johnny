import Link from "next/link";
import ProjectImage from "@/components/portfolio/ProjectImage";
import Icon from "@/components/ui/Icon";
import { getPublicProjects, type PublicProject } from "@/lib/portfolio";
import { parseYouTubeLink } from "@/lib/portfolio-links";
import { getSiteTexts } from "@/lib/site-settings";

function ProjectItem({ project, youtubeLabel, lead = false }: { project: PublicProject; youtubeLabel: string; lead?: boolean }) {
  const youtube = parseYouTubeLink(project.demo_url);

  return (
    <article className={`reveal zoom group relative ${lead ? "" : "grid grid-cols-[8rem_minmax(0,1fr)] gap-4 sm:grid-cols-[14rem_minmax(0,1fr)] sm:gap-6"}`}>
      <div className={`relative aspect-video self-start overflow-hidden border border-white/15 ${lead ? "reveal-image rounded-2xl" : "rounded-lg"}`}>
        <ProjectImage
          src={project.main_image || youtube?.thumbnailUrl}
          alt=""
          sizes={lead ? "(max-width: 1024px) 100vw, 45rem" : "14rem"}
        />
      </div>
      <div className="min-w-0">
        <h3 className={`font-display font-semibold text-white ${lead ? "mt-5 text-2xl" : "leading-snug sm:text-lg"}`}>
          <Link href={`/proyectos/${encodeURIComponent(project.slug)}`} className="after:absolute after:inset-0 group-hover:text-cyan-300">
            {project.title}
          </Link>
        </h3>
        {lead ? <p className="mt-2 line-clamp-3 max-w-prose leading-7 text-slate-300">{project.short_description}</p> : null}
        {youtube ? <p className="mt-2 text-sm text-slate-300">{youtubeLabel}</p> : null}
      </div>
    </article>
  );
}

export default async function Projects() {
  const { data } = await getPublicProjects();
  const featured = data.filter((project) => project.featured);
  const [lead, ...others] = (featured.length ? featured : data).slice(0, 4);
  if (!lead) return null;
  const texts = await getSiteTexts();

  return (
    <section id="proyectos" className="bg-ink">
      <div className="page-container section-space">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
          <h2 className="section-title text-white">{texts.projects_title}</h2>
          <Link href="/proyectos" className="text-link text-white hover:text-white">
            {texts.projects_all} <Icon name="arrow" className="arrow size-[18px]" />
          </Link>
        </div>
        <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-12">
          <ProjectItem project={lead} youtubeLabel={texts.youtube} lead />
          {others.length ? (
            <div className="space-y-8">
              {others.map((project) => <ProjectItem key={project.id} project={project} youtubeLabel={texts.youtube} />)}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
