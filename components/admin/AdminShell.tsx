import Link from "next/link";
import type { ReactNode } from "react";
import AdminMobileMenu from "@/components/admin/AdminMobileMenu";
import AdminNavigation from "@/components/admin/AdminNavigation";
import NotificationBell from "@/components/admin/NotificationBell";
import ThemeToggle from "@/components/theme/ThemeToggle";
import type { PendingWork } from "@/lib/admin/notifications";
import { signOutAction } from "@/lib/auth/actions";

export default function AdminShell({
  children,
  userName,
  email,
  work,
}: {
  children: ReactNode;
  userName: string;
  email: string;
  work: PendingWork;
}) {
  const account = (
    <div className="border-t border-slate-200 pt-4">
      <div className="px-3">
        <p className="truncate text-sm font-medium text-slate-900">{userName || "Administrador"}</p>
        <p className="truncate text-xs text-slate-500">{email}</p>
      </div>
      <div className="mt-2 flex gap-1">
        <Link href="/" className="flex h-11 items-center rounded-lg px-3 text-sm text-slate-700 hover:bg-slate-100 lg:h-9">
          Ver sitio
        </Link>
        <form action={signOutAction}>
          <button type="submit" className="h-11 rounded-lg px-3 text-sm text-slate-700 hover:bg-slate-100 lg:h-9">
            Cerrar sesión
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <div className="workspace lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
      <aside className="sticky top-0 z-40 hidden h-screen flex-col gap-4 overflow-y-auto border-r border-slate-200 bg-white p-3 lg:flex">
        <div className="flex items-center justify-between pl-3">
          <Link href="/admin" className="text-lg font-semibold text-slate-900">Johnny</Link>
          <div className="flex">
            <NotificationBell work={work} />
            <ThemeToggle />
          </div>
        </div>
        <div className="flex-1"><AdminNavigation /></div>
        {account}
      </aside>
      <header className="sticky top-0 z-40 flex items-center gap-2 border-b border-slate-200 bg-white px-4 py-2 lg:hidden">
        <Link href="/admin" className="mr-auto text-lg font-semibold text-slate-900">Johnny</Link>
        <NotificationBell work={work} />
        <ThemeToggle />
        <AdminMobileMenu>
          <AdminNavigation />
          <div className="mt-4">{account}</div>
        </AdminMobileMenu>
      </header>
      <div className="mx-auto w-full min-w-0 max-w-[90rem] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</div>
    </div>
  );
}
