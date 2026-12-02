/**
 * next-intl 4 — routing config.
 * Solo el sitio público del artista vive bajo [locale]; admin y passport no.
 */
import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["es", "en"],
  defaultLocale: "es",
  localePrefix: "always", // /es/... y /en/... siempre explícitos
});
