"use client";

import Link from "next/link";
import { useState } from "react";
import AdminRecordForm from "@/components/admin/AdminRecordForm";
import CreatePanel from "@/components/admin/CreatePanel";
import {
  fieldsFor,
  sectionLabels,
  statusLabels,
  type AdminRecord,
  type AdminSection,
  type Option,
} from "@/components/admin/record-fields";
import StatusBadge from "@/components/ui/StatusBadge";

const pageSize = 10;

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

      <section className="surface-card overflow-hidden" aria-label="Registros">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-4">
          <input
            type="search"
            aria-label="Buscar registros"
            placeholder="Buscar"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setPage(0);
            }}
            className="field-control sm:max-w-xs"
          />
          <p className="text-sm tabular-nums text-slate-600" role="status">
            {matches.length} {matches.length === 1 ? "registro" : "registros"}
          </p>
        </div>

        {visible.length ? (
          <ul className="divide-y divide-slate-200">
            {visible.map((record) => {
              const status = record.fields.status;
              return (
                <li key={record.id} className="p-4 sm:px-5">
                  <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
                    <div className="min-w-0 flex-1 basis-64">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="break-words font-medium text-slate-900">{record.title}</h2>
                        {typeof status === "string" ? (
                          <StatusBadge status={status}>{statusLabels[status] ?? status}</StatusBadge>
                        ) : null}
                      </div>
                      <p className="mt-1 whitespace-pre-line break-words text-sm leading-6 text-slate-600">{record.details}</p>
                    </div>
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
                  </div>
                  <details className="mt-2">
                    <summary className="w-fit cursor-pointer py-2 text-sm font-medium text-sky-700 hover:text-sky-900">
                      {statusOnly ? "Cambiar estado" : "Editar"}
                    </summary>
                    <div className="pt-3">
                      <AdminRecordForm
                        section={section}
                        fields={fields}
                        values={record.fields}
                        recordId={record.id}
                        operation="update"
                      />
                    </div>
                  </details>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="p-8 text-center text-sm text-slate-600">
            {records.length ? "Ningún registro coincide con la búsqueda" : "Aún no hay registros"}
          </p>
        )}

        {pageCount > 1 ? (
          <nav className="flex items-center justify-between gap-4 border-t border-slate-200 p-4" aria-label="Paginación">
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
