"use client";

import { useState } from "react";
import Frame from "./Frame";

type Msg = { role: "system" | "user" | "assistant" | "tool"; text: string };
type Step = { add: Msg[]; why: string; print?: string; loop?: number; end?: string };
type Scenario = { id: string; label: string; steps: Step[] };

const SYSTEM: Msg = { role: "system", text: "Você é um assistente. Use as ferramentas quando precisar de contas ou de clima. Nunca invente números." };
const start = (pedido: string): Step => ({
  add: [SYSTEM, { role: "user", text: pedido }],
  why: "O loop começa com duas mensagens. É tudo o que o modelo vai ver na primeira volta.",
});
const QUENTE = "Está mais quente em Recife ou em Curitiba?";

const call = (loop: number, tool: string, args: string, result: string, why: string, whyResult: string): Step[] => [
  { loop, add: [{ role: "assistant", text: `pede ${tool}(${args})` }], why },
  { loop, add: [{ role: "tool", text: result }], print: `[passo ${loop}] ${tool}(${args}) -> ${result}`, why: whyResult },
];

const scenarios: Scenario[] = [
  {
    id: "duas",
    label: "Recife ou Curitiba",
    steps: [
      start(QUENTE),
      ...call(1, "clima", '{"cidade": "Recife"}', "31 °C, sol",
        "O modelo não responde: devolve um pedido de ferramenta. O código guarda esse pedido no histórico.",
        "Seu código executou clima() e anexou o resultado como mensagem de papel tool."),
      ...call(2, "clima", '{"cidade": "Curitiba"}', "14 °C, garoa",
        "Segunda volta. O modelo vê o resultado de Recife na lista e pede o que ainda falta.",
        "Agora a lista tem as duas temperaturas."),
      { loop: 3, add: [{ role: "assistant", text: "Está mais quente em Recife: 31 °C, contra 14 °C em Curitiba." }], why: "Sem tool_calls na resposta, o loop entende que acabou e devolve o texto.", end: "agente() retornou a resposta na volta 3 de 5." },
    ],
  },
  {
    id: "erro",
    label: "Ferramenta que falha",
    steps: [
      start("Quanto é 15% de 1200 mais 40 de frete?"),
      ...call(1, "calcular", '{"expressao": "15% de 1200 + 40"}', "erro: só aceito números e + - * / ( )",
        "O modelo mandou texto em vez de conta. O filtro de calcular() vai recusar.",
        "A recusa não derruba o programa: vira uma mensagem que o modelo lê na próxima volta."),
      ...call(2, "calcular", '{"expressao": "1200*0.15+40"}', "220.0",
        "Lendo o erro, o modelo reescreve os argumentos. É por isso que o código transforma exceção em texto.",
        "Desta vez a conta passa."),
      { loop: 3, add: [{ role: "assistant", text: "Dá R$ 220: R$ 180 de 15% sobre 1200, mais R$ 40 de frete." }], why: "Resposta final, sem pedido de ferramenta.", end: "agente() retornou a resposta na volta 3 de 5." },
    ],
  },
  {
    id: "confuso",
    label: "Modelo confuso",
    steps: [
      start(QUENTE),
      ...[1, 2, 3, 4, 5].flatMap((n) => call(n, "clima", '{"cidade": "Recife"}', "31 °C, sol",
        n === 1 ? "Começa igual ao primeiro cenário." : `Volta ${n}: o modelo pede a mesma coisa de novo. Acontece com modelos pequenos e descrições vagas.`,
        n === 5 ? "Essa foi a quinta volta, e o for termina aqui." : "A lista cresce, e cada volta é mais uma chamada paga.")),
      { add: [], why: "Sem max_passos, isso continuaria até o dinheiro ou a paciência acabar.", end: "agente() retornou \"Parei: o agente passou do limite de passos.\"" },
    ],
  },
];

/** Steps through the messages list of agente.py. A fixed script, not a model running. */
export default function AgentDemo() {
  const [sid, setSid] = useState(scenarios[0].id);
  const [pos, setPos] = useState(0);
  const sc = scenarios.find((s) => s.id === sid)!;
  const shown = sc.steps.slice(0, pos + 1);
  const msgs = shown.flatMap((s, i) => s.add.map((m) => ({ ...m, fresh: i === pos })));
  const prints = shown.map((s) => s.print).filter(Boolean) as string[];
  const step = sc.steps[pos];
  const loop = [...shown].reverse().find((s) => s.loop)?.loop ?? 0;
  const done = pos === sc.steps.length - 1;

  return (
    <Frame
      title="Experimente: ande pelo loop do agente"
      sub={<>Cada clique é um passo do <code>agente.py</code>. À esquerda, a lista <code>mensagens</code>; à direita, o que sai no terminal. As decisões do modelo aqui são um roteiro fixo.</>}
      note={<>{step.why}{step.end && <> <strong>{step.end}</strong></>}</>}
    >
      <div role="group" aria-label="Cenário" className="chips-row">
        {scenarios.map((s) => (
          <button key={s.id} type="button" className="chip" aria-pressed={sid === s.id} onClick={() => { setSid(s.id); setPos(0); }}>{s.label}</button>
        ))}
      </div>
      <div className="agent">
        <ol className="msgs" aria-label="Lista mensagens">
          {msgs.map((m, i) => (
            <li key={i} className={`msg ${m.role}${m.fresh ? " fresh" : ""}`}>
              <span className="role">{m.role}</span>
              <span>{m.text}</span>
            </li>
          ))}
        </ol>
        <div className="term" aria-label="Terminal">
          <p className="meta">volta do loop: {loop} de 5</p>
          {prints.map((p, i) => <code key={i}>{p}</code>)}
          {step.end && <code className="ret">{step.end}</code>}
        </div>
      </div>
      <div className="demo-actions">
        <button type="button" className="btn-lab ghost" onClick={() => setPos(Math.max(0, pos - 1))} disabled={pos === 0}>Voltar</button>
        <button type="button" className="btn-lab" onClick={() => setPos(done ? 0 : pos + 1)}>{done ? "Recomeçar" : "Próximo passo"}</button>
        <span className="meta">{pos + 1} de {sc.steps.length}</span>
      </div>
    </Frame>
  );
}
