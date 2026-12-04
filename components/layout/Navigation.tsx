import Link from "next/link";
import { useTexts } from "@/components/texts/TextsProvider";
import type { TextId } from "@/lib/site-texts";

/** `section` is the part of the home page that talks about the same thing. */
export const links: { href: string; text: TextId; section?: string }[] = [
  { href: "/#inicio", text: "nav_home", section: "inicio" },
  { href: "/servicios", text: "nav_services", section: "servicios" },
  { href: "/servicios-digitales", text: "nav_digital" },
  { href: "/proyectos", text: "nav_projects", section: "proyectos" },
  { href: "/#sobre-mi", text: "nav_team", section: "sobre-mi" },
  { href: "/contacto", text: "nav_contact", section: "contacto" },
];

export default function Navigation({ active }: { active?: string }) {
  const texts = useTexts();

  return (
    <nav aria-label="Navegación principal" className="mr-4 hidden h-full gap-6 lg:flex">
      {links.map(({ href, text }) => (
        <Link
          key={href}
          href={href}
          aria-current={active === href ? "true" : undefined}
          className="relative flex items-center text-sm font-medium text-slate-700 transition-colors after:absolute after:inset-x-0 after:bottom-0 after:h-[3px] after:scale-x-0 after:bg-cyan-500 after:transition-transform after:duration-300 hover:text-blue-700 aria-[current]:text-ink aria-[current]:after:scale-x-100"
        >
          {texts[text]}
        </Link>
      ))}
    </nav>
  );
}
