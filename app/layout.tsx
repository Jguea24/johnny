import type { Metadata } from "next";
import { Archivo, Inter } from "next/font/google";
import { Suspense } from "react";
import type { ReactNode } from "react";
import type { Viewport } from "next";
import { getPublicSiteSettings, getSiteTexts } from "@/lib/site-settings";
import { getConfiguredSiteUrl } from "@/lib/site-url";
import PwaControls from "@/components/pwa/PwaControls";
import WhatsAppButton from "@/components/contact/WhatsAppButton";
import TextsProvider from "@/components/texts/TextsProvider";
import ThemeProvider from "@/components/theme/ThemeProvider";
import AppSplash from "@/components/splash/AppSplash";
import "./globals.css";
import "./motion.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const archivo = Archivo({ subsets: ["latin"], variable: "--font-archivo" });

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#151f2f" },
  ],
};

export async function generateMetadata(): Promise<Metadata> {
  const [settings, texts] = await Promise.all([getPublicSiteSettings(), getSiteTexts()]);
  return {
    title: {
      default: `${settings.title} | ${texts.seo_home}`,
      template: `%s | ${settings.title}`,
    },
    description: settings.description,
    manifest: "/manifest.webmanifest",
    icons: {
      icon: [
        { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
        { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      ],
      apple: [
        {
          url: "/icons/apple-touch-icon.png",
          sizes: "180x180",
          type: "image/png",
        },
      ],
    },
    appleWebApp: {
      capable: true,
      title: "Johnny",
      statusBarStyle: "default",
    },
    metadataBase: getConfiguredSiteUrl(),
    openGraph: {
      type: "website",
      locale: "es_EC",
      siteName: settings.title,
    },
    keywords: [
      "desarrollo web",
      "soluciones tecnológicas",
      "seguridad informática",
      "soporte técnico",
      "software",
      "tecnología",
    ],
  };
}

export default async function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <html lang="es" data-scroll-behavior="smooth" className={`${inter.variable} ${archivo.variable}`} suppressHydrationWarning>
      <body className="min-h-screen">
        <ThemeProvider>
          <TextsProvider texts={await getSiteTexts()}>
            <AppSplash />
            {children}
            <PwaControls />
            <Suspense fallback={null}>
              <WhatsAppButton />
            </Suspense>
          </TextsProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
