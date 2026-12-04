"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { content, contact, langs, stack, type Lang } from "@/lib/content";

// Ignores case and accents, so "experiencia" matches "experiência".
const plain = (s: string) => s.trim().toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");

export default function Terminal({ lang }: { lang: Lang }) {
  const t = content[lang];
  const [lines, setLines] = useState<{ cmd: string; out: ReactNode }[]>([]);
  const [value, setValue] = useState("");
  const screen = useRef<HTMLDivElement>(null);
  const ids = ["log", "projects", "stack", "contact"] as const;
  const commands = [...ids.map((id) => t.nav[id]), t.term.help];

  useEffect(() => {
    screen.current?.scrollTo(0, screen.current.scrollHeight);
  }, [lines]);

  function run(raw: string) {
    const cmd = plain(raw);
    if (!cmd) return;
    setValue("");
    if (cmd === plain(t.term.clear) || cmd === "clear") return setLines([]);
    // Section names work in both languages.
    const id = ids.find((i) => langs.some((l) => plain(content[l].nav[i]) === cmd));
    let out: ReactNode = t.term.unknown;
    if (cmd === plain(t.term.help) || cmd === "help") out = [...commands, "whoami", "pt", "en", t.term.clear].join("  ");
    else if (cmd === "whoami") out = t.role;
    else if (cmd === "pt" || cmd === "en") {
      window.location.assign(`/${cmd}`);
      out = `${t.term.opening} /${cmd}`;
    } else if (id) {
      const body =
        id === "log" ? t.log.map((j) => `${j.when}  ${j.org}`).join("\n")
        : id === "projects" ? t.projects.map((p) => `${p.file}/`).join("  ")
        : id === "stack" ? stack.join("\n")
        : (
          <>
            <a href={`mailto:${contact.email}`}>{contact.email}</a>{"\n"}
            <a href={contact.linkedin}>LinkedIn</a>
          </>
        );
      out = <>{body}{"\n"}<a href={`#${id}`}>{t.term.goTo}: {t.nav[id]}</a></>;
    }
    setLines((l) => [...l, { cmd: raw.trim(), out }]);
  }

  return (
    <div className="shell">
      <div className="screen" ref={screen} aria-live="polite">
        {lines.length === 0 && <p className="dim">{t.term.hint}</p>}
        {lines.map((l, i) => (
          <div key={i}>
            <p><span className="ps1">$</span> {l.cmd}</p>
            <pre>{l.out}</pre>
          </div>
        ))}
      </div>
      <form onSubmit={(e) => { e.preventDefault(); run(value); }}>
        <span className="ps1" aria-hidden="true">$</span>
        <input value={value} onChange={(e) => setValue(e.target.value)} aria-label={t.term.label}
          autoComplete="off" autoCapitalize="off" spellCheck={false} placeholder={t.term.help} />
      </form>
      <div className="keys">
        {commands.map((c) => (
          <button type="button" key={c} onClick={() => run(c)}>{c}</button>
        ))}
      </div>
    </div>
  );
}
