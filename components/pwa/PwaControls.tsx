"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
};

function subscribeToNothing() {
  return () => {};
}

function subscribeToNetwork(onChange: () => void) {
  window.addEventListener("online", onChange);
  window.addEventListener("offline", onChange);
  return () => {
    window.removeEventListener("online", onChange);
    window.removeEventListener("offline", onChange);
  };
}

function getOfflineState() {
  return !navigator.onLine;
}

function subscribeToInstalledState(onChange: () => void) {
  const displayMode = window.matchMedia("(display-mode: standalone)");
  displayMode.addEventListener("change", onChange);
  window.addEventListener("appinstalled", onChange);
  return () => {
    displayMode.removeEventListener("change", onChange);
    window.removeEventListener("appinstalled", onChange);
  };
}

function getInstalledState() {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

function getManualInstallInstructions(): string | null {
  const userAgent = navigator.userAgent;
  const isAppleMobile =
    /iPhone|iPad|iPod/.test(userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

  if (
    isAppleMobile &&
    /Safari/.test(userAgent) &&
    !/CriOS|FxiOS|EdgiOS|OPiOS/.test(userAgent)
  ) {
    return "En Safari, toca Compartir y elige “Añadir a pantalla de inicio”.";
  }
  if (/Android/.test(userAgent) && /Chrome/.test(userAgent)) {
    return "En Chrome, abre el menú ⋮ y elige “Instalar aplicación” o “Añadir a pantalla de inicio”.";
  }
  if (/Edg\//.test(userAgent)) {
    return "En Microsoft Edge, abre el menú y elige Aplicaciones → Instalar este sitio como una aplicación.";
  }
  if (/Chrome\//.test(userAgent)) {
    return "En Chrome, abre el menú y elige “Instalar Johnny” o “Instalar página como aplicación”.";
  }
  return null;
}

export default function PwaControls() {
  const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(
    null,
  );
  const isOffline = useSyncExternalStore(
    subscribeToNetwork,
    getOfflineState,
    () => false,
  );
  const manualInstructions = useSyncExternalStore(
    subscribeToNothing,
    getManualInstallInstructions,
    () => null,
  );
  const isInstalled = useSyncExternalStore(
    subscribeToInstalledState,
    getInstalledState,
    () => false,
  );

  useEffect(() => {
    const onInstallPrompt = (event: Event) => {
      const candidate = event as InstallPromptEvent;
      if (typeof candidate.prompt !== "function") return;
      event.preventDefault();
      setInstallPrompt(candidate);
    };
    const onInstalled = () => {
      setInstallPrompt(null);
    };
    let disposed = false;
    let registration: ServiceWorkerRegistration | null = null;
    const updateRegistration = () => {
      if (!registration || !navigator.onLine) return;
      void registration
        .update()
        .catch((error: unknown) =>
          console.warn("No se pudo comprobar una actualización de Johnny.", error),
        );
    };

    window.addEventListener("beforeinstallprompt", onInstallPrompt);
    window.addEventListener("appinstalled", onInstalled);

    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      void navigator.serviceWorker
        .register("/sw.js", { scope: "/", updateViaCache: "none" })
        .then((activeRegistration) => {
          if (disposed) return;
          registration = activeRegistration;
          updateRegistration();
          document.addEventListener("visibilitychange", updateRegistration);
          window.addEventListener("online", updateRegistration);
        })
        .catch((error: unknown) => {
          console.warn("No se pudo registrar el service worker de Johnny.", error);
        });
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", onInstallPrompt);
      window.removeEventListener("appinstalled", onInstalled);
      disposed = true;
      document.removeEventListener("visibilitychange", updateRegistration);
      window.removeEventListener("online", updateRegistration);
    };
  }, []);

  async function installApp() {
    if (!installPrompt) return;
    try {
      await installPrompt.prompt();
      await installPrompt.userChoice;
    } catch (error) {
      console.warn("No se pudo iniciar la instalación de Johnny.", error);
    } finally {
      setInstallPrompt(null);
    }
  }

  const showInstall = !isInstalled;
  const showManualHelp =
    showInstall && !installPrompt && Boolean(manualInstructions);

  if (!isOffline && !installPrompt && !showManualHelp) return null;

  return (
    <>
      {isOffline ? (
        <p
          className="notice notice-warning fixed inset-x-4 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-[60] shadow-md sm:right-auto sm:max-w-sm"
          role="status"
        >
          Parece que estás sin conexión. Los formularios y los datos actualizados requieren Internet.
        </p>
      ) : null}
      {showInstall && (installPrompt || showManualHelp) ? (
        <aside
          aria-label="Instalar la aplicación"
          className="install-prompt bg-ink pb-[max(1.5rem,env(safe-area-inset-bottom))] text-sm text-slate-300"
        >
          <div className="page-container">
            {installPrompt ? (
              <button type="button" onClick={() => void installApp()} className="min-h-11 underline underline-offset-4 hover:text-white">
                Instalar Johnny en este dispositivo
              </button>
            ) : (
              <details>
                <summary className="flex min-h-11 w-fit cursor-pointer items-center underline underline-offset-4 hover:text-white">
                  Añadir Johnny a este dispositivo
                </summary>
                <p className="leading-6">{manualInstructions}</p>
              </details>
            )}
          </div>
        </aside>
      ) : null}
    </>
  );
}
