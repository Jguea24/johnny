"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import MobileMenu from "@/components/layout/MobileMenu";
import { useTexts } from "@/components/texts/TextsProvider";
import ThemeToggle from "@/components/theme/ThemeToggle";
import Navigation, { links } from "@/components/layout/Navigation";

/** The link of the current page or, on the home page, of the section on screen. */
function useActiveLink() {
  const pathname = usePathname();
  const [sectionLink, setSectionLink] = useState<string | undefined>(links[0].href);
  const isHome = pathname === "/";

  useEffect(() => {
    if (!isHome) return;
    function findSection() {
      const middle = window.innerHeight / 2;
      setSectionLink(links.find(({ section }) => {
        const box = section && document.getElementById(section)?.getBoundingClientRect();
        return box && box.top <= middle && box.bottom > middle;
      })?.href);
    }
    const frame = requestAnimationFrame(findSection);
    window.addEventListener("scroll", findSection, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", findSection);
    };
  }, [isHome]);

  if (isHome) return sectionLink;
  return links.find(({ href }) => pathname === href || pathname.startsWith(`${href}/`))?.href;
}

export default function Header({ siteTitle }: { siteTitle: string }) {
  return <HeaderView siteTitle={siteTitle} active={useActiveLink()} />;
}

export function HeaderView({ siteTitle, active }: { siteTitle: string; active?: string }) {
  const texts = useTexts();

  return (
    <header
      className="sticky top-0 z-50 border-b border-slate-200 bg-white pt-[env(safe-area-inset-top)]"
      style={{ viewTransitionName: "site-header" }}
    >
      <div className="page-container flex h-16 items-center gap-1 sm:gap-2">
        <Link href="/" className="mr-auto flex min-h-11 min-w-0 items-center gap-2.5 font-display text-lg font-semibold text-ink">
          <Image src="/icons/johnny-mark.svg" alt="" width={36} height={36} unoptimized className="rounded-lg" />
          <span className="truncate max-[22rem]:sr-only">{siteTitle}</span>
        </Link>
        <Navigation active={active} />
        <ThemeToggle />
        <Link href="/citas" className="button-secondary shrink-0">{texts.nav_book}</Link>
        <MobileMenu active={active} />
      </div>
    </header>
  );
}
