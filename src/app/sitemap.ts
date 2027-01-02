import { verificationCategories } from "./services/verification/category-data";
import { MetadataRoute } from "next";
import { getPublicCategories, getPublicProducts } from "@/catalog-data/public-catalog";
import { canonicalCatalogSegment, getCanonicalCategoryPath } from "./catalog/catalog-utils";
import { brandDirectory, matchesBrand } from "@/catalog-data/brands";
import { listArticles } from "@/lib/blog";

const getCategoryPath = getCanonicalCategoryPath;
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = "https://xn--80aapko5acgl.xn--p1ai"; // алирасерт.рф

  // 1. Static Pages
  const staticRoutes = [
    "",
    "/about",
    "/blog",
    "/contacts",
    "/services",
    "/brands",
    "/catalog",
    "/agreement",
    "/privacy",
    "/registry",
    "/services/verification",
    "/services/verification/spectrum-analyzers",
    ...Object.keys(verificationCategories).filter(c => c !== "analizatory-spektra").map(c => "/services/verification/" + c),
    "/services/gosreestr",
    "/services/repair",
    "/request-quote"
  ].map((route) => ({
    url: `${baseUrl}${route}`,

    changeFrequency: "daily" as const,
    priority: route === "" ? 1.0 : 0.8,
  }));

  // Read categories and products from files
  let categories: any[] = [];
  try {
    categories = await getPublicCategories();
  } catch (e) {
    console.error("Sitemap category read error:", e);
  }

  // 2. Dynamic Categories
  const categoryRoutes = categories.map((cat: any) => {
    const catPath = getCategoryPath(cat.id, categories);
    return {
      url: `${baseUrl}/catalog/${catPath}`,

      changeFrequency: "weekly" as const,
      priority: 0.8,
    };
  });

  // 3. Dynamic Products
  let productRoutes: MetadataRoute.Sitemap = [];
  try {
    const products = await getPublicProducts();
    for (const brand of brandDirectory) {
      if (products.some((product: any) => matchesBrand(product, brand.terms))) {
        staticRoutes.push({
          url: `${baseUrl}/brands/${brand.id}`,
          changeFrequency: "daily" as const,
          priority: 0.8,
        });
      }
    }
    productRoutes = products.filter((p: any) => p?.id).map((p: any) => {
      const rawCategory = p.categoryId || p.category;
      const targetCategoryId = typeof rawCategory === "string" ? rawCategory : rawCategory?.id || rawCategory?.uid || rawCategory?.documentId;
      const catPath = targetCategoryId ? getCategoryPath(String(targetCategoryId), categories) : "";
      const productPath = [catPath, canonicalCatalogSegment(String(p.id || ""))].filter(Boolean).join("/");
      
      return {
        url: `${baseUrl}/catalog/${productPath}`,

        changeFrequency: "weekly" as const,
        priority: 0.7,
      };
    });
  } catch (err) {
    console.error("Sitemap product fetch error:", err);
  }

  const articleRoutes = (await listArticles()).filter(a => a.published).map(a => ({ url: `${baseUrl}/blog/${a.slug}`, lastModified: new Date(a.updatedAt) }));
  return [...new Map([...staticRoutes, ...categoryRoutes, ...productRoutes, ...articleRoutes].map(route => [route.url, route])).values()];
}

