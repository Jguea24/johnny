import type { PublicSiteSettings } from "@/lib/site-settings";

/** List items with the contact details and social networks set in the panel. */
export default function ContactLinks({ settings, className }: { settings: PublicSiteSettings; className: string }) {
  const { contactEmail, contactPhone, contactLocation, social } = settings;

  return (
    <>
      {contactEmail ? <li><a className={className} href={`mailto:${contactEmail}`}>{contactEmail}</a></li> : null}
      {contactPhone ? <li><a className={className} href={`tel:${contactPhone.replace(/[^\d+]/g, "")}`}>{contactPhone}</a></li> : null}
      {Object.entries(social).map(([network, url]) => url ? (
        <li key={network}>
          <a className={`${className} capitalize`} href={url} target="_blank" rel="noopener noreferrer">{network}</a>
        </li>
      ) : null)}
      {contactLocation ? <li className="py-2">{contactLocation}</li> : null}
    </>
  );
}
