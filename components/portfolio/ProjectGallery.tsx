"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import ProjectImage from "@/components/portfolio/ProjectImage";
import Icon from "@/components/ui/Icon";

const controlClass = "inline-flex size-11 items-center justify-center rounded-lg text-white transition-colors hover:bg-white/15";

export default function ProjectGallery({ images }: { images: { id: string; src: string; alt: string }[] }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);
  const image = images[index];

  function move(step: number) {
    setIndex((current) => (current + step + images.length) % images.length);
  }

  return (
    <>
      <ul className="mt-6 grid gap-4 sm:grid-cols-2">
        {images.map((item, position) => (
          <li key={item.id} className="reveal">
            <button
              type="button"
              aria-label={`Ampliar: ${item.alt}`}
              onClick={() => {
                setIndex(position);
                dialogRef.current?.showModal();
              }}
              className="zoom relative block aspect-video w-full cursor-zoom-in overflow-hidden rounded-xl border border-slate-200"
            >
              <ProjectImage src={item.src} alt="" sizes="(max-width: 640px) 100vw, 50vw" />
            </button>
          </li>
        ))}
      </ul>
      <dialog
        ref={dialogRef}
        aria-label="Galería"
        className="m-auto w-full max-w-6xl bg-transparent p-4 backdrop:bg-ink/95"
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft") move(-1);
          if (event.key === "ArrowRight") move(1);
        }}
      >
        <div className="flex items-center text-white">
          <p className="mr-auto min-w-0 text-sm" aria-live="polite">{image.alt}</p>
          {images.length > 1 ? (
            <>
              <button type="button" aria-label="Imagen anterior" onClick={() => move(-1)} className={controlClass}>
                <Icon name="arrow" className="size-5 rotate-180" />
              </button>
              <button type="button" aria-label="Imagen siguiente" onClick={() => move(1)} className={controlClass}>
                <Icon name="arrow" className="size-5" />
              </button>
            </>
          ) : null}
          <button type="button" aria-label="Cerrar" onClick={() => dialogRef.current?.close()} className={controlClass}>
            <Icon name="close" className="size-5" />
          </button>
        </div>
        <div className="relative mt-2 h-[75dvh]">
          <Image key={image.id} src={image.src} alt={image.alt} fill unoptimized sizes="100vw" className="object-contain transition-opacity duration-300 starting:opacity-0" />
        </div>
      </dialog>
    </>
  );
}
