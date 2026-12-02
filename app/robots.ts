import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: ["/admin", "/api", "/aliados", "/brief", "/pel"] },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
