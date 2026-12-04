"use client";

import { useTexts } from "@/components/texts/TextsProvider";
import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import CatalogFilters from "@/components/catalog/CatalogFilters";
import Icon, { serviceIcon } from "@/components/ui/Icon";
import { WhatsAppLink } from "@/components/contact/WhatsAppButton";
import { formatUsd } from "@/lib/price";
import type { PublicCategory, PublicListing, PublicService } from "@/lib/portfolio";

export default function ServiceCatalog({
  services,
  categories,
}: {
  services: PublicListing<PublicService>;
  categories: PublicCategory[];
}) {
  const texts = useTexts();
  const [categoryId, setCategoryId] = useState("");
  const [query, setQuery] = useState("");
  const visibleServices = useMemo(() => {
    if (services.status !== "ready") return [];
    const normalizedQuery = query.trim().toLocaleLowerCase("es");
    return services.data.filter((service) => {
      const matchesCategory = !categoryId || service.category_id === categoryId;
      const matchesQuery =
        !normalizedQuery ||
        `${service.title} ${service.short_description} ${service.description}`
          .toLocaleLowerCase("es")
          .includes(normalizedQuery);
      return matchesCategory && matchesQuery;
    });
  }, [categoryId, query, services]);
  const categoryNames = new Map(
    categories.map((category) => [category.id, category.name]),
  );

  return (
    <>
      {services.status === "ready" && services.data.length > 0 ? (
        <>
          <CatalogFilters
            categories={categories}
            categoryId={categoryId}
            query={query}
            onCategoryChange={setCategoryId}
            onQueryChange={setQuery}
          />
          {visibleServices.length > 0 ? (
            <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {visibleServices.map((service) => (
                <article
                  key={service.id}
                  className="surface-card reveal lift flex flex-col overflow-hidden"
                >
                  <div className="relative flex aspect-[16/9] w-full items-center justify-center overflow-hidden bg-slate-100 text-6xl text-blue-700">
                    {service.image_url ? (
                      <div className="relative h-full w-full">
                        <Image
                          src={service.image_url}
                          alt={service.title}
                          fill
                          unoptimized
                          sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          className="object-cover"
                        />
                      </div>
                    ) : (
                      <Icon name={serviceIcon(service.title)} className="size-12" />
                    )}
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                  {service.category_id && categoryNames.has(service.category_id) ? (
                    <p className="text-sm font-medium text-blue-700">
                      {categoryNames.get(service.category_id)}
                    </p>
                  ) : null}
                  <h2 className="mt-2 text-xl font-semibold text-ink">
                    {service.title}
                  </h2>
                  <p className="mt-3 leading-7 text-slate-600">
                    {service.short_description}
                  </p>
                  {service.price !== null ? (
                    <p className="mt-4 text-sm font-semibold text-slate-700">
                      {service.service_kind === "DIGITAL" ? "Precio" : texts.price_from}{" "}
                      {formatUsd(service.price)}
                    </p>
                  ) : null}
                  <Link
                    href={`/servicios/${encodeURIComponent(service.slug)}`}
                    className="mt-auto inline-flex min-h-12 items-center gap-1.5 pt-5 font-semibold text-blue-700 hover:text-blue-900"
                  >
                    {texts.details} <span aria-hidden="true">→</span>
                  </Link>
                  <Link
                    href={`/servicios/${encodeURIComponent(service.slug)}#solicitar`}
                    className="mt-2 inline-flex min-h-11 items-center font-semibold text-blue-700 hover:text-blue-900"
                  >
                    {texts.service_request}
                  </Link>
                  <WhatsAppLink
                    className="mt-2 inline-flex min-h-11 items-center gap-2 font-semibold text-emerald-700 hover:text-emerald-900"
                    message={`Hola Johnny, quisiera consultar sobre el servicio: ${service.title}.`}
                    pagePath={`/servicios/${encodeURIComponent(service.slug)}`}
                    label={texts.whatsapp_ask}
                  />
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <p
              className="mt-8 rounded-2xl border border-slate-200 bg-slate-50 p-8 text-center text-slate-700"
              role="status"
            >
              No hay servicios que coincidan con esos filtros. Prueba otra
              categoría o término de búsqueda.
            </p>
          )}
        </>
      ) : (
        <div
          className="mt-10 rounded-2xl border border-slate-200 bg-slate-50 p-8 text-center"
          role={services.status === "error" ? "alert" : "status"}
        >
          <h2 className="text-lg font-semibold text-ink">
            {services.status === "error"
              ? "No fue posible cargar los servicios."
              : services.status === "unconfigured"
                ? "El catálogo no está configurado."
                : "Aún no hay servicios publicados."}
          </h2>
          <p className="mt-2 text-slate-600">
            {services.status === "ready"
              ? "Los servicios estarán disponibles aquí cuando se publiquen."
              : services.message ?? "Inténtalo de nuevo más tarde."}
          </p>
        </div>
      )}
    </>
  );
}
