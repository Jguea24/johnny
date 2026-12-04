import Image from "next/image";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import CustomerBadge from "@/components/appointments/CustomerBadge";
import ThemeToggle from "@/components/theme/ThemeToggle";
import TabLinks from "@/components/ui/TabLinks";
import { signOutAction } from "@/lib/auth/actions";

const links = [
  { href: "/citas/agendar", label: "Agendar" },
  { href: "/citas/mis-citas", label: "Mis citas" },
];

const actionClass = "flex h-11 items-center rounded-lg px-3 text-sm font-medium text-slate-700 hover:bg-slate-100";

export default function CitasLayout({ children }: { children: ReactNode }) {
  return (
    <div className="workspace">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-1 px-4 py-2 sm:px-6">
          <Link href="/" className="mr-auto flex min-h-11 items-center gap-2.5 font-display text-lg font-semibold text-ink">
            <Image src="/icons/johnny-mark.svg" alt="" width={36} height={36} unoptimized className="rounded-lg" />
            Johnny
          </Link>
          <div className="order-last w-full sm:order-none sm:mr-4 sm:w-auto">
            <Suspense fallback={null}>
              <TabLinks label="Citas" items={links} />
            </Suspense>
          </div>
          <ThemeToggle />
          <Suspense fallback={null}>
            <CustomerBadge />
          </Suspense>
          <Link href="/" className={actionClass}>Ver sitio</Link>
          <form action={signOutAction}>
            <button type="submit" className={actionClass}>Cerrar sesión</button>
          </form>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">{children}</main>
    </div>
  );
}
