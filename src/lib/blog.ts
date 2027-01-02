import "server-only";
import fs from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";

export type Article = { id: string; slug: string; title: string; description: string; body: string; published: boolean; publishedAt: string; updatedAt: string };
const dir = path.join(process.cwd(), "src", "data", "blog");
const validId = (id: string) => /^[0-9a-f]{8}-[0-9a-f-]{27}$/.test(id);

export async function listArticles(): Promise<Article[]> {
  let names: string[];
  try { names = await fs.readdir(dir); } catch (error) { if ((error as NodeJS.ErrnoException).code === "ENOENT") return []; throw error; }
  const rows = await Promise.all(names.filter(name => /^[0-9a-f-]+\.json$/.test(name)).map(async name => JSON.parse(await fs.readFile(path.join(dir, name), "utf8")) as Article));
  return rows.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function saveArticle(input: Omit<Article, "id" | "publishedAt" | "updatedAt"> & { id?: string }): Promise<Article> {
  if (!input.title.trim() || !input.body.trim() || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(input.slug)) throw new Error("Укажите заголовок, текст и адрес латинскими буквами через дефис.");
  if (input.body.length > 200000 || input.title.length > 200 || input.description.length > 500) throw new Error("Превышен допустимый размер текста.");
  if (input.id && !validId(input.id)) throw new Error("Некорректный идентификатор.");
  await fs.mkdir(dir, { recursive: true });
  const lock = path.join(dir, ".write.lock");
  let handle: fs.FileHandle | undefined;
  for (let i = 0; i < 100; i++) { try { handle = await fs.open(lock, "wx"); break; } catch (e) { if ((e as NodeJS.ErrnoException).code !== "EEXIST") throw e; await new Promise(resolve => setTimeout(resolve, 50)); } }
  if (!handle) throw new Error("Не удалось сохранить: попробуйте ещё раз.");
  try {
    const articles = await listArticles();
    if (articles.some(a => a.slug === input.slug && a.id !== input.id)) throw new Error("Этот адрес уже занят.");
    const existing = articles.find(a => a.id === input.id);
    if (input.id && !existing) throw new Error("Статья не найдена.");
    const now = new Date().toISOString();
    const article: Article = { ...input, id: existing?.id || randomUUID(), publishedAt: existing?.publishedAt || (input.published ? now : ""), updatedAt: now };
    if (input.published && !article.publishedAt) article.publishedAt = now;
    const destination = path.join(dir, `${article.id}.json`);
    const tmp = `${destination}.${randomUUID()}.tmp`;
    if (existing) {
      const historyDir = path.join(dir, "history", article.id);
      await fs.mkdir(historyDir, { recursive: true, mode: 0o750 });
      await fs.writeFile(path.join(historyDir, `${Date.now()}-${randomUUID()}.json`), JSON.stringify(existing, null, 2), { flag: "wx", mode: 0o640 });
    }
    try { await fs.writeFile(tmp, JSON.stringify(article, null, 2), { flag: "wx", mode: 0o640 }); await fs.rename(tmp, destination); } finally { await fs.rm(tmp, { force: true }); }
    return article;
  } finally { await handle.close(); await fs.unlink(lock); }
}
