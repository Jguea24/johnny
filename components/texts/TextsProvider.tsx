"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { SiteTexts } from "@/lib/site-texts";

const TextsContext = createContext<SiteTexts | null>(null);

export default function TextsProvider({ texts, children }: { texts: SiteTexts; children: ReactNode }) {
  return <TextsContext value={texts}>{children}</TextsContext>;
}

/** Server Components use getSiteTexts. */
export function useTexts() {
  const texts = useContext(TextsContext);
  if (!texts) throw new Error("useTexts needs TextsProvider.");
  return texts;
}
