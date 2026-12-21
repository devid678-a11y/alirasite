import fs from "node:fs/promises";
import path from "node:path";
import { getProducts } from "@/app/actions/cms";
import omega from "./omega.json";

export async function getPublicCategories() {
  const file = await fs.readFile(path.join(process.cwd(), "src/data/categories.json"), "utf-8");
  const categories = JSON.parse(file);
  const existingIds = new Set(categories.map((category: { id: string }) => category.id));
  return [...categories, ...omega.categories.filter((category: { id: string }) => !existingIds.has(category.id))];
}

export async function getPublicProducts() {
  const products = (await getProducts()) || [];
  const existingIds = new Set(products.map((product: { id: string }) => product.id));
  return [...products, ...omega.products.filter((product: { id: string }) => !existingIds.has(product.id))];
}
