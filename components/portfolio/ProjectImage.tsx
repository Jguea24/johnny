"use client";

import Image from "next/image";
import { useState } from "react";
import Icon from "@/components/ui/Icon";

export default function ProjectImage({
  src,
  alt,
  sizes,
}: {
  src: string | null | undefined;
  alt: string;
  sizes: string;
}) {
  const [failed, setFailed] = useState(false);
  const usableSrc = src?.trim();

  return (
    <div className="absolute inset-0 flex items-center justify-center bg-slate-100 text-slate-400">
      {usableSrc && !failed ? (
        <Image
          src={usableSrc}
          alt={alt}
          fill
          unoptimized
          sizes={sizes}
          className="object-cover"
          onError={() => setFailed(true)}
        />
      ) : (
        <Icon name="projects" className="size-10" />
      )}
    </div>
  );
}
