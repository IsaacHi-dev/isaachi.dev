import Image from "next/image";
import Link from "next/link";
import CopyEmail from "@/components/CopyEmail";
import Terminal from "@/components/Terminal";
import { contact, content, stack, type Lang } from "@/lib/content";

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const lang = (await params).lang as Lang;
  const t = content[lang];
  const mail = `mailto:${contact.email}`;
  return (
    <>
      <header className="bar">
        <a className="host" href="#top">isaachi.dev</a>
        <nav>
          {(["log", "projects", "stack", "contact"] as const).map((id) => (
            <a key={id} href={`#${id}`}>{t.nav[id]}</a>
          ))}
        </nav>
        <span className="langs">
          <Link href="/pt" aria-current={lang === "pt" ? "page" : undefined}>PT</Link>
          <Link href="/en" aria-current={lang === "en" ? "page" : undefined}>EN</Link>
        </span>
      </header>

      <main id="top">
        <div className="split">
          <section className="pane intro">
            <div className="who">
              <span className="photo">
                <Image src="/isaac.png" alt="Isaac Henrique" width={160} height={160} priority />
              </span>
              <h1>Isaac<br />Henrique<span className="cursor" aria-hidden="true" /></h1>
            </div>
            <p className="role">{t.role}</p>
            <p className="actions">
              <a className="cta" href={mail}>{t.cta}</a>
              <a className="alt" href={contact.linkedin}>LinkedIn</a>
              <CopyEmail lang={lang} />
              <a href={contact.github}>GitHub</a>
            </p>
            <p className="summary">{t.summary}</p>
          </section>
          <section className="pane">
            <p className="title">~/isaac</p>
            <Terminal lang={lang} />
          </section>
        </div>

        <section className="pane" id="log">
          <h2 className="title">{t.h.log}</h2>
          <ol className="log">
            {t.log.map((j) => (
              <li key={j.org}>
                <p className="when">{j.when}</p>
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
            <details key={p.file} name="project" open={i === 0}>
              <summary><span className="file">{p.file}/</span><span className="dim">{p.meta}</span></summary>
              <div className="body">
                <h3>{p.name}</h3>
                <p>{p.text}</p>
                <p className="tags">{p.tags.join(" · ")}</p>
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
            <CopyEmail lang={lang} />
            <a className="alt" href={contact.linkedin}>LinkedIn</a>
            <a href={contact.github}>GitHub</a>
          </p>
        </section>
      </main>
    </>
  );
}
