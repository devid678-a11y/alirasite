import fs from "node:fs/promises";
import path from "node:path";
import { getProducts } from "@/app/actions/cms";
import omega from "./omega.json";
import { gtCategories, gtProducts } from "./gt-catalog";
import { cleanProductDescription } from "./clean-description";

export async function getPublicCategories() {
  const file = await fs.readFile(path.join(process.cwd(), "src/data/categories.json"), "utf-8");
  const categories = JSON.parse(file);
  const merged = [...categories];
  const existingIds = new Set(merged.map((category: { id: string }) => category.id));
  for (const category of [...omega.categories, ...gtCategories]) {
    if (existingIds.has(category.id)) continue;
    merged.push(category);
    existingIds.add(category.id);
  }
  return merged;
}

export async function getPublicProducts() {
  const products = (await getProducts()) || [];
  const byId = new Map<string, any>(products.map((product: { id: string }) => [product.id, product]));
  for (const product of omega.products) {
    const existing = byId.get(product.id);
    if (!existing) {
      byId.set(product.id, product);
    } else if (product.id === "rentgenovskiy-apparat-mart-250") {
      // The listing already existed before the import. Keep its CMS data and add the supplier gallery and documents.
      byId.set(product.id, {
        ...existing,
        brand: existing.brand && existing.brand.toLowerCase() !== "unknown" ? existing.brand : product.brand,
        description: existing.description || product.description,
        images: [...new Set([existing.image, ...product.images].filter(Boolean))],
        tables: product.tables,
        docs: product.docs,
        registry: product.registry,
      });
    }
  }
  for (const product of gtProducts) {
    if (!byId.has(product.id)) byId.set(product.id, product);
  }
  return [...byId.values()].map((product) => {
    if (typeof product.description !== "string" || !/ллс/i.test(product.description)) return product;
    return { ...product, description: cleanProductDescription(product.description) };
  });
}
