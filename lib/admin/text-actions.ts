"use server";

import { updateTag } from "next/cache";
import { requireAdmin } from "@/lib/auth/identity";
import { defaultTexts, maxTextLength } from "@/lib/site-texts";

export type TextActionState = { error?: string; success?: string };

export async function saveTextsAction(_state: TextActionState, formData: FormData): Promise<TextActionState> {
  const { supabase } = await requireAdmin();

  const rows = [];
  for (const id of Object.keys(defaultTexts)) {
    const entry = formData.get(id);
    if (typeof entry !== "string") continue;
    const value = entry.trim();
    if (value.length > maxTextLength) return { error: `Cada texto admite hasta ${maxTextLength} caracteres.` };
    if (id === "whatsapp_phone" && value && !/^\+?(\d[ -]?){8,15}$/.test(value)) {
      return { error: "Escribe el número de WhatsApp con código de país, por ejemplo 593999999999." };
    }
    rows.push({ key: `text.${id}`, value });
  }
  if (!rows.length) return { error: "No hay textos para guardar." };

  const { error } = await supabase.from("site_settings").upsert(rows);
  if (error) {
    console.error(`Unable to save site texts. Supabase code: ${error.code}.`);
    return {
      error: error.code === "42501"
        ? "La base de datos todavía no acepta textos. Aplica la migración pendiente con: npx supabase db push --remote"
        : "No se pudieron guardar los textos. Inténtalo de nuevo.",
    };
  }
  updateTag("public-site-settings");
  return { success: "Textos guardados. Ya se ven en el sitio." };
}
