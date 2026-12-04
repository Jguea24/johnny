import type { ReactNode } from "react";
import AdminPage from "@/components/admin/AdminPage";
import TabLinks from "@/components/ui/TabLinks";

const tabs = [
  { href: "/admin/citas", label: "Agenda" },
  { href: "/admin/citas/disponibilidad", label: "Disponibilidad" },
];

export default function AdminCitasLayout({ children }: { children: ReactNode }) {
  return (
    <AdminPage title="Citas">
      <div className="mb-6 border-b border-slate-200 pb-2">
        <TabLinks label="Secciones de citas" items={tabs} />
      </div>
      {children}
    </AdminPage>
  );
}
