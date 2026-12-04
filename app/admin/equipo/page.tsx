import type { Metadata } from "next";
import AdminPage from "@/components/admin/AdminPage";
import { requireAdmin } from "@/lib/auth/identity";
import TeamManager from "@/components/admin/TeamManager";
import type { Database } from "@/types/database";

export const metadata: Metadata = {
  title: "Equipo",
  description: "Administra el perfil del fundador y los colaboradores.",
};

export default async function AdminTeamPage() {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase
    .from("team_members")
    .select("*")
    .order("member_type", { ascending: true })
    .order("display_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) {
    console.error(`Unable to load admin team. Supabase code: ${error.code}.`);
    return <AdminPage title="Equipo" error="No se pudo cargar esta sección. Inténtalo de nuevo en unos minutos." />;
  }

  const members: Database["public"]["Tables"]["team_members"]["Row"][] =
    data ?? [];

  return (
    <AdminPage title="Equipo" description="Perfil del fundador y colaboradores que aparecen en la web.">
      <TeamManager members={members} />
    </AdminPage>
  );
}
