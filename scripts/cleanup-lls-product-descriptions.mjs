import fs from "node:fs/promises";
import path from "node:path";

const productsPath = path.join(process.cwd(), "src", "data", "products.json");
const products = JSON.parse(await fs.readFile(productsPath, "utf8"));
const cleanDescription = (description) => description
  .split(/(https?:\/\/[^\s<>"']+)/giu)
  .map((part, index) => {
    if (index % 2 === 1) return part;
    return part
      .replace(/(?:компания\s+)?(?:АО\s*)?[«"„]*\s*ЛЛС\s*[»"]*[^.!?]*(?:[.!?](?=\s|$)|$)/giu, (match) => {
        // Keep unusually long text intact; remove only the company reference.
        return match.length > 350 ? match.replace(/(?:АО\s*)?[«"„]*ЛЛС[»"]*/giu, "") : "";
      })
      .replace(/(?:АО\s*)?[«"„]*ЛЛС\s*[»"]*/giu, "");
  })
  .join("")
  .trim();

let changed = 0;

for (const product of products) {
  if (typeof product.description !== "string") continue;

  const cleaned = cleanDescription(product.description);
  if (cleaned === product.description) continue;
  product.description = cleaned;
  changed += 1;
}

if (changed > 0) {
  await fs.writeFile(productsPath, `${JSON.stringify(products, null, 2)}\n`, "utf8");
}

console.log(`Очистка описаний завершена: ${changed} карточек; всего карточек: ${products.length}.`);
