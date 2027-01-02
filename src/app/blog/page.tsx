import Link from "next/link";
import { listArticles } from "@/lib/blog";
import styles from "./styles.module.css";
export const dynamic = "force-dynamic";
export const metadata = { title: "Статьи о метрологии | АЛИРА", description: "Практические материалы о поверке и средствах измерений.", alternates: { canonical: "/blog" } };
export default async function BlogPage() {
  const articles = (await listArticles()).filter(a => a.published).sort((a,b) => b.publishedAt.localeCompare(a.publishedAt));
  return <main className={styles.page}><Link href="/">Главная</Link><h1>Статьи о метрологии</h1><p>Поверка, средства измерений и практические вопросы.</p><div className={styles.grid}>{articles.map(a => <article key={a.id} className={styles.card}><time dateTime={a.publishedAt}>{new Date(a.publishedAt).toLocaleDateString("ru-RU")}</time><h2><Link href={`/blog/${a.slug}`}>{a.title}</Link></h2><p>{a.description}</p><Link href={`/blog/${a.slug}`}>Читать статью →</Link></article>)}</div>{!articles.length && <p>Скоро здесь появятся статьи.</p>}</main>;
}
