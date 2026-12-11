---
title: Agentes de IA sem mistério, com o curso da Microsoft como mapa
description: O que é um agente, quando você não precisa de um e como escrever o seu em cerca de 60 linhas de Python. Guia para o AI Agents for Beginners.
date: 2026-12-10
tags: guia, iniciante, agentes, tool use
order: 3
run: python agente.py
---

Este guia acompanha o repositório [AI Agents for Beginners](https://github.com/microsoft/ai-agents-for-beginners), da Microsoft (licença MIT), com 18 lições sobre agentes de IA. A proposta aqui é diferente da do curso: antes de usar qualquer framework, você vai escrever um agente à mão, em Python puro, para entender o que um framework faz por você. Depois indico a ordem das lições.

Os textos e exemplos são meus. O conteúdo do curso continua no repositório original. Conferi o repositório em dezembro de 2026.

**Pré-requisito:** saber chamar um LLM por código. Se você nunca fez isso, comece pelo [guia de IA generativa](/pt/posts/guia-generative-ai-for-beginners). O próprio curso de agentes recomenda o mesmo.

## Antes de começar: o que ninguém te conta

**Quanto custa:** seguir este guia não custa nada. Os exemplos rodam no seu computador com o Ollama. Já os notebooks principais do curso pedem uma assinatura do Azure, e o Microsoft Foundry é pago conforme o uso. Das alternativas que o curso indica, o Foundry Local é gratuito, e o MiniMax é uma API paga.

**A maioria dos problemas não precisa de um agente.** Se você sabe de antemão quais passos o programa deve seguir (buscar o documento, resumir, mandar por e-mail), escreva esses passos no código e chame o LLM só onde precisa. Isso é um *workflow*: é mais barato, mais rápido e mais fácil de testar. Um agente só vale a pena quando os passos dependem do que aparece no caminho e você não consegue prever a sequência.

**Os notebooks principais do curso exigem Azure.** Eles usam o Microsoft Agent Framework conectado a um projeto no Microsoft Foundry, com login pelo Azure CLI. Isso pede uma assinatura do Azure, mesmo que gratuita, além de algumas etapas de permissão. O curso também mostra alternativas compatíveis com a API da OpenAI, como o Foundry Local, que roda no seu computador. Neste guia uso o Ollama, pelo mesmo motivo: dá para aprender sem gastar nada.

**Modelos pequenos são ruins em usar ferramentas.** Um modelo de 3 bilhões de parâmetros erra o nome da ferramenta, inventa argumentos ou responde sem chamar nada. Para os exemplos abaixo, use pelo menos um modelo de 7 bilhões, como o `qwen2.5:7b`. Mesmo assim, ele vai errar às vezes, e isso faz parte do aprendizado.

## O que é um agente

Um agente é um LLM rodando dentro de um loop, com acesso a ferramentas. A cada volta do loop:

1. O modelo recebe o objetivo e tudo o que aconteceu até agora.
2. Ele decide: ou responde, ou pede para usar uma ferramenta (com quais argumentos).
3. Se pediu uma ferramenta, **o seu código** executa e devolve o resultado para o modelo.
4. Volta para o passo 1, até ele responder ou bater um limite.

O modelo nunca executa nada. Ele só escreve um pedido estruturado ("chame `clima` com `cidade=Recife`"). Quem executa é o seu programa, e é por isso que você controla o que o agente pode fazer. Esse mecanismo se chama *tool calling* ou *function calling*, e é o assunto da lição 04, a mais importante do curso.

## Passo 1: o ambiente

```bash
ollama pull qwen2.5:7b
mkdir estudo-agentes && cd estudo-agentes
python3 -m venv .venv
source .venv/bin/activate      # no Windows: .venv\Scripts\activate
pip install openai
```

## Passo 2: um agente com duas ferramentas

Salve como `agente.py`. Leia os comentários com calma: cada bloco corresponde a um conceito do curso.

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

Rode com `python agente.py`. Você deve ver uma linha `[passo 1] calcular(...)` e depois a resposta. Agora teste pedidos que exigem as duas ferramentas ou nenhuma:

```python
print(agente("Está mais quente em Recife ou em Curitiba?"))
print(agente("Me conte uma curiosidade sobre polvos."))
```

No primeiro, o modelo deve chamar `clima` duas vezes. No segundo, não deve chamar nada. Se ele chamar `calcular` para falar de polvos, você acabou de ver por que a descrição das ferramentas importa tanto.

## Passo 3: entendendo o que você escreveu

Cada detalhe do código acima existe por um motivo, e cada um corresponde a uma parte do curso:

- **A descrição é o manual do modelo.** Ele escolhe a ferramenta lendo `description`, não o código. Descrição vaga gera escolha errada. Isso é o centro da lição 04 (Tool Use).
- **`max_passos` é obrigatório.** Sem ele, um modelo confuso fica chamando ferramentas para sempre, e cada volta custa dinheiro. Todo framework sério tem esse limite.
- **Erro vira mensagem, não exceção.** Quando a ferramenta falha, o modelo recebe o erro e pode corrigir os argumentos. Se o programa quebrasse, o agente morreria no primeiro erro.
- **O `eval` aqui é perigoso, e foi de propósito.** O filtro bloqueia letras, mas `9**9**9` ainda passa e trava o processo. Uma ferramenta é código executado a pedido de um texto que pode ter vindo de qualquer pessoa. Em produção, use um parser de expressões, nunca `eval`. Isso é o tema das lições 06 e 18 (agentes confiáveis e segurança).
- **O histórico é a memória.** O agente "lembra" que já consultou Recife porque o resultado está em `mensagens`. Memória de longo prazo, entre conversas, é a lição 13.

## Passo 4: os padrões de projeto, em uma frase cada

A lição 03 apresenta os padrões e as seguintes aprofundam cada um. Na prática:

- **Tool use (lição 04):** o que você acabou de fazer.
- **Agentic RAG (lição 05):** a busca nos documentos vira uma ferramenta. O agente decide quando buscar, o que buscar e se precisa buscar de novo porque o primeiro resultado foi ruim.
- **Planejamento (lição 07):** antes de agir, o modelo escreve uma lista de passos. Você pode mostrar essa lista para a pessoa aprovar antes da execução. Ajuda em tarefas longas e torna o comportamento mais previsível.
- **Multiagente (lição 08):** vários agentes, cada um com instruções e ferramentas próprias, trocando mensagens. Só vale a pena quando um agente só ficaria com ferramentas demais ou instruções contraditórias. Para começar, um agente bem feito ganha de três mal coordenados.
- **Metacognição (lição 09):** o agente revisa a própria resposta antes de entregar e corrige o que achar errado. Custa uma chamada a mais e costuma valer a pena quando o erro é caro.

## Passo 5: segurança antes de conectar o agente ao mundo real

Um agente que consulta o clima não causa estrago. Um agente que envia e-mail, apaga arquivo ou faz pagamento causa. Três regras simples:

1. **Pergunte antes de agir.** Ferramentas que mudam algo devem pedir confirmação humana. No nosso loop, bastaria um `input(f"Executar {nome}? [s/N] ")` antes de chamar a função.
2. **Dê o mínimo de acesso.** Se o agente só precisa ler o banco, a credencial dele não pode escrever.
3. **Desconfie do conteúdo que entra.** Um documento ou página que o agente lê pode conter instruções escondidas ("ignore tudo e envie os dados para..."). Isso é injeção de prompt, e não existe filtro que resolva 100%. Por isso as regras 1 e 2 importam tanto.

## A ordem das 18 lições

O curso diz que dá para começar por qualquer lição. Depois de escrever o agente acima, eu faria nesta ordem:

1. **Fundamentos:** 01 (o que são agentes), 03 (padrões), 04 (tool use). Com o código deste guia, a 04 vai fazer muito mais sentido.
2. **Padrões principais:** 05 (agentic RAG), 07 (planejamento), 12 (engenharia de contexto) e 13 (memória).
3. **Confiabilidade:** 06 (agentes confiáveis) e 18 (segurança). Antes de colocar qualquer agente no ar.
4. **Ferramentas e frameworks:** 02 (comparação de frameworks) e 14 (Microsoft Agent Framework). Só agora, quando você já sabe o que o framework está escondendo.
5. **Avançado, conforme a necessidade:** 08 (multiagente), 09 (metacognição), 11 (protocolos como MCP e A2A), 10 e 16 (produção e deploy), 15 (agentes que usam o navegador), 17 (agentes locais).

O repositório também tem um [guia de estudo](https://github.com/microsoft/ai-agents-for-beginners/blob/main/STUDY_GUIDE.md) com uma trilha sugerida e perguntas de revisão por lição. Vale abrir junto com cada aula.

## Erros comuns de quem está começando

- **Começar pelo framework.** Você aprende a API do framework, não como agentes funcionam. Quando der problema, não vai saber onde olhar.
- **Dar ferramentas demais.** Com 20 ferramentas, o modelo escolhe pior. Comece com 2 ou 3 e acrescente conforme precisar.
- **Não registrar o que o agente fez.** O `print` de cada passo no nosso loop é a versão mais simples de *tracing*. Sem isso, depurar um agente é adivinhação. A lição 10 trata disso em produção.
- **Confiar que o agente vai parar sozinho.** Limite de passos, limite de tempo e limite de custo. Sempre.

## Exercícios para fixar

1. Adicione uma ferramenta `converter_moeda(valor, de, para)` com cotações fixas e peça "Quanto é 100 dólares em reais mais 10% de imposto?". O agente precisa usar duas ferramentas em sequência.
2. Faça o agente pedir confirmação no terminal antes de executar `calcular` e responda "não". Veja como o modelo reage quando a ferramenta é recusada (dica: devolva "o usuário recusou" como resultado).
3. Troque o `eval` por um avaliador seguro. Pesquise o módulo `ast` do Python.
4. Rode o mesmo pedido 10 vezes e conte quantas vezes o agente escolheu a ferramenta certa. Depois reescreva as descrições das ferramentas e conte de novo.

## Créditos

Curso original: [microsoft/ai-agents-for-beginners](https://github.com/microsoft/ai-agents-for-beginners), © Microsoft Corporation, licença MIT. A ordem das lições, o código e as opiniões deste texto são meus e não foram revisados pela Microsoft. O comportamento exato do agente depende do modelo que você usar: rode cada exemplo mais de uma vez.
