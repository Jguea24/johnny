import { Suspense, type ReactNode } from "react";
import BookingLink from "@/components/layout/BookingLink";
import Footer from "@/components/layout/Footer";
import Header, { HeaderView } from "@/components/layout/Header";
import { getPublicSiteSettings } from "@/lib/site-settings";

export default async function SiteLayout({ children }: { children: ReactNode }) {
  const settings = await getPublicSiteSettings();

  return (
    <>
      <a href="#contenido" className="button-primary fixed left-4 top-2 z-[60] -translate-y-20 focus:translate-y-0">
        Saltar al contenido
      </a>
      {/* The current path is only known on request in some pages. */}
      <Suspense fallback={<HeaderView siteTitle={settings.title} bookingLink={<BookingLink />} />}>
        <Header siteTitle={settings.title} bookingLink={<BookingLink />} />
      </Suspense>
      <div id="contenido" tabIndex={-1} className="outline-none">{children}</div>
      <Footer settings={settings} />
    </>
  );
}
