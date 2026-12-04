export type AdminSection =
  | "usuarios"
  | "servicios"
  | "proyectos"
  | "categorias"
  | "solicitudes"
  | "mensajes"
  | "testimonios"
  | "configuracion";
type FieldKind = "text" | "textarea" | "url" | "number" | "select" | "checkbox" | "file";
export type Option = { value: string; label: string };
export type Field = {
  name: string;
  label: string;
  kind: FieldKind;
  required?: boolean;
  maxLength?: number;
  min?: string;
  step?: string;
  options?: Option[];
};
export type AdminRecord = {
  id: string;
  title: string;
  details: string;
  fields: Record<string, string | boolean | null>;
};

const commonStatusOptions: Record<string, Option[]> = {
  service: [
    { value: "DRAFT", label: "Borrador" },
    { value: "ACTIVE", label: "Activo" },
    { value: "INACTIVE", label: "Inactivo" },
  ],
  project: [
    { value: "DRAFT", label: "Borrador" },
    { value: "PUBLISHED", label: "Publicado" },
    { value: "ARCHIVED", label: "Archivado" },
  ],
  request: [
    { value: "PENDIENTE", label: "Pendiente" },
    { value: "EN_REVISION", label: "En revisión" },
    { value: "EN_PROCESO", label: "En proceso" },
    { value: "COMPLETADA", label: "Completada" },
    { value: "CANCELADA", label: "Cancelada" },
  ],
  message: [
    { value: "NUEVO", label: "Nuevo" },
    { value: "LEIDO", label: "Leído" },
    { value: "RESPONDIDO", label: "Respondido" },
    { value: "ARCHIVADO", label: "Archivado" },
  ],
  testimonial: [
    { value: "DRAFT", label: "Borrador" },
    { value: "ACTIVE", label: "Activo" },
    { value: "INACTIVE", label: "Inactivo" },
  ],
};

export const settingKeys: Option[] = [
  { value: "site.title", label: "Título del sitio" },
  { value: "site.description", label: "Descripción del sitio" },
  { value: "contact.email", label: "Correo público" },
  { value: "contact.phone", label: "Teléfono público" },
  { value: "contact.location", label: "Ubicación pública" },
  { value: "social.github", label: "GitHub" },
  { value: "social.linkedin", label: "LinkedIn" },
  { value: "social.instagram", label: "Instagram" },
  { value: "social.facebook", label: "Facebook" },
];

export const sectionLabels: Partial<Record<AdminSection, string>> = {
  servicios: "servicio",
  proyectos: "proyecto",
  categorias: "categoría",
  testimonios: "testimonio",
  configuracion: "configuración",
};

export const fieldGroups: Partial<Record<AdminSection, Record<string, string>>> = {
  usuarios: {
    full_name: "Datos del perfil",
    phone: "Datos de contacto",
    avatar_url: "Datos de contacto",
  },
  servicios: {
    title: "Información del servicio",
    slug: "Información del servicio",
    short_description: "Información del servicio",
    description: "Información del servicio",
    category_id: "Clasificación y presentación",
    icon: "Clasificación y presentación",
    image_url: "Clasificación y presentación",
    price: "Publicación y precio",
    status: "Publicación y precio",
    sort_order: "Publicación y precio",
  },
  proyectos: {
    title: "Información del proyecto",
    slug: "Información del proyecto",
    short_description: "Información del proyecto",
    description: "Información del proyecto",
    category_id: "Clasificación y tecnologías",
    technologies: "Clasificación y tecnologías",
    main_image: "Multimedia y enlaces",
    demo_url: "Multimedia y enlaces",
    repository_url: "Multimedia y enlaces",
    status: "Publicación",
    featured: "Publicación",
  },
  categorias: {
    name: "Datos de la categoría",
    slug: "Datos de la categoría",
    description: "Datos de la categoría",
    type: "Clasificación",
  },
  solicitudes: { status: "Estado de la solicitud" },
  mensajes: { status: "Estado del mensaje" },
  testimonios: {
    name: "Datos de la persona",
    position: "Datos de la persona",
    company: "Datos de la persona",
    comment: "Testimonio",
    photo_url: "Presentación y publicación",
    rating: "Presentación y publicación",
    status: "Presentación y publicación",
  },
  configuracion: {
    key: "Configuración pública",
    value: "Configuración pública",
  },
};

export const statusLabels: Record<string, string> = {
  DRAFT: "Borrador",
  PUBLISHED: "Publicado",
  ARCHIVED: "Archivado",
  ACTIVE: "Activo",
  INACTIVE: "Inactivo",
  PENDIENTE: "Pendiente",
  EN_REVISION: "En revisión",
  EN_PROCESO: "En proceso",
  COMPLETADA: "Completada",
  CANCELADA: "Cancelada",
  NUEVO: "Nuevo",
  LEIDO: "Leído",
  RESPONDIDO: "Respondido",
};

function field(
  name: string,
  label: string,
  kind: FieldKind = "text",
  extra: Partial<Field> = {},
): Field {
  return { name, label, kind, ...extra };
}

export function fieldsFor(
  section: AdminSection,
  categoryOptions: Option[],
): Field[] {
  switch (section) {
    case "usuarios":
      return [
        field("full_name", "Nombre", "text", { maxLength: 120 }),
        field("phone", "Teléfono", "text", { maxLength: 40 }),
        field("avatar_url", "URL de imagen de perfil", "url", { maxLength: 2048 }),
      ];
    case "servicios":
      return [
        field("title", "Título", "text", { required: true, maxLength: 180 }),
        field("slug", "Slug", "text", { required: true, maxLength: 120 }),
        field("short_description", "Descripción corta", "textarea", { required: true, maxLength: 500 }),
        field("description", "Descripción completa", "textarea", { required: true, maxLength: 12000 }),
        field("category_id", "Categoría", "select", {
          options: [{ value: "", label: "Sin categoría" }, ...categoryOptions],
        }),
        field("icon", "Icono", "text", { maxLength: 80 }),
        field("image_url", "URL de imagen", "url", { maxLength: 2048 }),
        field("price", "Precio total (opcional)", "number", { min: "0", step: "0.01" }),
        field("status", "Estado", "select", { required: true, options: commonStatusOptions.service }),
        field("sort_order", "Orden", "number", { required: true, step: "1" }),
      ];
    case "proyectos":
      return [
        field("title", "Nombre", "text", { required: true, maxLength: 180 }),
        field("slug", "Slug", "text", { required: true, maxLength: 120 }),
        field("short_description", "Descripción corta", "textarea", { required: true, maxLength: 500 }),
        field("description", "Descripción completa", "textarea", { required: true, maxLength: 12000 }),
        field("category_id", "Categoría", "select", {
          options: [{ value: "", label: "Sin categoría" }, ...categoryOptions],
        }),
        field("technologies", "Tecnologías (una por línea)", "textarea", { maxLength: 4000 }),
        field("main_image", "Imagen principal", "file"),
        field("demo_url", "URL de demostración", "url", { maxLength: 2048 }),
        field("repository_url", "URL del repositorio", "url", { maxLength: 2048 }),
        field("status", "Estado", "select", { required: true, options: commonStatusOptions.project }),
        field("featured", "Proyecto destacado", "checkbox"),
      ];
    case "categorias":
      return [
        field("name", "Nombre", "text", { required: true, maxLength: 120 }),
        field("slug", "Slug", "text", { required: true, maxLength: 120 }),
        field("description", "Descripción", "textarea", { maxLength: 1000 }),
        field("type", "Tipo", "select", {
          required: true,
          options: [
            { value: "SERVICE", label: "Servicios" },
            { value: "PROJECT", label: "Proyectos" },
          ],
        }),
      ];
    case "solicitudes":
      return [field("status", "Estado", "select", { required: true, options: commonStatusOptions.request })];
    case "mensajes":
      return [field("status", "Estado", "select", { required: true, options: commonStatusOptions.message })];
    case "testimonios":
      return [
        field("name", "Nombre", "text", { required: true, maxLength: 120 }),
        field("position", "Cargo", "text", { maxLength: 120 }),
        field("company", "Empresa", "text", { maxLength: 160 }),
        field("comment", "Comentario", "textarea", { required: true, maxLength: 4000 }),
        field("photo_url", "URL de fotografía", "url", { maxLength: 2048 }),
        field("rating", "Calificación (1–5)", "number", { required: true, min: "1", step: "1" }),
        field("status", "Estado", "select", { required: true, options: commonStatusOptions.testimonial }),
      ];
    case "configuracion":
      return [
        field("key", "Configuración pública", "select", { required: true, options: settingKeys }),
        field("value", "Valor público", "textarea", { required: true, maxLength: 1000 }),
      ];
  }
}
