import Image from "next/image";
import Icon from "@/components/ui/Icon";
import SectionHeading from "@/components/ui/SectionHeading";
import { getSiteTexts } from "@/lib/site-settings";
import type { SiteTexts } from "@/lib/site-texts";
import { getPublicTeam, type PublicTeamMember } from "@/lib/team";

const longBio = 180;

function Photo({ member, className }: { member: PublicTeamMember; className: string }) {
  if (!member.avatar_url) return null;
  return (
    <div className={`shrink-0 overflow-clip rounded-xl border border-slate-200 ${className}`}>
      <Image
        src={member.avatar_url}
        alt={`Fotografía de ${member.full_name}`}
        width={208}
        height={208}
        unoptimized
        className="aspect-square w-full object-cover object-top"
      />
    </div>
  );
}

function ProfileLinks({ member }: { member: PublicTeamMember }) {
  const links = [
    { label: "LinkedIn", url: member.linkedin_url },
    { label: "Sitio web", url: member.website_url },
  ].filter((link) => link.url?.startsWith("https://"));
  if (!links.length) return null;

  return (
    <p className="mt-5 flex flex-wrap gap-3">
      {links.map(({ label, url }) => (
        <a
          key={label}
          href={url!}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${label} de ${member.full_name}`}
          className="button-secondary"
        >
          {label} <Icon name="external" className="size-4" />
        </a>
      ))}
    </p>
  );
}

function Founder({ member, texts }: { member: PublicTeamMember; texts: SiteTexts }) {
  return (
    <article className="surface-card reveal lift mt-10 flex border-blue-200 bg-blue-50 flex-col gap-6 p-6 shadow-sm sm:flex-row sm:items-center sm:gap-10 sm:p-10">
      <Photo member={member} className="w-40 sm:w-52" />
      <div className="min-w-0">
        <p className="font-medium text-blue-700">{texts.founder_role}</p>
        <h3 className="mt-1 font-display text-3xl font-semibold text-ink">{member.full_name}</h3>
        <p className="mt-2 font-medium text-slate-800">
          {texts.founder_profession}
        </p>
        <p className="mt-4 max-w-prose whitespace-pre-line leading-7 text-slate-600">{member.bio}</p>
        <ProfileLinks member={member} />
      </div>
    </article>
  );
}

function Collaborator({ member, texts, single }: { member: PublicTeamMember; texts: SiteTexts; single: boolean }) {
  return (
    <li className={`surface-card reveal lift flex flex-col gap-5 p-6 shadow-sm ${single ? "sm:flex-row sm:gap-8 sm:p-8" : ""}`}>
      <Photo member={member} className="w-32 self-start" />
      <div className="min-w-0">
        <h4 className="font-display text-xl font-semibold text-ink">{member.full_name}</h4>
        <p className="mt-1 font-medium text-blue-700">{member.position}</p>
        <p className="mt-1 text-sm font-medium text-slate-800">{member.specialty}</p>
        {member.bio.length > longBio ? (
          <details className="group mt-3">
            <summary className="cursor-pointer list-none [&::-webkit-details-marker]:hidden">
              <span className="line-clamp-3 max-w-prose whitespace-pre-line leading-7 text-slate-600 group-open:line-clamp-none">{member.bio}</span>
              <span className="text-link group-open:hidden">{texts.team_more}</span>
              <span className="text-link hidden group-open:inline-flex">{texts.team_less}</span>
            </summary>
          </details>
        ) : (
          <p className="mt-3 whitespace-pre-line leading-7 text-slate-600">{member.bio}</p>
        )}
        <ProfileLinks member={member} />
      </div>
    </li>
  );
}

export default async function About() {
  const [{ founder, collaborators }, texts] = await Promise.all([getPublicTeam(), getSiteTexts()]);
  const columns = collaborators.length > 2 ? "md:grid-cols-2 lg:grid-cols-3" : collaborators.length === 2 ? "md:grid-cols-2" : "";

  return (
    <section id="sobre-mi" className="bg-white">
      <div className="page-container section-space">
        <SectionHeading label={texts.team_label} title={texts.team_title}>
          {texts.team_text}
        </SectionHeading>
        {founder ? <Founder member={founder} texts={texts} /> : null}
        {collaborators.length ? (
          <>
            <h3 className="reveal mb-5 mt-12 font-display text-2xl font-semibold text-ink">{texts.team_members}</h3>
            <ul className={`grid gap-6 ${columns}`}>
              {collaborators.map((member) => (
                <Collaborator key={member.id} member={member} texts={texts} single={collaborators.length === 1} />
              ))}
            </ul>
          </>
        ) : null}
      </div>
    </section>
  );
}
