"use client";

import Image from "next/image";
import Link from "next/link";
import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
} from "react";
import { useTexts } from "@/components/texts/TextsProvider";
import Icon from "@/components/ui/Icon";
import type { PublicHeroCarousel, PublicHeroSlide } from "@/lib/hero-carousel";

const fallbackSlides: PublicHeroSlide[] = [
  {
    id: "fallback-existing-hero",
    title: "Desarrollo web, soporte técnico y seguridad informática",
    description:
      "Soluciones tecnológicas para personas, emprendimientos, empresas e instituciones.",
    media_type: "image",
    alt_text: "",
    cta_text: "Solicitar un servicio",
    cta_url: "/#contacto",
    sort_order: 0,
    media_url: "",
    poster_url: null,
  },
];

const fallbackSettings = {
  autoplay_enabled: true,
  autoplay_interval_ms: 3000,
  show_arrows: true,
  show_indicators: true,
};

const controlClass =
  "inline-flex size-11 items-center justify-center rounded-lg text-slate-700 transition-colors hover:bg-white hover:text-ink";

type NetworkInformation = EventTarget & { saveData?: boolean };

function subscribeToMotionPreference(onChange: () => void) {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function getMotionPreference() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function subscribeToVisibility(onChange: () => void) {
  document.addEventListener("visibilitychange", onChange);
  return () => document.removeEventListener("visibilitychange", onChange);
}

function getDocumentVisibility() {
  return document.visibilityState === "visible";
}

function getNetworkInformation() {
  return (navigator as Navigator & { connection?: NetworkInformation })
    .connection;
}

function subscribeToSaveData(onChange: () => void) {
  const connection = getNetworkInformation();
  connection?.addEventListener("change", onChange);
  return () => connection?.removeEventListener("change", onChange);
}

function getSaveDataPreference() {
  return getNetworkInformation()?.saveData === true;
}

/** Shown when a slide has no usable image or video. */
function SlideArtwork() {
  return (
    <div className="grid h-full place-items-center bg-ink">
      <Image src="/icons/johnny-mark.svg" alt="" width={144} height={144} unoptimized />
    </div>
  );
}

function SlideMedia({
  slide,
  canAutoplay,
  onPlaybackPaused,
  onMediaError,
}: {
  slide: PublicHeroSlide;
  canAutoplay: boolean;
  onPlaybackPaused: () => void;
  onMediaError: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const carouselPausedVideo = useRef(false);
  const [videoReady, setVideoReady] = useState(false);
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (!canAutoplay) {
      if (!video.paused) {
        carouselPausedVideo.current = true;
        video.pause();
      }
      return;
    }
    void video.play().catch(onPlaybackPaused);
  }, [canAutoplay, onPlaybackPaused]);

  if (slide.media_type === "image") {
    return (
      <Image
        src={slide.media_url}
        alt={slide.alt_text ?? ""}
        fill
        unoptimized
        sizes="(max-width: 1024px) 100vw, 52vw"
        onError={onMediaError}
        className="parallax object-cover"
      />
    );
  }

  return (
    <>
      {!videoReady && slide.poster_url ? (
        <Image
          src={slide.poster_url}
          alt=""
          fill
          unoptimized
          aria-hidden="true"
          className="object-cover"
        />
      ) : null}
      {!videoReady && !slide.poster_url ? (
        <div className="absolute inset-0">
          <SlideArtwork />
        </div>
      ) : null}
      <video
        ref={videoRef}
        key={slide.id}
        controls
        autoPlay={canAutoplay}
        muted
        loop
        playsInline
        preload="metadata"
        poster={slide.poster_url ?? undefined}
        onCanPlay={() => setVideoReady(true)}
        onPause={() => {
          if (carouselPausedVideo.current) {
            carouselPausedVideo.current = false;
          } else if (canAutoplay) {
            onPlaybackPaused();
          }
        }}
        onError={onMediaError}
        className={`relative h-full w-full object-cover transition-opacity motion-reduce:transition-none ${
          videoReady ? "opacity-100" : "opacity-0"
        }`}
      >
        <source
          src={slide.media_url}
          type={
            slide.media_url.toLowerCase().endsWith(".webm")
              ? "video/webm"
              : "video/mp4"
          }
        />
        Tu navegador no puede reproducir este video.
      </video>
    </>
  );
}

export default function Hero({
  carousel,
}: {
  carousel?: PublicHeroCarousel | null;
}) {
  const texts = useTexts();
  const hasPublishedSlides =
    carousel?.status === "ready" && carousel.slides.length > 0;
  const slides = hasPublishedSlides ? carousel.slides : fallbackSlides;
  const settings = carousel?.settings ?? fallbackSettings;
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [pointerInside, setPointerInside] = useState(false);
  const [focusInside, setFocusInside] = useState(false);
  const reducedMotion = useSyncExternalStore(
    subscribeToMotionPreference,
    getMotionPreference,
    () => false,
  );
  const documentVisible = useSyncExternalStore(
    subscribeToVisibility,
    getDocumentVisibility,
    () => true,
  );
  const saveData = useSyncExternalStore(
    subscribeToSaveData,
    getSaveDataPreference,
    () => false,
  );
  const [failedMediaIds, setFailedMediaIds] = useState<string[]>([]);
  const activeIndex = selectedIndex % slides.length;
  const hasSeveral = slides.length > 1;
  const intervalMs = Math.max(3000, settings.autoplay_interval_ms);

  const canAutoplay =
    settings.autoplay_enabled &&
    hasSeveral &&
    !userPaused &&
    !pointerInside &&
    !focusInside &&
    !reducedMotion &&
    documentVisible;

  useEffect(() => {
    if (!canAutoplay) return;
    const intervalId = window.setInterval(() => {
      setSelectedIndex(
        (index) => ((index % slides.length) + 1) % slides.length,
      );
    }, intervalMs);
    return () => window.clearInterval(intervalId);
  }, [canAutoplay, intervalMs, slides.length]);

  function showSlide(index: number) {
    setSelectedIndex((index + slides.length) % slides.length);
    setUserPaused(true);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (
      event.target instanceof HTMLElement &&
      event.target.closest(
        "a, button, input, select, textarea, video, [contenteditable='true']",
      )
    ) {
      return;
    }
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      showSlide(activeIndex - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      showSlide(activeIndex + 1);
    } else if (event.key === "Home") {
      event.preventDefault();
      showSlide(0);
    } else if (event.key === "End") {
      event.preventDefault();
      showSlide(slides.length - 1);
    }
  }

  return (
    <section
      aria-label="Presentación de soluciones tecnológicas"
      aria-roledescription="carrusel"
      onPointerEnter={() => setPointerInside(true)}
      onPointerLeave={() => setPointerInside(false)}
      onFocusCapture={() => setFocusInside(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setFocusInside(false);
        }
      }}
      onKeyDown={handleKeyDown}
    >
      <div className="page-container flex flex-col justify-center gap-8 py-8 sm:py-12 lg:min-h-[min(calc(100svh-4rem),43rem)]">
        <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-12">
          <div className="grid min-w-0" aria-live={canAutoplay ? "off" : "polite"}>
            {slides.map((slide, index) => {
              const Heading = index === 0 ? "h1" : "h2";
              return (
                <article
                  key={slide.id}
                  aria-roledescription="diapositiva"
                  aria-label={`${index + 1} de ${slides.length}`}
                  inert={index !== activeIndex}
                  className={`col-start-1 row-start-1 min-w-0 self-center ${index === activeIndex ? "slide-text" : "invisible"}`}
                >
                  <Heading className="text-[2.25rem] font-semibold leading-[1.08] sm:text-5xl xl:text-6xl">{slide.title}</Heading>
                  <p className="mt-5 max-w-xl text-lg leading-8 text-slate-700">{slide.description}</p>
                  <div className="mt-8 flex flex-wrap gap-3">
                    {slide.cta_text && slide.cta_url ? (
                      slide.cta_url.startsWith("/") ? (
                        <Link href={slide.cta_url} className="button-primary min-h-12 px-5 text-base">{slide.cta_text}</Link>
                      ) : (
                        <a href={slide.cta_url} target="_blank" rel="noreferrer" className="button-primary min-h-12 px-5 text-base">
                          {slide.cta_text} <Icon name="external" />
                        </a>
                      )
                    ) : null}
                    <Link href="/citas" className="button-secondary min-h-12 px-5 text-base max-sm:hidden">{texts.book}</Link>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="relative aspect-[4/3] min-w-0 overflow-clip rounded-2xl bg-slate-100">
            {slides.map((slide, index) => {
              const active = index === activeIndex;
              const isVideo = slide.media_type === "video";
              // Images stay mounted so the next one is ready to fade in.
              if (!active && (isVideo || saveData)) return null;
              return (
                <div
                  key={slide.id}
                  inert={!active}
                  className={`absolute inset-0 transition-[opacity,scale] duration-700 ease-out starting:opacity-0 ${active ? "" : "scale-105 opacity-0"}`}
                >
                  {!slide.media_url || failedMediaIds.includes(slide.id) || (saveData && isVideo) ? (
                    <SlideArtwork />
                  ) : (
                    <SlideMedia
                      slide={slide}
                      canAutoplay={active && canAutoplay && !saveData}
                      onPlaybackPaused={() => setUserPaused(true)}
                      onMediaError={() => setFailedMediaIds((ids) => [...ids, slide.id])}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {hasSeveral ? (
          <div className="flex items-start gap-4">
            {settings.show_indicators ? (
              <div className="grid min-w-0 flex-1 auto-cols-fr grid-flow-col gap-2 sm:gap-4" role="group" aria-label="Elegir diapositiva">
                {slides.map((slide, index) => (
                  <button
                    key={slide.id}
                    type="button"
                    aria-current={index === activeIndex ? "true" : undefined}
                    onClick={() => showSlide(index)}
                    className="group flex min-h-11 flex-col justify-center text-left text-sm font-medium leading-5 text-slate-700 hover:text-ink aria-[current]:text-ink md:justify-start"
                  >
                    <span className="h-[3px] w-full bg-sky-300 group-hover:bg-sky-400">
                      {index === activeIndex ? (
                        <span
                          className={`block h-full bg-blue-700 dark:bg-cyan-400 ${canAutoplay ? "slide-progress" : ""}`}
                          style={{ animationDuration: `${intervalMs}ms` }}
                        />
                      ) : null}
                    </span>
                    <span className="mt-3 line-clamp-2 max-md:sr-only">{slide.title}</span>
                  </button>
                ))}
              </div>
            ) : null}
            <div className="ml-auto flex">
              {settings.autoplay_enabled ? (
                <button
                  type="button"
                  aria-label={userPaused ? "Reanudar reproducción" : "Pausar reproducción"}
                  onClick={() => setUserPaused((paused) => !paused)}
                  className={controlClass}
                >
                  <Icon name={userPaused ? "play" : "pause"} className="size-5" />
                </button>
              ) : null}
              {settings.show_arrows ? (
                <>
                  <button type="button" aria-label="Diapositiva anterior" onClick={() => showSlide(activeIndex - 1)} className={controlClass}>
                    <Icon name="arrow" className="size-5 rotate-180" />
                  </button>
                  <button type="button" aria-label="Diapositiva siguiente" onClick={() => showSlide(activeIndex + 1)} className={controlClass}>
                    <Icon name="arrow" className="size-5" />
                  </button>
                </>
              ) : null}
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
