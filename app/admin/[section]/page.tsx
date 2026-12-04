import type { Metadata } from "next";
import { notFound, unstable_rethrow } from "next/navigation";
import { Suspense } from "react";
import AdminDataManager from "@/components/admin/AdminDataManager";
import AdminPage, { AdminPageSkeleton } from "@/components/admin/AdminPage";
import DigitalServicesManager from "@/components/admin/DigitalServicesManager";
import { settingKeys, type AdminRecord } from "@/components/admin/record-fields";
import { requireAdmin } from "@/lib/auth/identity";
import { publicSiteSettingKeys } from "@/lib/site-settings";

const sectionMeta = {
  usuarios: {
    title: "Usuarios",
    description: "Consulta cuentas y actualiza solo los campos de perfil autorizados.",
  },
  servicios: {
    title: "Servicios",
    description: "Crea, edita, publica o elimina servicios del catálogo.",
  },
  "servicios-digitales": {
    title: "Servicios digitales",
    description: "Crea, edita, publica o elimina las ofertas de servicios digitales.",
  },
  proyectos: {
    title: "Proyectos",
    description: "Gestiona la información y publicación de proyectos.",
  },
  categorias: {
    title: "Categorías",
    description: "Organiza los catálogos de servicios y proyectos.",
  },
  solicitudes: {
    title: "Solicitudes",
    description: "Revisa, actualiza el estado o elimina solicitudes no deseadas.",
  },
  mensajes: {
    title: "Mensajes de contacto",
    description: "Lee mensajes privados y actualiza su estado.",
  },
  testimonios: {
    title: "Testimonios",
    description: "Gestiona testimonios y su estado de publicación.",
  },
  configuracion: {
    title: "Configuración pública",
    description: "Edita únicamente valores públicos permitidos; no almacenes secretos.",
  },
} as const;

type Section = keyof typeof sectionMeta;
type PageProps = { params: Promise<{ section: string }> };
function text(value: string | number | boolean | null | undefined): string {
  if (value === null || value === undefined) return "";
  return String(value);
}

function createRecord(
  id: string,
  title: string,
  details: string,
  fields: Record<string, string | boolean | null>,
): AdminRecord {
  return { id, title, details, fields };
}

async function loadSection(section: Section): Promise<{
  records: AdminRecord[];
  categories: { value: string; label: string }[];
}> {
  const { supabase } = await requireAdmin();
  let records: AdminRecord[] = [];
  let categories: { value: string; label: string }[] = [];

  if (section === "usuarios") {
    const { data, error } = await supabase
      .from("profiles")
      .select("id,full_name,email,phone,avatar_url,role,created_at")
      .order("created_at", { ascending: false })
      .limit(200);
    if (error) throw new Error(`ADMIN_QUERY:profiles:${error.code}`);
    records = (data ?? []).map((row) =>
      createRecord(
        row.id,
        row.full_name || row.email,
        `Correo: ${row.email} · Rol: ${row.role} · Alta: ${new Date(row.created_at).toLocaleDateString("es")}`,
        {
          full_name: row.full_name,
          phone: row.phone,
          avatar_url: row.avatar_url,
        },
      ),
    );
  } else if (section === "servicios" || section === "servicios-digitales") {
    const serviceKind = section === "servicios-digitales" ? "DIGITAL" : "TECHNOLOGICAL";
    const [servicesResult, categoriesResult] = await Promise.all([
      supabase
        .from("services")
        .select("*")
        .eq("service_kind", serviceKind)
        .order("sort_order", { ascending: true })
        .limit(200),
      supabase.from("categories").select("id,name,type").eq("type", "SERVICE"),
    ]);
    if (servicesResult.error) throw new Error(`ADMIN_QUERY:services:${servicesResult.error.code}`);
    const serviceRows = servicesResult.data;
    if (categoriesResult.error) throw new Error(`ADMIN_QUERY:service_categories:${categoriesResult.error.code}`);
    categories = (categoriesResult.data ?? []).map((item) => ({
      value: item.id,
      label: item.name,
    }));
    const categoryNames = new Map(
      categories.map((category) => [category.value, category.label]),
    );
    const notesByService = new Map<string, { authorization_reference: string; activation_instructions: string }>();
    if (serviceKind === "DIGITAL" && serviceRows.length > 0) {
      const notesResult = await supabase
        .from("digital_service_admin_notes")
        .select("service_id,authorization_reference,activation_instructions")
        .in("service_id", serviceRows.map((service) => service.id));
      if (notesResult.error) {
        throw new Error(`ADMIN_QUERY:digital_service_notes:${notesResult.error.code}`);
      }
      for (const item of notesResult.data ?? []) {
        notesByService.set(item.service_id, {
          authorization_reference: item.authorization_reference,
          activation_instructions: item.activation_instructions,
        });
      }
    }
    records = serviceRows.map((row) =>
      createRecord(
        row.id,
        row.title,
        row.short_description,
        {
          title: row.title,
          slug: row.slug,
          short_description: row.short_description,
          description: row.description,
          category_id: row.category_id,
          category_name: row.category_id ? categoryNames.get(row.category_id) ?? "" : "",
          icon: row.icon,
          image_url: row.image_url,
          price: text(row.price),
          brand: row.brand,
          family_name: row.family_name,
          plan_name: row.plan_name,
          offer_source: row.offer_source,
          duration_value: text(row.duration_value),
          duration_unit: row.duration_unit,
          previous_price: text(row.previous_price),
          tax_base0: text(row.tax_base0),
          tax_baseimp: text(row.tax_baseimp),
          tax_iva: text(row.tax_iva),
          included_features: row.included_features.join("\n"),
          distribution_method: row.distribution_method,
          distribution_authorized: row.distribution_authorized,
          renewal_policy: row.renewal_policy,
          license_type: row.license_type,
          availability_status: row.availability_status,
          stock_mode: row.stock_mode,
          stock_quantity: text(row.stock_quantity),
          conditions: row.conditions,
          authorization_reference: notesByService.get(row.id)?.authorization_reference ?? "",
          activation_instructions: notesByService.get(row.id)?.activation_instructions ?? "",
          status: row.status,
          sort_order: text(row.sort_order),
        },
      ),
    );
  } else if (section === "proyectos") {
    const [projectsResult, categoriesResult] = await Promise.all([
      supabase
        .from("projects")
        .select("id,title,slug,short_description,description,category_id,main_image,demo_url,repository_url,technologies,status,featured,created_at")
        .order("created_at", { ascending: false })
        .limit(200),
      supabase
        .from("categories")
        .select("id,name,type")
        .order("name", { ascending: true }),
    ]);
    if (projectsResult.error) throw new Error(`ADMIN_QUERY:projects:${projectsResult.error.code}`);
    if (categoriesResult.error) throw new Error(`ADMIN_QUERY:project_categories:${categoriesResult.error.code}`);
    categories = (categoriesResult.data ?? []).map((item) => ({
      value: item.id,
      label: item.name,
    }));
    records = (projectsResult.data ?? []).map((row) =>
      createRecord(
        row.id,
        row.title,
        `${row.featured ? "Destacado · " : ""}${row.short_description}`,
        {
          title: row.title,
          slug: row.slug,
          short_description: row.short_description,
          description: row.description,
          category_id: row.category_id,
          main_image: row.main_image,
          demo_url: row.demo_url,
          repository_url: row.repository_url,
          technologies: row.technologies.join("\n"),
          status: row.status,
          featured: row.featured,
        },
      ),
    );
  } else if (section === "categorias") {
    const { data, error } = await supabase
      .from("categories")
      .select("id,name,slug,description,type,created_at")
      .order("type", { ascending: true })
      .order("name", { ascending: true })
      .limit(200);
    if (error) throw new Error(`ADMIN_QUERY:categories:${error.code}`);
    records = (data ?? []).map((row) =>
      createRecord(row.id, row.name, row.type === "SERVICE" ? "Servicios" : "Proyectos", {
        name: row.name,
        slug: row.slug,
        description: row.description,
        type: row.type,
      }),
    );
  } else if (section === "solicitudes") {
    const { data, error } = await supabase
      .from("service_requests")
      .select("id,name,email,phone,company,description,budget,status,priority,created_at")
      .order("created_at", { ascending: false })
      .limit(200);
    if (error) throw new Error(`ADMIN_QUERY:service_requests:${error.code}`);
    records = (data ?? []).map((row) =>
      createRecord(
        row.id,
        row.name,
        `${row.email}${row.phone ? ` · ${row.phone}` : ""}${row.company ? ` · ${row.company}` : ""} · ${new Date(row.created_at).toLocaleDateString("es")}\n${row.description}`,
        { status: row.status },
      ),
    );
  } else if (section === "mensajes") {
    const { data, error } = await supabase
      .from("contact_messages")
      .select("id,name,email,phone,subject,message,status,created_at")
      .order("created_at", { ascending: false })
      .limit(200);
    if (error) throw new Error(`ADMIN_QUERY:contact_messages:${error.code}`);
    records = (data ?? []).map((row) =>
      createRecord(
        row.id,
        row.subject,
        `${row.name} · ${row.email}${row.phone ? ` · ${row.phone}` : ""} · ${new Date(row.created_at).toLocaleDateString("es")}\n${row.message}`,
        { status: row.status },
      ),
    );
  } else if (section === "testimonios") {
    const { data, error } = await supabase
      .from("testimonials")
      .select("id,name,position,company,comment,photo_url,rating,status,created_at")
      .order("created_at", { ascending: false })
      .limit(200);
    if (error) throw new Error(`ADMIN_QUERY:testimonials:${error.code}`);
    records = (data ?? []).map((row) =>
      createRecord(
        row.id,
        row.name,
        `${[row.position, row.company].filter(Boolean).join(" · ")} · ${row.rating}/5\n${row.comment}`,
        {
          name: row.name,
          position: row.position,
          company: row.company,
          comment: row.comment,
          photo_url: row.photo_url,
          rating: text(row.rating),
          status: row.status,
        },
      ),
    );
  } else {
    const { data, error } = await supabase
      .from("site_settings")
      .select("key,value")
      .in("key", [...publicSiteSettingKeys])
      .order("key", { ascending: true })
      .limit(200);
    if (error) throw new Error(`ADMIN_QUERY:site_settings:${error.code}`);
    records = (data ?? []).map((row) => {
      const settingValue =
        typeof row.value === "string" ? row.value : JSON.stringify(row.value);
      const label = settingKeys.find((item) => item.value === row.key)?.label ?? row.key;
      return createRecord(row.key, label, settingValue, {
        key: row.key,
        value: settingValue,
      });
    });
  }

  return { records, categories };
}

async function AdminSectionContent({ params }: PageProps) {
  const { section: sectionParam } = await params;
  if (!Object.hasOwn(sectionMeta, sectionParam)) notFound();
  const section = sectionParam as Section;

  let loaded: Awaited<ReturnType<typeof loadSection>>;
  try {
    loaded = await loadSection(section);
  } catch (error) {
    unstable_rethrow(error);
    console.error(`Unable to load admin section ${section}. ${error instanceof Error ? error.message : "Unknown error"}`);
    return <AdminPage {...sectionMeta[section]} error="No se pudo cargar esta sección. Inténtalo de nuevo en unos minutos." />;
  }

  return (
    <AdminPage {...sectionMeta[section]}>
      {section === "servicios-digitales" ? (
        <DigitalServicesManager {...loaded} />
      ) : (
        <AdminDataManager section={section} {...loaded} />
      )}
    </AdminPage>
  );
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { section } = await params;
  if (!Object.prototype.hasOwnProperty.call(sectionMeta, section)) {
    return { title: "Administración" };
  }
  return {
    title: sectionMeta[section as Section].title,
  };
}

export default function AdminSectionPage({ params }: PageProps) {
  return (
    <Suspense fallback={<AdminPageSkeleton />}>
      <AdminSectionContent params={params} />
    </Suspense>
  );
}
