---
title: Como um LLM funciona por dentro, com o LLM Course como mapa
description: Toda resposta de um LLM é um sorteio. Dois experimentos em Python, com laboratórios para mexer, mostram como esse sorteio funciona e como um modelo de 28 GB cabe no seu notebook.
date: 2026-12-10
tags: guia, iniciante, LLM, quantização, fine-tuning
order: 2
run: python amostragem.py
---

Toda resposta de um LLM é um sorteio. O modelo dá uma nota para cada token que poderia vir a seguir, alguém decide como sortear entre eles, e o texto sai um token por vez. Quando isso fica claro, muita coisa estranha deixa de ser estranha: por que a mesma pergunta dá respostas diferentes, por que o modelo afirma com confiança algo falso, por que existe um parâmetro chamado temperatura.

O [LLM Course](https://github.com/mlabonne/llm-course), de Maxime Labonne (licença Apache 2.0), é um dos melhores mapas gratuitos para sair desse ponto e chegar a treinar e quantizar modelos. Só que é um mapa. Cada tópico tem um parágrafo e uma lista de links para artigos, vídeos e documentações de outras pessoas, e você monta o próprio estudo. Sem plano, você abre 40 abas e não fecha nenhuma.

Aqui vai um plano, com dois experimentos para rodar no caminho. Não custa nada: o roteiro é aberto, os notebooks rodam no Colab gratuito e os exemplos daqui rodam em CPU. A única exceção no roteiro é o LLM AutoEval, que usa o RunPod e cobra por hora de GPU.

<!-- lacuna: Como você chegou a este roteiro, ou qual parte dele mudou o jeito como você usa LLMs no trabalho. -->

## Como ler o roteiro

São três partes:

1. **LLM Fundamentals:** matemática, Python, redes neurais e NLP. O próprio autor marca como opcional, num bloco recolhido.
2. **The LLM Scientist:** arquitetura, pré-treino, datasets de pós-treino, fine-tuning supervisionado, alinhamento por preferência, avaliação, quantização e tendências.
3. **The LLM Engineer:** rodar LLMs, bancos vetoriais, RAG, RAG avançado, agentes, otimização de inferência, deploy e segurança.

Há também uma seção de notebooks, com ferramentas prontas e tutoriais de fine-tuning e quantização no Colab.

Minha leitura: use os Fundamentals como dicionário, abrindo a seção só quando uma referência falar de gradiente ou embedding e você travar. A parte Scientist ensina a treinar e ajustar modelos, o que é fascinante e raramente é o que uma vaga de desenvolvedor pede. A parte Engineer, que ensina a construir aplicações, rende mais no começo. A regra que faz o roteiro funcionar: escolha um tópico, leia as referências dele e escreva um script antes de passar para o próximo.

## Experimento 1: o sorteio da próxima palavra

Seção 1 da parte Scientist (arquitetura). Você só precisa de NumPy:

```bash
mkdir estudo-llm && cd estudo-llm
python3 -m venv .venv
source .venv/bin/activate      # no Windows: .venv\Scripts\activate
pip install numpy
```

O modelo recebe o texto, quebra em tokens e calcula uma nota, o *logit*, para cada token possível. As notas viram probabilidades e um token é sorteado. Quem define as regras do sorteio é quem chama o modelo, com dois parâmetros presentes em quase toda API: **temperatura** e **top-p**. Este script implementa os dois na mão. Salve como `amostragem.py`:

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

A temperatura divide os logits antes do softmax. Abaixo de 1, ela aumenta a distância entre as notas e a favorita domina. Acima de 1, achata as diferenças, e até "azul", que não faz sentido nenhum, ganha chance. Confira arrastando:

<!-- demo:temperatura -->

O top-p age depois. Ele ordena os tokens do mais para o menos provável e só deixa entrar no sorteio o menor grupo que soma a porcentagem pedida. O resto é descartado, e é assim que uma temperatura alta deixa de escolher absurdos. Junte os dois controles:

<!-- demo:top-p -->

E temperatura 0 nem sorteia: pega sempre a primeira da lista. Por isso se usa 0 para classificar ou extrair dados, e valores maiores para escrever.

Duas mudanças para fazer no script: implemente o *top-k*, que sorteia só entre os `k` mais prováveis, e compare com o top-p usando `k=2`. Depois gere 1.000 amostras com `temperatura=1.0` e confira se a frequência de cada palavra bate com as probabilidades impressas.

### Com um modelo de verdade

Se tiver alguns minutos e espaço em disco, repita com um modelo real. Instale `pip install torch transformers` (o download é grande) e use um modelo pequeno que roda em CPU, como o [SmolLM2-135M](https://huggingface.co/HuggingFaceTB/SmolLM2-135M):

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

A primeira linha mostra como o texto virou tokens, e a maioria carrega o espaço antes da palavra. As cinco linhas seguintes são as apostas do modelo para o próximo token. É o mesmo vetor `logits` do script anterior, com dezenas de milhares de opções em vez de cinco.

## Experimento 2: como um modelo de 28 GB cabe no seu notebook

Seção 7 da parte Scientist. Um modelo de 7 bilhões de parâmetros, com cada número guardado em 32 bits, ocupa 28 GB. A quantização guarda cada número com menos bits e aceita um pequeno erro em troca. Os modelos que você baixa no Ollama já vêm quantizados.

O método mais simples é o *absmax*: o maior valor absoluto vira 127, os outros são escalados na mesma proporção e arredondados para inteiros de 8 bits. Salve como `quantizacao.py`:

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

O arquivo caiu para um quarto, e o erro ficou em cerca de 1% do tamanho típico de um peso. Mas olhe a última linha: **um** peso grande basta para zerar dois terços dos outros, porque a escala passa a ser definida por ele. Modelos reais têm esses outliers.

<!-- demo:quantizacao -->

O botão de blocos no laboratório é a ideia por trás de vários formatos modernos: cada grupo de pesos ganha a própria escala, e o outlier só estraga o grupo dele. Implemente isso no `quantizacao.py` com blocos de 256 e confira o número. O roteiro cobre os métodos que tratam o problema de verdade, como LLM.int8(), GPTQ, AWQ e os formatos GGUF do llama.cpp, e o autor tem um artigo introdutório sobre quantização em 8 bits linkado na seção de notebooks.

Para ver isso no mundo real, compare no Ollama o `ollama show` de duas versões quantizadas do mesmo modelo (por exemplo, `q4_K_M` e `q8_0`, quando existirem na biblioteca). Anote o tamanho e faça o mesmo prompt nas duas.

<!-- lacuna: Qual modelo quantizado você roda no dia a dia, em que máquina, e se já percebeu diferença de qualidade entre quantizações. -->

## A ordem que eu seguiria

1. **Engineer 1 (rodar LLMs):** instale o Ollama ou o LM Studio, rode um modelo local e teste prompts. O [guia de IA generativa](/pt/posts/guia-generative-ai-for-beginners) cobre esse começo.
2. **Scientist 1 (arquitetura):** comece pelo vídeo do 3Blue1Brown sobre Transformers, a primeira referência da seção. Depois rode o experimento 1.
3. **Engineer 2 e 3 (bancos vetoriais e RAG):** é o que mais aparece em produto.
4. **Scientist 7 (quantização):** depois do experimento 2, os artigos ficam bem mais fáceis.
5. **Engineer 5, 7 e 8 (agentes, deploy e segurança):** quando você já tiver uma aplicação funcionando.
6. **Scientist 4 (fine-tuning supervisionado):** só aqui. O notebook "Fine-tune Llama 3.1 with Unsloth" roda no Colab gratuito, que tem limite de GPU e pode desconectar no meio do treino, então salve checkpoints no Google Drive. E antes de treinar qualquer coisa, tente um prompt melhor ou RAG. Gastar dias treinando para resolver o que um prompt resolveria costuma deixar o resultado pior.
7. **O resto da parte Scientist** (pré-treino, alinhamento, avaliação, tendências): conforme a curiosidade.

## Créditos

Roteiro original: [mlabonne/llm-course](https://github.com/mlabonne/llm-course), de Maxime Labonne, licença Apache 2.0. Conferi o repositório em dezembro de 2026. A ordem de estudo, os exemplos e as opiniões deste texto são meus e não foram revisados pelo autor. Os números das saídas saem das sementes fixas dos scripts; com outras versões do NumPy podem variar um pouco. Os laboratórios refazem as mesmas contas no seu navegador, com menos pesos, então os números deles ficam próximos dos do script, não idênticos.
