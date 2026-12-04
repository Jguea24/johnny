"use client";

import Link from "next/link";
import { useState } from "react";
import AdminRecordForm from "@/components/admin/AdminRecordForm";
import CreatePanel from "@/components/admin/CreatePanel";
import RecordCard, { EditPanel, RecordGrid, SearchField } from "@/components/admin/RecordCard";
import {
  fieldsFor,
  sectionLabels,
  statusLabels,
  type AdminRecord,
  type AdminSection,
  type Option,
} from "@/components/admin/record-fields";
import { serviceIcon, type IconName } from "@/components/ui/Icon";
import { parseYouTubeLink } from "@/lib/portfolio-links";

const pageSize = 12;

const sectionIcons: Record<AdminSection, IconName> = {
  usuarios: "users",
  servicios: "services",
  proyectos: "projects",
  categorias: "categories",
  solicitudes: "requests",
  mensajes: "messages",
  testimonios: "testimonials",
  configuracion: "settings",
};

function recordImage({ fields }: AdminRecord) {
  const image = fields.main_image || fields.image_url || fields.avatar_url || fields.photo_url;
  if (typeof image === "string") return image;
  return parseYouTubeLink(typeof fields.demo_url === "string" ? fields.demo_url : null)?.thumbnailUrl;
}

export default function AdminDataManager({
  section,
  records,
  categories,
}: {
  section: AdminSection;
  records: AdminRecord[];
  categories: Option[];
}) {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);
  const fields = fieldsFor(section, categories);
  const createLabel = sectionLabels[section];
  const canDelete = section !== "usuarios";
  const statusOnly = section === "mensajes" || section === "solicitudes";

  const normalizedQuery = query.trim().toLocaleLowerCase("es");
  const matches = records.filter((record) =>
    `${record.title} ${record.details} ${Object.values(record.fields).join(" ")}`
      .toLocaleLowerCase("es")
      .includes(normalizedQuery),
  );
  const pageCount = Math.max(1, Math.ceil(matches.length / pageSize));
  const currentPage = Math.min(page, pageCount - 1);
  const visible = matches.slice(currentPage * pageSize, (currentPage + 1) * pageSize);

  return (
    <div className="space-y-6">
      {createLabel ? (
        <CreatePanel label={`Añadir ${createLabel}`}>
          {section === "proyectos" && categories.length === 0 ? (
            <p className="notice notice-warning mb-5">
              No hay categorías de proyectos.{" "}
              <Link href="/admin/categorias" className="font-medium underline">Crear una categoría</Link>
            </p>
          ) : null}
          <AdminRecordForm section={section} fields={fields} operation="create" />
        </CreatePanel>
      ) : null}

      <section className="space-y-5" aria-label="Registros">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <SearchField
            label="Buscar registros"
            value={query}
            onChange={(value) => {
              setQuery(value);
              setPage(0);
            }}
          />
          <p className="text-sm tabular-nums text-slate-700" role="status">
            {matches.length} {matches.length === 1 ? "registro" : "registros"}
          </p>
        </div>

        {visible.length ? (
          <RecordGrid>
            {visible.map((record) => {
              const status = typeof record.fields.status === "string" ? record.fields.status : undefined;
              return (
                <RecordCard
                  key={record.id}
                  icon={section === "servicios" ? serviceIcon(record.title) : sectionIcons[section]}
                  image={recordImage(record)}
                  title={record.title}
                  status={status}
                  statusLabel={status && statusLabels[status]}
                  footer={
                    <>
                      <EditPanel label={statusOnly ? "Cambiar estado" : "Editar"}>
                        <AdminRecordForm
                          section={section}
                          fields={fields}
                          values={record.fields}
                          recordId={record.id}
                          operation="update"
                        />
                      </EditPanel>
                      {canDelete ? (
                        <AdminRecordForm
                          section={section}
                          fields={[]}
                          recordId={record.id}
                          recordKey={typeof record.fields.key === "string" ? record.fields.key : undefined}
                          operation="delete"
                          title={record.title}
                        />
                      ) : null}
                    </>
                  }
                >
                  {record.details}
                </RecordCard>
              );
            })}
          </RecordGrid>
        ) : (
          <p className="surface-card p-8 text-center text-sm text-slate-600">
            {records.length ? "Ningún registro coincide con la búsqueda" : "Aún no hay registros"}
          </p>
        )}

        {pageCount > 1 ? (
          <nav className="flex items-center justify-between gap-4" aria-label="Paginación">
            <button type="button" disabled={currentPage === 0} onClick={() => setPage(currentPage - 1)} className="button-secondary">
              Anterior
            </button>
            <p className="text-sm tabular-nums text-slate-600">{currentPage + 1} de {pageCount}</p>
            <button type="button" disabled={currentPage + 1 === pageCount} onClick={() => setPage(currentPage + 1)} className="button-secondary">
              Siguiente
            </button>
          </nav>
        ) : null}
      </section>
    </div>
  );
}
