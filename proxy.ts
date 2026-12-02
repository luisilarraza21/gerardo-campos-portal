/**
 * Next 16 — antes middleware.ts, ahora proxy.ts.
 *
 * Compone dos middlewares:
 *  - next-intl: rutas del sitio público /[locale]/...
 *  - Supabase auth: refresca sesión + protege /admin/*
 *
 * Rutas que NO pasan por ninguno (passthrough directo):
 *  - /api/*    → cada handler maneja su propia auth
 *  - /passport/*  → público, no localizado
 *  - /aliados/*   → privado por token, no localizado (ES solo)
 *  - /pel/*       → sitio estático embebido de Penguin Endless Love (public/pel)
 *  - /brief       → formulario no listado (link en PDF), no localizado (ES solo)
 *  - /admin/login → público, no debe pasar por updateSession (causaba loop)
 *  - /manifest.webmanifest, /sitemap.xml, /robots.txt → archivos de root,
 *    no deben caer en intl middleware (los reescribiría a /es/...)
 */
import createMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";
import { routing } from "@/lib/i18n/routing";
import { updateSession } from "@/lib/supabase/proxy";

const intlMiddleware = createMiddleware(routing);

// Archivos de root del App Router (file-based metadata) — pasthrough siempre.
const ROOT_FILES = new Set([
  "/manifest.webmanifest",
  "/sitemap.xml",
  "/robots.txt",
  "/sw.js",
  "/sw.js.map",
]);

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 1) Archivos generados a root del App Router: passthrough.
  if (ROOT_FILES.has(pathname)) {
    return NextResponse.next();
  }

  // 2) /admin/login: público (no requiere sesión, no pasamos por updateSession).
  //    updateSession llamaba a NextResponse.next con cookies mutadas
  //    y eso disparaba un loop en producción.
  if (pathname === "/admin/login" || pathname.startsWith("/admin/login/")) {
    return NextResponse.next();
  }

  // 3) /admin/*: auth Supabase (refresca sesión + redirige si no logueado)
  if (pathname.startsWith("/admin")) {
    return updateSession(request);
  }

  // 4) /api, /passport y /aliados: passthrough — los handlers gestionan lo suyo
  if (
    pathname.startsWith("/api") ||
    pathname.startsWith("/passport") ||
    pathname.startsWith("/aliados") ||
    pathname === "/brief"
  ) {
    return NextResponse.next();
  }

  // 5) El resto (sitio público bilingüe): intl
  return intlMiddleware(request);
}

export const config = {
  // Excluir TODOS los archivos estáticos servidos desde /public.
  // Sin esto, next-intl redirige /brand/X.woff2 -> /es/brand/X.woff2 y se rompe
  // @font-face de las tipografías + Image src de logos/stickers/video.
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|icons/.*|brand/.*|pel/.*|.*\\.(?:svg|png|jpg|jpeg|gif|webp|avif|ico|woff|woff2|ttf|otf|eot|mp4|webm|mp3|wav|pdf|zip)$).*)",
  ],
};
