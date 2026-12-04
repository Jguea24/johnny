import { Suspense } from "react";
import About from "@/components/sections/About";
import NextSlots from "@/components/sections/NextSlots";
import Benefits from "@/components/sections/Benefits";
import Contact from "@/components/sections/Contact";
import Hero from "@/components/sections/Hero";
import Projects from "@/components/sections/Projects";
import Services from "@/components/sections/Services";
import Testimonials from "@/components/sections/Testimonials";
import { HeroSkeleton } from "@/components/ui/Skeleton";
import { PageTransition } from "@/components/animations/Transitions";
import { getPublicHeroCarousel } from "@/lib/hero-carousel";

async function PublicHero() {
  return <Hero carousel={await getPublicHeroCarousel()} />;
}

export default function Home() {
  return (
    <PageTransition>
      <main>
        {/* WhatsAppButton looks for this id on load, before the carousel arrives. */}
        <div id="inicio" className="bg-sky-100">
          <Suspense fallback={<HeroSkeleton />}>
            <PublicHero />
          </Suspense>
        </div>
        <Suspense fallback={<div className="min-h-screen" aria-busy="true" />}>
          <Services />
          <Benefits />
          <NextSlots />
          <Projects />
          <About />
          <Testimonials />
        </Suspense>
        <Contact />
      </main>
    </PageTransition>
  );
}
