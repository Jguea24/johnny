"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";
import type { ReactNode } from "react";

// The script only has to run in the server's HTML. React warns about it in the browser.
const scriptProps = { type: typeof window === "undefined" ? "text/javascript" : "text/plain" };

export default function ThemeProvider({ children }: { children: ReactNode }) {
  return (
    <NextThemesProvider attribute="class" scriptProps={scriptProps}>
      {children}
    </NextThemesProvider>
  );
}
