"use client";

import { useTheme } from "next-themes";
import { flushSync } from "react-dom";
import Icon from "@/components/ui/Icon";

export default function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();

  function toggle() {
    const change = () => flushSync(() => setTheme(resolvedTheme === "dark" ? "light" : "dark"));
    if (!document.startViewTransition) return change();
    // A second click skips the first fade, which rejects `ready`.
    document.startViewTransition(change).ready.catch(() => {});
  }

  // CSS picks the icon: the server does not know the theme.
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Cambiar entre modo claro y oscuro"
      className="inline-flex size-11 shrink-0 items-center justify-center rounded-lg text-slate-700 transition-colors hover:bg-slate-100 hover:text-ink"
    >
      <Icon name="moon" className="size-5 dark:hidden" />
      <Icon name="sun" className="hidden size-5 dark:block" />
    </button>
  );
}
