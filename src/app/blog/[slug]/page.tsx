import Link from "next/link";
import { notFound } from "next/navigation";
import { listArticles } from "@/lib/blog";
import styles from "../styles.module.css";
import React from "react";
export const dynamic = "force-dynamic";
async function find(slug: string) { return (await listArticles()).find(a => a.published && a.slug === slug); }
function inline(text: string): React.ReactNode[] { return text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\(https?:\/\/[^\s)]+\))/g).map((part, i) => { if (part.startsWith("**") && part.endsWith("**")) return <strong key={i}>{part.slice(2,-2)}</strong>; const match = /^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/.exec(part); return match ? <a key={i} href={match[2]} rel="noopener noreferrer">{match[1]}</a> : part; }); }
export async function generateMetadata({ params }: { params: Promise<{slug:string}> }) { const a = await find((await params).slug); return a ? { title: `${a.title} | АЛИРА`, description: a.description, alternates: { canonical: `/blog/${a.slug}` } } : {}; }
export default async function ArticlePage({ params }: { params: Promise<{slug:string}> }) {
  const article = await find((await params).slug); if (!article) notFound();
  const blocks = article.body.split(/\n\s*\n/);
  return <main className={styles.page}><Link href="/blog">← Все статьи</Link><article className={styles.article}><h1>{article.title}</h1><time dateTime={article.publishedAt}>{new Date(article.publishedAt).toLocaleDateString("ru-RU")}</time>{article.description && <p className={styles.lead}>{article.description}</p>}{blocks.map((block, i) => { const lines = block.split("\n"); if (lines.every(line => /^- /.test(line))) return <ul key={i}>{lines.map((line, n) => <li key={n}>{inline(line.slice(2))}</li>)}</ul>; if (/^### /.test(block)) return <h3 key={i}>{inline(block.slice(4))}</h3>; if (/^## /.test(block)) return <h2 key={i}>{inline(block.slice(3))}</h2>; return <p key={i} style={{whiteSpace:"pre-line"}}>{inline(block)}</p>; })}</article></main>;
}
