import Link from "next/link";
import Bar from "@/components/Bar";
import External from "@/components/External";
import { contact, content, whatsapp, type Lang } from "@/lib/content";
import { formatDate, getPosts } from "@/lib/posts";
import { resources } from "@/lib/resources";

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const lang = (await params).lang as Lang;
  const t = content[lang];
  const l = t.learn;
  const posts = getPosts(lang);
  const slugs = new Set(posts.map((p) => p.slug));
  return (
    <>
      <Bar
        lang={lang}
        items={[
          { href: "#posts", label: l.nav.posts },
          { href: "#material", label: l.nav.resources },
          { href: `/${lang}/career`, label: l.nav.career },
          { href: "#contact", label: l.nav.contact },
        ]}
        alt={{ pt: "/pt", en: "/en" }}
      />

      <main id="top">
        <section className="lead">
          <p className="kicker">~/{l.lead.toLowerCase()}</p>
          <h1>Isaac Henrique<span className="cursor" aria-hidden="true">_</span></h1>
          <p className="summary">{l.intro}</p>
          <p className="actions">
            <Link className="btn" href={`/${lang}/career`}>{l.careerLink}</Link>
          </p>
        </section>

        <section className="pane" id="posts">
          <h2 className="title">{l.posts} <span className="dim">{posts.length}</span></h2>
          {posts.length === 0 ? (
            <p className="empty">{l.empty}</p>
          ) : (
            <ol className="posts">
              {posts.map((p) => (
                <li key={p.slug}>
                  <Link href={`/${lang}/posts/${p.slug}`}>
                    <span className="when"><time dateTime={p.date}>{formatDate(p.date, lang)}</time>{p.draft && <strong className="badge">{l.draft}</strong>}</span>
                    <span className="post-title">{p.title}</span>
                    <span className="dim">{p.description}</span>
                    {p.tags.length > 0 && <span className="tags">{p.tags.join(" · ")}</span>}
                  </Link>
                </li>
              ))}
            </ol>
          )}
        </section>

        <section className="pane" id="material">
          <h2 className="title">{l.resources} <span className="dim">{resources.length}</span></h2>
          <p className="dim foot">{l.resourcesNote}</p>
          <ul className="resources">
            {resources.map((r) => (
              <li key={r.id}>
                <h3>
                  <External href={r.url}>{r.title}</External> <span>@ {r.owner}</span>
                </h3>
                <p>{r.text[lang]}</p>
                {slugs.has(`guia-${r.id}`) && (
                  <p>
                    <Link href={`/${lang}/posts/guia-${r.id}`}>{l.guide} →</Link>
                  </p>
                )}
                <p className="tags">
                  {r.tags.join(" · ")}
                  {r.license && <span className="dim"> · {l.license} {r.license}</span>}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section className="pane contact" id="contact">
          <h2 className="title">{t.h.contact}</h2>
          <p className="big">{l.contactText}</p>
          <p className="actions">
            <External className="btn primary" href={whatsapp(lang)}>{t.cta}</External>
            <a className="btn" href={`mailto:${contact.email}`}>{t.email}</a>
            <External className="btn" href={contact.linkedin}>LinkedIn</External>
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
