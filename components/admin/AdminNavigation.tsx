"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type IconName =
  | "overview"
  | "users"
  | "services"
  | "digitalServices"
  | "projects"
  | "team"
  | "carousel"
  | "categories"
  | "requests"
  | "digitalOrders"
  | "appointments"
  | "messages"
  | "testimonials"
  | "settings";

const groups: { label?: string; items: { href: string; label: string; icon: IconName }[] }[] = [
  {
    items: [
      { href: "/admin", label: "Panel general", icon: "overview" },
      { href: "/admin/citas", label: "Citas", icon: "appointments" },
      { href: "/admin/solicitudes", label: "Solicitudes", icon: "requests" },
      { href: "/admin/pedidos-digitales", label: "Pedidos digitales", icon: "digitalOrders" },
      { href: "/admin/mensajes", label: "Mensajes", icon: "messages" },
    ],
  },
  {
    label: "Catálogo",
    items: [
      { href: "/admin/servicios", label: "Servicios", icon: "services" },
      { href: "/admin/servicios-digitales", label: "Servicios digitales", icon: "digitalServices" },
      { href: "/admin/proyectos", label: "Proyectos", icon: "projects" },
      { href: "/admin/categorias", label: "Categorías", icon: "categories" },
    ],
  },
  {
    label: "Sitio web",
    items: [
      { href: "/admin/carrusel", label: "Carrusel", icon: "carousel" },
      { href: "/admin/equipo", label: "Equipo", icon: "team" },
      { href: "/admin/testimonios", label: "Testimonios", icon: "testimonials" },
      { href: "/admin/usuarios", label: "Usuarios", icon: "users" },
      { href: "/admin/configuracion", label: "Configuración", icon: "settings" },
    ],
  },
];

function isCurrent(pathname: string, href: string) {
  return href === "/admin"
    ? pathname === href
    : pathname === href || pathname.startsWith(`${href}/`);
}

function NavigationIcon({ name }: { name: IconName }) {
  const paths: Record<IconName, string> = {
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
  };

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-[18px] w-[18px] shrink-0"
    >
      <path d={paths[name]} />
    </svg>
  );
}

export default function AdminNavigation() {
  const pathname = usePathname();

  return (
    <nav aria-label="Administración" className="space-y-6">
      {groups.map((group) => (
        <div key={group.items[0].href}>
          {group.label ? <p className="mb-2 px-3 text-xs text-slate-500">{group.label}</p> : null}
          <ul className="space-y-0.5">
            {group.items.map((item) => {
              const current = isCurrent(pathname, item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={current ? "page" : undefined}
                    className={`flex h-11 items-center gap-2.5 rounded-lg px-3 text-sm transition-colors lg:h-9 ${
                      current
                        ? "bg-sky-50 font-medium text-sky-800"
                        : "text-slate-700 hover:bg-slate-100 hover:text-slate-900"
                    }`}
                  >
                    <NavigationIcon name={item.icon} />
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}
