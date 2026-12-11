import Image from "next/image";
import Link from "next/link";
import External from "@/components/External";
import { contact, content, fill, whatsapp, type Lang } from "@/lib/content";
import { number, type Post } from "@/lib/posts";
import { resources } from "@/lib/resources";

/** Course a guide is built on: the resource whose id matches the guide's slug `guia-<id>`. */
export const sourceOf = (p: Post) => resources.find((r) => p.slug === `guia-${r.id}`);

export function GuideCard({ post, lang }: { post: Post; lang: Lang }) {
  const l = content[lang].lab;
  const src = sourceOf(post);
  return (
    <Link className="card guide" href={`/${lang}/posts/${post.slug}`}>
      <span className="meta">
        <span>{number(post) && <b>{number(post)}</b>}{number(post) && " · "}{l.free}</span>
        <span>{post.minutes} {l.min}</span>
      </span>
      <span className="card-title">{post.title.split(",")[0]}</span>
      <span className="card-text">{post.description.split(". ")[0].replace(/\.$/, "")}.</span>
      {src && <span className="meta">{src.title}</span>}
      {post.run && <code className="cmd">$ {post.run}</code>}
    </Link>
  );
}

export function Tokens({ lang, guide }: { lang: Lang; guide?: string }) {
  const l = content[lang].lab;
  const parts = ["par", "ale", "lep", "íp", "edo"];
  return (
    <figure className="tokens">
      <figcaption>
        <span>{l.tokensCaption}</span>
        {guide && <span>{fill(l.tokensTag, { n: guide })}</span>}
      </figcaption>
      <p className="chips" lang="pt-BR">
        {parts.map((p, i) => <span key={i} className={`c${i % 4}`}>{p}</span>)}
      </p>
      {guide && <p className="tokens-note">{fill(l.tokensNote, { n: guide })}</p>}
    </figure>
  );
}

export function About({ lang }: { lang: Lang }) {
  const t = content[lang];
  return (
    <section className="wrap about" id="contato" aria-labelledby="about-name">
      <div className="about-in">
        <span className="avatar">
          <Image src="/isaac.png" alt="" width={240} height={240} />
        </span>
        <div className="about-text">
          <h2 id="about-name">Isaac Henrique</h2>
          <p>{t.lab.aboutText}</p>
        </div>
        <p className="actions">
          <External className="btn primary" href={whatsapp(lang)}>{t.cta}</External>
          <a className="btn" href={`mailto:${contact.email}`}>{t.email}</a>
          <Link className="btn" href={`/${lang}/career`}>{t.lab.nav.career}</Link>
        </p>
      </div>
    </section>
  );
}

export function SiteFoot({ lang }: { lang: Lang }) {
  const t = content[lang];
  return (
    <footer className="site-foot">
      <div className="foot-in">
        <span className="mono">isaachi.dev · Isaac Henrique</span>
        <span className="foot-links">
          <External href={whatsapp(lang)}>WhatsApp</External>
          <a href={`mailto:${contact.email}`}>{t.email}</a>
          <External href={contact.linkedin}>LinkedIn</External>
          <External href={contact.github}>GitHub</External>
        </span>
      </div>
    </footer>
  );
}
