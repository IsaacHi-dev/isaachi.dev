"use client";

import { useId, useState } from "react";
import { content, type Lang } from "@/lib/content";

// Same numbers as amostragem.py in the LLM Course guide.
const vocab = ["quente", "frio", "pronto", "forte", "azul"];
const logits = [3.0, 1.5, 2.5, 2.0, -1.0];

function softmax(t: number) {
  const scaled = logits.map((l) => l / t);
  const max = Math.max(...scaled);
  const e = scaled.map((x) => Math.exp(x - max));
  const sum = e.reduce((a, b) => a + b, 0);
  return e.map((x) => x / sum);
}

/** Temperature playground: drag the slider and watch the next-word probabilities change. */
export default function TemperatureDemo({ lang, title, sub }: { lang: Lang; title?: string; sub?: string }) {
  const d = content[lang].lab.demo;
  const id = useId();
  const [t, setT] = useState(1);
  const probs = softmax(t);
  const top = probs.indexOf(Math.max(...probs));
  const note = t <= 0.4 ? d.low : t >= 1.6 ? d.high : d.mid;
  const label = t.toLocaleString(lang === "pt" ? "pt-BR" : "en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  return (
    <figure className="demo">
      <figcaption>
        <span className="eyebrow">{d.label}</span>
        <span className="demo-title">{title ?? d.title}</span>
        <span className="demo-sub">{sub ?? d.sub}</span>
      </figcaption>
      <div className="demo-control">
        <label htmlFor={id}>
          {d.slider} <output htmlFor={id}>{label}</output>
        </label>
        <input id={id} type="range" min={0.1} max={2} step={0.1} value={t} onChange={(e) => setT(Number(e.target.value))} />
      </div>
      <ol className="bars" aria-live="polite">
        {vocab.map((w, i) => {
          const pct = Math.round(probs[i] * 100);
          return (
            <li key={w} className={i === top ? "top" : undefined}>
              <span lang="pt-BR">{w}</span>
              <span className="track" aria-hidden="true"><span style={{ width: `${pct}%` }} /></span>
              <span className="pct">{pct}%</span>
            </li>
          );
        })}
      </ol>
      <p className="demo-note">{note}</p>
    </figure>
  );
}
