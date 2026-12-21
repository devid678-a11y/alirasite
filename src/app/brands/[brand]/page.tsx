import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublicProducts } from "@/catalog-data/public-catalog";
import { brandDirectory, matchesBrand } from "@/catalog-data/brands";
import { ProductCard } from "@/components/ProductCard";
import styles from "../page.module.css";

type Props = { params: Promise<{ brand: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { brand } = await params;
  const entry = brandDirectory.find((item) => item.id === brand);
  if (!entry) return {};
  return {
    title: { absolute: `Оборудование ${entry.name} | АЛИРА` },
    description: `Оборудование ${entry.name} в каталоге АЛИРЫ. Запросите информацию о поставке и метрологическом сопровождении.`,
    alternates: { canonical: `/brands/${entry.id}` },
  };
}

export default async function BrandPage({ params }: Props) {
  const { brand } = await params;
  const entry = brandDirectory.find((item) => item.id === brand);
  if (!entry) notFound();
  const products = (await getPublicProducts()).filter((product) => matchesBrand(product, entry.terms));
  if (!products.length) notFound();
  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <p><Link href="/brands">Бренды и производители</Link></p>
        <h1 className={styles.title}>Оборудование {entry.name}</h1>
        <p>Оборудование {entry.name} в каталоге АЛИРЫ. По каждой модели можно запросить коммерческое предложение и уточнить возможность поверки.</p>
        <p><Link href="/services/verification">Поверка средств измерений</Link> · <Link href="/registry">Госреестр СИ</Link></p>
        <div className={styles.productGrid}>
          {products.map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
      </div>
    </main>
  );
}
