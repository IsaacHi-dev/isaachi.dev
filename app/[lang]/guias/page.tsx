import type { Metadata } from "next";
import Link from "next/link";
import Bar from "@/components/Bar";
import GuideFilter from "@/components/GuideFilter";
import { About, SiteFoot, sourceOf } from "@/components/Lab";
import { content, fill, type Lang } from "@/lib/content";
import { getPosts, number, topicIds, topicsOf } from "@/lib/posts";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = (await params).lang as Lang;
  const l = content[lang].lab;
  return {
    title: `${l.guidesTitle} · isaachi.dev`,
    description: l.guidesDescription,
    alternates: { canonical: `/${lang}/guias`, languages: { "pt-BR": "/pt/guias", en: "/en/guias", "x-default": "/pt/guias" } },
    openGraph: { type: "website", siteName: "isaachi.dev", url: `/${lang}/guias`, title: l.guidesTitle, description: l.guidesDescription },
  };
}

export default async function Guides({ params }: Props) {
  const lang = (await params).lang as Lang;
  const l = content[lang].lab;
  const own = getPosts(lang);
  const guideLang: Lang = own.length > 0 ? lang : "pt";
  const posts = own.length > 0 ? own : getPosts("pt");
  const items = posts.map((p) => ({
    slug: p.slug,
    href: `/${guideLang}/posts/${p.slug}`,
    n: number(p),
    title: p.title,
    description: p.description,
    minutes: p.minutes,
    run: p.run,
    source: sourceOf(p)?.title,
    topics: topicsOf(p),
  }));
  const topics = topicIds.filter((id) => items.some((i) => i.topics.includes(id)));
  return (
    <>
      <Bar lang={lang} alt={{ pt: "/pt/guias", en: "/en/guias" }} items={[
        { href: `/${lang}/guias`, label: l.nav.guides, current: true },
        { href: `/${lang}#fontes`, label: l.nav.sources },
        { href: `/${lang}/career`, label: l.nav.career },
      ]} />
      <main id="top">
        <section className="glow">
          <div className="wrap page-head">
            <h1 className="grad">{l.guidesTitle}</h1>
            <p className="lede">{l.guidesText}</p>
            {own.length === 0 && l.empty && (
              <p className="notice">{l.empty} {l.emptyLink && <Link href="/pt/guias">{l.emptyLink}</Link>}</p>
            )}
          </div>
        </section>
        <div className="wrap section-tight" lang={guideLang === lang ? undefined : "pt-BR"}>
          <GuideFilter
            lang={lang}
            items={items}
            topics={topics.map((id) => ({ id, label: l.topics[id] }))}
            labels={{ filter: l.filter, all: l.all, count: fill(l.count, { total: items.length }), noMatch: l.noMatch, min: l.min, free: l.free }}
          />
        </div>
        <About lang={lang} />
      </main>
      <SiteFoot lang={lang} />
    </>
  );
}
