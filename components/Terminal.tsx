"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { content, type Lang } from "@/lib/content";
import { commandNames, run, targets, type Result } from "@/lib/shell";
import External from "@/components/External";

type Line = { cmd: string; result: Extract<Result, { type: "text" | "goto" }> };

export default function Terminal({ lang }: { lang: Lang }) {
  const t = content[lang];
  const [lines, setLines] = useState<Line[]>([]);
  const [history, setHistory] = useState<string[]>([]);
  const [cursor, setCursor] = useState(0);
  const [value, setValue] = useState("");
  // The output is announced only after the visitor acts, not during the self-demo.
  const [acted, setActed] = useState(false);
  const screen = useRef<HTMLDivElement>(null);
  // Self-demo: types "whoami" once when the terminal scrolls into view.
  const demoDone = useRef(false);
  const timers = useRef<number[]>([]);
  const latestExecute = useRef<(raw: string) => void>(() => {});
  const keys = ["help", "ls", `cat tmuxlive`, `cd ${t.nav.contact}`, "whoami"];

  useEffect(() => {
    screen.current?.scrollTo(0, screen.current.scrollHeight);
  }, [lines]);

  useEffect(() => {
    const el = screen.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || demoDone.current) return;
      demoDone.current = true;
      io.disconnect();
      const word = "whoami";
      for (let n = 1; n <= word.length; n++)
        timers.current.push(window.setTimeout(() => setValue(word.slice(0, n)), 400 + n * 90));
      timers.current.push(window.setTimeout(() => latestExecute.current(word), 400 + word.length * 90 + 350));
    }, { threshold: 0.6 });
    io.observe(el);
    return () => { io.disconnect(); timers.current.forEach(clearTimeout); };
  }, []);

  // Any action by the visitor cancels the demo.
  function stopDemo() {
    setActed(true);
    demoDone.current = true;
    timers.current.forEach(clearTimeout);
    timers.current = [];
  }

  function execute(raw: string) {
    const cmd = raw.trim();
    if (!cmd) return;
    const result = run(lang, cmd, history);
    setHistory([...history, cmd]);
    setCursor(history.length + 1);
    setValue("");
    if (result.type === "clear") return setLines([]);
    if (result.type === "lang") return window.location.assign(`/${result.lang}/career`);
    if (result.type === "goto") window.location.hash = result.hash;
    setLines((l) => [...l, { cmd, result }]);
  }

  latestExecute.current = execute;

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    stopDemo();
    if (e.ctrlKey && e.key.toLowerCase() === "l") {
      e.preventDefault();
      setLines([]);
    } else if (e.ctrlKey && e.key.toLowerCase() === "c" && e.currentTarget.selectionStart === e.currentTarget.selectionEnd) {
      e.preventDefault();
      setValue("");
    } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      const next = Math.min(history.length, Math.max(0, cursor + (e.key === "ArrowUp" ? -1 : 1)));
      setCursor(next);
      setValue(history[next] ?? "");
    } else if (e.key === "Tab" && !e.shiftKey && value.trim()) {
      // Only completes when there is a single match; otherwise Tab moves focus as usual.
      const parts = value.split(" ");
      const last = parts[parts.length - 1];
      const matches = (parts.length === 1 ? commandNames : targets(lang)).filter((x) => x.startsWith(last));
      if (matches.length === 1 && matches[0] !== last) {
        e.preventDefault();
        setValue([...parts.slice(0, -1), matches[0]].join(" "));
      }
    }
  }

  return (
    <div className="shell">
      <div className="screen" ref={screen} role="log" aria-label={t.term.output} aria-live={acted ? "polite" : "off"} tabIndex={0}>
        {lines.length === 0 && <p className="dim">{t.term.hint}</p>}
        {lines.map((l, i) => (
          <div key={i}>
            <p><span className="ps1">$</span> {l.cmd}</p>
            <pre>
              {l.result.text}
              {l.result.type === "text" && l.result.links?.map((link) => (
                <span className="out-link" key={link.href}>
                  {link.href.startsWith("mailto:") ? <a href={link.href}>{link.label}</a> : <External href={link.href}>{link.label}</External>}
                </span>
              ))}
            </pre>
          </div>
        ))}
      </div>
      <form onSubmit={(e) => { e.preventDefault(); execute(value); }}>
        <span className="ps1" aria-hidden="true">$</span>
        <input value={value} onChange={(e) => { stopDemo(); setValue(e.target.value); }} onKeyDown={onKeyDown} aria-label={t.term.label}
          autoComplete="off" autoCapitalize="off" spellCheck={false} placeholder="help" />
      </form>
      <div className="keys">
        {keys.map((k) => (
          <button type="button" key={k} onClick={() => { stopDemo(); execute(k); }}>{k}</button>
        ))}
        <button type="button" className="clear" onClick={() => { stopDemo(); setLines([]); }}>{t.term.clearButton}</button>
      </div>
    </div>
  );
}
