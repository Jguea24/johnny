import type { Metadata } from "next";
import AdminPage from "@/components/admin/AdminPage";
import { requireAdmin } from "@/lib/auth/identity";
import { defaultHeroCarouselSettings } from "@/lib/hero-carousel";
import HeroCarouselManager, {
  type AdminHeroSlide,
} from "@/components/admin/HeroCarouselManager";

export const metadata: Metadata = {
  title: "Carrusel",
};

export default async function AdminCarouselPage() {
  const { supabase } = await requireAdmin();
  const [slidesResult, settingsResult] = await Promise.all([
    supabase
      .from("hero_slides")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true })
      .order("id", { ascending: true }),
    supabase
      .from("hero_carousel_settings")
      .select("*")
      .eq("id", 1)
      .maybeSingle(),
  ]);

  if (slidesResult.error || settingsResult.error || !settingsResult.data) {
    console.error(
      `Unable to load admin carousel. Supabase code: ${
        slidesResult.error?.code ?? settingsResult.error?.code ?? "NO_SETTINGS"
      }`,
    );
    return <AdminPage title="Carrusel" error="No se pudo cargar esta sección. Inténtalo de nuevo en unos minutos." />;
  }

  const slides: AdminHeroSlide[] = slidesResult.data.map((slide) => ({
    ...slide,
    media_url: supabase.storage
      .from("site-media")
      .getPublicUrl(slide.media_path).data.publicUrl,
    poster_url: slide.poster_path
      ? supabase.storage
          .from("site-media")
          .getPublicUrl(slide.poster_path).data.publicUrl
      : null,
  }));

  return (
    <AdminPage title="Carrusel" description="Las diapositivas activas se muestran en la portada.">
      <HeroCarouselManager
        slides={slides}
        settings={settingsResult.data ?? defaultHeroCarouselSettings}
      />
    </AdminPage>
  );
}
