import Link from "next/link";
import Bar from "@/components/Bar";
import External from "@/components/External";
import { About, GuideCard, SiteFoot, Tokens } from "@/components/Lab";
import TemperatureDemo from "@/components/TemperatureDemo";
import { content, fill, type Lang } from "@/lib/content";
import { getPosts, number } from "@/lib/posts";
import { resources } from "@/lib/resources";

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const lang = (await params).lang as Lang;
  const t = content[lang];
  const l = t.lab;
  const posts = getPosts(lang);
  // Guides exist in Portuguese first; the English home points to them until they are translated.
  const guides = posts.length > 0 ? posts : getPosts("pt");
  const guideLang: Lang = posts.length > 0 ? lang : "pt";
  const first = guides[0];
  const llm = getPosts("pt").find((p) => p.slug === "guia-llm-course");
  const llmNumber = llm ? number(llm) : undefined;
  const slugs = new Set(getPosts("pt").map((p) => p.slug));
  return (
    <>
      <Bar lang={lang} alt={{ pt: "/pt", en: "/en" }} />

      <main id="top">
        <section className="hero glow">
          <div className="wrap hero-in">
            <div className="hero-copy">
              {guides.length > 0 && <p className="badge-pill"><span className="dot" aria-hidden="true" />{fill(l.badge, { n: guides.length })}</p>}
              <h1 className="grad">{l.h1}</h1>
              <p className="lede">{l.sub}</p>
              <p className="actions">
                {first && <Link className="btn primary" href={`/${guideLang}/posts/${first.slug}`}>{fill(l.start, { n: number(first) ?? "01" })}</Link>}
                <a className="btn" href="#fontes">{l.seeSources}</a>
              </p>
            </div>
            <div className="hero-demo">
              <TemperatureDemo lang={lang} title={llmNumber ? fill(l.demoTitle, { n: llmNumber }) : undefined} sub={l.demoSub} />
            </div>
          </div>
        </section>

        <section className="wrap section" id="guias" aria-labelledby="exp-title">
          <div className="section-head">
            <div>
              <p className="eyebrow">{l.expLabel}</p>
              <h2 id="exp-title">{l.expTitle}</h2>
              <p className="section-text">{l.expText}</p>
            </div>
            <Link className="more" href={`/${lang}/guias`}>{l.allGuides}</Link>
          </div>
          {posts.length === 0 && l.empty && (
            <p className="notice">
              {l.empty} {l.emptyLink && <Link href="/pt">{l.emptyLink}</Link>}
            </p>
          )}
          <div className="cards" lang={guideLang === lang ? undefined : "pt-BR"}>
            {guides.map((p) => <GuideCard key={p.slug} post={p} lang={guideLang} />)}
          </div>
        </section>

        <section className="wrap section" aria-labelledby="lab-title">
          <div className="lab">
            <div className="lab-copy">
              <p className="eyebrow">{l.labLabel}</p>
              <h2 id="lab-title">{l.labTitle}</h2>
              <p className="section-text">{l.labText}</p>
            </div>
            <Tokens lang={lang} guide={llmNumber} />
          </div>
        </section>

        <section className="wrap section" id="fontes" aria-labelledby="src-title">
          <div className="section-head">
            <div>
              <p className="eyebrow">{l.sourcesLabel} · {resources.length}</p>
              <h2 id="src-title">{l.sourcesTitle}</h2>
              <p className="section-text">{t.learn.resourcesNote}</p>
            </div>
          </div>
          <ul className="sources">
            {resources.map((r) => (
              <li key={r.id} className="card source">
                <span className="meta">{r.owner}{r.license && <> · {r.license}</>}</span>
                <h3><External href={r.url}>{r.title}</External></h3>
                <p className="card-text">{r.text[lang]}</p>
                <span className="source-foot">
                  <span className="meta">{r.tags.slice(0, 3).join(" · ")}</span>
                  {slugs.has(`guia-${r.id}`) && <Link href={`/pt/posts/guia-${r.id}`} hrefLang="pt-BR">{l.readGuide}</Link>}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <About lang={lang} />
      </main>
      <SiteFoot lang={lang} />
    </>
  );
}
