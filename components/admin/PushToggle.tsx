"use client";

import { useEffect, useState } from "react";
import { deletePushSubscription, savePushSubscription } from "@/lib/admin/push-actions";

const register = () => navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" });

/** Turns the notices of new appointments on or off for this device. */
export default function PushToggle({ publicKey }: { publicKey: string }) {
  const [status, setStatus] = useState<"loading" | "unsupported" | "off" | "on">("loading");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function readStatus() {
      if (!("serviceWorker" in navigator) || !("PushManager" in window)) return setStatus("unsupported");
      const registration = await navigator.serviceWorker.getRegistration("/");
      setStatus((await registration?.pushManager.getSubscription()) ? "on" : "off");
    }
    readStatus().catch(() => setStatus("off"));
  }, []);

  async function turnOn() {
    if ((await Notification.requestPermission()) !== "granted") {
      return setError("El navegador tiene bloqueados los avisos. Permítelos en los ajustes de este sitio.");
    }
    await register();
    const registration = await navigator.serviceWorker.ready;
    const subscription = await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: publicKey });
    if (!(await savePushSubscription(subscription.toJSON()))) {
      await subscription.unsubscribe();
      return setError("No se pudieron activar los avisos. Inténtalo de nuevo.");
    }
    setStatus("on");
    await registration.showNotification("Avisos activados", {
      body: "Aquí verás las citas nuevas.",
      icon: "/icons/icon-192.png",
    });
  }

  async function turnOff() {
    const registration = await navigator.serviceWorker.ready;
    const subscription = await registration.pushManager.getSubscription();
    if (subscription) {
      await deletePushSubscription(subscription.endpoint);
      await subscription.unsubscribe();
    }
    setStatus("off");
  }

  async function toggle() {
    setError("");
    setPending(true);
    try {
      await (status === "on" ? turnOff() : turnOn());
    } catch (reason) {
      // Brave blocks the push service until the person allows it.
      setError(reason instanceof DOMException && reason.name === "AbortError"
        ? "El navegador bloquea los avisos. En Brave, entra en Configuración, Privacidad y seguridad, y activa los servicios de Google para mensajería push. Luego reinicia Brave."
        : "No se pudo cambiar. Revisa tu conexión e inténtalo de nuevo.");
    } finally {
      setPending(false);
    }
  }

  if (status === "loading") return null;
  return (
    <section className="surface-card mb-6 flex flex-wrap items-center justify-between gap-3 p-4">
      <div>
        <h2 className="font-medium text-slate-900">Avisos en este dispositivo</h2>
        <p className="mt-1 text-sm text-slate-600">
          {status === "on"
            ? "Te avisaremos cuando un cliente agende o cambie una cita."
            : status === "off"
              ? "Recibe una notificación cuando un cliente agende una cita, aunque la página esté cerrada."
              : "Este navegador no los admite. En iPhone, añade la página a la pantalla de inicio y ábrela desde ahí."}
        </p>
        {error ? <p className="mt-1 text-sm text-red-700" role="alert">{error}</p> : null}
      </div>
      {status === "unsupported" ? null : (
        <button type="button" onClick={toggle} disabled={pending} className={status === "on" ? "button-secondary" : "button-primary"}>
          {pending ? "Un momento…" : status === "on" ? "Desactivar" : "Activar avisos"}
        </button>
      )}
    </section>
  );
}
