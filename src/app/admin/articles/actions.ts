"use server";
import { checkAuth } from "@/app/actions/auth";
import { saveArticle } from "@/lib/blog";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function save(form: FormData) {
  if (!await checkAuth()) redirect("/admin/login");
  const article = await saveArticle({ id: String(form.get("id") || "") || undefined, title: String(form.get("title") || "").trim(), slug: String(form.get("slug") || "").trim(), description: String(form.get("description") || "").trim(), body: String(form.get("body") || "").trim(), published: form.get("published") === "on" });
  revalidatePath("/blog"); revalidatePath(`/blog/${article.slug}`); revalidatePath("/sitemap.xml");
  redirect("/admin/articles");
}
