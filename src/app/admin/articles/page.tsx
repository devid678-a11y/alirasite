import Link from "next/link";
import { redirect } from "next/navigation";
import { getAdminAuthDiagnostics } from "@/lib/admin-auth";
import { listArticles } from "@/lib/blog";
import { save } from "./actions";
import styles from "./styles.module.css";
import Editor from "./Editor";

export const dynamic = "force-dynamic";
export const metadata = { title: "Статьи | Админка", robots: { index: false, follow: false } };
export default async function ArticlesAdmin({ searchParams }: { searchParams: Promise<{ edit?: string; authDebug?: string }> }) {
  const params = await searchParams;
  const auth = await getAdminAuthDiagnostics();
  if (params.authDebug === "1") return <main style={{ padding: 24 }}><pre>{JSON.stringify(auth)}</pre></main>;
  if (!auth.matches) redirect("/admin/login");
  const articles = await listArticles();
  const { edit } = params;
  const selected = articles.find(item => item.id === edit);
  return <main className={styles.page}><div className={styles.wrap}>
    <nav><Link href="/admin">← Заявки</Link> · <Link href="/blog">Открыть блог</Link></nav>
    <h1>Статьи</h1><p>Создавайте черновики и публикуйте материалы на сайте.</p>
    <div className={styles.layout}><section><h2>Все статьи</h2><Link href="/admin/articles">+ Новая статья</Link>
      {articles.map(item => <article className={styles.item} key={item.id}><Link href={`/admin/articles?edit=${item.id}`}>{item.title}</Link><small>{item.published ? "Опубликована" : "Черновик"} · {item.slug}</small></article>)}
      {!articles.length && <p>Пока нет статей.</p>}
    </section><section><h2>{selected ? "Редактировать статью" : "Новая статья"}</h2>
      <form action={save} className={styles.form} key={selected?.id || "new"}>
        <input type="hidden" name="id" value={selected?.id || ""}/>
        <label>Заголовок <input name="title" maxLength={200} required defaultValue={selected?.title}/></label>
        <label>Адрес статьи <input name="slug" pattern="[a-z0-9]+(-[a-z0-9]+)*" required defaultValue={selected?.slug} placeholder="poverka-priborov"/><small>Латинские буквы, цифры и дефис.</small></label>
        <label>Краткое описание <textarea name="description" maxLength={500} rows={3} defaultValue={selected?.description}/></label>
        <div>Текст статьи<Editor initial={selected?.body || ""}/><small>Разделяйте абзацы пустой строкой. Для ссылки замените пример адреса на нужный.</small></div>
        <label className={styles.check}><input name="published" type="checkbox" defaultChecked={selected?.published}/> Опубликовать на сайте</label>
        <button type="submit">Сохранить статью</button>
      </form>
    </section></div></div></main>;
}
