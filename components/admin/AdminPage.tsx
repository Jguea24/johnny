import type { ReactNode } from "react";

export default function AdminPage({
  title,
  description,
  error,
  children,
}: {
  title: string;
  description?: string;
  error?: string;
  children?: ReactNode;
}) {
  return (
    <main>
      <header className="mb-6">
        <h1 className="text-2xl font-semibold text-slate-900">{title}</h1>
        {description ? <p className="mt-1 max-w-3xl text-sm leading-6 text-slate-600">{description}</p> : null}
      </header>
      {error ? <p className="notice notice-error" role="alert">{error}</p> : children}
    </main>
  );
}

export function AdminPageSkeleton() {
  return (
    <div aria-busy="true" aria-label="Cargando" className="space-y-4">
      <div className="h-8 w-48 rounded-lg bg-slate-200" />
      <div className="h-24 rounded-xl bg-slate-200/70" />
      <div className="h-72 rounded-xl bg-slate-200/70" />
    </div>
  );
}
