"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Icon, { type IconName } from "@/components/ui/Icon";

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
      { href: "/admin/textos", label: "Textos", icon: "texts" },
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

export default function AdminNavigation() {
  const pathname = usePathname();

  return (
    <nav aria-label="Administración" className="space-y-4">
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
                    className={`flex h-11 items-center gap-2.5 rounded-lg px-2 text-sm transition-colors lg:h-9 ${
                      current
                        ? "bg-blue-50 font-medium text-blue-700"
                        : "text-slate-700 hover:bg-slate-100 hover:text-slate-900"
                    }`}
                  >
                    <span className={`grid size-7 place-items-center rounded-md ${current ? "bg-blue-600 text-white" : "bg-blue-100 text-blue-600"}`}>
                      <Icon name={item.icon} className="size-4" />
                    </span>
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
