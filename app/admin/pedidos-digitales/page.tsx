import type { Metadata } from "next";
import AdminPage from "@/components/admin/AdminPage";
import DigitalOrdersManager from "@/components/admin/DigitalOrdersManager";
import { requireAdmin } from "@/lib/auth/identity";

export const metadata: Metadata = {
  title: "Pedidos digitales | Administración",
  robots: { index: false, follow: false },
};

export default async function DigitalOrdersPage() {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase
    .from("digital_orders")
    .select("id,service_id,service_title,brand,family_name,plan_name,duration_value,duration_unit,amount,customer_name,customer_email,customer_phone,payment_method,payment_status,payment_verified_at,delivery_status,delivered_at,expires_at,delivery_notes,stock_reserved,created_at,updated_at")
    .order("created_at", { ascending: false })
    .limit(200);

  return (
    <AdminPage
      title="Pedidos digitales"
      description="Verifica los pagos coordinados por WhatsApp y registra cada entrega."
      error={error ? "No se pudieron cargar los pedidos. Inténtalo de nuevo en unos minutos." : undefined}
    >
      <DigitalOrdersManager orders={data ?? []} />
    </AdminPage>
  );
}
