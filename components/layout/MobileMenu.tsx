"use client";

import Link from "next/link";
import { useState } from "react";
import { links } from "@/components/layout/Navigation";
import { useTexts } from "@/components/texts/TextsProvider";
import Icon from "@/components/ui/Icon";

export default function MobileMenu({ active }: { active?: string }) {
  const texts = useTexts();
  const [open, setOpen] = useState(false);

  return (
    <div
      className="lg:hidden"
      onKeyDown={(event) => {
        if (event.key === "Escape") setOpen(false);
      }}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-controls="mobile-navigation"
        aria-label={open ? "Cerrar menú" : "Abrir menú"}
        onClick={() => setOpen(!open)}
        className="-mr-2.5 inline-flex size-11 items-center justify-center rounded-lg text-ink hover:bg-slate-100"
      >
        <Icon name={open ? "close" : "menu"} className="size-6" />
      </button>
      <nav
        id="mobile-navigation"
        aria-label="Menú"
        hidden={!open}
        className="menu-panel absolute inset-x-0 top-full max-h-[calc(100dvh-4rem-env(safe-area-inset-top))] overflow-y-auto border-y border-slate-200 bg-white shadow-lg"
      >
        <ul className="page-container divide-y divide-slate-200 pb-2">
          {links.map(({ href, text }) => (
            <li key={href}>
              <Link
                href={href}
                onClick={() => setOpen(false)}
                aria-current={active === href ? "true" : undefined}
                className="flex min-h-14 items-center font-medium text-slate-800 aria-[current]:text-blue-700"
              >
                {texts[text]}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
