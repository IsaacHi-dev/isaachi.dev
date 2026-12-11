---
title: Como um LLM funciona por dentro, com o LLM Course como mapa
description: Guia para iniciantes do LLM Course de Maxime Labonne. Como ler o roteiro, por onde começar, e três exemplos que mostram tokens, temperatura e quantização funcionando.
date: 2026-12-10
tags: guia, iniciante, LLM, quantização, fine-tuning
order: 2
run: python amostragem.py
---

Este guia acompanha o repositório [LLM Course](https://github.com/mlabonne/llm-course), de Maxime Labonne (licença Apache 2.0). Se você já usou um LLM pela API e quer entender o que acontece dentro dele, este é um dos melhores mapas gratuitos que existem. O problema é que ele é um mapa, não uma aula. Aqui eu explico como usar esse mapa sem se perder e mostro três exemplos pequenos que deixam os conceitos centrais concretos.

Os textos e exemplos deste guia são meus. O conteúdo do curso continua no repositório original. Conferi o repositório em dezembro de 2026.

## Antes de começar: o que ninguém te conta

**Quanto custa:** nada. O roteiro e os artigos são abertos, e os notebooks rodam no Google Colab gratuito. A exceção é o LLM AutoEval, uma das ferramentas da seção de notebooks: ele usa o RunPod, que cobra por hora de GPU. Os exemplos deste guia rodam no seu computador, sem GPU.

**Não é um curso com aulas e exercícios.** O README é um roteiro: cada tópico tem um parágrafo explicando o que você precisa saber e uma lista de links para artigos, vídeos e documentações de outras pessoas. Você monta o próprio estudo. Para iniciante, isso significa abrir 40 abas e não terminar nenhuma. A solução é escolher um tópico, ler as referências dele e escrever código antes de passar para o próximo.

**A parte "LLM Scientist" não é para começar.** Ela ensina a treinar e ajustar modelos: pré-treino, fine-tuning, alinhamento. É fascinante, mas quase nenhuma vaga de desenvolvedor pede isso. A parte "LLM Engineer", que ensina a construir aplicações, é mais útil primeiro.

**O próprio autor diz que a parte de fundamentos é opcional.** Matemática, Python e redes neurais ficam escondidos num bloco que você abre se precisar. Use como consulta quando travar, não como pré-requisito.

## Como o roteiro está organizado

1. **LLM Fundamentals (opcional):** matemática para ML, Python para ML, redes neurais e NLP.
2. **The LLM Scientist:** arquitetura, pré-treino, datasets de pós-treino, fine-tuning supervisionado, alinhamento por preferência, avaliação, quantização e tendências novas.
3. **The LLM Engineer:** rodar LLMs, bancos vetoriais, RAG, RAG avançado, agentes, otimização de inferência, deploy e segurança.

Além disso, há uma seção de notebooks com ferramentas prontas e tutoriais de fine-tuning e quantização no Colab.

## Passo 1: o ambiente

```bash
mkdir estudo-llm && cd estudo-llm
python3 -m venv .venv
source .venv/bin/activate      # no Windows: .venv\Scripts\activate
pip install numpy
```

## Passo 2: um LLM só escolhe a próxima palavra

Corresponde à seção 1 da parte Scientist (arquitetura). Um LLM recebe um texto, quebra em tokens e, para cada token possível, calcula uma nota chamada *logit*. Essas notas viram probabilidades, e um token é sorteado. O texto inteiro é esse sorteio repetido, um token por vez.

Quem decide como sortear não é o modelo, é você, através de dois parâmetros que aparecem em toda API: a **temperatura** e o **top-p**. Este exemplo implementa os dois na mão. Salve como `amostragem.py`:

```python
import numpy as np

# Suponha que o modelo leu "O café está" e deu uma nota (logit) para cada próxima palavra.
vocab  = ["quente", "frio", "pronto", "forte", "azul"]
logits = np.array([3.0, 1.5, 2.5, 2.0, -1.0])

def softmax(x):
    e = np.exp(x - x.max())          # subtrair o máximo evita overflow
    return e / e.sum()

def amostrar(logits, temperatura=1.0, top_p=1.0, rng=np.random.default_rng(0)):
    if temperatura == 0:              # "greedy": sempre a mais provável
        return int(np.argmax(logits))
    probs = softmax(logits / temperatura)
    ordem = np.argsort(probs)[::-1]   # da mais provável para a menos provável
    acumulada = np.cumsum(probs[ordem])
    corte = np.searchsorted(acumulada, top_p) + 1   # menor grupo que soma >= top_p
    escolhidas = ordem[:corte]
    p = probs[escolhidas] / probs[escolhidas].sum()
    return int(rng.choice(escolhidas, p=p))

for t in (0.2, 1.0, 2.0):
    probs = softmax(logits / t)
    print(f"temperatura {t}:", ", ".join(f"{w} {p:.0%}" for w, p in zip(vocab, probs)))

rng = np.random.default_rng(42)
for t, p in [(0, 1.0), (0.7, 0.9), (1.5, 1.0)]:
    saidas = [vocab[amostrar(logits, t, p, rng)] for _ in range(10)]
    print(f"temperatura={t}, top_p={p}:", " ".join(saidas))
```

A saída começa assim:

```text
temperatura 0.2: quente 92%, frio 0%, pronto 8%, forte 1%, azul 0%
temperatura 1.0: quente 45%, frio 10%, pronto 27%, forte 17%, azul 1%
temperatura 2.0: quente 33%, frio 16%, pronto 26%, forte 20%, azul 5%
```

<!-- demo:temperatura -->

O que isso mostra:

- **A temperatura divide os logits antes do softmax.** Temperatura baixa aumenta a diferença entre as notas e a mais provável domina. Temperatura alta achata as diferenças e até "azul", que não faz sentido, passa a ter chance.
- **O top-p corta a cauda.** Com `top_p=0.9`, só entram no sorteio os tokens mais prováveis que somam 90%. Isso evita que uma temperatura alta escolha um absurdo.
- **Temperatura 0 é determinística.** É por isso que se usa 0 para classificar ou extrair dados, e um valor maior para escrever textos.

Se você tiver alguns minutos a mais, rode o mesmo experimento com um modelo de verdade. Instale `pip install torch transformers` (o download é grande) e use um modelo pequeno, como o [SmolLM2-135M](https://huggingface.co/HuggingFaceTB/SmolLM2-135M), que roda em CPU:

```python
import torch
from transformers import AutoTokenizer, AutoModelForCausalLM

nome = "HuggingFaceTB/SmolLM2-135M"
tok = AutoTokenizer.from_pretrained(nome)
modelo = AutoModelForCausalLM.from_pretrained(nome)

ids = tok("The capital of France is", return_tensors="pt").input_ids
print("tokens:", [tok.decode(i) for i in ids[0]])

with torch.no_grad():
    logits = modelo(ids).logits[0, -1]       # notas para o próximo token
probs = torch.softmax(logits, dim=-1)
top = torch.topk(probs, 5)
for p, i in zip(top.values, top.indices):
    print(f"{tok.decode(i)!r}: {p.item():.1%}")
```

A primeira linha mostra como o texto foi quebrado em tokens. Repare que a maioria dos tokens carrega o espaço antes da palavra. As linhas seguintes são as cinco apostas do modelo para o próximo token. É exatamente o vetor `logits` do exemplo anterior, só que com dezenas de milhares de opções em vez de cinco.

## Passo 3: quantização, ou como um modelo cabe no seu notebook

Corresponde à seção 7 da parte Scientist. Um modelo de 7 bilhões de parâmetros, guardando cada número em 32 bits, ocupa 28 GB. A quantização guarda cada número com menos bits, aceitando um pequeno erro. Os modelos que você baixa no Ollama já vêm quantizados, e é por isso que eles cabem na memória.

O método mais simples é o *absmax*: o maior valor absoluto vira 127, e todos os outros são escalados na mesma proporção e arredondados para inteiros de 8 bits. Salve como `quantizacao.py`:

```python
import numpy as np

rng = np.random.default_rng(0)
pesos = rng.normal(0, 0.02, size=1_000_000).astype(np.float32)  # 1 milhão de pesos, como numa camada

def quantizar_absmax(w):
    escala = 127 / np.abs(w).max()          # o maior valor absoluto vira 127
    q = np.round(w * escala).astype(np.int8)
    return q, escala

def desquantizar(q, escala):
    return q.astype(np.float32) / escala

q, escala = quantizar_absmax(pesos)
volta = desquantizar(q, escala)

print(f"float32: {pesos.nbytes / 1e6:.1f} MB")
print(f"int8:    {q.nbytes / 1e6:.1f} MB")
print(f"erro médio absoluto: {np.abs(pesos - volta).mean():.6f}")
print(f"tamanho médio de um peso: {np.abs(pesos).mean():.6f}")

# O problema dos outliers: um único peso gigante estraga a escala de todos os outros.
pesos[0] = 5.0
q, escala = quantizar_absmax(pesos)
print(f"com outlier, pesos que viraram zero: {(q == 0).mean():.0%}")
```

A saída:

```text
float32: 4.0 MB
int8:    1.0 MB
erro médio absoluto: 0.000186
tamanho médio de um peso: 0.015968
com outlier, pesos que viraram zero: 67%
```

O tamanho caiu para um quarto, e o erro é cerca de 1% do valor típico de um peso. Mas a última linha é a parte importante: basta **um** peso muito grande para que dois terços dos outros virem zero, porque a escala passa a ser definida por ele. Modelos reais têm esses outliers, e é por isso que existem métodos mais sofisticados, que o roteiro cobre: LLM.int8(), GPTQ, AWQ e os formatos GGUF do llama.cpp. O próprio autor tem um artigo introdutório sobre quantização em 8 bits, linkado na seção de notebooks.

## Passo 4: a ordem que eu seguiria

1. **Engineer 1 (rodar LLMs):** instale o Ollama ou o LM Studio, rode um modelo local e teste prompts. Se nunca fez isso, o [guia de IA generativa](/pt/posts/guia-generative-ai-for-beginners) cobre esse começo.
2. **Scientist 1 (arquitetura):** comece pelo vídeo do 3Blue1Brown sobre Transformers, que é a primeira referência da seção. Depois rode os exemplos do passo 2.
3. **Engineer 2 e 3 (bancos vetoriais e RAG):** é o que mais aparece em produto real.
4. **Scientist 7 (quantização):** com o passo 3 deste guia, os artigos ficam muito mais fáceis.
5. **Engineer 5, 7 e 8 (agentes, deploy e segurança):** quando você já tiver uma aplicação funcionando.
6. **Scientist 4 (fine-tuning supervisionado):** só agora. Use o notebook "Fine-tune Llama 3.1 with Unsloth", que roda no Colab gratuito. Antes de fazer fine-tuning, pergunte-se se um prompt melhor ou RAG não resolveriam. Quase sempre resolvem.
7. **O resto da parte Scientist** (pré-treino, alinhamento, avaliação, tendências): conforme a curiosidade.

Use os **Fundamentals** como dicionário: quando uma referência falar de gradiente ou de embedding e você não entender, abra a seção correspondente.

## Erros comuns de quem está começando

- **Ler sem rodar nada.** O roteiro tem centenas de links. Sem código, você vai lembrar de quase nada. Uma regra que funciona: cada tópico estudado termina com um script seu, mesmo que pequeno.
- **Começar pelo fine-tuning.** É a parte mais divertida e a menos necessária. Treinar um modelo para resolver um problema que um prompt resolveria é gastar dias para ficar pior.
- **Achar que o Colab gratuito é garantido.** Ele tem limite de uso de GPU e pode desconectar no meio de um treino. Salve checkpoints no Google Drive.
- **Confundir "o modelo sabe" com "o modelo sorteou".** Depois do passo 2, você não tem mais desculpa.

## Exercícios para fixar

1. No `amostragem.py`, implemente o *top-k*: sortear só entre os `k` tokens mais prováveis. Compare com o top-p usando `k=2`.
2. Gere 1.000 amostras com `temperatura=1.0` e confira se a frequência de cada palavra bate com as probabilidades impressas.
3. No `quantizacao.py`, quantize em blocos de 256 pesos, cada bloco com a sua própria escala. Meça de novo quantos pesos viram zero com o outlier. Essa é a ideia por trás de vários formatos modernos.
4. No Ollama, compare `ollama show` de duas versões quantizadas do mesmo modelo (por exemplo, `q4_K_M` e `q8_0`, quando existirem na biblioteca). Anote o tamanho e teste as duas com o mesmo prompt.

## Créditos

Roteiro original: [mlabonne/llm-course](https://github.com/mlabonne/llm-course), de Maxime Labonne, licença Apache 2.0. A ordem de estudo, os exemplos e as opiniões deste texto são meus e não foram revisados pelo autor. Os números das saídas foram gerados com as sementes fixas dos scripts; com outras versões do NumPy eles podem variar um pouco.
