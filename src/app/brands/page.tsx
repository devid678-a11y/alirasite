import React from "react";
import Link from "next/link";
import { getPublicProducts } from "@/catalog-data/public-catalog";
import { brandDirectory, matchesBrand } from "@/catalog-data/brands";
import brands from "@/data/brands.json";
import styles from "./page.module.css";

export const metadata = {
  "title": "Бренды измерительного оборудования",
  "description": "Производители и бренды измерительного оборудования, которое поставляет, обслуживает и сопровождает компания «Алира».",
  "alternates": {
    "canonical": "/brands"
  }
};

export default async function BrandsPage() {
  const products = await getPublicProducts();
  const available = brandDirectory.filter((brand) => products.some((product) => matchesBrand(product, brand.terms)));
  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <h1 className={styles.title}>Бренды и Производители</h1>

        <div className={styles.brandsList}>
          {available.map((brand) => (
            <div key={brand.id} className={styles.brandRow}>
              <div className={styles.brandLogo}>{brand.name}</div>
              <div className={styles.brandInfo}><h2><Link href={`/brands/${brand.id}`}>Оборудование {brand.name}</Link></h2></div>
            </div>
          ))}
          {brands.filter(brand => !available.some(item => item.id === brand.id)).map(brand => (
            <div key={brand.id} className={styles.brandRow}>
              <div className={styles.brandLogo}>{brand.name}</div>
              <div className={styles.brandInfo}>
                <h2>Оборудование {brand.name}</h2>
                <p>{brand.description}</p>

              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
