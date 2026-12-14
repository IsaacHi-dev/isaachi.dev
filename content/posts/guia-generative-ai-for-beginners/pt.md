---
title: IA generativa do zero, com o curso da Microsoft como mapa
description: Quatro programas curtos em Python, rodando de graça no seu computador, que cobrem o miolo do Generative AI for Beginners. E a ordem em que eu faria as 21 lições.
date: 2026-12-10
tags: guia, iniciante, LLM, prompts, RAG
order: 1
run: python primeiro.py
---

Chamar um LLM por código leva umas dez linhas. Quem está começando costuma travar antes disso: na conta do Azure que o curso pede, na chave de API que ainda não tem, ou na dúvida sobre qual das 21 lições abrir primeiro.

Este guia anda ao lado do [Generative AI for Beginners](https://github.com/microsoft/generative-ai-for-beginners), da Microsoft (licença MIT). Em vez da nuvem, uso o Ollama, que roda no seu computador e não cobra nada. São quatro programas pequenos, e cada um cobre uma ou duas lições do curso. No fim eu digo em que ordem faria o resto.

<!-- lacuna: Uma ou duas frases suas: por que você montou este guia, ou onde você mesmo travou na primeira vez que chamou um LLM por código. -->

## Você não precisa da nuvem da Microsoft

Quase todos os exemplos oficiais usam Azure OpenAI ou Microsoft Foundry, que pedem uma assinatura do Azure. Os demais usam a API da OpenAI. Os dois cobram por uso. O próprio curso cita o [Ollama](https://ollama.com) e o Foundry Local como opções para rodar modelos na sua máquina, e é o primeiro que uso aqui.

Tem um preço. Um modelo de 3 bilhões de parâmetros rodando no notebook erra mais, obedece pior e responde mais devagar que um modelo pago. Para estudar, eu acho isso bom, porque os defeitos ficam à vista em vez de escondidos. Quando for construir algo de verdade, você troca o endereço da API e o nome do modelo, e o resto do código continua igual.

Do seu lado, basta Python básico: variáveis, listas, funções e `pip install`.

<details>
<summary>Sete termos que aparecem em toda lição</summary>

- **LLM:** um programa treinado em muito texto para prever a próxima palavra. Até "responder uma pergunta" é continuar um texto da forma mais provável. Por isso ele inventa com confiança: o texto inventado também parece provável.
- **Token:** a unidade que o modelo lê e escreve. "Paralelepípedo" pode virar vários. Preço, velocidade e limite de tamanho são contados em tokens.
- **Janela de contexto:** quantos tokens o modelo considera de uma vez, somando o que você mandou e o que ele responde.
- **Prompt:** o texto que você manda. Em APIs de chat, é uma lista de mensagens com papéis: `system` (regras), `user` (a pessoa) e `assistant` (o que o modelo já disse).
- **Temperatura:** o quanto a resposta varia. Perto de 0, sai quase sempre igual. Mais alto, sai mais variada.
- **Embedding:** uma lista de números que representa o sentido de um texto. Textos parecidos geram listas parecidas.
- **RAG:** buscar nos seus documentos os trechos relevantes e colocá-los no prompt antes de perguntar.

</details>

## 1. O ambiente

Instale o [Ollama](https://ollama.com/download) e baixe um modelo para conversar e outro para gerar embeddings:

```bash
ollama pull llama3.2
ollama pull nomic-embed-text
```

Depois, uma pasta com ambiente virtual e o SDK da OpenAI. Ele funciona com o Ollama porque o Ollama imita a API da OpenAI:

```bash
mkdir estudo-ia && cd estudo-ia
python3 -m venv .venv
source .venv/bin/activate      # no Windows: .venv\Scripts\activate
pip install openai
```

Se `ollama list` mostrar os dois modelos, está pronto.

## 2. A primeira chamada

Lições 01 e 06. Salve como `primeiro.py`:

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

Rode com `python primeiro.py`. Agora mude para `temperature=1.2` e rode umas cinco vezes seguidas. Ver a mesma pergunta virar cinco respostas diferentes explica temperatura melhor que qualquer definição. Se quiser ver a conta por trás, o [guia 02](/pt/posts/guia-llm-course) tem um laboratório onde você arrasta a temperatura e acompanha as probabilidades.

Para usar a OpenAI de verdade mais tarde, troque a criação do cliente por `OpenAI()`, que lê a variável `OPENAI_API_KEY`, e o `model` por um modelo da OpenAI.

## 3. Um classificador que não confia no modelo

Lições 04 e 05. Prompt bom quase nunca depende de palavra mágica. Depende de dizer qual é a tarefa, que formato você espera e dar exemplos. Exemplos dentro do prompt têm nome: *few-shot*.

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

A temperatura está em 0 porque classificar não pede criatividade. A lista fechada de respostas existe porque, sem ela, o modelo escreve "Isso parece uma reclamação do cliente sobre..." e o seu código não tem o que comparar.

Mesmo assim, um modelo pequeno às vezes foge do formato. Em código de verdade, confira se a resposta é uma das três palavras e decida o que fazer quando não for. Trate toda saída de LLM como entrada de usuário: pode vir qualquer coisa.

<!-- lacuna: Um caso real seu em que o modelo fugiu do formato pedido: o que ele respondeu e como você tratou no código. -->

Para praticar: crie a categoria `elogio_com_ressalva`, escreva 10 mensagens de teste e conte os acertos com e sem os exemplos no prompt.

## 4. Um chat com memória

Lição 07. O modelo não lembra de nada entre uma chamada e outra. Quem lembra é o seu programa:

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

`historico` cresce a cada mensagem e vai inteiro em toda chamada. Numa conversa curta, ninguém percebe. Numa longa, a conta muda. Mexa abaixo:

<!-- demo:memoria -->

A saída mais simples é a do botão do laboratório: manter a mensagem `system` e só as últimas mensagens. Implemente isso no código acima com as 6 últimas. Apps maiores resumem a conversa antiga em vez de cortar.

## 5. Busca por significado e RAG

Lições 08 e 15. Se for fazer uma lição só com atenção total, faça a 15. É o padrão que mais aparece em produto: transformar documentos em vetores, achar os mais parecidos com a pergunta e mandar só esses para o modelo.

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

A pergunta diz "trocar um produto" e o documento diz "Trocas podem ser pedidas". Uma busca por palavra exata não liga as duas frases. A busca por embedding liga, porque compara sentido.

Agora pergunte "Vocês aceitam boleto?", que não está em nenhum documento. Se o modelo inventar uma resposta, mexa no prompt até ele admitir que não sabe. É o teste mais útil que você pode fazer num RAG.

Com quatro frases, comparar a pergunta com cada documento é instantâneo. Com um milhão de trechos, você precisa de um banco vetorial, como pgvector, Qdrant ou Azure AI Search. Documentos longos precisam ser cortados em pedaços antes de virar vetor (*chunking*), e o tamanho do pedaço muda a resposta mais do que parece. E para saber se o seu RAG funciona, você precisa de perguntas de teste com resposta conhecida. Ler duas respostas e achar que ficou bom não é medir.

<!-- lacuna: Onde você usou ou viu RAG em um projeto real, e qual foi o primeiro problema que apareceu. -->

## A ordem em que eu faria as 21 lições

O README diz que dá para começar por qualquer uma. Para quem está chegando agora, eu não faria isso:

1. **Base:** 00 (configuração, só para saber o que existe), 01, 02, 04 e 05.
2. **Construção:** 06, 07, 08, 11 (chamada de funções) e 15 (RAG). Os passos 2 a 5 deste guia são uma versão compacta delas.
3. **Antes de pôr no ar:** 03 (uso responsável) e 13 (segurança). Injeção de prompt acontece em produção, com gente de verdade tentando.
4. **Produção:** 12 (UX) e 14 (ciclo de vida e LLMOps).
5. **Conforme o interesse:** 09 (imagens), 16 (modelos abertos e Hugging Face), 17 (agentes), 18 (fine-tuning) e 19 (modelos pequenos).
6. **Opcional:** 10 (low-code), 20 e 21 (famílias Mistral e Meta). São mais apresentação de produto que fundamento.

A lição 17 tem configuração própria: Python 3.11 ou mais novo e um projeto no Microsoft Foundry com login no Azure. Se agentes são o seu interesse, o curso irmão [AI Agents for Beginners](https://github.com/microsoft/ai-agents-for-beginners) vai mais fundo, e tem [um guia meu para ele](/pt/posts/guia-ai-agents-for-beginners).

Quatro tropeços que valem evitar desde já. Tratar o modelo como fonte de fatos: ele gera texto plausível, então use RAG para dados do seu negócio e confira a fonte para o resto. Testar um prompt com um exemplo só: algo que funciona uma vez pode falhar uma vez em cada cinco, então teste com pelo menos dez entradas. Colocar a chave da API no código: use variável de ambiente ou um `.env` fora do Git, como a lição 00 mostra. E partir para fine-tuning cedo: um prompt melhor ou RAG resolvem a maioria dos casos por uma fração do custo.

Quando os quatro programas estiverem rodando, troque `llama3.2` por um modelo maior, como `qwen2.5:7b`, e repita os testes. Compare onde o modelo maior acerta mais e onde a diferença não compensa a lentidão.

## Créditos

Curso original: [microsoft/generative-ai-for-beginners](https://github.com/microsoft/generative-ai-for-beginners), © Microsoft Corporation, licença MIT. Conferi o repositório em dezembro de 2026; se algo mudou depois, vale o que está lá. A ordem das lições, os exemplos e as opiniões deste texto são meus e não foram revisados pela Microsoft. Os modelos do Ollama citados (`llama3.2`, `nomic-embed-text`, `qwen2.5:7b`) existiam em dezembro de 2026; se algum sumir, troque por um equivalente da [biblioteca do Ollama](https://ollama.com/library).
