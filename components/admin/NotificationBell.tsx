"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import Icon from "@/components/ui/Icon";
import type { PendingWork } from "@/lib/admin/notifications";

const refreshInterval = 60_000;

export default function NotificationBell({ work }: { work: PendingWork }) {
  const menu = useRef<HTMLDetailsElement>(null);
  const [current, setCurrent] = useState(work);
  const [rendered, setRendered] = useState(work);
  // The server sends new counts after each change made in the panel.
  if (work !== rendered) {
    setRendered(work);
    setCurrent(work);
  }

  useEffect(() => {
    async function refresh() {
      // The panel has one bell for phones and another for desktops.
      if (document.hidden || !menu.current?.getClientRects().length) return;
      try {
        const response = await fetch("/admin/notificaciones");
        if (response.ok && !response.redirected) setCurrent(await response.json());
      } catch {
        // Without connection, the last counts stay.
      }
    }
    const timer = window.setInterval(refresh, refreshInterval);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);

  const items = current.filter((item) => item.value);
  const total = items.reduce((sum, item) => sum + (item.value ?? 0), 0);
  const close = () => {
    if (menu.current) menu.current.open = false;
  };

  return (
    <details
      ref={menu}
      onKeyDown={(event) => {
        if (event.key === "Escape") close();
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) close();
      }}
    >
      <summary
        aria-label={`Notificaciones: ${total || "ninguna"}`}
        className="relative grid size-11 cursor-pointer list-none place-items-center rounded-lg text-slate-700 transition-colors hover:bg-slate-100 hover:text-ink [&::-webkit-details-marker]:hidden"
      >
        <Icon name="bell" className="size-5" />
        {total ? (
          <span aria-hidden="true" className="absolute right-0.5 top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-red-600 px-1 text-xs font-semibold tabular-nums text-white">
            {total > 99 ? "99+" : total}
          </span>
        ) : null}
      </summary>
      {/* Focusable, so that a click inside does not count as leaving. */}
      <div tabIndex={-1} className="surface-card fixed inset-x-4 top-16 z-50 p-2 outline-none sm:left-auto sm:w-80 lg:left-3 lg:right-auto">
        <p className="px-3 py-2 font-medium text-slate-900">Notificaciones</p>
        {items.length ? (
          <ul>
            {items.map((item) => (
              <li key={item.href}>
                <Link href={item.href} onClick={close} className="flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm text-slate-700 hover:bg-slate-100">
                  <Icon name={item.icon} className="size-5 text-blue-600" />
                  <span className="flex-1">{item.label}</span>
                  <span className="font-semibold tabular-nums text-slate-900">{item.value}</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="px-3 pb-3 text-sm text-slate-600">No tienes nada pendiente</p>
        )}
      </div>
    </details>
  );
}
