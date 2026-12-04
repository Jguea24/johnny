import Image from "next/image";
import Icon from "@/components/ui/Icon";
import SectionHeading from "@/components/ui/SectionHeading";
import { getPublicTestimonials, type PublicTestimonial } from "@/lib/portfolio";
import { getSiteTexts } from "@/lib/site-settings";

function initials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map((word) => word[0]).join("").toUpperCase();
}

function Testimonial({ testimonial }: { testimonial: PublicTestimonial }) {
  const { name, comment, photo_url, rating } = testimonial;
  const role = [testimonial.position, testimonial.company].filter(Boolean).join(", ");

  return (
    <figure className="surface-card lift flex h-full flex-col p-6 shadow-sm sm:p-8">
      <div className="flex items-center justify-between gap-4">
        <span className="grid size-12 place-items-center rounded-xl bg-blue-50 text-blue-700">
          <Icon name="quote" className="size-6" />
        </span>
        <span role="img" aria-label={`Valoración: ${rating} de 5`} className="flex gap-0.5 text-amber-500">
          {Array.from({ length: 5 }, (_, index) => (
            <Icon key={index} name="testimonials" className={index < rating ? "size-5 fill-current" : "size-5"} />
          ))}
        </span>
      </div>
      <blockquote className="mb-6 mt-5 text-pretty leading-7 text-slate-700">{comment}</blockquote>
      <figcaption className="mt-auto flex items-center gap-3 border-t border-slate-200 pt-5">
        {photo_url ? (
          <Image src={photo_url} alt="" width={48} height={48} unoptimized className="size-12 shrink-0 rounded-full object-cover" />
        ) : (
          <span aria-hidden="true" className="grid size-12 shrink-0 place-items-center rounded-full bg-blue-100 font-medium text-blue-700">
            {initials(name)}
          </span>
        )}
        <span className="min-w-0">
          <span className="block font-medium text-ink">{name}</span>
          {role ? <span className="block text-sm text-slate-600">{role}</span> : null}
        </span>
      </figcaption>
    </figure>
  );
}

export default async function Testimonials() {
  const { data } = await getPublicTestimonials();
  if (!data.length) return null;
  const texts = await getSiteTexts();

  return (
    <section id="testimonios" className="bg-slate-100">
      <div className="page-container section-space">
        <SectionHeading label={texts.testimonials_label} title={texts.testimonials_title}>
          {texts.testimonials_text}
        </SectionHeading>
        <ul className="mt-10 flex flex-wrap justify-center gap-6">
          {data.map((testimonial) => (
            <li
              key={testimonial.id}
              className={`reveal w-full ${data.length === 1 ? "max-w-2xl" : "md:w-[calc((100%-1.5rem)/2)] lg:w-[calc((100%-3rem)/3)]"}`}
            >
              <Testimonial testimonial={testimonial} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
