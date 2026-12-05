import Image from "next/image";
import Link from "next/link";
import CopyEmail from "@/components/CopyEmail";
import External from "@/components/External";
import Terminal from "@/components/Terminal";
import { contact, content, site, stack, whatsapp, type Lang } from "@/lib/content";

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const lang = (await params).lang as Lang;
  const t = content[lang];
  const mail = `mailto:${contact.email}`;
  // Structured data for search engines.
  const person = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: "Isaac Henrique",
    url: `${site}/${lang}`,
    image: `${site}/isaac.png`,
    jobTitle: t.role,
    worksFor: { "@type": "Organization", name: "SAUTER" },
    email: `mailto:${contact.email}`,
    sameAs: [contact.linkedin, contact.github],
    knowsAbout: stack.flatMap((s) => s.split(" · ")),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person).replace(/</g, "\\u003c") }} />
      <header className="bar">
        <a className="host" href="#top">isaachi.dev</a>
        <nav>
          {(["log", "projects", "stack", "contact"] as const).map((id) => (
            <a key={id} href={`#${id}`}>{t.nav[id]}</a>
          ))}
        </nav>
        <span className="langs">
          <Link href="/pt" hrefLang="pt-BR" lang="pt-BR" aria-current={lang === "pt" ? "page" : undefined}>PT</Link>
          <Link href="/en" hrefLang="en" lang="en" aria-current={lang === "en" ? "page" : undefined}>EN</Link>
        </span>
      </header>

      <main id="top">
        <div className="hero">
          <section className="intro">
            <h1>Isaac<br />Henrique<span className="cursor" aria-hidden="true">_</span></h1>
            <p className="role">{t.role}</p>
            <p className="now">
              <strong>{t.now.label}</strong>
              <a href="#log">{t.now.text}</a>
            </p>
            <p className="summary">{t.summary}</p>
            <p className="actions">
              <External className="btn primary" href={whatsapp(lang)}>{t.cta}</External>
              <a className="btn" href={mail}>{t.email}</a>
              <External className="btn" href={contact.linkedin}>LinkedIn</External>
            </p>
          </section>
          <div className="portrait">
            <span className="photo">
              <Image src="/isaac.png" alt="Isaac Henrique" width={400} height={400} priority />
            </span>
          </div>
        </div>

        <section className="pane" id="terminal">
          <h2 className="title">{t.terminal} <span className="dim">visitor@isaachi.dev</span></h2>
          <Terminal lang={lang} />
        </section>

        <section className="pane" id="log">
          <h2 className="title">{t.h.log}</h2>
          <ol className="log">
            {t.log.map((j, i) => (
              // The first entry is the current job.
              <li key={j.org} className={i === 0 ? "current" : undefined}>
                <p className="when">
                  {j.when}
                  {i === 0 && <strong className="badge">{t.now.label}</strong>}
                </p>
                <div>
                  <h3>{j.role} <span>@ {j.org}</span></h3>
                  <p>{j.text}</p>
                  <ul>{j.work.map((w) => <li key={w}>{w}</li>)}</ul>
                </div>
              </li>
            ))}
          </ol>
          <p className="dim foot">{t.note}</p>
        </section>

        <section className="pane" id="projects">
          <h2 className="title">{t.h.projects}</h2>
          {t.projects.map((p, i) => (
            // The two strongest projects start open; several can be open at once.
            <details key={p.file} open={i < 2}>
              <summary>
                <span className="head"><span className="file">{p.file}/</span><span className="dim">{p.meta}</span></span>
                <span className="short">{p.short}</span>
              </summary>
              <div className="body">
                <h3>{p.name}</h3>
                <p>{p.text}</p>
                <p className="tags">{p.tags.join(" · ")}</p>
                {(p.url || p.repo) && (
                  <p className="actions">
                    {p.url && <External href={p.url}>{t.site}</External>}
                    {p.repo && <External href={p.repo}>{t.code}</External>}
                  </p>
                )}
              </div>
            </details>
          ))}
        </section>

        <div className="split">
          <section className="pane" id="stack">
            <h2 className="title">{t.h.stack}</h2>
            <dl>
              {stack.map((s, i) => (
                <div key={s}><dt>{t.stackNames[i]}</dt><dd>{s}</dd></div>
              ))}
            </dl>
          </section>
          <section className="pane">
            <h2 className="title">{t.h.study}</h2>
            <ul className="study">{t.study.map((s) => <li key={s}>{s}</li>)}</ul>
          </section>
        </div>

        <section className="pane contact" id="contact">
          <h2 className="title">{t.h.contact}</h2>
          <p className="big">{t.contactText}</p>
          <a className="mail" href={mail}>{contact.email}</a>
          <p className="actions">
            <External className="btn primary" href={whatsapp(lang)}>{t.cta}</External>
            <CopyEmail lang={lang} />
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
