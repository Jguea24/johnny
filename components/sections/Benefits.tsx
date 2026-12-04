import Link from "next/link";
import { WhatsAppLink } from "@/components/contact/WhatsAppButton";
import Icon, { type IconName } from "@/components/ui/Icon";
import { getSiteTexts } from "@/lib/site-settings";

const benefits: { id: "benefit1" | "benefit2" | "benefit3"; icon: IconName; href?: string }[] = [
  { id: "benefit1", icon: "appointments", href: "/citas" },
  { id: "benefit2", icon: "requests", href: "/mis-solicitudes" },
  { id: "benefit3", icon: "messages" },
];

export default async function Benefits() {
  const texts = await getSiteTexts();

  return (
    <section aria-labelledby="benefits" className="bg-cyan-100">
      <div className="page-container section-space">
        <h2 id="benefits" className="section-title reveal-left">{texts.benefits_title}</h2>
        <ul className="mt-10 grid gap-10 md:grid-cols-3 md:gap-8 lg:gap-12">
          {benefits.map(({ id, icon, href }) => (
            <li key={id} className="reveal border-t-2 border-ink pt-6">
              <Icon name={icon} className="size-7 text-blue-700" />
              <h3 className="mt-4 font-display text-xl font-semibold text-ink">{texts[`${id}_title`]}</h3>
              <p className="mt-2 leading-7 text-slate-700">{texts[`${id}_text`]}</p>
              {href ? (
                <Link href={href} className="text-link mt-2">{texts[`${id}_action`]} <Icon name="arrow" className="arrow size-[18px]" /></Link>
              ) : (
                <WhatsAppLink className="text-link mt-2 [&>svg]:hidden" label={texts[`${id}_action`]} />
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
