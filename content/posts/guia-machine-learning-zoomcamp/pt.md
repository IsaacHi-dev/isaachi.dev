---
title: Machine learning do zero ao deploy, com o ML Zoomcamp como mapa
description: Um modelo com 89% de acurácia que não serve para nada, o limiar como decisão de negócio e um modelo atrás de uma API. Guia para o Machine Learning Zoomcamp, com laboratório e código que roda no seu computador.
date: 2026-12-10
tags: guia, iniciante, machine learning, scikit-learn, deploy
order: 4
run: python treinar.py
---

Um modelo com 89% de acurácia pode não servir para nada. Mais abaixo tem um assim: ele prevê que nenhum cliente vai cancelar a assinatura, acerta 89% das vezes e não encontra um único cliente que cancelou.

Esse tipo de armadilha é o que o [Machine Learning Zoomcamp](https://github.com/DataTalksClub/machine-learning-zoomcamp), do DataTalks.Club, ensina a evitar. É um curso gratuito de engenharia de machine learning: você parte de uma planilha e termina com um modelo rodando atrás de uma API. Não fala de LLM, e eu vejo isso como vantagem. Quem já validou, mediu e publicou um modelo clássico olha para LLMs com muito mais critério.

<!-- lacuna: Por que você incluiu um curso de ML clássico num site sobre IA aplicada. Um caso seu em que esse conhecimento fez diferença ajuda muito aqui. -->

## O que saber antes de entrar

O curso é gratuito, na turma ao vivo e no ritmo próprio. Quase tudo roda no seu computador. As exceções usam a AWS, que exige cartão de crédito e cobra o que passar do nível gratuito: a unidade 5.7 (Elastic Beanstalk, opcional), o módulo 9 (AWS Lambda) e a unidade 10.8 (EKS). O módulo 8, de deep learning, fica bem mais rápido com GPU, e o Google Colab e o Kaggle oferecem GPU gratuita com limite de uso. Os exemplos deste guia rodam em qualquer notebook, sem GPU nem conta em nuvem.

Não é para quem nunca programou. O curso pede pelo menos um ano de programação e familiaridade com a linha de comando. Python ajuda, mas não é obrigatório.

Parte do material está desatualizada, e o curso avisa. Nos módulos 5 (deploy) e 9 (serverless), os vídeos são antigos e o README de cada um manda fazer a prática pela pasta `workshop/`. No módulo 8, os vídeos usam TensorFlow e Keras, e existe uma versão em PyTorch na pasta `pytorch/`. Siga essas indicações. Ignorar os avisos custa horas brigando com versões de biblioteca que não funcionam mais.

O certificado só sai na turma ao vivo. Ela começa uma vez por ano (a de 2026 começou em 14 de setembro) e pede dois projetos e a revisão de projetos de outros alunos. No ritmo próprio, você tem o material inteiro, sem nota e sem certificado.

<details>
<summary>Os termos do curso, se algum for novo</summary>

- **Aprendizado supervisionado:** em vez de escrever as regras, você mostra exemplos com a resposta certa e o algoritmo encontra as regras. Apartamentos com os seus preços, clientes que cancelaram e que não cancelaram.
- **Features e target:** *features* são as entradas (área, quartos, idade do imóvel). *Target* é o que você quer prever (o preço).
- **Regressão e classificação:** prever um número é regressão. Prever uma categoria, como "vai cancelar ou não", é classificação.
- **Treino, validação e teste:** você treina na primeira parte, compara modelos e ajusta parâmetros na segunda e usa a terceira uma única vez, no final. Quem olha o teste várias vezes acaba escolhendo o modelo que deu sorte naquele pedaço, e o número deixa de valer.
- **Métrica:** o número que diz se o modelo é bom. Escolher a errada é o erro mais caro do curso inteiro.

</details>

O ambiente para os três exemplos:

```bash
mkdir estudo-ml && cd estudo-ml
python3 -m venv .venv
source .venv/bin/activate      # no Windows: .venv\Scripts\activate
pip install numpy scikit-learn fastapi uvicorn
```

O curso também usa pandas e Jupyter, que estes exemplos dispensam.

## Regressão linear na mão

Módulo 2. O curso implementa a regressão linear do zero antes de abrir o scikit-learn, e eu considero essa a melhor decisão didática dele. Faço o mesmo aqui, com dados inventados de apartamentos. Salve como `regressao.py`:

```python
import numpy as np

rng = np.random.default_rng(1)
n = 500

# Dados inventados: preço de apartamentos em mil reais.
area    = rng.uniform(30, 150, n)          # m²
quartos = rng.integers(1, 5, n)
idade   = rng.uniform(0, 40, n)            # anos
preco   = 80 + 6.5 * area + 25 * quartos - 2.0 * idade + rng.normal(0, 40, n)

X = np.column_stack([area, quartos, idade])   # features
y = preco                                     # target

# Separa 60% treino, 20% validação, 20% teste, embaralhando antes.
idx = rng.permutation(n)
tr, va, te = idx[:300], idx[300:400], idx[400:]

def treinar(X, y, r=0.0):
    X = np.column_stack([np.ones(len(X)), X])           # coluna de 1 = o viés (bias)
    XTX = X.T @ X + r * np.eye(X.shape[1])               # r > 0 é regularização
    return np.linalg.solve(XTX, X.T @ y)                 # equação normal

def prever(X, w):
    return w[0] + X @ w[1:]

def rmse(y, y_pred):
    return np.sqrt(np.mean((y - y_pred) ** 2))

w = treinar(X[tr], y[tr])
print("pesos aprendidos (viés, área, quartos, idade):", w.round(1))
print(f"RMSE treino:    {rmse(y[tr], prever(X[tr], w)):.1f} mil reais")
print(f"RMSE validação: {rmse(y[va], prever(X[va], w)):.1f} mil reais")

# Só no final, uma única vez: o teste.
print(f"RMSE teste:     {rmse(y[te], prever(X[te], w)):.1f} mil reais")
```

A saída:

```text
pesos aprendidos (viés, área, quartos, idade): [80.6  6.5 24.6 -2.1]
RMSE treino:    42.7 mil reais
RMSE validação: 43.3 mil reais
RMSE teste:     43.3 mil reais
```

Os dados foram gerados com 80 de base, 6,5 por m², 25 por quarto e −2 por ano de idade. Sem ver essa fórmula, o treino achou 80,6, 6,5, 24,6 e −2,1.

O erro não chega a zero, e nem poderia. Os dados têm um ruído de uns 40 mil reais, o `rng.normal(0, 40, n)`, e nenhum modelo prevê o que é aleatório. Um RMSE de 43 está perto do melhor possível aqui.

Treino e validação com erros parecidos é bom sinal. Se o erro de treino ficasse bem abaixo do de validação, o modelo estaria decorando os dados de treino (*overfitting*). O parâmetro `r`, a regularização, é a ferramenta que o módulo 2 usa contra isso. Teste: acrescente uma feature inútil, um número aleatório qualquer, veja o peso que o modelo dá a ela e depois treine com `r=10`.

## A armadilha da acurácia

Módulos 3 e 4. Agora é classificação: prever quais clientes de uma assinatura vão cancelar. Só cerca de 10% cancelam, e esse detalhe muda tudo. Salve como `classificacao.py`:

```python
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, precision_score, recall_score
from sklearn.model_selection import train_test_split

rng = np.random.default_rng(7)
n = 2000

# Clientes inventados de uma assinatura. Só ~10% cancelam (churn = 1).
meses     = rng.integers(1, 60, n)
chamados  = rng.poisson(1.5, n)
mensal    = rng.uniform(30, 200, n)
z = -3.2 - 0.05 * meses + 0.6 * chamados + 0.01 * mensal
churn = (rng.uniform(size=n) < 1 / (1 + np.exp(-z))).astype(int)

X = np.column_stack([meses, chamados, mensal])
X_tr, X_te, y_tr, y_te = train_test_split(X, churn, test_size=0.25, random_state=0, stratify=churn)
print(f"taxa de churn: {churn.mean():.0%}")

# "Modelo" preguiçoso: diz que ninguém cancela.
burro = np.zeros_like(y_te)
print(f"modelo burro  -> acurácia {accuracy_score(y_te, burro):.0%}, recall {recall_score(y_te, burro):.0%}")

modelo = LogisticRegression(max_iter=1000).fit(X_tr, y_tr)
prob = modelo.predict_proba(X_te)[:, 1]

for limiar in (0.5, 0.2):
    pred = (prob >= limiar).astype(int)
    print(f"logística, limiar {limiar} -> acurácia {accuracy_score(y_te, pred):.0%}, "
          f"precisão {precision_score(y_te, pred, zero_division=0):.0%}, recall {recall_score(y_te, pred):.0%}")
```

A saída:

```text
taxa de churn: 11%
modelo burro  -> acurácia 89%, recall 0%
logística, limiar 0.5 -> acurácia 90%, precisão 62%, recall 9%
logística, limiar 0.2 -> acurácia 85%, precisão 36%, recall 57%
```

O "modelo burro" responde "ninguém cancela" para todo mundo e acerta 89%, porque 89% dos clientes de fato não cancelam. Com classes desbalanceadas, acurácia sozinha não diz nada.

Duas perguntas dizem muito mais. **Recall:** dos clientes que cancelaram, quantos o modelo encontrou? **Precisão:** dos clientes que o modelo apontou, quantos cancelaram de verdade? Com limiar 0,5, a regressão logística fica praticamente empatada com o modelo burro em acurácia (90% contra 89%) e encontra só 9% de quem vai sair. Com 0,2, perde acurácia e encontra 57%.

Qual limiar é melhor depende de quanto custa cada erro, e essa conta é de negócio. O laboratório abaixo usa as probabilidades que esse mesmo script calculou para os 500 clientes de teste. Mova o limiar e mude os custos:

<!-- demo:limiar -->

O módulo 4 ensina a escolher esse ponto com as curvas de precisão e recall e com a curva ROC. Depois de mexer no laboratório, faça a varredura de 0,1 a 0,9 no próprio script e escreva em uma frase de negócio por que escolheu o seu limiar.

<!-- lacuna: Um caso real em que acurácia enganou você ou o seu time, ou em que vocês escolheram um limiar pelo custo do erro. -->

## O modelo atrás de uma API

Módulo 5. Um modelo que só existe num notebook não serve para ninguém além de você. Aqui ele vira um serviço que qualquer aplicação pode chamar. Primeiro, treine e salve com `treinar.py`:

```python
import pickle
import numpy as np
from sklearn.linear_model import LogisticRegression

rng = np.random.default_rng(7)
n = 2000
meses, chamados, mensal = rng.integers(1, 60, n), rng.poisson(1.5, n), rng.uniform(30, 200, n)
z = -3.2 - 0.05 * meses + 0.6 * chamados + 0.01 * mensal
churn = (rng.uniform(size=n) < 1 / (1 + np.exp(-z))).astype(int)

modelo = LogisticRegression(max_iter=1000).fit(np.column_stack([meses, chamados, mensal]), churn)

with open("modelo.pkl", "wb") as f:
    pickle.dump(modelo, f)
print("modelo salvo em modelo.pkl")
```

Depois, a API, em `app.py`:

```python
import pickle
from fastapi import FastAPI
from pydantic import BaseModel, Field

with open("modelo.pkl", "rb") as f:   # carrega uma vez, quando o servidor sobe
    modelo = pickle.load(f)

app = FastAPI()

class Cliente(BaseModel):
    meses: int = Field(ge=0)
    chamados: int = Field(ge=0)
    mensal: float = Field(gt=0)

@app.post("/prever")
def prever(c: Cliente):
    prob = modelo.predict_proba([[c.meses, c.chamados, c.mensal]])[0, 1]
    return {"probabilidade_churn": round(float(prob), 3), "alerta": bool(prob >= 0.2)}
```

Rode e teste:

```bash
python treinar.py
uvicorn app:app --port 9696
# em outro terminal:
curl -X POST localhost:9696/prever -H "Content-Type: application/json" \
  -d '{"meses": 3, "chamados": 5, "mensal": 180}'
```

A resposta é `{"probabilidade_churn":0.791,"alerta":true}`: um cliente novo, que abriu cinco chamados e paga caro, tem risco alto.

O limiar de 0,2 virou regra do serviço, e quem chama a API não precisa saber disso. A validação de entrada vem de graça: com `Field(ge=0)`, um pedido com `"meses": -1` recebe erro 422 antes de chegar ao modelo, e o FastAPI ainda gera uma documentação interativa em `localhost:9696/docs`. Só nunca carregue um `pickle` de origem desconhecida, porque abrir um pode executar código. Use apenas arquivos que você mesmo gerou.

O passo seguinte do módulo 5 é empacotar tudo com Docker, para o serviço rodar igual em qualquer máquina. Um `Dockerfile` mínimo:

```dockerfile
FROM python:3.12-slim
WORKDIR /app
RUN pip install --no-cache-dir scikit-learn fastapi uvicorn
COPY modelo.pkl app.py ./
EXPOSE 9696
CMD ["uvicorn", "app:app", "--host", "0.0.0.0", "--port", "9696"]
```

Num projeto real, fixe as versões das bibliotecas num `requirements.txt`, porque o pickle precisa ser lido pela mesma versão do scikit-learn que o gerou. E crie uma rota `GET /saude` que responda `{"ok": true}`: é o que plataformas de deploy usam para saber se o serviço está vivo.

## A ordem dos módulos

Aqui o curso já acerta a ordem, e eu mudaria pouco:

1. **Módulos 1 a 4:** introdução, regressão, classificação e métricas. É o núcleo. Não pule as partes feitas do zero com NumPy, nem a análise dos dados antes de treinar. No módulo 2, por exemplo, o curso aplica logaritmo ao preço porque a distribuição tem cauda longa, e esse tipo de decisão melhora o resultado mais do que trocar de algoritmo.
2. **Módulo 5 (deploy):** teoria nos vídeos 5.1 a 5.6, prática pela pasta `workshop/`. A unidade 5.7 (AWS) é opcional.
3. **Módulo 6 (árvores e XGBoost):** em dados de tabela, costuma ganhar da regressão logística. Troque a `LogisticRegression` do `classificacao.py` por uma `RandomForestClassifier` e compare o recall no mesmo limiar. Depois desse módulo vem o projeto do meio do curso. Faça, porque é o que vai para o portfólio, e um modelo atrás de uma API num repositório com README pesa mais lá do que dez notebooks.
4. **Módulo 8 (deep learning):** se for aprender um framework só, prefira a versão em PyTorch, e use o Colab ou o Kaggle para ter GPU.
5. **Módulos 9 e 10 (serverless e Kubernetes):** quando precisar de verdade. O Kubernetes dá para praticar localmente com o kind, sem custo. O EKS e o Lambda usam a AWS.

## Créditos

Curso original: [DataTalksClub/machine-learning-zoomcamp](https://github.com/DataTalksClub/machine-learning-zoomcamp), do DataTalks.Club. Conferi o repositório em dezembro de 2026. Ele não declara uma licença, então nada dele foi reproduzido aqui: os dados, o código e as opiniões deste texto são meus e não foram revisados pelos autores do curso. Os números das saídas, e os do laboratório, saem das sementes fixas dos scripts e podem variar um pouco com outras versões do NumPy e do scikit-learn.
