import type { Metadata } from "next";
import AdminPage from "@/components/admin/AdminPage";
import TextsForm from "@/components/admin/TextsForm";
import { requireAdmin } from "@/lib/auth/identity";
import { getSiteTexts } from "@/lib/site-settings";
import { maxTextLength, textGroups, type TextId } from "@/lib/site-texts";

export const metadata: Metadata = { title: "Textos" };

export default async function AdminTextsPage() {
  await requireAdmin();
  const texts = await getSiteTexts();

  return (
    <AdminPage
      title="Textos"
      description="Cambia los textos del sitio. Si dejas un campo vacío, vuelve el texto original."
    >
      <div className="space-y-4">
        {Object.entries(textGroups).map(([title, group]) => (
          <TextsForm
            key={title}
            title={title}
            maxLength={maxTextLength}
            fields={Object.entries(group).map(([id, [label, original]]) => ({
              id,
              label,
              original,
              value: texts[id as TextId],
            }))}
          />
        ))}
      </div>
    </AdminPage>
  );
}
