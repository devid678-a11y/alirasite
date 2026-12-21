import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = "https://xn--80aapko5acgl.xn--p1ai"; // алирасерт.рф

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/admin",
        "/admin/*",
        "/api/*",
        "/cabinet-preview/",
        "/template-preview/",
      ],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
