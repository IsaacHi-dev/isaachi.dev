"use client";

import { useId, useMemo, useState } from "react";
import Frame, { num, pct } from "./Frame";

const N = 8192;
const BLOCK = 256;

// Fixed-seed normal(0, 0.02) weights, the same distribution as quantizacao.py, but fewer of them.
function makeWeights() {
  let s = 0x2f6b1d;
  const rand = () => {
    s = (s + 0x6d2b79f5) | 0;
    let x = Math.imul(s ^ (s >>> 15), 1 | s);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
  const w = new Float32Array(N);
  for (let i = 0; i < N; i += 2) {
    const u = 1 - rand();
    const v = rand();
    const r = Math.sqrt(-2 * Math.log(u)) * 0.02;
    w[i] = r * Math.cos(2 * Math.PI * v);
    if (i + 1 < N) w[i + 1] = r * Math.sin(2 * Math.PI * v);
  }
  return w;
}

function quantize(w: Float32Array, block: number) {
  let zeros = 0;
  let err = 0;
  let size = 0;
  const levels = new Set<number>();
  for (let start = 0; start < w.length; start += block) {
    const end = Math.min(start + block, w.length);
    let max = 0;
    for (let i = start; i < end; i++) max = Math.max(max, Math.abs(w[i]));
    const scale = 127 / max;
    for (let i = start; i < end; i++) {
      const q = Math.round(w[i] * scale);
      levels.add(q);
      if (q === 0) zeros++;
      err += Math.abs(w[i] - q / scale);
      size += Math.abs(w[i]);
    }
  }
  return { zeros: zeros / w.length, err: err / w.length, typical: size / w.length, levels: levels.size };
}

/** absmax int8 with and without an outlier, with one scale for everything or one per block. */
export default function QuantDemo() {
  const id = useId();
  const base = useMemo(makeWeights, []);
  const [outlier, setOutlier] = useState(5);
  const [blocks, setBlocks] = useState(false);

  const r = useMemo(() => {
    const w = base.slice();
    if (outlier > 0) w[0] = outlier;
    return quantize(w, blocks ? BLOCK : w.length);
  }, [base, outlier, blocks]);

  const note = outlier === 0
    ? "Sem outlier, a escala aproveita bem os 255 níveis do int8 e o erro fica pequeno perto do tamanho de um peso."
    : blocks
      ? `Com uma escala por bloco de ${BLOCK}, o outlier só estraga o bloco dele. O resto dos pesos continua bem representado.`
      : r.zeros > 0.3
        ? `Um único peso de ${num(outlier, 1)} virou o 127 da escala. Quase todos os outros ficaram pequenos demais para sair do zero.`
        : "O outlier ainda é pequeno, mas já espreme os outros pesos em menos níveis do int8.";

  return (
    <Frame
      title="Experimente: um peso que estraga a escala"
      sub={<>{num(N)} pesos gerados no seu navegador, como os do script. Puxe o outlier e troque o jeito de escalar.</>}
      note={note}
    >
      <div className="demo-control">
        <label htmlFor={id}>Valor do outlier <output htmlFor={id}>{outlier === 0 ? "nenhum" : num(outlier, 1)}</output></label>
        <input id={id} type="range" min={0} max={5} step={0.1} value={outlier} onChange={(e) => setOutlier(Number(e.target.value))} />
      </div>
      <div role="group" aria-label="Escala" className="chips-row">
        <button type="button" className="chip" aria-pressed={!blocks} onClick={() => setBlocks(false)}>uma escala para tudo</button>
        <button type="button" className="chip" aria-pressed={blocks} onClick={() => setBlocks(true)}>uma escala a cada {BLOCK} pesos</button>
      </div>
      <dl className="stats" aria-live="polite">
        <div className={r.zeros > 0.3 ? "bad" : undefined}><dt>pesos que viraram zero</dt><dd>{pct(r.zeros)}</dd></div>
        <div><dt>erro médio</dt><dd>{pct(r.err / r.typical, 1)} <small>do peso típico</small></dd></div>
        <div><dt>níveis do int8 usados</dt><dd>{r.levels} <small>de 255</small></dd></div>
      </dl>
    </Frame>
  );
}
