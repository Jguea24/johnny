"use client";

import Image from "next/image";
import { useState, type ReactNode } from "react";
import Icon, { type IconName } from "@/components/ui/Icon";
import StatusBadge from "@/components/ui/StatusBadge";

export function RecordGrid({ children }: { children: ReactNode }) {
  return <ul className="grid grid-flow-row-dense gap-4 lg:grid-cols-2 lg:gap-5">{children}</ul>;
}

/** Placed directly in a card footer, it widens the card to the whole row while open. */
export function EditPanel({
  id,
  label = "Editar",
  children,
}: {
  id?: string;
  label?: string;
  children: ReactNode;
}) {
  return (
    <details id={id} className="min-w-0 open:w-full">
      <summary className="button-edit">
        <Icon name="edit" />
        {label}
      </summary>
      <div className="py-5">{children}</div>
    </details>
  );
}

export function SearchField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="relative block w-full sm:max-w-md">
      <span className="sr-only">{label}</span>
      <Icon name="search" className="pointer-events-none absolute left-3.5 top-3 size-5 text-slate-600" />
      <input
        type="search"
        placeholder="Buscar…"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="field-control pl-11"
      />
    </label>
  );
}

export default function RecordCard({
  icon,
  image,
  title,
  status,
  statusLabel,
  children,
  footer,
}: {
  icon: IconName;
  image?: string | null;
  title: string;
  status?: string;
  statusLabel?: string;
  children?: ReactNode;
  footer?: ReactNode;
}) {
  const [failedImage, setFailedImage] = useState("");

  return (
    <li className="record-card">
      <div className="flex flex-1 gap-4 p-5">
        <div className="relative grid size-14 shrink-0 place-items-center overflow-hidden rounded-xl bg-blue-100 text-blue-600 sm:size-16">
          {image && image !== failedImage ? (
            <Image src={image} alt="" fill unoptimized sizes="64px" className="object-cover" onError={() => setFailedImage(image)} />
          ) : (
            <Icon name={icon} className="size-8" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2 sm:flex-nowrap">
            <h3 className="min-w-0 break-words font-semibold text-slate-950">{title}</h3>
            {status ? <StatusBadge status={status}>{statusLabel ?? status}</StatusBadge> : null}
          </div>
          <div className="mt-2 whitespace-pre-line break-words text-sm leading-6 text-slate-600">{children}</div>
        </div>
      </div>
      {footer ? (
        <footer className="mx-5 flex flex-wrap items-start justify-between gap-2 border-t border-slate-200 py-4">{footer}</footer>
      ) : null}
    </li>
  );
}
