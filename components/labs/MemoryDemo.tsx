"use client";

import { useId, useState } from "react";
import Frame, { num } from "./Frame";

// Rough sizes, stated in the lab itself.
const SYSTEM = 30;
const USER = 50;
const ANSWER = 250;
const KEEP = 6;
const windows = [4_000, 8_000, 128_000];

/** Tokens sent by the k-th call of the chat loop, before the model writes its answer. */
function sent(k: number, trim: boolean) {
  const msgs = 2 * k - 1; // user1, answer1, ..., user k
  if (!trim || msgs <= KEEP) return SYSTEM + k * USER + (k - 1) * ANSWER;
  const users = KEEP / 2;
  return SYSTEM + users * USER + (KEEP - users) * ANSWER;
}

export default function MemoryDemo() {
  const id = useId();
  const [turns, setTurns] = useState(12);
  const [win, setWin] = useState(windows[0]);
  const [trim, setTrim] = useState(false);

  const calls = Array.from({ length: turns }, (_, i) => sent(i + 1, trim));
  const last = calls[calls.length - 1];
  const total = calls.reduce((a, b) => a + b, 0);
  const firstOver = calls.findIndex((c) => c + ANSWER > win);
  const top = Math.max(win, ...calls.map((c) => c + ANSWER)) * 1.08;
  const w = 600;
  const h = 150;
  const bw = w / 60;

  const note = firstOver >= 0
    ? `Na troca ${firstOver + 1}, pergunta, histórico e resposta já não cabem na janela. Dependendo do servidor, o começo da conversa é cortado sem aviso ou a chamada dá erro.`
    : trim && turns > KEEP / 2
      ? `Com o corte, cada chamada fica do mesmo tamanho. O preço é o tutor esquecer o que foi dito antes das últimas ${KEEP} mensagens.`
      : "Por enquanto cabe. Aumente as trocas ou diminua a janela.";

  return (
    <Frame
      title="Experimente: o histórico que vai inteiro em toda chamada"
      sub={<>Suposição para a conta: a mensagem <code>system</code> tem {SYSTEM} tokens, cada pergunta {USER} e cada resposta {ANSWER}. Cada barra é uma chamada à API.</>}
      note={note}
    >
      <div className="demo-control">
        <label htmlFor={id}>Trocas na conversa <output htmlFor={id}>{turns}</output></label>
        <input id={id} type="range" min={1} max={60} step={1} value={turns} onChange={(e) => setTurns(Number(e.target.value))} />
      </div>
      <div role="group" aria-label="Janela de contexto" className="chips-row">
        {windows.map((x) => (
          <button key={x} type="button" className="chip" aria-pressed={win === x} onClick={() => setWin(x)}>janela de {num(x / 1000)} mil</button>
        ))}
        <button type="button" className="chip" aria-pressed={trim} onClick={() => setTrim(!trim)}>manter só as {KEEP} últimas</button>
      </div>
      <svg className="mem-chart" viewBox={`0 0 ${w} ${h}`} role="img" aria-label={`Tokens enviados por chamada, de 1 a ${turns}`}>
        {calls.map((c, i) => {
          const bh = ((c + ANSWER) / top) * h;
          return <rect key={i} x={i * bw + 1} y={h - bh} width={bw - 2} height={bh} rx={2} className={firstOver >= 0 && i >= firstOver ? "over" : undefined} />;
        })}
        {win <= top && <line x1={0} x2={w} y1={h - (win / top) * h} y2={h - (win / top) * h} className="limit" />}
      </svg>
      <dl className="stats" aria-live="polite">
        <div className={firstOver >= 0 ? "bad" : undefined}><dt>tokens na última chamada</dt><dd>{num(last + ANSWER)} <small>com a resposta</small></dd></div>
        <div><dt>tokens enviados na conversa toda</dt><dd>{num(total)}</dd></div>
      </dl>
    </Frame>
  );
}
