"use client";

import { useId, useState } from "react";
import Frame, { num, pct } from "./Frame";

// Same numbers as amostragem.py in the LLM Course guide.
const vocab = ["quente", "frio", "pronto", "forte", "azul"];
const logits = [3.0, 1.5, 2.5, 2.0, -1.0];

function softmax(t: number) {
  const s = logits.map((l) => l / t);
  const max = Math.max(...s);
  const e = s.map((x) => Math.exp(x - max));
  const sum = e.reduce((a, b) => a + b, 0);
  return e.map((x) => x / sum);
}

/** Temperature first, then the top-p cut, exactly in the order amostrar() applies them. */
export default function TopPDemo() {
  const tId = useId();
  const pId = useId();
  const [t, setT] = useState(1.5);
  const [p, setP] = useState(0.9);
  const [draws, setDraws] = useState<string[]>([]);

  const probs = softmax(t);
  const order = vocab.map((_, i) => i).sort((a, b) => probs[b] - probs[a]);
  let acc = 0;
  let cut = order.length;
  for (let k = 0; k < order.length; k++) {
    acc += probs[order[k]];
    if (acc >= p - 1e-9) { cut = k + 1; break; }
  }
  const kept = order.slice(0, cut);
  const keptSum = kept.reduce((a, i) => a + probs[i], 0);
  const out = order.slice(cut).map((i) => vocab[i]);

  const sample = () => {
    const res: string[] = [];
    for (let n = 0; n < 10; n++) {
      let r = Math.random() * keptSum;
      let pick = kept[kept.length - 1];
      for (const i of kept) { r -= probs[i]; if (r <= 0) { pick = i; break; } }
      res.push(vocab[pick]);
    }
    setDraws(res);
  };

  const note = out.length === 0
    ? "Com esse top-p, todas as palavras entram no sorteio. Baixe o top-p para cortar a cauda."
    : `${out.map((w) => `"${w}"`).join(", ")} ${out.length > 1 ? "ficam" : "fica"} de fora. As ${kept.length} que sobram dividem 100% entre si, na mesma proporção de antes.`;

  return (
    <Frame
      title="Experimente: temperatura e top-p juntos"
      sub={<>A temperatura muda as probabilidades. O top-p ordena as palavras e só deixa no sorteio as primeiras que somam a porcentagem pedida.</>}
      note={note}
    >
      <div className="demo-control">
        <label htmlFor={tId}>Temperatura <output htmlFor={tId}>{num(t, 1)}</output></label>
        <input id={tId} type="range" min={0.1} max={2} step={0.1} value={t} onChange={(e) => { setT(Number(e.target.value)); setDraws([]); }} />
      </div>
      <div className="demo-control">
        <label htmlFor={pId}>Top-p <output htmlFor={pId}>{pct(p)}</output></label>
        <input id={pId} type="range" min={0.1} max={1} step={0.05} value={p} onChange={(e) => { setP(Number(e.target.value)); setDraws([]); }} />
      </div>
      <ol className="bars bars-wide" aria-label="Palavras da mais para a menos provável">
        {order.map((i, k) => {
          const inside = k < cut;
          return (
            <li key={vocab[i]} className={inside ? (k === 0 ? "top" : undefined) : "out"}>
              <span lang="pt-BR">{vocab[i]}</span>
              <span className="track" aria-hidden="true"><span style={{ width: `${Math.round(probs[i] * 100)}%` }} /></span>
              <span className="pct">{pct(probs[i])}</span>
              <span className="pct">{inside ? pct(probs[i] / keptSum) : "fora"}</span>
            </li>
          );
        })}
      </ol>
      <p className="meta bars-legend"><span>antes do corte</span><span>no sorteio</span></p>
      <div className="demo-actions">
        <button type="button" className="btn-lab" onClick={sample}>Sortear 10 palavras</button>
        {draws.length > 0 && <p className="draws" aria-live="polite">{draws.join(" ")}</p>}
      </div>
    </Frame>
  );
}
