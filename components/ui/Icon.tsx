const paths = {
  overview: "M3 3h7v7H3z M14 3h7v4h-7z M14 10h7v11h-7z M3 14h7v7H3z",
  users: "M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2 M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8",
  services: "M14.7 6.3a5 5 0 0 0-6.4 6.4L3 18l3 3 5.3-5.3a5 5 0 0 0 6.4-6.4L14 13l-3-3z",
  digitalServices: "M4 5h16v10H4z M8 19h8 M12 15v4 M8 9h.01 M12 9h.01 M16 9h.01",
  projects: "M3 6a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z",
  team: "M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M20 8v6 M23 11h-6",
  carousel: "M4 4h16v16H4z M8 8h.01 M20 15l-5-5L5 20",
  categories: "M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z M7.5 7.5h.01",
  requests: "M8 4h8 M9 3h6v3H9z M6 5H4v16h16V5h-2 M8 12h8 M8 16h8",
  digitalOrders: "M4 4h16v16H4z M8 8h8 M8 12h8 M8 16h4",
  appointments: "M8 2v4 M16 2v4 M3 10h18 M5 4h14a2 2 0 0 1 2 2v14H3V6a2 2 0 0 1 2-2z M8 14h.01 M12 14h.01 M16 14h.01",
  messages: "M21 11.5a8.5 8.5 0 0 1-12.8 7.3L3 20l1.2-4.1A8.5 8.5 0 1 1 21 11.5z",
  testimonials: "m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z",
  settings: "M4 7h10 M18 7h2 M16 5a2 2 0 1 0 0 4 2 2 0 0 0 0-4 M4 17h2 M10 17h10 M8 15a2 2 0 1 0 0 4 2 2 0 0 0 0-4",
  laptop: "M5 5h14a1 1 0 0 1 1 1v10H4V6a1 1 0 0 1 1-1z M2 16h20v1a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2z",
  shield: "M12 3l8 3v6c0 4.5-3.2 7.8-8 9-4.8-1.2-8-4.5-8-9V6z M9 12l2 2 4-4",
  education: "M2 9l10-5 10 5-10 5z M6 11v5c3.5 2.7 8.5 2.7 12 0v-5 M22 9v6",
  search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14 M20 20l-4-4",
  edit: "M4 20l1-4L16 5l3 3L8 19z M14 7l3 3",
  delete: "M4 7h16 M9 7V4h6v3 M6 7l1 13h10l1-13 M10 11v5 M14 11v5",
  bell: "M6 9a6 6 0 0 1 12 0c0 5.5 2.5 7 2.5 7h-17S6 14.5 6 9z M10 20a2.3 2.3 0 0 0 4 0",
  menu: "M4 7h16 M4 12h16 M4 17h16",
  close: "M6 6l12 12 M18 6 6 18",
  arrow: "M5 12h14 M13 6l6 6-6 6",
  external: "M7 17 17 7 M9 7h8v8",
  sun: "M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M12 2v2 M12 20v2 M2 12h2 M20 12h2 M5 5l1.4 1.4 M17.6 17.6 19 19 M5 19l1.4-1.4 M17.6 6.4 19 5",
  moon: "M20 14.5A8.5 8.5 0 1 1 9.5 4 7 7 0 0 0 20 14.5z",
  quote: "M10 7H5v6h5z M10 13c0 3-1.5 4-4 4 M19 7h-5v6h5z M19 13c0 3-1.5 4-4 4",
  texts: "M4 6h16 M4 12h16 M4 18h9",
  play: "M8 5l11 7-11 7z",
  pause: "M9 6v12 M15 6v12",
} as const;

export type IconName = keyof typeof paths;

/** Services have no icon of their own, so the title decides. */
export function serviceIcon(title: string): IconName {
  if (/segur/i.test(title)) return "shield";
  if (/capacit|asesor|curso/i.test(title)) return "education";
  if (/web|desarrollo|software|aplicaci/i.test(title)) return "laptop";
  return "services";
}

export default function Icon({ name, className = "size-[18px]" }: { name: IconName; className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`shrink-0 ${className}`}
    >
      <path d={paths[name]} />
    </svg>
  );
}
