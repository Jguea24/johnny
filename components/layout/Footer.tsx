import Image from "next/image";
import { cacheLife } from "next/cache";
import Link from "next/link";
import { WhatsAppLink } from "@/components/contact/WhatsAppButton";
import ContactLinks from "@/components/layout/ContactLinks";
import { links } from "@/components/layout/Navigation";
import { getSiteTexts, type PublicSiteSettings } from "@/lib/site-settings";

const linkClass = "inline-flex min-h-11 items-center break-all hover:text-white hover:underline sm:min-h-9";

async function getYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

export default async function Footer({ settings }: { settings: PublicSiteSettings }) {
  const texts = await getSiteTexts();

  return (
    <footer className="site-footer bg-ink text-sm text-slate-300">
      <div className="page-container">
        <div className="grid gap-10 border-t border-white/15 py-12 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr]">
          <div className="sm:col-span-2 lg:col-span-1">
            <Link href="/" className="inline-flex min-h-11 items-center gap-2.5 font-display text-lg font-semibold text-white">
              <Image src="/icons/johnny-mark.svg" alt="" width={36} height={36} unoptimized className="rounded-lg ring-1 ring-white/20" />
              {settings.title}
            </Link>
            <p className="mt-3 max-w-md leading-6">{settings.description}</p>
          </div>
          <nav aria-label="Enlaces del sitio">
            <p className="mb-2 font-medium text-white">{texts.footer_explore}</p>
            <ul>
              {[...links, { href: "/perfil", text: "footer_account" as const }].map(({ href, text }) => (
                <li key={href}><Link href={href} className={linkClass}>{texts[text]}</Link></li>
              ))}
            </ul>
          </nav>
          <div>
            <p className="mb-2 font-medium text-white">{texts.footer_contact}</p>
            <ul>
              <li><WhatsAppLink className={`${linkClass} [&>svg]:hidden`} label="WhatsApp" /></li>
              <ContactLinks settings={settings} className={linkClass} />
            </ul>
          </div>
        </div>
        <p className="border-t border-white/15 py-6">© {await getYear()} {settings.title}. {texts.footer_rights}</p>
      </div>
    </footer>
  );
}
