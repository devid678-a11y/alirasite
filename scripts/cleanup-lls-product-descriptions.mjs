import fs from "node:fs/promises";
import path from "node:path";

const productsPath = path.join(process.cwd(), "src", "data", "products.json");
const products = JSON.parse(await fs.readFile(productsPath, "utf8"));
const companyReference = /АО\s*[«"„]?\s*ЛЛС\s*[»"]?/iu;
const strayHeading = /Обработка\s+и\s+анализ\s+полноцветных\s+изображений\s*$/iu;

let changed = 0;

for (const product of products) {
  if (typeof product.description !== "string") continue;

  const match = companyReference.exec(product.description);
  if (!match) continue;

  let cutAt = match.index;
  const prefix = product.description.slice(0, cutAt);
  const heading = strayHeading.exec(prefix);
  if (heading) cutAt = heading.index;

  product.description = product.description.slice(0, cutAt).trimEnd();
  changed += 1;
}

if (changed > 0) {
  await fs.writeFile(productsPath, `${JSON.stringify(products, null, 2)}\n`, "utf8");
}

console.log(`Очистка описаний завершена: ${changed} карточек; всего карточек: ${products.length}.`);
