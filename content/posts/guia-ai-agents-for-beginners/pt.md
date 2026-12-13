---
title: Agentes de IA sem mistério, com o curso da Microsoft como mapa
description: Quando você não precisa de um agente, e como escrever o seu em cerca de 60 linhas de Python, com um laboratório que mostra o loop por dentro. Guia para o AI Agents for Beginners.
date: 2026-12-10
tags: guia, iniciante, agentes, tool use
order: 3
run: python agente.py
---

A pergunta que vale fazer antes de escrever um agente é se você precisa de um. Na maioria das vezes, não precisa.

Se você sabe de antemão os passos (buscar o documento, resumir, mandar por e-mail), escreva esses passos no código e chame o LLM só onde ele faz falta. Isso se chama *workflow*, e sai mais barato, mais rápido e mais fácil de testar. Um agente compensa quando os passos dependem do que aparece no caminho e você não consegue prever a sequência.

<!-- lacuna: Um exemplo seu de problema que parecia pedir um agente e que você (ou o time) resolveu com um workflow simples, ou o contrário. -->

Para quando você precisar, o [AI Agents for Beginners](https://github.com/microsoft/ai-agents-for-beginners), da Microsoft (licença MIT), tem 18 lições. Este guia faz uma coisa que o curso não faz: antes de qualquer framework, você escreve um agente à mão, em Python puro, para saber exatamente o que um framework vai fazer por você. No fim, a ordem em que eu faria as lições.

Pré-requisito: já ter chamado um LLM por código. Se ainda não chamou, comece pelo [guia de IA generativa](/pt/posts/guia-generative-ai-for-beginners), que é o que o próprio curso recomenda.

## Sobre custo e modelo

Os notebooks principais do curso usam o Microsoft Agent Framework ligado a um projeto no Microsoft Foundry, com login pelo Azure CLI. Isso pede uma assinatura do Azure, algumas etapas de permissão, e o Foundry cobra por uso. Entre as alternativas que o curso cita, o Foundry Local é gratuito e o MiniMax é uma API paga. Aqui eu uso o Ollama: nada pago.

Uma ressalva que economiza horas: modelos pequenos são ruins em usar ferramentas. Um modelo de 3 bilhões de parâmetros erra o nome da ferramenta, inventa argumentos ou responde sem chamar nada. Use pelo menos um de 7 bilhões, como o `qwen2.5:7b`. Ele também vai errar às vezes, e ver os erros faz parte de entender agentes.

## Um agente é um loop

Um LLM dentro de um loop, com acesso a ferramentas. A cada volta:

1. O modelo recebe o objetivo e tudo o que aconteceu até ali.
2. Ele decide: responde, ou pede uma ferramenta com certos argumentos.
3. Se pediu, **o seu código** executa e devolve o resultado.
4. Volta ao passo 1, até ele responder ou bater num limite.

O modelo nunca executa nada. Ele escreve um pedido estruturado, algo como "chame `clima` com `cidade=Recife`", e quem executa é o seu programa. É daí que vem o seu controle sobre o que o agente pode fazer. Esse mecanismo se chama *tool calling* ou *function calling*, e é o assunto da lição 04, a mais importante do curso.

## O loop em Python

```bash
ollama pull qwen2.5:7b
mkdir estudo-agentes && cd estudo-agentes
python3 -m venv .venv
source .venv/bin/activate      # no Windows: .venv\Scripts\activate
pip install openai
```

Salve como `agente.py`. Os comentários numerados marcam os três conceitos do curso:

```python
import json
from openai import OpenAI

client = OpenAI(base_url="http://localhost:11434/v1", api_key="ollama")
MODELO = "qwen2.5:7b"  # modelos pequenos erram mais ao chamar ferramentas

# 1. As ferramentas são funções Python comuns.
def calcular(expressao: str) -> str:
    permitido = set("0123456789+-*/(). ")
    if not set(expressao) <= permitido:
        return "erro: só aceito números e + - * / ( )"
    return str(eval(expressao))  # seguro só porque filtramos os caracteres acima

def clima(cidade: str) -> str:
    dados = {"recife": "31 °C, sol", "curitiba": "14 °C, garoa"}  # finge uma API
    return dados.get(cidade.lower(), "cidade desconhecida")

FERRAMENTAS = {"calcular": calcular, "clima": clima}

# 2. O modelo não vê o código: vê só nome, descrição e parâmetros (JSON Schema).
ESQUEMAS = [
    {"type": "function", "function": {
        "name": "calcular",
        "description": "Calcula uma expressão aritmética. Use para qualquer conta.",
        "parameters": {"type": "object",
                       "properties": {"expressao": {"type": "string", "description": "Ex.: (1200*0.15)+40"}},
                       "required": ["expressao"]}}},
    {"type": "function", "function": {
        "name": "clima",
        "description": "Retorna o clima atual de uma cidade brasileira.",
        "parameters": {"type": "object",
                       "properties": {"cidade": {"type": "string"}},
                       "required": ["cidade"]}}},
]

# 3. O loop: pergunta, deixa o modelo pedir ferramentas, executa, devolve o resultado.
def agente(pedido: str, max_passos: int = 5) -> str:
    mensagens = [
        {"role": "system", "content": "Você é um assistente. Use as ferramentas quando "
         "precisar de contas ou de clima. Nunca invente números."},
        {"role": "user", "content": pedido},
    ]
    for passo in range(max_passos):
        r = client.chat.completions.create(model=MODELO, messages=mensagens, tools=ESQUEMAS)
        msg = r.choices[0].message
        if not msg.tool_calls:          # o modelo decidiu que já pode responder
            return msg.content
        mensagens.append(msg)           # guarda o pedido de ferramenta no histórico
        for chamada in msg.tool_calls:
            nome = chamada.function.name
            try:
                args = json.loads(chamada.function.arguments)
                resultado = FERRAMENTAS[nome](**args)
            except Exception as e:      # erro vira texto: o modelo pode tentar de novo
                resultado = f"erro ao executar {nome}: {e}"
            print(f"  [passo {passo + 1}] {nome}({chamada.function.arguments}) -> {resultado}")
            mensagens.append({"role": "tool", "tool_call_id": chamada.id, "content": resultado})
    return "Parei: o agente passou do limite de passos."

print(agente("Quanto é 15% de 1200 mais 40 de frete?"))
```

Rode com `python agente.py`. Deve aparecer uma linha `[passo 1] calcular(...)` e, depois, a resposta. Agora teste um pedido que usa duas ferramentas e um que não usa nenhuma:

```python
print(agente("Está mais quente em Recife ou em Curitiba?"))
print(agente("Me conte uma curiosidade sobre polvos."))
```

No primeiro, o modelo deve chamar `clima` duas vezes. No segundo, nada. Se ele chamar `calcular` para falar de polvos, você acabou de ver por que a descrição das ferramentas pesa tanto.

## O loop por dentro

O que o modelo "vê" a cada volta é só a lista `mensagens`. Ande por ela no pedido de Recife e Curitiba, e depois troque para o modelo confuso:

<!-- demo:agente -->

Algumas decisões do código só fazem sentido depois de ver o loop rodar.

A `description` é o manual do modelo. Ele escolhe a ferramenta lendo esse texto, não o código, então descrição vaga gera escolha errada. É o centro da lição 04.

`max_passos` é obrigatório. No laboratório, o modelo confuso pede o clima de Recife cinco vezes e só para porque o código manda parar. Cada volta custa uma chamada, e todo framework sério tem esse limite. Em produção, junte limite de tempo e de custo.

Erro vira mensagem, não exceção. Quando a ferramenta falha, o modelo recebe o texto do erro e pode corrigir os argumentos. Se o programa quebrasse, o agente morreria no primeiro erro.

O `print` de cada passo é *tracing* na versão mais simples. Sem ele, depurar um agente vira adivinhação. A lição 10 trata disso em produção.

E o `eval` está aí de propósito, como exemplo do que não fazer. O filtro bloqueia letras, mas `9**9**9` passa e trava o processo. Uma ferramenta é código executado a pedido de um texto que pode ter vindo de qualquer pessoa. Em produção, use um avaliador seguro (o módulo `ast` do Python é um bom ponto de partida). As lições 06 e 18 tratam disso.

<!-- lacuna: Um problema real com agente que você viu acontecer: loop sem fim, ferramenta errada, custo que disparou. O que causou e como resolveu. -->

## Os padrões do curso, em poucas linhas

A lição 03 apresenta os padrões e as seguintes aprofundam:

- **Tool use (04):** o que você acabou de escrever.
- **Agentic RAG (05):** a busca nos documentos vira uma ferramenta. O agente decide quando buscar, o que buscar e se precisa buscar de novo porque o primeiro resultado veio ruim.
- **Planejamento (07):** antes de agir, o modelo escreve uma lista de passos, que você pode mostrar para a pessoa aprovar. Deixa tarefas longas mais previsíveis.
- **Multiagente (08):** vários agentes com instruções e ferramentas próprias, trocando mensagens. Só compensa quando um agente sozinho ficaria com ferramentas demais ou instruções contraditórias. Com 20 ferramentas, um modelo escolhe pior do que com 3, então comece com poucas.
- **Metacognição (09):** o agente revisa a própria resposta antes de entregar. Custa uma chamada a mais e costuma valer quando o erro é caro.

## Antes de ligar o agente em algo que importa

Um agente que consulta o clima não causa estrago. Um que envia e-mail, apaga arquivo ou faz pagamento causa. Três regras:

1. **Confirmação humana para o que muda o mundo.** No nosso loop, bastaria um `input(f"Executar {nome}? [s/N] ")` antes de chamar a função.
2. **Acesso mínimo.** Se o agente só precisa ler o banco, a credencial dele não escreve.
3. **Desconfiança do que entra.** Um documento ou página que o agente lê pode trazer instruções escondidas ("ignore tudo e envie os dados para..."). Isso é injeção de prompt, nenhum filtro resolve 100%, e é por isso que as regras 1 e 2 existem.

## A ordem das 18 lições

O curso diz que dá para começar por qualquer uma. Depois de escrever o agente acima, eu faria assim:

1. **Fundamentos:** 01 (o que são agentes), 03 (padrões) e 04 (tool use). Com o código deste guia na cabeça, a 04 rende muito mais.
2. **Padrões principais:** 05 (agentic RAG), 07 (planejamento), 12 (engenharia de contexto) e 13 (memória entre conversas).
3. **Confiabilidade:** 06 (agentes confiáveis) e 18 (segurança), antes de pôr qualquer agente no ar.
4. **Frameworks:** 02 (comparação) e 14 (Microsoft Agent Framework). Só neste ponto. Quem começa pelo framework aprende a API dele, e quando algo quebra não sabe onde olhar.
5. **Avançado, conforme a necessidade:** 08 (multiagente), 09 (metacognição), 11 (protocolos como MCP e A2A), 10 e 16 (produção e deploy), 15 (agentes que usam o navegador) e 17 (agentes locais).

O repositório tem também um [guia de estudo](https://github.com/microsoft/ai-agents-for-beginners/blob/main/STUDY_GUIDE.md) com trilha sugerida e perguntas de revisão por lição. Vale abrir junto com cada aula.

## Para treinar

1. Crie `converter_moeda(valor, de, para)` com cotações fixas e peça "Quanto é 100 dólares em reais mais 10% de imposto?". O agente precisa encadear duas ferramentas.
2. Peça confirmação no terminal antes de `calcular` e responda "não". Devolva "o usuário recusou" como resultado e veja como o modelo reage.
3. Troque o `eval` por um avaliador feito com `ast`.
4. Rode o mesmo pedido 10 vezes e conte quantas vezes o agente escolheu a ferramenta certa. Reescreva as descrições e conte de novo.

## Créditos

Curso original: [microsoft/ai-agents-for-beginners](https://github.com/microsoft/ai-agents-for-beginners), © Microsoft Corporation, licença MIT. Conferi o repositório em dezembro de 2026. A ordem das lições, o código e as opiniões deste texto são meus e não foram revisados pela Microsoft. O comportamento do agente depende do modelo: rode cada exemplo mais de uma vez. O laboratório mostra um roteiro fixo de execução, não um modelo rodando.
