import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Bar from "@/components/Bar";
import CodeCopy from "@/components/CodeCopy";
import CopyButton from "@/components/CopyButton";
import External from "@/components/External";
import { About, SiteFoot, sourceOf } from "@/components/Lab";
import { Lab } from "@/components/labs/Labs";
import Video from "@/components/Video";
import { content, langs, site, type Lang } from "@/lib/content";
import { formatDate, getPost, getPosts, number, render } from "@/lib/posts";

type Props = { params: Promise<{ lang: string; slug: string }> };

export const dynamicParams = false;
// Returns both segments instead of reading the parent's `lang`: with the parent-driven form,
// one language with zero posts made Next 16 drop the posts of the other language too.
export const generateStaticParams = async () => langs.flatMap((lang) => getPosts(lang).map((p) => ({ lang, slug: p.slug })));

/** Address of this post in each language; falls back to that language's home when there is no translation. */
const alternates = (slug: string) =>
  Object.fromEntries(langs.map((l) => [l, getPost(l, slug) ? `/${l}/posts/${slug}` : `/${l}`])) as Record<Lang, string>;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  const post = getPost(lang as Lang, slug);
  if (!post) return {};
  const languages: Record<string, string> = {};
  for (const l of langs) if (getPost(l, slug)) languages[l === "pt" ? "pt-BR" : "en"] = `/${l}/posts/${slug}`;
  return {
    title: `${post.title} · Isaac Henrique`,
    description: post.description,
    alternates: { canonical: `/${lang}/posts/${slug}`, languages },
    openGraph: { type: "article", siteName: "isaachi.dev", locale: content[lang as Lang].ogLocale, url: `/${lang}/posts/${slug}`, title: post.title, description: post.description, publishedTime: post.date, authors: [site], tags: post.tags },
    twitter: { card: "summary_large_image", title: post.title, description: post.description },
    robots: post.draft ? { index: false, follow: false } : undefined,
  };
}

/** `<!-- lacuna -->` notes show while writing (next dev) and never on the live site. */
const showGaps = process.env.NODE_ENV !== "production";

export default async function PostPage({ params }: Props) {
  const { lang: raw, slug } = await params;
  const lang = raw as Lang;
  const post = getPost(lang, slug);
  if (!post) notFound();
  const t = content[lang];
  const l = t.lab;
  const { blocks, toc } = await render(post);
  const all = getPosts(lang);
  const next = post.order ? all.find((p) => p.order === post.order! + 1) : undefined;
  const src = sourceOf(post);
  const n = number(post);
  const article = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    inLanguage: t.htmlLang,
    url: `${site}/${lang}/posts/${slug}`,
    author: { "@type": "Person", name: "Isaac Henrique", url: `${site}/${lang}/career` },
    keywords: post.tags.join(", "),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(article).replace(/</g, "\\u003c") }} />
      <Bar lang={lang} alt={alternates(slug)} items={[
        { href: `/${lang}/guias`, label: l.nav.guides, current: true },
        { href: `/${lang}#fontes`, label: l.nav.sources },
        { href: `/${lang}/career`, label: l.nav.career },
      ]} />
      <main id="top">
        <article>
          <header className="glow">
            <div className="wrap post-head">
              <Link className="crumb" href={`/${lang}/guias`}>← {l.nav.guides.toLowerCase()}{n && ` / ${n}`}</Link>
              <h1 className="grad">{post.title}</h1>
              <p className="lede">{post.description}</p>
              <p className="post-meta">
                <time dateTime={post.date}>{formatDate(post.date, lang)}</time>
                <span>{post.minutes} {l.min}</span>
                {post.draft && <span className="draft">{t.learn.draft}</span>}
                {post.run && <code className="cmd">$ {post.run}</code>}
              </p>
            </div>
          </header>

          <div className="wrap post-body">
            <div className="prose">
              {blocks.map((b, i) =>
                b.type === "html" ? <div key={i} className="prose-part" dangerouslySetInnerHTML={{ __html: b.html }} />
                : b.type === "demo" ? <Lab key={i} name={b.name} lang={lang} where={`content/posts/${slug}/${lang}.md`} />
                : b.type === "gap" ? (showGaps ? <aside key={i} className="gap"><strong>Lacuna para o Isaac</strong> {b.text}</aside> : null)
                : <Video key={i} lang={lang} id={b.id} title={b.title} />,
              )}
              {post.tags.length > 0 && (
                <p className="tag-row">{post.tags.map((tag) => <span key={tag}>{tag}</span>)}</p>
              )}
            </div>

            <aside className="bench" aria-label={l.toc}>
              {toc.length > 0 && (
                <nav className="card toc" aria-label={l.toc}>
                  <p className="eyebrow">{l.toc}</p>
                  <ol>{toc.map((h) => <li key={h.id}><a href={`#${h.id}`}>{h.text}</a></li>)}</ol>
                </nav>
              )}
              {(post.run || src) && (
                <div className="card bench-facts">
                  {post.run && (
                    <div>
                      <p className="eyebrow">{l.run}</p>
                      <p className="run"><code>$ {post.run}</code><CopyButton text={post.run} label={l.copy} done={l.copied} /></p>
                    </div>
                  )}
                  {src && (
                    <div>
                      <p className="eyebrow">{l.map}</p>
                      <p><External href={src.url}>{src.title}</External> <span className="meta">· {src.owner}{src.license && ` · ${src.license}`}</span></p>
                    </div>
                  )}
                </div>
              )}
              {next && (
                <Link className="card next" href={`/${lang}/posts/${next.slug}`}>
                  <span className="eyebrow">{l.next} · {number(next)}</span>
                  <span className="card-title">{next.title.split(",")[0]}</span>
                </Link>
              )}
            </aside>
          </div>
        </article>
        <CodeCopy label={l.copy} done={l.copied} />
        <About lang={lang} />
      </main>
      <SiteFoot lang={lang} />
    </>
  );
}
