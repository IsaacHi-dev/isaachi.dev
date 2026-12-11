---
title: IA generativa do zero, com o curso da Microsoft como mapa
description: Guia passo a passo para quem nunca chamou um LLM por código. Conceitos, ambiente grátis e quatro exemplos em Python, seguindo o Generative AI for Beginners.
date: 2026-12-10
tags: guia, iniciante, LLM, prompts, RAG
order: 1
run: python primeiro.py
---

Este guia acompanha o repositório [Generative AI for Beginners](https://github.com/microsoft/generative-ai-for-beginners), da Microsoft (licença MIT). O curso é bom, mas tem 21 lições, e quem está começando costuma travar em duas coisas: não sabe por onde começar e trava na configuração antes de escrever a primeira linha de código. Aqui eu resolvo as duas coisas: explico os conceitos que você precisa, monto um ambiente que não custa nada e mostro quatro programas pequenos que cobrem o núcleo do curso. Depois indico em que ordem fazer as lições.

Os textos e exemplos deste guia são meus. O conteúdo do curso continua no repositório original. Conferi o repositório em dezembro de 2026; se algo mudou depois disso, vale o que está lá.

## Antes de começar: o que ninguém te conta

**Quanto custa:** seguir este guia não custa nada. Os exemplos rodam no seu computador com o Ollama. Já os exemplos oficiais do curso pedem uma assinatura do Azure ou créditos na API da OpenAI, e os dois são pagos conforme o uso.

**O curso assume que você vai usar a nuvem da Microsoft.** A maior parte dos exemplos usa Azure OpenAI ou Microsoft Foundry, o que exige uma assinatura do Azure. Também há exemplos para a API da OpenAI, que é paga. Você não precisa de nenhum dos dois para aprender. O próprio curso cita o [Ollama](https://ollama.com) e o Foundry Local como opções para rodar modelos no seu computador, e é isso que uso aqui.

**Um modelo local é pior que um modelo pago.** Um modelo de 3 bilhões de parâmetros rodando no seu notebook erra mais, segue instruções pior e é mais lento. Para aprender, isso é vantagem: você vê os defeitos que os modelos grandes escondem. Quando for construir algo sério, troque o endereço da API e o nome do modelo. O resto do código continua igual.

**Você precisa saber o básico de Python.** Variáveis, listas, funções e `pip install`. Se ainda não sabe, faça isso primeiro. O curso indica um material introdutório no README.

## Os conceitos, em linguagem simples

**LLM (modelo de linguagem grande).** Um programa treinado em muito texto para prever a próxima palavra. Tudo o que ele faz, inclusive "responder perguntas", é continuar um texto da forma mais provável. Por isso ele pode inventar com toda a confiança: o texto inventado também parece provável.

**Token.** A unidade que o modelo lê e escreve. Não é uma palavra: "paralelepípedo" pode virar vários tokens. Preço, velocidade e limite de tamanho são contados em tokens.

**Janela de contexto.** Quantos tokens o modelo consegue considerar de uma vez, somando o que você mandou e o que ele responde. O modelo não lembra de nada entre uma chamada e outra; a "memória" de um chat é o programa reenviando o histórico a cada mensagem.

**Prompt.** O texto que você manda. Em APIs de chat, ele é uma lista de mensagens com papéis: `system` (regras e personalidade), `user` (o que a pessoa disse) e `assistant` (o que o modelo já respondeu).

**Temperatura.** Controla o quanto a resposta varia. Perto de 0, ela sai quase sempre igual, o que é bom para classificar e extrair dados. Valores mais altos dão respostas mais variadas, o que serve para ideias e textos criativos.

**Embedding.** Uma lista de números que representa o significado de um texto. Textos com sentidos parecidos geram listas parecidas. É assim que se faz busca por significado em vez de busca por palavra exata.

**RAG (geração aumentada por recuperação).** Antes de perguntar ao modelo, você busca nos seus documentos os trechos relevantes e coloca esses trechos no prompt. O modelo responde com base neles. É a técnica mais usada para fazer um LLM falar sobre dados que ele nunca viu.

## Passo 1: monte o ambiente (grátis)

1. Instale o [Ollama](https://ollama.com/download) e baixe dois modelos: um para conversar e um para gerar embeddings.

```bash
ollama pull llama3.2
ollama pull nomic-embed-text
```

2. Crie uma pasta para o projeto, um ambiente virtual e instale o SDK da OpenAI. Ele funciona com o Ollama porque o Ollama imita a API da OpenAI.

```bash
mkdir estudo-ia && cd estudo-ia
python3 -m venv .venv
source .venv/bin/activate      # no Windows: .venv\Scripts\activate
pip install openai
```

3. Confira se o Ollama está rodando: `ollama list` deve mostrar os dois modelos.

## Passo 2: a primeira chamada

Corresponde às lições 01 e 06 do curso. Salve como `primeiro.py`:

```python
from openai import OpenAI

# O Ollama expõe uma API compatível com a da OpenAI em localhost:11434/v1.
# A chave é obrigatória no SDK, mas o Ollama ignora o valor.
client = OpenAI(base_url="http://localhost:11434/v1", api_key="ollama")

resposta = client.chat.completions.create(
    model="llama3.2",
    messages=[{"role": "user", "content": "Explique o que é um LLM em duas frases."}],
    temperature=0.2,
)

print(resposta.choices[0].message.content)
```

Rode com `python primeiro.py`. Depois rode de novo com `temperature=1.2` algumas vezes e compare as respostas. Esse é o jeito mais rápido de entender o que a temperatura faz.

Para usar a OpenAI de verdade depois, troque só a criação do cliente por `OpenAI()` (ele lê a variável `OPENAI_API_KEY`) e o `model` por um modelo da OpenAI.

## Passo 3: escrevendo prompts que funcionam

Corresponde às lições 04 e 05. A diferença entre um prompt ruim e um bom quase nunca é uma palavra mágica. É ser específico: dizer qual é a tarefa, qual formato você quer na resposta e dar exemplos. Dar exemplos no prompt tem nome: *few-shot*.

```python
from openai import OpenAI

client = OpenAI(base_url="http://localhost:11434/v1", api_key="ollama")

SISTEMA = """Você classifica mensagens de clientes de uma loja.
Responda só com uma destas palavras: elogio, reclamacao, duvida.

Exemplos:
"Chegou rápido e bem embalado" -> elogio
"Veio com a tampa quebrada" -> reclamacao
"Vocês entregam em Olinda?" -> duvida"""

def classificar(texto: str) -> str:
    r = client.chat.completions.create(
        model="llama3.2",
        temperature=0,
        messages=[
            {"role": "system", "content": SISTEMA},
            {"role": "user", "content": texto},
        ],
    )
    return r.choices[0].message.content.strip().lower()

for msg in ["Paguei e ainda não recebi o código de rastreio", "Qual o prazo de troca?"]:
    print(msg, "->", classificar(msg))
```

Três coisas para observar:

- `temperature=0`, porque classificar não é tarefa criativa.
- A lista fechada de respostas. Sem ela, o modelo responde "Isso parece uma reclamação do cliente sobre...", e seu código não consegue usar o resultado.
- Mesmo assim, um modelo pequeno às vezes foge do formato. Em código de verdade, confira se a resposta é uma das três palavras e trate o caso em que não é. **Nunca confie que o modelo obedeceu.**

## Passo 4: um chat com memória

Corresponde à lição 07. Como o modelo não lembra de nada, quem guarda a conversa é o seu programa:

```python
from openai import OpenAI

client = OpenAI(base_url="http://localhost:11434/v1", api_key="ollama")

historico = [{"role": "system", "content": "Você é um tutor de Python paciente e direto."}]

while True:
    pergunta = input("você> ")
    if pergunta in ("sair", ""):
        break
    historico.append({"role": "user", "content": pergunta})
    r = client.chat.completions.create(model="llama3.2", messages=historico)
    texto = r.choices[0].message.content
    historico.append({"role": "assistant", "content": texto})
    print("tutor>", texto)
```

Repare que `historico` cresce a cada mensagem e vai inteiro em toda chamada. Numa conversa longa, ele estoura a janela de contexto e cada chamada fica mais cara e mais lenta. Apps reais resolvem isso cortando mensagens antigas ou resumindo a conversa. Esse é um bom exercício para fazer depois.

## Passo 5: busca por significado e RAG

Corresponde às lições 08 e 15. Este é o exemplo mais importante do guia, porque é o padrão que mais aparece em produto real. Ele faz três coisas: transforma documentos em vetores, encontra os mais parecidos com a pergunta e manda só esses para o modelo.

```python
import math
from openai import OpenAI

client = OpenAI(base_url="http://localhost:11434/v1", api_key="ollama")

# 1. A "base de conhecimento": em um projeto real, viria de PDFs, páginas, banco...
documentos = [
    "Trocas podem ser pedidas em até 30 dias após o recebimento.",
    "O frete é grátis para compras acima de R$ 200 nas capitais.",
    "Pagamentos via Pix são confirmados em até 10 minutos.",
    "Devoluções por defeito têm o frete pago pela loja.",
]

def embed(textos: list[str]) -> list[list[float]]:
    r = client.embeddings.create(model="nomic-embed-text", input=textos)
    return [item.embedding for item in r.data]

def cosseno(a: list[float], b: list[float]) -> float:
    dot = sum(x * y for x, y in zip(a, b))
    return dot / (math.sqrt(sum(x * x for x in a)) * math.sqrt(sum(y * y for y in b)))

# 2. Indexação: calcula o vetor de cada documento uma vez só.
vetores = embed(documentos)

def buscar(pergunta: str, k: int = 2) -> list[str]:
    q = embed([pergunta])[0]
    ranking = sorted(zip(documentos, vetores), key=lambda dv: cosseno(q, dv[1]), reverse=True)
    return [doc for doc, _ in ranking[:k]]

# 3. Geração: o modelo responde usando só o que a busca trouxe.
def responder(pergunta: str) -> str:
    contexto = "\n".join(f"- {d}" for d in buscar(pergunta))
    r = client.chat.completions.create(
        model="llama3.2",
        temperature=0,
        messages=[
            {"role": "system", "content": "Responda usando apenas o contexto. "
             "Se a resposta não estiver nele, diga que não sabe."},
            {"role": "user", "content": f"Contexto:\n{contexto}\n\nPergunta: {pergunta}"},
        ],
    )
    return r.choices[0].message.content

print(responder("Tenho quanto tempo para trocar um produto?"))
```

Repare que "trocar um produto" e "Trocas podem ser pedidas" não usam as mesmas palavras, e a busca encontra mesmo assim. É isso que os embeddings resolvem.

O que este exemplo simplifica, e o curso explica melhor:

- **Banco vetorial.** Comparar a pergunta com cada documento, um por um, funciona com quatro frases. Com um milhão de trechos, não. Bancos vetoriais (como pgvector, Qdrant ou Azure AI Search) fazem essa busca de forma eficiente.
- **Divisão em trechos (*chunking*).** Documentos longos precisam ser cortados em pedaços antes de virar vetor. O tamanho do pedaço muda muito a qualidade da resposta.
- **Avaliação.** Para saber se o RAG funciona, você precisa de perguntas de teste com respostas conhecidas. Olhar duas respostas e achar que "parece bom" não é avaliação.

## A ordem das 21 lições

O README diz que dá para começar por qualquer lição. Para quem está começando, eu não faria assim. Esta é a ordem que recomendo:

1. **Base (faça todas):** 00 (configuração, só para entender o que existe), 01, 02, 04, 05.
2. **Construção (o coração do curso):** 06, 07, 08, 11 (chamada de funções) e 15 (RAG). Os passos 2 a 5 deste guia são uma versão compacta delas.
3. **Para não fazer besteira:** 03 (uso responsável) e 13 (segurança). Leia antes de colocar qualquer coisa no ar. Injeção de prompt é um problema real, não teoria.
4. **Quando for para produção:** 12 (UX) e 14 (ciclo de vida e LLMOps).
5. **Depois, conforme o interesse:** 09 (imagens), 16 (modelos abertos e Hugging Face), 17 (agentes), 18 (fine-tuning), 19 (modelos pequenos).
6. **Opcional:** 10 (low-code), 20 e 21 (famílias de modelos Mistral e Meta). São mais tour por produto do que fundamento.

A lição 17 tem configuração própria: Python 3.11 ou mais novo e um projeto no Microsoft Foundry com login no Azure. Se o seu interesse é agentes, o curso irmão [AI Agents for Beginners](https://github.com/microsoft/ai-agents-for-beginners) é mais completo, e eu também escrevi [um guia para ele](/pt/posts/guia-ai-agents-for-beginners).

## Erros comuns de quem está começando

- **Achar que o modelo "sabe" coisas.** Ele gera texto plausível. Para fatos sobre o seu negócio, use RAG. Para fatos do mundo, confira a fonte.
- **Testar com um exemplo só.** Um prompt que funciona uma vez pode falhar em 1 de cada 5 tentativas. Teste com pelo menos 10 entradas diferentes.
- **Colocar a chave da API no código.** Use variável de ambiente ou um arquivo `.env` fora do Git. O curso ensina isso na lição 00.
- **Pular direto para fine-tuning.** Quase sempre um prompt melhor ou RAG resolve, com uma fração do custo. Fine-tuning é a última opção, não a primeira.

## Exercícios para fixar

1. No classificador, adicione a categoria `elogio_com_ressalva` e escreva 10 mensagens de teste. Conte quantas o modelo acerta com e sem os exemplos no prompt.
2. No chat, limite o histórico às últimas 6 mensagens, mantendo sempre a mensagem `system`.
3. No RAG, faça uma pergunta cuja resposta não está nos documentos ("Vocês aceitam boleto?"). O modelo admite que não sabe ou inventa? Mude o prompt até ele admitir.
4. Troque `llama3.2` por um modelo maior (por exemplo, `qwen2.5:7b`) e compare as respostas dos exercícios anteriores.

## Créditos

Curso original: [microsoft/generative-ai-for-beginners](https://github.com/microsoft/generative-ai-for-beginners), © Microsoft Corporation, licença MIT. A ordem das lições, os exemplos e as opiniões deste texto são meus e não foram revisados pela Microsoft. Os nomes dos modelos do Ollama (`llama3.2`, `nomic-embed-text`, `qwen2.5:7b`) existiam em dezembro de 2026; se algum sumir, troque por um equivalente da [biblioteca do Ollama](https://ollama.com/library).
