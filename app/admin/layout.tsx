import { Suspense } from "react";
import type { ReactNode } from "react";
import AdminShell from "@/components/admin/AdminShell";
import { getPendingWork } from "@/lib/admin/notifications";
import { requireAdmin } from "@/lib/auth/identity";

export const instant = false;

async function ProtectedAdminArea({ children }: { children: ReactNode }) {
  const { supabase, profile } = await requireAdmin();
  return (
    <AdminShell
      userName={profile.full_name ?? ""}
      email={profile.email}
      work={await getPendingWork(supabase)}
    >
      {children}
    </AdminShell>
  );
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <main className="workspace px-6 py-24 text-center text-slate-600" aria-busy="true">
          Verificando acceso administrativo…
        </main>
      }
    >
      <ProtectedAdminArea>{children}</ProtectedAdminArea>
    </Suspense>
  );
}
