import Link from "next/link";
import { langs, type Lang } from "@/lib/content";

type Item = { href: string; label: string; current?: boolean };

/**
 * Top status bar shared by every page.
 * `alt` gives, per language, the address of this same page in that language.
 */
export default function Bar({ lang, items, alt }: { lang: Lang; items: Item[]; alt: Record<Lang, string> }) {
  return (
    <header className="bar">
      <Link className="host" href={`/${lang}`}>isaachi.dev</Link>
      <nav>
        {items.map((i) => (
          <Link key={i.href} href={i.href} aria-current={i.current ? "page" : undefined}>{i.label}</Link>
        ))}
      </nav>
      <span className="langs">
        {langs.map((l) => (
          <Link key={l} href={alt[l]} hrefLang={l === "pt" ? "pt-BR" : "en"} lang={l === "pt" ? "pt-BR" : "en"} aria-current={l === lang ? "true" : undefined}>
            {l.toUpperCase()}
          </Link>
        ))}
      </span>
    </header>
  );
}
