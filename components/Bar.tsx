import Link from "next/link";
import { content, langs, type Lang } from "@/lib/content";

type Item = { href: string; label: string; current?: boolean };

/**
 * Top bar shared by every page.
 * `alt` gives, per language, the address of this same page in that language.
 * `contact` is where the Contato button points on this page.
 */
export default function Bar({ lang, items, alt, contact = "#contato" }: { lang: Lang; items?: Item[]; alt: Record<Lang, string>; contact?: string }) {
  const n = content[lang].lab.nav;
  const links = items ?? [
    { href: `/${lang}/guias`, label: n.guides },
    { href: `/${lang}#fontes`, label: n.sources },
    { href: `/${lang}/career`, label: n.career },
  ];
  return (
    <header className="bar">
      <div className="bar-in">
        <Link className="host" href={`/${lang}`}>isaachi.dev</Link>
        <nav aria-label={lang === "pt" ? "Principal" : "Main"}>
          {links.map((i) => (
            <Link key={i.href} href={i.href} aria-current={i.current ? "page" : undefined}>{i.label}</Link>
          ))}
        </nav>
        <span className="bar-end">
          <span className="langs">
            {langs.map((l) => (
              <Link key={l} href={alt[l]} hrefLang={l === "pt" ? "pt-BR" : "en"} lang={l === "pt" ? "pt-BR" : "en"} aria-current={l === lang ? "true" : undefined}>
                {l.toUpperCase()}
              </Link>
            ))}
          </span>
          <a className="pill" href={contact}>{n.contact}</a>
        </span>
      </div>
    </header>
  );
}
