import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { Marked, type Tokens } from "marked";
import { createHighlighter, type Highlighter } from "shiki";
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
 * order: 2              (optional; position in the guide track, shown as 02)
 * run: python app.py    (optional; the command the reader runs at the end, shown on cards)
 * draft: true           (optional; drafts only show in `npm run dev`)
 * ---
 *
 * Inside the body, two markers on a line of their own place interactive blocks:
 *   <!-- demo:temperatura -->          the temperature demo (components/TemperatureDemo)
 *   <!-- video:YOUTUBE_ID|Título -->   a YouTube video that loads only on click
 */
export type Post = {
  slug: string; lang: Lang; title: string; description: string; date: string; tags: string[];
  draft: boolean; body: string; order?: number; run?: string; minutes: number;
};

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
  if (meta.order && !/^\d+$/.test(meta.order)) throw new Error(`content/posts/${slug}/${lang}.md: order must be a whole number`);
  const words = match[2].replace(/```[\s\S]*?```|<!--[\s\S]*?-->/g, " ").split(/\s+/).filter(Boolean).length;
  return {
    slug,
    lang,
    title: meta.title,
    description: meta.description,
    date: meta.date,
    tags: meta.tags ? meta.tags.split(",").map((t) => t.trim()).filter(Boolean) : [],
    draft: meta.draft === "true",
    body: match[2],
    order: meta.order ? Number(meta.order) : undefined,
    run: meta.run || undefined,
    // Prose at about 200 words a minute, plus a little for the code blocks.
    minutes: Math.max(1, Math.round(words / 200 + (match[2].match(/```/g)?.length ?? 0) / 8)),
  };
}

/** Newest first; posts in the guide track come first, in track order. */
export function getPosts(lang: Lang): Post[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && existsSync(join(dir, d.name, `${lang}.md`)))
    .map((d) => parse(d.name, lang, readFileSync(join(dir, d.name, `${lang}.md`), "utf8")))
    .filter((p) => showDrafts || !p.draft)
    .sort((a, b) => (a.order ?? Infinity) - (b.order ?? Infinity) || b.date.localeCompare(a.date));
}

export const getPost = (lang: Lang, slug: string) => getPosts(lang).find((p) => p.slug === slug);

/** Two-digit position in the guide track, like "02". */
export const number = (p: Post) => (p.order ? String(p.order).padStart(2, "0") : undefined);

/** Topics used by the filter on the guides page, from each post's tags. */
export const topicIds = ["llms", "agentes", "rag", "ml"] as const;
export type Topic = (typeof topicIds)[number];
const tagTopic: Record<string, Topic> = { llm: "llms", llms: "llms", agentes: "agentes", agents: "agentes", rag: "rag", "machine learning": "ml" };
export const topicsOf = (p: Post) => [...new Set(p.tags.map((t) => tagTopic[t.toLowerCase()]).filter(Boolean))] as Topic[];

const plain = (s: string) => s.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
export const slugify = (s: string) => plain(s).replace(/<[^>]+>/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

let highlighter: Promise<Highlighter> | undefined;
const codeLangs = ["python", "bash", "shell", "typescript", "javascript", "tsx", "json", "yaml", "toml", "dockerfile", "sql", "diff"];
const getHighlighter = () => (highlighter ??= createHighlighter({ themes: ["vitesse-dark"], langs: codeLangs }));

const escape = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export type Block =
  | { type: "html"; html: string }
  | { type: "demo"; name: string }
  | { type: "video"; id: string; title: string }
  /** `<!-- lacuna: ... -->`: a spot only the author can fill. Shown in development, hidden in production builds. */
  | { type: "gap"; text: string };
export type Rendered = { blocks: Block[]; toc: { id: string; text: string }[] };

/**
 * Markdown to HTML, with highlighted code and an id on every h2 for the table of contents.
 * Posts are written by the site owner, so raw HTML in Markdown is allowed.
 */
export async function render(post: Post): Promise<Rendered> {
  const hl = await getHighlighter();
  const toc: Rendered["toc"] = [];
  const md = new Marked({
    renderer: {
      heading({ tokens, depth }: Tokens.Heading) {
        const html = this.parser.parseInline(tokens);
        if (depth !== 2) return `<h${depth}>${html}</h${depth}>\n`;
        const text = html.replace(/<[^>]+>/g, "");
        const id = slugify(text);
        toc.push({ id, text });
        return `<h2 id="${id}">${html}</h2>\n`;
      },
      code({ text, lang }: Tokens.Code) {
        const name = (lang || "").split(/\s/)[0].toLowerCase();
        const known = codeLangs.includes(name) || name === "sh" || name === "py" || name === "ts" || name === "js";
        const alias: Record<string, string> = { sh: "bash", py: "python", ts: "typescript", js: "javascript" };
        const html = known
          ? hl.codeToHtml(text, { lang: alias[name] ?? name, theme: "vitesse-dark" })
          : `<pre><code>${escape(text)}</code></pre>`;
        const label = name || "texto";
        return `<figure class="code"><figcaption><span>${escape(label)}</span></figcaption>${html}</figure>\n`;
      },
    },
  });
  const blocks: Block[] = [];
  const parts = post.body.split(/^<!--\s*(demo:[\w-]+|video:[^>]+?|lacuna:[^>]+?)\s*-->\s*$/m);
  parts.forEach((part, i) => {
    if (i % 2 === 0) {
      if (part.trim()) blocks.push({ type: "html", html: md.parse(part, { async: false }) });
      return;
    }
    const [kind, value] = [part.slice(0, part.indexOf(":")), part.slice(part.indexOf(":") + 1)];
    if (kind === "demo") blocks.push({ type: "demo", name: value });
    else if (kind === "lacuna") blocks.push({ type: "gap", text: value.trim() });
    else {
      const [id, title = ""] = value.split("|").map((s) => s.trim());
      if (!/^[\w-]{6,20}$/.test(id)) throw new Error(`content/posts/${post.slug}/${post.lang}.md: invalid video id "${id}"`);
      blocks.push({ type: "video", id, title });
    }
  });
  return { blocks, toc };
}

export function formatDate(date: string, lang: Lang) {
  return new Date(`${date}T12:00:00Z`).toLocaleDateString(lang === "pt" ? "pt-BR" : "en-US", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" });
}
