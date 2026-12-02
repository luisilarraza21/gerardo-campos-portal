/**
 * Wrappers de Link/redirect/router que respetan el locale activo.
 * Usar SIEMPRE estos en lugar de next/link en componentes localizados.
 */
import { createNavigation } from "next-intl/navigation";
import { routing } from "./routing";

export const { Link, redirect, usePathname, useRouter, getPathname } =
  createNavigation(routing);
