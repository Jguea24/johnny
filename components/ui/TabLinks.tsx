"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function TabLinks({ label, items }: { label: string; items: { href: string; label: string }[] }) {
  const pathname = usePathname();

  return (
    <nav aria-label={label} className="flex gap-1">
      {items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          aria-current={pathname === item.href ? "page" : undefined}
          className={`flex h-11 items-center rounded-lg px-3 text-sm font-medium transition-colors ${
            pathname === item.href ? "bg-blue-50 text-blue-700" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
          }`}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
