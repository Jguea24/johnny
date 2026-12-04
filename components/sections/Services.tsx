import Link from "next/link";
import Icon, { serviceIcon } from "@/components/ui/Icon";
import { getPublicServices } from "@/lib/portfolio";
import { formatUsd } from "@/lib/price";
import { getSiteTexts } from "@/lib/site-settings";

export default async function Services() {
  const [services, texts] = await Promise.all([getPublicServices(), getSiteTexts()]);

  return (
    <section id="servicios" className="bg-blue-700">
      <div className="page-container section-space grid gap-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-16">
        <div className="reveal-left self-start lg:sticky lg:top-28">
          <h2 className="section-title text-white">{texts.services_title}</h2>
          <p className="mt-4 max-w-md text-lg leading-8 text-blue-100">
            {texts.services_text}
          </p>
          <Link href="/servicios" className="text-link mt-4 text-white hover:text-white">
            {texts.services_all} <Icon name="arrow" className="arrow size-[18px]" />
          </Link>
        </div>

        {services.data.length ? (
          <ul className="grid gap-4 sm:grid-cols-2 sm:gap-6">
            {services.data.map((service) => (
              <li key={service.id} className="surface-card reveal lift relative flex flex-col p-6">
                <span className="grid size-12 place-items-center rounded-xl bg-blue-50 text-blue-700">
                  <Icon name={serviceIcon(service.title)} className="size-6" />
                </span>
                <h3 className="mt-5 font-display text-xl font-semibold leading-snug text-ink">
                  <Link href={`/servicios/${encodeURIComponent(service.slug)}`} className="after:absolute after:inset-0">
                    {service.title}
                  </Link>
                </h3>
                <p className="mb-5 mt-2 leading-7 text-slate-600">{service.short_description}</p>
                <p className="mt-auto flex items-center justify-between text-sm font-medium tabular-nums text-slate-800">
                  {service.price !== null ? `${texts.price_from} ${formatUsd(service.price)}` : texts.details}
                  <Icon name="arrow" className="arrow size-5 text-blue-700" />
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="self-center text-white">
            {services.status === "ready"
              ? "Estamos preparando la lista. Escríbenos y cuéntanos qué necesitas."
              : "No pudimos cargar los servicios. Inténtalo de nuevo en unos minutos."}
          </p>
        )}
      </div>
    </section>
  );
}
