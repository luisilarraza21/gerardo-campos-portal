/// <reference lib="webworker" />
/**
 * Service Worker (Serwist).
 * Compilado a public/sw.js en build time por @serwist/next.
 *
 * Estrategias:
 *   - assets estáticos (_next/static, icons, fonts) → cache-first
 *   - rutas públicas del artista (obras, eventos, tienda) → network-first
 *     (red si hay conexión — ve el deploy más reciente sin recargar dos veces;
 *     cae a cache solo si no hay red, para mantener el soporte offline de la PWA)
 *   - admin, api/auth → network-first (sin cache)
 */
import { defaultCache } from "@serwist/next/worker";
import { Serwist, NetworkFirst, NetworkOnly } from "serwist";
import type { PrecacheEntry, SerwistGlobalConfig } from "serwist";

declare global {
  interface WorkerGlobalScope extends SerwistGlobalConfig {
    __SW_MANIFEST: (PrecacheEntry | string)[] | undefined;
  }
}

declare const self: ServiceWorkerGlobalScope;

const serwist = new Serwist({
  precacheEntries: self.__SW_MANIFEST,
  precacheOptions: { cleanupOutdatedCaches: true },
  skipWaiting: true,
  clientsClaim: true,
  navigationPreload: true,
  runtimeCaching: [
    // /admin y auth: jamás cacheamos (datos privados o login state)
    {
      matcher: /^\/(admin|api\/auth)/,
      handler: new NetworkFirst({
        cacheName: "admin-network-first",
        networkTimeoutSeconds: 5,
      }),
    },
    // /aliados: página privada por token revocable — jamás se guarda en cache
    // (un link desactivado no debe seguir abriéndose desde el cache del navegador).
    {
      matcher: /^\/aliados\//,
      handler: new NetworkOnly(),
    },
    // Páginas públicas del artista: network-first — prioriza la versión recién
    // deployada; solo cae a la cache (respuesta anterior) si no hay conexión.
    {
      matcher: ({ request, url }) =>
        request.mode === "navigate" &&
        !url.pathname.startsWith("/admin") &&
        !url.pathname.startsWith("/api"),
      handler: new NetworkFirst({
        cacheName: "public-pages",
        networkTimeoutSeconds: 5,
      }),
    },
    // El resto (assets, imágenes, etc.): las reglas default de Serwist
    ...defaultCache,
  ],
});

serwist.addEventListeners();
