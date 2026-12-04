import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import TabLinks from "@/components/ui/TabLinks";
import "../workspace.css";

const links = [
  { href: "/citas/agendar", label: "Agendar" },
  { href: "/citas/mis-citas", label: "Mis citas" },
];

export default function CitasLayout({ children }: { children: ReactNode }) {
  return (
    <div className="workspace">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-2 sm:px-6">
          <Link href="/" className="flex min-h-11 items-center text-lg font-semibold text-slate-900">Johnny</Link>
          <Suspense fallback={null}>
            <TabLinks label="Citas" items={links} />
          </Suspense>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">{children}</main>
    </div>
  );
}
