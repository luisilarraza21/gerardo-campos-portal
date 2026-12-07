import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import withSerwistInit from "@serwist/next";

const nextConfig: NextConfig = {
  // Evita warning "Next.js inferred your workspace root" — root explícito.
  outputFileTracingRoot: process.cwd(),
  // pdfkit (dependencia de @react-pdf/renderer) carga sus fuentes estándar
  // (.afm y standard-fonts/*.cjs) con require() dinámico en runtime — el
  // tracing automático de Vercel no las detecta y la función serverless
  // crashea con MODULE_NOT_FOUND. Se incluyen explícitamente.
  outputFileTracingIncludes: {
    "**/*": [
      "./node_modules/pdfkit/js/**/*",
      "./node_modules/.pnpm/pdfkit@*/node_modules/pdfkit/js/**/*",
      // Fuentes/imágenes que el generador de PDF (lib/pdf/certificate-document.tsx)
      // lee del disco en vez de por HTTP a nuestro propio dominio — un fetch
      // a sí misma desde dentro de la función serverless era una condición
      // de carrera real (a veces perdía la carrera y el texto/cinta
      // desaparecían del PDF sin ningún error).
      "./public/brand/gerardo-campos/fonts/**/*",
      "./public/brand/gerardo-campos/certificado-cinta-teal.png",
      "./public/brand/gerardo-campos/certificado-firma-oficial.png",
      "./public/brand/gerardo-campos/logo-isotype-color.png",
    ],
  },
  images: {
    // 4-dic-2026: se agotó el cupo gratis de transformaciones de Vercel (402).
    // Las fotos se sirven tal cual; falta hacer copias livianas para la tienda.
    unoptimized: true,
    remotePatterns: [
      // Supabase local
      { protocol: "http", hostname: "127.0.0.1", port: "54321" },
      { protocol: "http", hostname: "localhost", port: "54321" },
      // Supabase cloud
      { protocol: "https", hostname: "*.supabase.co" },
      { protocol: "https", hostname: "*.supabase.in" },
      // Placeholder de imágenes de muestra
      { protocol: "https", hostname: "placehold.co" },
      // Diario de Instagram (lib/public/instagram.ts)
      { protocol: "https", hostname: "*.cdninstagram.com" },
      { protocol: "https", hostname: "*.fbcdn.net" },
    ],
  },
  experimental: {
    serverActions: {
      // OJO: en Vercel el tope real es 4,5 MB por petición (413 FUNCTION_PAYLOAD_TOO_LARGE)
      // y este valor NO lo sube. Las fotos del admin se reducen en el navegador
      // (lib/admin/compress-image.ts) para no pasarlo.
      bodySizeLimit: "12mb",
    },
  },
  async redirects() {
    // Dirección corta de Penguin. La página usa rutas relativas, por eso se
    // redirige al archivo en vez de reescribir.
    return [
      { source: "/pel", destination: "/pel/index.html", permanent: false },
    ];
  },
  async rewrites() {
    // Las obras certificadas (PEL-0001…) se publican en el sitio de Rafael, que
    // es el destino de los chips. La isla y el certificado de /pel las leen de
    // ahí, por el mismo origen, para no tener dos copias de los datos.
    // SOLO .json con nombre simple (ids de obra e index): la respuesta de un
    // destino externo sale sin nuestros encabezados de seguridad, así que nunca
    // debe poder traer HTML u otro tipo de archivo (revisión de Luis, PR #1).
    return [
      {
        source: "/pel/obras/:file([a-z0-9]{1,40}\\.json)",
        destination: "https://penguin-endless-love.vercel.app/obras/:file",
      },
    ];
  },
  async headers() {
    const csp = [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
      "style-src 'self' 'unsafe-inline'",
      // Diario de Instagram: con unoptimized:true el navegador carga las fotos directo de Instagram.
      "img-src 'self' data: blob: https://*.supabase.co https://*.supabase.in https://placehold.co https://*.cdninstagram.com https://*.fbcdn.net http://127.0.0.1:54321 http://localhost:54321",
      "font-src 'self' data:",
      "connect-src 'self' https://*.supabase.co https://*.supabase.in wss://*.supabase.co http://127.0.0.1:54321 ws://127.0.0.1:54321",
      // /penguin muestra el sitio de Penguin (/pel, mismo origen) en una ventana.
      "frame-src 'self'",
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'",
    ].join("; ");
    // CSP propio del sitio embebido /pel (Penguin Endless Love): necesita las
    // fuentes de Google Fonts y blob:/data: para las texturas del 3D. Three.js
    // está vendorizado en /pel/vendor, así que no se abre ningún CDN de scripts.
    const pelCsp = [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline'",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' data: https://fonts.gstatic.com",
      "img-src 'self' data: blob:",
      "connect-src 'self' blob: data: https://*.supabase.co",
      "worker-src 'self' blob:",
      // Solo el propio portal puede enmarcarlo (ventana de /penguin).
      "frame-ancestors 'self'",
      "base-uri 'self'",
      "form-action 'self'",
    ].join("; ");
    const securityHeaders = [
      { key: "X-Frame-Options", value: "DENY" },
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      {
        key: "Permissions-Policy",
        value:
          "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()",
      },
      {
        key: "Strict-Transport-Security",
        value: "max-age=63072000; includeSubDomains; preload",
      },
    ];
    return [
      {
        // Todo el sitio salvo /pel (que lleva su propio CSP más abajo)
        source: "/((?!pel/).*)",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          ...securityHeaders,
        ],
      },
      {
        // Penguin Endless Love embebido. Sin indexar hasta el lanzamiento
        // (faltan precios, dominio, textos y fotos — ver docs/MAP.md).
        source: "/pel/:path*",
        headers: [
          { key: "Content-Security-Policy", value: pelCsp },
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          ...securityHeaders.map((h) =>
            h.key === "X-Frame-Options" ? { ...h, value: "SAMEORIGIN" } : h,
          ),
        ],
      },
      {
        source: "/pel/models/:file*",
        headers: [
          { key: "Content-Type", value: "model/gltf-binary" },
          { key: "Cache-Control", value: "public, max-age=604800" },
        ],
      },
      {
        source: "/pel/img/:file*",
        headers: [{ key: "Cache-Control", value: "public, max-age=604800" }],
      },
      {
        // El admin no debería indexarse jamás
        source: "/admin/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        // Brief estratégico: formulario no listado, solo por link
        source: "/brief",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
        ],
      },
      {
        // Círculo de aliados: privado por token — ni indexable ni cacheable
        source: "/aliados/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
          { key: "Cache-Control", value: "private, no-store" },
        ],
      },
    ];
  },
};

const withNextIntl = createNextIntlPlugin("./lib/i18n/request.ts");

const withSerwist = withSerwistInit({
  swSrc: "app/sw.ts",
  swDest: "public/sw.js",
  // En dev, el SW activo entorpece HMR — desactivado.
  disable: process.env.NODE_ENV === "development",
  // No precache /admin ni /api/auth (privadas / mutables)
  exclude: [/^\/admin/, /^\/api\/auth/, /\/_next\/data\//],
});

export default withSerwist(withNextIntl(nextConfig));
