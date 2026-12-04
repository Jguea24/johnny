import type { Metadata } from "next";
import { getSiteTexts } from "@/lib/site-settings";
import Link from "next/link";
import { Suspense } from "react";
import { getAuthenticatedUserId } from "@/lib/auth/identity";
import { createClient } from "@/lib/supabase/server";
import {
  formatRequestDate,
  requestStatusLabels,
} from "@/lib/requests";

export const metadata: Metadata = {
  title: "Mis solicitudes",
  description: "Consulta el estado de tus solicitudes de servicio.",
};

async function RequestsContent() {
  const userId = await getAuthenticatedUserId();
  const supabase = await createClient();
  const { data: requests, error } = await supabase
    .from("service_requests")
    .select("id,service_id,name,description,budget,status,created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(100);
  const texts = await getSiteTexts();

  return (
    <main className="min-h-screen bg-white px-4 py-12 text-ink sm:px-6 sm:py-16">
      <div className="mx-auto max-w-5xl">
        <Link href="/perfil" className="text-sm text-blue-700 hover:text-blue-900">
          ← Mi perfil
        </Link>
        <p className="mt-8 text-sm font-semibold text-blue-700">
          Cuenta
        </p>
        <h1 className="mt-2 text-3xl font-semibold sm:text-4xl">{texts.requests_title}</h1>
        <p className="mt-3 text-slate-600">
          {texts.requests_text}
        </p>
        {error ? (
          <p className="mt-8 rounded-2xl border border-rose-200 bg-rose-50 p-6 text-rose-800" role="alert">
            No fue posible cargar tus solicitudes. Revisa que
            service_requests_read_own_or_admin permita consultar filas con
            user_id igual a tu usuario.
          </p>
        ) : requests.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-slate-200 bg-slate-50 p-8 text-center">
            <p className="text-lg font-semibold">{texts.requests_empty_title}</p>
            <p className="mt-2 text-slate-600">
              {texts.requests_empty_text}
            </p>
            <Link
              href="/servicios"
              className="mt-5 inline-flex min-h-11 items-center rounded-xl bg-blue-600 px-5 font-semibold text-white hover:bg-blue-700"
            >
              Ver servicios
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid gap-4">
            {requests.map((request) => (
              <article
                key={request.id}
                className="rounded-2xl border border-slate-200 bg-slate-50 p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-xs text-slate-500">
                      Solicitud · {formatRequestDate(request.created_at)}
                    </p>
                    <p className="mt-2 whitespace-pre-line break-words text-lg font-semibold text-ink">
                      {request.description}
                    </p>
                  </div>
                  <span className="rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-sm font-medium text-blue-700">
                    {requestStatusLabels[request.status]}
                  </span>
                </div>
                {request.budget !== null ? (
                  <p className="mt-3 text-sm text-slate-600">
                    Presupuesto indicado:{" "}
                    {request.budget.toLocaleString("es", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </p>
                ) : null}
                <Link
                  href={`/mis-solicitudes/${request.id}`}
                  className="mt-5 inline-flex min-h-10 items-center font-semibold text-blue-700 hover:text-blue-900"
                >
                  Ver solicitud <span className="ml-2" aria-hidden="true">→</span>
                </Link>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

export default function MyRequestsPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-white px-6 py-24 text-center text-slate-700" aria-busy="true">
          Cargando solicitudes…
        </main>
      }
    >
      <RequestsContent />
    </Suspense>
  );
}
