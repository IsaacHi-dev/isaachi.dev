"use client";

import { useId, useState } from "react";
import Frame, { num, pct } from "./Frame";
import { churned, probs } from "./churn-test";

const ys = churned.split("").map(Number);
const N = ys.length;
const POS = ys.reduce((a, b) => a + b, 0);
const thresholds = Array.from({ length: 19 }, (_, i) => ((i + 1) * 5) / 100);

function confusion(limiar: number) {
  const cut = Math.round(limiar * 1000);
  let tp = 0, fp = 0;
  probs.forEach((p, i) => { if (p >= cut) { if (ys[i]) tp++; else fp++; } });
  const fn = POS - tp;
  const tn = N - POS - fp;
  return { tp, fp, fn, tn };
}

const brl = (x: number) => `R$ ${num(x)}`;

/** Threshold sweep over the real test-set output of classificacao.py, with a cost the reader can change. */
export default function ThresholdDemo() {
  const id = useId();
  const actionId = useId();
  const lossId = useId();
  const [limiar, setLimiar] = useState(0.5);
  const [action, setAction] = useState(50);
  const [loss, setLoss] = useState(500);

  const c = confusion(limiar);
  const acc = (c.tp + c.tn) / N;
  const precision = c.tp + c.fp ? c.tp / (c.tp + c.fp) : 0;
  const recall = c.tp / POS;
  const cost = (k: ReturnType<typeof confusion>) => (k.tp + k.fp) * action + k.fn * loss;
  const lazy = POS * loss;
  const best = thresholds.reduce((b, t) => (cost(confusion(t)) < cost(confusion(b)) ? t : b), thresholds[0]);
  const bestCost = cost(confusion(best));
  const here = cost(c);

  return (
    <Frame
      title="Experimente: escolha o limiar pelo custo"
      sub={<>As probabilidades são as que o <code>classificacao.py</code> calculou para os {N} clientes de teste; {POS} deles cancelaram. Os custos são exemplos: troque pelos do seu negócio.</>}
      note={<>Com esses custos, o limiar mais barato é <strong>{num(best, 2)}</strong> ({brl(bestCost)}). Não fazer nada, como o modelo burro, custa {brl(lazy)}. A conta supõe que a ação de retenção sempre segura o cliente, o que na vida real não acontece.</>}
    >
      <div className="demo-control">
        <label htmlFor={id}>Limiar <output htmlFor={id}>{num(limiar, 2)}</output></label>
        <input id={id} type="range" min={0.05} max={0.95} step={0.05} value={limiar} onChange={(e) => setLimiar(Number(e.target.value))} />
      </div>
      <div className="confusion" role="table" aria-label="Matriz de confusão">
        <div role="row" className="head"><span role="columnheader" /><span role="columnheader">modelo alertou</span><span role="columnheader">não alertou</span></div>
        <div role="row"><span role="rowheader">cancelou</span><span role="cell" className="good">{c.tp}<small>encontrados</small></span><span role="cell" className="bad">{c.fn}<small>perdidos</small></span></div>
        <div role="row"><span role="rowheader">ficou</span><span role="cell" className="warn">{c.fp}<small>alarme falso</small></span><span role="cell">{c.tn}<small>sem ação</small></span></div>
      </div>
      <dl className="stats" aria-live="polite">
        <div><dt>acurácia</dt><dd>{pct(acc)} <small>burro: {pct((N - POS) / N)}</small></dd></div>
        <div><dt>precisão</dt><dd>{pct(precision)}</dd></div>
        <div><dt>recall</dt><dd>{pct(recall)} <small>burro: 0%</small></dd></div>
      </dl>
      <div className="costs">
        <label htmlFor={actionId}>Custo de uma ação de retenção
          <span className="money">R$ <input id={actionId} type="number" min={0} step={10} value={action} onChange={(e) => setAction(Math.max(0, Number(e.target.value)))} /></span>
        </label>
        <label htmlFor={lossId}>Receita perdida quando um cliente sai
          <span className="money">R$ <input id={lossId} type="number" min={0} step={50} value={loss} onChange={(e) => setLoss(Math.max(0, Number(e.target.value)))} /></span>
        </label>
        <p className="cost-now">Custo com este limiar: <strong>{brl(here)}</strong></p>
        {best !== limiar && <button type="button" className="btn-lab ghost" onClick={() => setLimiar(best)}>Usar o limiar mais barato</button>}
      </div>
    </Frame>
  );
}
