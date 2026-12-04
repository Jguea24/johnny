import type { ReactNode } from "react";

/** Keeps long creation forms closed until they are needed, so records stay in view. */
export default function CreatePanel({ label, children }: { label: string; children: ReactNode }) {
  return (
    <details className="group">
      <summary className="button-primary w-fit cursor-pointer list-none group-open:hidden [&::-webkit-details-marker]:hidden">
        {label}
      </summary>
      <div className="surface-card p-5 sm:p-6">
        <h2 className="mb-5 text-lg font-semibold text-slate-900">{label}</h2>
        {children}
      </div>
    </details>
  );
}
