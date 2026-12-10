import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { marked } from "marked";
import type { Lang } from "@/lib/content";

/**
 * Posts are Markdown files in content/posts/<slug>/<lang>.md, read at build time.
 * A post may exist in one language only. Front matter is a small key: value block:
 *
 * ---
 * title: Título
 * description: Uma frase para a lista e para buscadores.
 * date: 2026-12-10
 * tags: RAG, agentes
 * draft: true        (optional; drafts only show in `npm run dev`)
 * ---
 */
export type Post = { slug: string; lang: Lang; title: string; description: string; date: string; tags: string[]; draft: boolean; body: string };

const dir = join(process.cwd(), "content/posts");
const showDrafts = process.env.NODE_ENV !== "production";

function parse(slug: string, lang: Lang, raw: string): Post {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) throw new Error(`content/posts/${slug}/${lang}.md: front matter missing`);
  const meta: Record<string, string> = {};
  for (const line of match[1].split(/\r?\n/)) {
    const i = line.indexOf(":");
    if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  for (const key of ["title", "description", "date"])
    if (!meta[key]) throw new Error(`content/posts/${slug}/${lang}.md: "${key}" missing in front matter`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(meta.date)) throw new Error(`content/posts/${slug}/${lang}.md: date must be YYYY-MM-DD`);
  return {
    slug,
    lang,
    title: meta.title,
    description: meta.description,
    date: meta.date,
    tags: meta.tags ? meta.tags.split(",").map((t) => t.trim()).filter(Boolean) : [],
    draft: meta.draft === "true",
    body: match[2],
  };
}

export function getPosts(lang: Lang): Post[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && existsSync(join(dir, d.name, `${lang}.md`)))
    .map((d) => parse(d.name, lang, readFileSync(join(dir, d.name, `${lang}.md`), "utf8")))
    .filter((p) => showDrafts || !p.draft)
    .sort((a, b) => b.date.localeCompare(a.date));
}

export const getPost = (lang: Lang, slug: string) => getPosts(lang).find((p) => p.slug === slug);

/** Posts are written by the site owner, so raw HTML in Markdown is allowed. */
export const render = (post: Post) => marked.parse(post.body, { async: false });

export function formatDate(date: string, lang: Lang) {
  return new Date(`${date}T12:00:00Z`).toLocaleDateString(lang === "pt" ? "pt-BR" : "en-US", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" });
}
