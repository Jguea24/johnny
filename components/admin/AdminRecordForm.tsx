"use client";

import Image from "next/image";
import { Fragment, useActionState, useEffect, useRef, useState } from "react";
import { fieldGroups, type AdminSection, type Field } from "@/components/admin/record-fields";
import { adminMutationAction, type AdminActionState } from "@/lib/admin/actions";
import { parseYouTubeLink, safeHttpUrl } from "@/lib/portfolio-links";

export default function AdminRecordForm({
  section,
  fields,
  values,
  recordId,
  recordKey,
  operation,
  title,
}: {
  section: AdminSection;
  fields: Field[];
  values?: Record<string, string | boolean | null>;
  recordId?: string;
  recordKey?: string;
  operation: "create" | "update" | "delete";
  title?: string;
}) {
  const [formValues, setFormValues] = useState(values ?? {});
  const [imagePreviewFailed, setImagePreviewFailed] = useState(false);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [filePreviewUrl, setFilePreviewUrl] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const objectUrlRef = useRef<string | null>(null);
  const storedImageUrl = safeHttpUrl(
    typeof formValues.main_image === "string" ? formValues.main_image : "",
  );
  const previewImageUrl = filePreviewUrl || storedImageUrl;
  const previewDemoUrl = typeof formValues.demo_url === "string" ? formValues.demo_url : "";
  const youtubePreview = parseYouTubeLink(previewDemoUrl);
  function cancelFormChanges() {
    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    objectUrlRef.current = null;
    setSelectedImage(null);
    setFilePreviewUrl(null);
    setImagePreviewFailed(false);
    setFormValues(values ?? {});
    if (fileInputRef.current) fileInputRef.current.value = "";
    const details = formRef.current?.closest("details");
    if (details) details.open = false;
  }
  useEffect(
    () => () => {
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    },
    [],
  );
  const [state, action, pending] = useActionState<AdminActionState, FormData>(
    async (previous, formData) => {
      if (section === "proyectos" && selectedImage) {
        formData.set("main_image_file", selectedImage);
      }
      const result = await adminMutationAction(previous, formData);
      if (section === "proyectos" && result.success) {
        if (typeof result.mainImageUrl === "string") {
          const mainImageUrl = result.mainImageUrl;
          setFormValues((current) => ({ ...current, main_image: mainImageUrl }));
        }
        if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
        objectUrlRef.current = null;
        setSelectedImage(null);
        setFilePreviewUrl(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
      }
      return result;
    },
    {},
  );
  if (operation === "delete") {
    return (
      <form
        action={action}
        onSubmit={(event) => {
          const confirmation = section === "solicitudes"
            ? `¿Eliminar definitivamente la solicitud de ${title ?? "esta persona"}? Esta acción no se puede deshacer.`
            : `¿Seguro que deseas eliminar ${title ?? "este registro"}? Esta acción no se puede deshacer.`;
          if (!window.confirm(confirmation)) {
            event.preventDefault();
          }
        }}
        className="mt-3"
      >
        <input type="hidden" name="section" value={section} />
        <input type="hidden" name="operation" value="delete" />
        <input type="hidden" name="record_id" value={recordId ?? ""} />
        {section === "configuracion" ? (
          <input type="hidden" name="key" value={recordKey ?? ""} />
        ) : null}
        <button
          type="submit"
          disabled={pending}
          aria-label={section === "solicitudes" ? `Eliminar solicitud de ${title ?? "esta persona"}` : undefined}
          className="min-h-10 rounded-lg border border-red-200 px-3 text-sm font-medium text-red-700 hover:bg-red-100 disabled:opacity-60"
        >
          {pending ? "Eliminando…" : "Eliminar"}
        </button>
        {state.error || state.success ? (
          <p className="mt-2 text-xs text-red-700" role={state.error ? "alert" : "status"}>
            {state.error || state.success}
          </p>
        ) : null}
      </form>
    );
  }

  return (
    <form ref={formRef} action={action} className="grid min-w-0 gap-4 md:grid-cols-2">
      <input type="hidden" name="section" value={section} />
      <input type="hidden" name="operation" value={operation} />
      {recordId ? <input type="hidden" name="record_id" value={recordId} /> : null}
      {fields.map((item, index) => {
        if (section === "proyectos" && operation === "create" && item.name === "status") {
          return null;
        }
        const value = formValues[item.name];
        const id = `${operation}-${recordId ?? "new"}-${item.name}`;
        const common = {
          id,
          name: item.name,
          required: item.required,
          maxLength: item.maxLength,
          className: "field-control",
        };
        const group = fieldGroups[section]?.[item.name];
        const previousGroup = index > 0
          ? fieldGroups[section]?.[fields[index - 1]?.name]
          : undefined;
        return (
          <Fragment key={item.name}>
          {group && group !== previousGroup ? (
            <h3 className="mt-2 border-b border-slate-200 pb-2 text-sm font-semibold text-sky-700 md:col-span-2">
              {group}
            </h3>
          ) : null}
          <div
            className={item.kind === "textarea" || item.kind === "file" ? "md:col-span-2" : ""}
          >
            {item.kind !== "checkbox" ? (
              <div className="mb-1.5 flex min-h-5 items-center justify-between gap-3">
                <label htmlFor={id} className="text-sm font-medium text-slate-800">
                  {item.label}{item.required ? <span className="ml-1 text-sky-700" aria-hidden="true">*</span> : null}
                </label>
                {!item.required ? <span className="text-xs text-slate-500">Opcional</span> : null}
              </div>
            ) : null}
            {item.kind === "textarea" ? (
              <textarea
                {...common}
                rows={item.name === "description" || item.name === "comment" ? 5 : 3}
                value={typeof value === "string" ? value : ""}
                onChange={(event) => setFormValues((current) => ({ ...current, [item.name]: event.target.value }))}
                className={`${common.className} resize-y py-2`}
              />
            ) : item.kind === "select" ? (
              <select
                {...common}
                value={typeof value === "string" ? value : ""}
                onChange={(event) => setFormValues((current) => ({ ...current, [item.name]: event.target.value }))}
              >
                {!item.required && !item.options?.some((option) => option.value === "") ? (
                  <option value="">—</option>
                ) : null}
                {item.options?.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            ) : item.kind === "file" ? (
              <>
                <input type="hidden" name="main_image" value={typeof value === "string" ? value : ""} />
                <input
                  {...common}
                  ref={fileInputRef}
                  name="main_image_file"
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  aria-describedby={`${id}-help`}
                  onChange={(event) => {
                    const file = event.currentTarget.files?.[0] ?? null;
                    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
                    objectUrlRef.current = file ? URL.createObjectURL(file) : null;
                    setSelectedImage(file);
                    setFilePreviewUrl(objectUrlRef.current);
                    setImagePreviewFailed(false);
                  }}
                />
                <p id={`${id}-help`} className="mt-1 text-xs leading-5 text-slate-500">
                  JPEG, PNG, WebP o AVIF; máximo 8 MB. {operation === "update" && storedImageUrl ? "Deja este campo vacío para conservar la imagen actual." : ""}
                </p>
                {selectedImage ? <p className="mt-1 break-all text-xs text-sky-700">Imagen seleccionada: {selectedImage.name}</p> : null}
              </>
            ) : item.kind === "checkbox" ? (
              <label htmlFor={id} className="flex min-h-11 items-center gap-3 text-sm text-slate-800">
                <input
                  id={id}
                  name={item.name}
                  type="checkbox"
                  checked={value === true}
                  onChange={(event) => setFormValues((current) => ({ ...current, [item.name]: event.target.checked }))}
                  className="h-4 w-4 accent-sky-700"
                />
                <span>{item.label}{item.required ? <span className="ml-1 text-sky-700" aria-hidden="true">*</span> : null}</span>
              </label>
            ) : (
              <input
                {...common}
                type={item.kind}
                min={item.min}
                step={item.step}
                value={typeof value === "string" ? value : ""}
                onChange={(event) => {
                  const nextValue = event.target.value;
                  setFormValues((current) => ({
                    ...current,
                    [item.name]: nextValue,
                  }));
                  if (item.name === "main_image") setImagePreviewFailed(false);
                }}
              />
            )}
          </div>
          </Fragment>
        );
      })}
      {section === "proyectos" ? (
        <section className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 md:col-span-2 sm:grid-cols-2" aria-label="Vista previa multimedia">
          <div>
            <p className="mb-2 text-xs font-medium text-slate-600">Vista previa de imagen (16:9)</p>
            <div className="relative aspect-video overflow-hidden rounded-lg bg-slate-100">
              {previewImageUrl && !imagePreviewFailed ? (
                <Image src={previewImageUrl} alt="Vista previa de imagen principal" fill unoptimized sizes="(max-width: 640px) 100vw, 50vw" className="object-cover" onError={() => setImagePreviewFailed(true)} />
              ) : (
                <div className="flex h-full items-center justify-center px-4 text-center text-sm text-slate-500">{previewImageUrl ? "No se pudo cargar la imagen." : "Selecciona una imagen para ver la vista previa."}</div>
              )}
            </div>
          </div>
          <div>
            <p className="mb-2 text-xs font-medium text-slate-600">Vista previa de YouTube</p>
            <div className="relative flex aspect-video items-center justify-center overflow-hidden rounded-lg bg-slate-100">
              {youtubePreview?.thumbnailUrl ? (
                <Image src={youtubePreview.thumbnailUrl} alt="Miniatura del video de YouTube" fill unoptimized sizes="(max-width: 640px) 100vw, 50vw" className="object-cover" />
              ) : (
                <p className="px-4 text-center text-sm text-slate-500">
                  {youtubePreview ? "Es una playlist; no se puede asegurar una miniatura de la lista completa." : "Una URL válida de video o playlist aparecerá aquí."}
                </p>
              )}
            </div>
            {youtubePreview ? <p className="mt-2 text-xs text-red-700">Se identificará como tutorial. El enlace original se conservará.</p> : null}
          </div>
        </section>
      ) : null}
      {state.error || state.success ? (
        <p
          className={`rounded-lg border px-3 py-2 text-sm md:col-span-2 ${
            state.error
              ? "border-red-200 bg-red-50 text-red-700"
              : "border-emerald-200 bg-emerald-50 text-emerald-700"
          }`}
          role={state.error ? "alert" : "status"}
          aria-live="polite"
        >
          {state.error || state.success}
        </p>
      ) : null}
      <div className="space-y-3 border-t border-slate-200 pt-4 md:col-span-2">
        {section === "proyectos" ? (
          <p className="text-xs leading-5 text-slate-500">
            {operation === "create"
              ? "Elige si quieres dejar el proyecto como borrador o publicarlo."
              : "Guarda el estado actual o selecciona una acción de publicación."}
          </p>
        ) : null}
        {section === "proyectos" ? (
          <div className="flex flex-wrap gap-3">
            {operation === "update" ? (
              <button type="submit" disabled={pending} className="button-primary min-h-11 px-4">
                {pending ? "Guardando…" : "Guardar cambios"}
              </button>
            ) : null}
            <button type="submit" name="project_intent" value="DRAFT" disabled={pending} className="button-secondary min-h-11 px-4 disabled:opacity-60">
              {pending ? "Guardando…" : "Guardar como borrador"}
            </button>
            <button type="submit" name="project_intent" value="PUBLISHED" disabled={pending} className={operation === "create" ? "button-primary min-h-11 px-4 disabled:opacity-60" : "button-secondary min-h-11 px-4 disabled:opacity-60"}>
              {pending ? "Guardando…" : operation === "create" ? "Publicar proyecto" : "Publicar / actualizar"}
            </button>
            <button type="button" onClick={cancelFormChanges} disabled={pending} className="button-secondary min-h-11 px-4 disabled:opacity-50">
              Cancelar
            </button>
          </div>
        ) : (
          <div className="flex flex-wrap gap-3">
            <button type="submit" disabled={pending} className="button-primary min-h-11 px-4">
              {pending ? "Guardando…" : operation === "create" ? "Crear registro" : "Guardar cambios"}
            </button>
            <button type="button" onClick={cancelFormChanges} disabled={pending} className="button-secondary min-h-11 px-4 disabled:opacity-50">
              Cancelar
            </button>
          </div>
        )}
      </div>
    </form>
  );
}
