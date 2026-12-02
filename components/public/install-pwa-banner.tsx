"use client";

import { useEffect, useState } from "react";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

const DISMISS_KEY = "innova_install_banner_dismissed_at";
const DISMISS_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 días

/**
 * Banner discreto en mobile invitando a instalar la PWA.
 * Aparece después de ~30s en el sitio y se oculta 7 días si el usuario
 * lo descarta. En iOS Safari no se dispara `beforeinstallprompt`, así
 * que mostramos instrucciones manuales si es iPhone.
 */
export function InstallPwaBanner() {
  const [evt, setEvt] = useState<BeforeInstallPromptEvent | null>(null);
  const [iosHint, setIosHint] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Persistencia del dismiss
    const dismissedAt = Number(
      typeof window !== "undefined"
        ? window.localStorage.getItem(DISMISS_KEY) ?? "0"
        : "0",
    );
    if (Date.now() - dismissedAt < DISMISS_TTL_MS) return;

    // Already installed?
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(display-mode: standalone)").matches
    ) {
      return;
    }

    const isIOS =
      /iPad|iPhone|iPod/.test(navigator.userAgent) &&
      !("MSStream" in window);

    const onPrompt = (e: Event) => {
      e.preventDefault();
      setEvt(e as BeforeInstallPromptEvent);
      // Esperar 30s antes de aparecer
      setTimeout(() => setVisible(true), 30_000);
    };

    window.addEventListener("beforeinstallprompt", onPrompt);

    // iOS no dispara beforeinstallprompt — usamos hint con instrucciones
    if (isIOS) {
      const t = setTimeout(() => {
        setIosHint(true);
        setVisible(true);
      }, 30_000);
      return () => {
        clearTimeout(t);
        window.removeEventListener("beforeinstallprompt", onPrompt);
      };
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
    };
  }, []);

  function dismiss() {
    window.localStorage.setItem(DISMISS_KEY, String(Date.now()));
    setVisible(false);
  }

  async function install() {
    if (!evt) return;
    await evt.prompt();
    const choice = await evt.userChoice;
    if (choice.outcome === "accepted") dismiss();
    setEvt(null);
  }

  if (!visible || (!evt && !iosHint)) return null;

  return (
    <div className="fixed inset-x-3 bottom-3 z-40 rounded-lg border border-gce-concrete/15 bg-gce-structure-soft p-4 shadow-2xl sm:left-auto sm:bottom-6 sm:right-6 sm:max-w-sm">
      <div className="flex items-start gap-3">
        <div className="flex-1">
          <div className="text-sm font-medium">Instalar como app</div>
          <p className="mt-1 text-xs text-bone/75">
            {iosHint
              ? "En Safari, toca Compartir → \"Agregar a inicio\" para tenerlo como app."
              : "Acceso rápido desde tu pantalla de inicio. Funciona offline."}
          </p>
          <div className="mt-3 flex gap-2">
            {!iosHint && (
              <button
                type="button"
                onClick={install}
                className="rounded-md bg-gce-accent px-3 py-1 text-xs font-medium text-white"
              >
                Instalar
              </button>
            )}
            <button
              type="button"
              onClick={dismiss}
              className="rounded-md px-3 py-1 text-xs text-bone/75 hover:bg-gce-structure-soft"
            >
              Ahora no
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
