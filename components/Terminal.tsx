"use client";

import { useEffect, useRef, useState } from "react";
import { content, contact, stack, type Lang } from "@/lib/content";

export default function Terminal({ lang }: { lang: Lang }) {
  const t = content[lang];
  const [lines, setLines] = useState<{ cmd: string; out: string }[]>([]);
  const [value, setValue] = useState("");
  const screen = useRef<HTMLDivElement>(null);
  const ids = ["log", "projects", "stack", "contact"] as const;
  const commands = [...ids.map((id) => t.nav[id]), t.term.help];

  useEffect(() => {
    screen.current?.scrollTo(0, screen.current.scrollHeight);
  }, [lines]);

  function run(raw: string) {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;
    setValue("");
    if (cmd === t.term.clear) return setLines([]);
    const id = ids.find((i) => t.nav[i] === cmd);
    let out = t.term.unknown;
    if (cmd === t.term.help) out = [...commands, "whoami", "pt", "en", t.term.clear].join("  ");
    else if (cmd === "whoami") out = t.role;
    else if (cmd === "pt" || cmd === "en") {
      window.location.assign(`/${cmd}`);
      out = `${t.term.opening} /${cmd}`;
    } else if (id === "log") out = t.log.map((j) => `${j.when}  ${j.org}`).join("\n");
    else if (id === "projects") out = t.projects.map((p) => `${p.file}/`).join("  ");
    else if (id === "stack") out = stack.join("\n");
    else if (id === "contact") out = `${contact.email}\n${contact.linkedin}`;
    setLines((l) => [...l, { cmd, out }]);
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
