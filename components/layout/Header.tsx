"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import MobileMenu from "@/components/layout/MobileMenu";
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

type HeaderProps = { siteTitle: string; bookingLink: ReactNode };

export default function Header(props: HeaderProps) {
  return <HeaderView {...props} active={useActiveLink()} />;
}

export function HeaderView({ siteTitle, bookingLink, active }: HeaderProps & { active?: string }) {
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
        {bookingLink}
        <MobileMenu active={active} />
      </div>
    </header>
  );
}
