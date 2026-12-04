import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublicCategories, getPublicService } from "@/lib/portfolio";
import { formatUsd } from "@/lib/price";
import { DetailSkeleton } from "@/components/ui/Skeleton";
import { LoadingTransition, PageTransition } from "@/components/animations/Transitions";
import { getSiteTexts } from "@/lib/site-settings";
import { isValidSlug } from "@/lib/slug";
import ServiceRequestForm from "@/components/requests/ServiceRequestForm";
import DigitalOrderForm from "@/components/catalog/DigitalOrderForm";
import { WhatsAppLink } from "@/components/contact/WhatsAppButton";
import { getContactFormAvailability } from "@/lib/contact/server";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  if (!isValidSlug(slug)) return { title: "Servicio no encontrado" };
  const result = await getPublicService(slug);
  if (result.status !== "ready") return { title: "Servicio no encontrado" };
  return {
    title: result.data.title,
    description: result.data.short_description,
  };
}

async function ServiceDetailContent({ params }: PageProps) {
  const texts = await getSiteTexts();
  const { slug } = await params;
  if (!isValidSlug(slug)) notFound();
  const result = await getPublicService(slug);
  if (result.status === "not-found") notFound();
  if (result.status !== "ready") {
    return (
      <main className="min-h-screen bg-transparent px-4 py-16 text-ink sm:px-6 sm:py-24">
        <div className="surface-card mx-auto max-w-3xl p-5 sm:p-8">
          <h1 className="text-2xl font-semibold">Servicio no disponible</h1>
          <p className="mt-3 text-slate-700" role="alert">
            No fue posible consultar este servicio en este momento. Inténtalo
            más tarde.
          </p>
          <Link
            href="/servicios"
            className="mt-6 inline-flex min-h-11 items-center font-semibold text-blue-700 hover:text-blue-900"
          >
            ← Volver a servicios
          </Link>
        </div>
      </main>
    );
  }

  const service = result.data;
  const [categories] = await Promise.all([getPublicCategories("SERVICE")]);
  const category = categories.find((item) => item.id === service.category_id);
  const isDigital = service.service_kind === "DIGITAL";
  const isSubscription = isDigital && service.license_type === "SUBSCRIPTION";
  const orderAvailability = isDigital ? getContactFormAvailability() : null;
  const durationValue = service.duration_value ?? 0;
  const durationUnitLabels: Record<string, [string, string]> = {
    DAY: ["día", "días"],
    MONTH: ["mes", "meses"],
    YEAR: ["año", "años"],
  };
  const [durationSingular, durationPlural] = durationUnitLabels[service.duration_unit ?? ""] ?? ["período", "períodos"];
  const durationLabel = service.duration_unit === "PERMANENT"
    ? "Acceso permanente"
    : `${durationValue} ${durationValue === 1 ? durationSingular : durationPlural}`;
  const deliveryLabels: Record<string, string> = {
    WHATSAPP_MANUAL: "Entrega manual coordinada por WhatsApp",
    OFFICIAL_REDEMPTION_CODE: "Código oficial de canje",
    OFFICIAL_INVITATION: "Invitación oficial del proveedor",
    AUTHORIZED_DOWNLOAD: "Descarga autorizada",
    OTHER_AUTHORIZED: "Otra modalidad autorizada",
  };
  const renewalLabels: Record<string, string> = {
    RENEWABLE_MANUALLY: "Se puede renovar manualmente; no es automática.",
    NOT_RENEWABLE: "Este plan no es renovable.",
    CONFIRM_MANUALLY: "Consulta la renovación con el administrador.",
  };
  const licenseLabels: Record<string, string> = {
    SUBSCRIPTION: "Suscripción",
    PERPETUAL_LICENSE: "Licencia permanente",
    COURSE_ACCESS: "Acceso a curso",
    DOWNLOAD: "Producto descargable",
    OTHER: "Tipo de acceso por confirmar",
  };
  const availabilityLabels: Record<string, string> = {
    AVAILABLE: "Disponible",
    ON_REQUEST: "Disponibilidad a confirmar",
    OUT_OF_STOCK: "Agotado",
    UNAVAILABLE: "No disponible",
  };
  const previousPrice = service.previous_price;
  const discountPercent = previousPrice != null && service.price !== null && previousPrice > service.price
    ? Math.round(((previousPrice - service.price) / previousPrice) * 100)
    : null;
  const canOrder = isDigital
    && service.price !== null
    && service.price > 0
    && (service.availability_status === "AVAILABLE" || service.availability_status === "ON_REQUEST")
    && !(service.stock_mode === "LIMITED" && (service.stock_quantity ?? 0) <= 0);

  return (
    <main className="min-h-screen bg-transparent text-ink">
      <article className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <Link
          href="/servicios"
          className="inline-flex min-h-11 items-center rounded-sm text-sm font-medium text-blue-700 hover:text-blue-900"
        >
          ← Todos los servicios
        </Link>
        {service.image_url ? (
          <div className="relative mt-8 aspect-[16/10] overflow-clip rounded-2xl border border-slate-200 sm:aspect-[2/1]">
            <Image
              src={service.image_url}
              alt={service.title}
              fill
              unoptimized
              sizes="(max-width: 768px) 100vw, 64rem"
              className="parallax object-cover"
            />
          </div>
        ) : null}
        <header className="mt-10">
          {category ? (
            <p className="text-sm font-semibold text-blue-700">
              {category.name}
            </p>
          ) : null}
          <h1 className="mt-3 break-words text-[clamp(2rem,5vw,3rem)] font-semibold leading-[1.12]">
            {service.title}
          </h1>
          <p className="mt-5 text-xl leading-8 text-slate-700">
            {service.short_description}
          </p>
          {isDigital && service.brand ? (
            <p className="mt-4 text-sm font-semibold text-blue-700">
              {service.brand}{service.family_name ? ` · ${service.family_name}` : ""}
            </p>
          ) : null}
          {isSubscription && service.plan_name ? (
            <p className="mt-2 text-slate-700">Plan: <strong>{service.plan_name}</strong> · {durationLabel}</p>
          ) : null}
          {service.price !== null ? (
            <p className="mt-5 flex flex-wrap items-center gap-2 font-semibold text-ink">
              {discountPercent !== null && previousPrice != null ? <span className="text-slate-500 line-through">{formatUsd(previousPrice)}</span> : null}
              {service.service_kind === "DIGITAL" ? "Total" : texts.price_from}{" "}
              {formatUsd(service.price)}
              {discountPercent !== null ? <span className="rounded bg-rose-50 px-2 py-1 text-xs text-rose-800">-{discountPercent}%</span> : null}
            </p>
          ) : null}
          {isDigital && service.price !== null ? (
            <p className="mt-1 text-xs text-slate-500">Total del pedido en USD; incluye los impuestos aplicables. No se añade IVA automáticamente.</p>
          ) : null}
        </header>
        {isDigital ? (
          <section className="surface-card mt-8 p-5 sm:p-7" aria-labelledby="digital-product-details">
            <h2 id="digital-product-details" className="text-xl font-semibold text-ink">Qué incluye y cómo se entrega</h2>
            <dl className="mt-5 grid gap-x-6 gap-y-4 text-sm sm:grid-cols-2">
              {isSubscription ? <div><dt className="text-slate-500">Duración</dt><dd className="mt-1 font-medium text-slate-700">{durationLabel}</dd></div> : null}
              <div><dt className="text-slate-500">Tipo de licencia o acceso</dt><dd className="mt-1 font-medium text-slate-700">{licenseLabels[service.license_type ?? "OTHER"]}</dd></div>
              <div><dt className="text-slate-500">Entrega</dt><dd className="mt-1 font-medium text-slate-700">{deliveryLabels[service.distribution_method ?? ""] ?? "Modalidad por confirmar"}</dd></div>
              {isSubscription ? <div><dt className="text-slate-500">Renovación</dt><dd className="mt-1 font-medium text-slate-700">{renewalLabels[service.renewal_policy ?? ""] ?? "Por confirmar"}</dd></div> : null}
              <div><dt className="text-slate-500">Disponibilidad</dt><dd className="mt-1 font-medium text-slate-700">{availabilityLabels[service.availability_status ?? "UNAVAILABLE"] ?? "Por confirmar"}{service.stock_mode === "LIMITED" && service.stock_quantity !== null && service.stock_quantity !== undefined ? ` · ${service.stock_quantity} unidad(es)` : ""}</dd></div>
            </dl>
            {service.included_features?.length ? (
              <div className="mt-6">
                <h3 className="font-semibold text-ink">Características incluidas</h3>
                <ul className="mt-3 space-y-2 text-sm leading-6 text-slate-700">
                  {service.included_features.map((feature) => <li key={feature} className="flex gap-2"><span className="text-blue-700" aria-hidden="true">✓</span><span>{feature}</span></li>)}
                </ul>
              </div>
            ) : null}
            {service.conditions ? <div className="mt-6"><h3 className="font-semibold text-ink">Condiciones y restricciones</h3><p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-700">{service.conditions}</p></div> : null}
          </section>
        ) : null}
        <div className="mt-10 whitespace-pre-line leading-8 text-slate-700">
          {service.description}
        </div>
        {canOrder && service.price !== null && orderAvailability ? (
          <DigitalOrderForm
            serviceId={service.id}
            serviceTitle={service.title}
            amount={service.price}
            turnstileSiteKey={orderAvailability.turnstileSiteKey}
            enabled={orderAvailability.enabled}
          />
        ) : isDigital ? (
          <p className="mt-8 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800" role="status">
            Este plan no admite pedidos en este momento. Puedes consultarnos por WhatsApp.
          </p>
        ) : null}
        <section
          id="solicitar"
          className="surface-card mt-12 border-blue-200 p-4 sm:p-8"
        >
          <h2 className="text-xl font-semibold">{isDigital ? texts.digital_ask_title : texts.service_ask_title}</h2>
          <p className="mt-2 text-slate-700">
            {isDigital ? texts.digital_ask_text : texts.service_ask_text}
          </p>
          <WhatsAppLink
            className="mt-5 button-primary"
            message={`Hola Johnny, quisiera consultar sobre ${isDigital ? `el plan ${service.plan_name || service.title} de ${service.brand || service.title} (${durationLabel})` : `el servicio ${service.title}`}.`}
            pagePath={`/servicios/${encodeURIComponent(service.slug)}`}
            label={texts.whatsapp_ask}
          />
          {!isDigital ? <div className="mt-7"><ServiceRequestForm serviceId={service.id} serviceTitle={service.title} /></div> : null}
        </section>
      </article>
    </main>
  );
}

export default function ServiceDetailPage({ params }: PageProps) {
  return (
    <PageTransition>
      <LoadingTransition fallback={<DetailSkeleton />}>
        <ServiceDetailContent params={params} />
      </LoadingTransition>
    </PageTransition>
  );
}
