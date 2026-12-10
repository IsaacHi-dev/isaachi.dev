import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Bar from "@/components/Bar";
import External from "@/components/External";
import { contact, content, langs, site, whatsapp, type Lang } from "@/lib/content";
import { formatDate, getPost, getPosts, render } from "@/lib/posts";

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

export default async function PostPage({ params }: Props) {
  const { lang: raw, slug } = await params;
  const lang = raw as Lang;
  const post = getPost(lang, slug);
  if (!post) notFound();
  const t = content[lang];
  const l = t.learn;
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
      <Bar
        lang={lang}
        items={[
          { href: `/${lang}#posts`, label: l.nav.posts, current: true },
          { href: `/${lang}#material`, label: l.nav.resources },
          { href: `/${lang}/career`, label: l.nav.career },
        ]}
        alt={alternates(slug)}
      />
      <main id="top">
        <article className="pane post">
          <p className="title">
            <Link href={`/${lang}#posts`}>cd ..</Link>
            <span className="dim">
              <time dateTime={post.date}>{formatDate(post.date, lang)}</time>
              {post.draft && <> · {l.draft}</>}
            </span>
          </p>
          <header>
            <h1>{post.title}</h1>
            <p className="summary">{post.description}</p>
            {post.tags.length > 0 && <p className="tags">{post.tags.join(" · ")}</p>}
          </header>
          <div className="prose" dangerouslySetInnerHTML={{ __html: render(post) }} />
        </article>

        <section className="pane contact">
          <h2 className="title">{t.h.contact}</h2>
          <p className="big">{l.contactText}</p>
          <p className="actions">
            <External className="btn primary" href={whatsapp(lang)}>{t.cta}</External>
            <Link className="btn" href={`/${lang}#posts`}>{l.back}</Link>
          </p>
        </section>
      </main>
      <footer className="site-foot">
        <span>isaachi.dev</span>
        <External href={contact.github}>GitHub</External>
      </footer>
    </>
  );
}
