/**
 * Tipado de mensajes next-intl — `t("home.discoverWork")` autocompletado.
 */
import type { routing } from "@/lib/i18n/routing";
import type messages from "./messages/es.json";

declare module "next-intl" {
  interface AppConfig {
    Locale: (typeof routing.locales)[number];
    Messages: typeof messages;
  }
}
