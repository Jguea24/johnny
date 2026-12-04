"use client";

import { useRef, type ReactNode } from "react";

export default function AdminMobileMenu({ children }: { children: ReactNode }) {
  const menu = useRef<HTMLDetailsElement>(null);

  return (
    <details
      ref={menu}
      className="relative lg:hidden"
      onKeyDown={(event) => {
        if (event.key === "Escape" && menu.current) menu.current.open = false;
      }}
    >
      <summary className="button-secondary cursor-pointer list-none [&::-webkit-details-marker]:hidden">Menú</summary>
      <div
        className="surface-card absolute right-0 z-50 mt-2 max-h-[calc(100dvh-6rem)] w-72 overflow-y-auto p-3"
        onClick={(event) => {
          if ((event.target as Element).closest("a") && menu.current) menu.current.open = false;
        }}
      >
        {children}
      </div>
    </details>
  );
}
