---
title: Machine learning do zero ao deploy, com o ML Zoomcamp como mapa
description: Guia para iniciantes do Machine Learning Zoomcamp. O que é treinar um modelo, a armadilha da acurácia e como colocar um modelo atrás de uma API, com exemplos que rodam no seu computador.
date: 2026-12-10
tags: guia, iniciante, machine learning, scikit-learn, deploy
order: 4
run: python treinar.py
---

Este guia acompanha o repositório [Machine Learning Zoomcamp](https://github.com/DataTalksClub/machine-learning-zoomcamp), do DataTalks.Club. É um curso gratuito e prático de engenharia de machine learning: você sai de uma planilha de dados e termina com um modelo rodando atrás de uma API. Não é um curso de LLM, e isso é uma vantagem. Quem entende validação, métricas e deploy de um modelo clássico avalia LLMs com muito mais critério.

Os textos e exemplos deste guia são meus. O conteúdo do curso continua no repositório original. Conferi o repositório em dezembro de 2026.

## Antes de começar: o que ninguém te conta

**Quanto custa:** o curso é gratuito, tanto na turma ao vivo quanto no ritmo próprio. Quase tudo roda no seu computador. As exceções: a unidade 5.7 (Elastic Beanstalk, opcional), o módulo 9 (AWS Lambda) e a unidade 10.8 (EKS) usam a AWS, que exige cartão de crédito e cobra pelo que passar do nível gratuito. O módulo 8 (deep learning) fica bem mais rápido com GPU; o Google Colab e o Kaggle oferecem GPU gratuita com limite de uso. Os exemplos deste guia rodam em qualquer notebook, sem GPU e sem conta em nuvem.

**Não é para quem nunca programou.** O próprio curso pede pelo menos um ano de experiência com programação e familiaridade com a linha de comando. Python ajuda, mas não é obrigatório.

**Partes do material estão desatualizadas, e o curso avisa.** Os módulos 5 (deploy) e 9 (serverless) têm vídeos antigos. Para a parte prática, o README de cada um manda usar a pasta `workshop/`. No módulo 8, os vídeos usam TensorFlow e Keras, e existe uma versão em PyTorch na pasta `pytorch/`. Siga essas indicações. Se você ignorar os avisos, vai perder horas com versões de biblioteca que não funcionam mais.

**O certificado só sai na turma ao vivo.** Ela começa uma vez por ano (a de 2026 começou em 14 de setembro) e exige dois projetos e a revisão de projetos de outros alunos. No ritmo próprio, você tem todo o material, mas sem nota e sem certificado.

## Os conceitos, em linguagem simples

**Machine learning supervisionado.** Em vez de escrever as regras na mão, você mostra exemplos com a resposta certa e o algoritmo encontra as regras. Exemplos de apartamentos com os seus preços, de clientes que cancelaram e que não cancelaram.

**Features e target.** *Features* são as informações de entrada (área, número de quartos, idade do imóvel). *Target* é o que você quer prever (o preço).

**Regressão e classificação.** Prever um número é regressão. Prever uma categoria (vai cancelar ou não) é classificação.

**Treino, validação e teste.** Você separa os dados em três partes. Treina na primeira, compara modelos e ajusta parâmetros na segunda e usa a terceira uma única vez, no final, para saber o desempenho real. Se você olhar o teste várias vezes, acaba escolhendo o modelo que deu sorte naquele pedaço dos dados, e o número deixa de valer.

**Métrica.** O número que diz se o modelo é bom. Escolher a métrica errada é o erro mais caro de todo o curso, como o passo 3 vai mostrar.

## Passo 1: o ambiente

```bash
mkdir estudo-ml && cd estudo-ml
python3 -m venv .venv
source .venv/bin/activate      # no Windows: .venv\Scripts\activate
pip install numpy scikit-learn fastapi uvicorn
```

O curso também usa pandas e Jupyter. Para os exemplos deste guia, eles não são necessários.

## Passo 2: regressão linear na mão

Corresponde ao módulo 2. O curso implementa a regressão linear do zero antes de usar o scikit-learn, e essa é a melhor decisão didática dele. Aqui faço o mesmo com dados inventados de apartamentos. Salve como `regressao.py`:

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

O que isso mostra:

- **O modelo reencontrou as regras.** Os dados foram gerados com 80 de base, 6,5 por m², 25 por quarto e −2 por ano de idade. O treino achou 80,6, 6,5, 24,6 e −2,1 sem ver essa fórmula.
- **O erro não chega a zero, e não deveria.** Os dados têm ruído de cerca de 40 mil reais (o `rng.normal(0, 40, n)`). Nenhum modelo prevê o que é aleatório. Um RMSE de 43 está perto do melhor possível aqui.
- **Treino e validação parecidos é bom sinal.** Se o erro de treino fosse muito menor que o de validação, o modelo estaria decorando os dados de treino (*overfitting*). O parâmetro `r` é a regularização, que o módulo 2 usa justamente contra isso.

## Passo 3: a armadilha da acurácia

Corresponde aos módulos 3 e 4. Agora o problema é de classificação: prever quais clientes de uma assinatura vão cancelar. Só cerca de 10% cancelam, e isso muda tudo. Salve como `classificacao.py`:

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

Leia com calma, porque esta é a lição mais importante do guia:

- **Um "modelo" que não faz nada tem 89% de acurácia.** Ele só responde "ninguém cancela" e acerta 89% das vezes, porque 89% dos clientes realmente não cancelam. Acurácia sozinha não diz nada quando as classes são desbalanceadas.
- **Recall** responde: dos clientes que cancelaram, quantos o modelo encontrou? **Precisão** responde: dos clientes que o modelo apontou, quantos cancelaram de verdade?
- **O limiar é uma decisão de negócio, não técnica.** Com 0,5, o modelo parece ótimo em acurácia, mas encontra só 9% de quem vai cancelar. Com 0,2, a acurácia cai, mas ele encontra 57%. Se ligar para um cliente custa pouco e perder um cliente custa caro, o limiar 0,2 é muito melhor. O módulo 4 ensina a escolher esse ponto com curvas de precisão e recall e com a curva ROC.

## Passo 4: o modelo atrás de uma API

Corresponde ao módulo 5. Um modelo que só existe num notebook não serve para ninguém. Aqui ele vira um serviço que qualquer aplicação pode chamar. Primeiro, treine e salve. Crie `treinar.py`:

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

Depois, a API. Crie `app.py`:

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

A resposta é `{"probabilidade_churn":0.791,"alerta":true}`: um cliente novo, que abriu cinco chamados e paga caro, tem alto risco. Três detalhes que fazem diferença em produção:

- **A validação de entrada vem de graça.** Com `Field(ge=0)`, uma requisição com `"meses": -1` recebe erro 422 antes de chegar ao modelo. O FastAPI também gera uma documentação interativa em `localhost:9696/docs`.
- **O limiar de 0,2 do passo 3 virou regra do serviço.** Quem chama a API não precisa saber disso.
- **Nunca carregue um `pickle` de origem desconhecida.** Abrir um arquivo pickle pode executar código. Só use arquivos que você mesmo gerou.

O passo seguinte do módulo 5 é empacotar tudo com Docker, para o serviço rodar igual em qualquer máquina. Um `Dockerfile` mínimo para este exemplo seria:

```dockerfile
FROM python:3.12-slim
WORKDIR /app
RUN pip install --no-cache-dir scikit-learn fastapi uvicorn
COPY modelo.pkl app.py ./
EXPOSE 9696
CMD ["uvicorn", "app:app", "--host", "0.0.0.0", "--port", "9696"]
```

Em um projeto real, fixe as versões das bibliotecas num `requirements.txt`. O pickle precisa ser lido pela mesma versão do scikit-learn que o gerou.

## A ordem dos módulos

O curso já tem uma ordem boa, e eu a seguiria quase sem mudanças:

1. **Módulos 1 a 4:** introdução, regressão, classificação e métricas. É o núcleo. Não pule as partes "do zero" com NumPy, porque são elas que fazem o scikit-learn deixar de ser mágica.
2. **Módulo 5 (deploy):** veja a teoria nos vídeos 5.1 a 5.6 e faça a prática pela pasta `workshop/`, como o próprio módulo indica. A unidade 5.7 (AWS) é opcional.
3. **Módulo 6 (árvores e XGBoost):** em dados de tabela, costuma ganhar da regressão logística. Depois dele vem o projeto do meio do curso: faça. É o que vai para o seu portfólio.
4. **Módulo 8 (deep learning):** se for aprender um framework só, escolha a versão em PyTorch. Use o Colab ou o Kaggle para ter GPU.
5. **Módulos 9 e 10 (serverless e Kubernetes):** só quando você precisar disso de verdade. O Kubernetes pode ser praticado localmente com o kind, sem custo. O EKS e o Lambda usam a AWS.

## Erros comuns de quem está começando

- **Avaliar no conjunto de teste várias vezes.** O teste é para o final. Para comparar modelos, use a validação.
- **Olhar só a acurácia.** Releia o passo 3.
- **Pular a análise dos dados.** O curso gasta tempo olhando distribuições e valores ausentes antes de treinar. No módulo 2, por exemplo, ele aplica logaritmo ao preço porque a distribuição tem uma cauda longa. Esse tipo de decisão melhora mais o resultado do que trocar de algoritmo.
- **Deixar o modelo no notebook.** Um modelo atrás de uma API, num repositório com README, vale mais no portfólio do que dez notebooks.

## Exercícios para fixar

1. No `regressao.py`, adicione uma feature inútil (um número aleatório) e veja o peso que o modelo dá para ela. Depois treine com `r=10` e compare.
2. No `classificacao.py`, teste os limiares de 0,1 a 0,9 e imprima precisão e recall de cada um. Escolha um limiar e justifique a escolha em uma frase de negócio.
3. Troque a `LogisticRegression` por uma `RandomForestClassifier` (módulo 6) e compare o recall no mesmo limiar.
4. Na API, crie uma rota `GET /saude` que responda `{"ok": true}`. Ela é o que uma plataforma de deploy usa para saber se o seu serviço está vivo.

## Créditos

Curso original: [DataTalksClub/machine-learning-zoomcamp](https://github.com/DataTalksClub/machine-learning-zoomcamp), do DataTalks.Club. O repositório não declara uma licença, então nada dele foi reproduzido aqui: os dados, o código e as opiniões deste texto são meus e não foram revisados pelos autores do curso. Os números das saídas foram gerados com as sementes fixas dos scripts e podem variar um pouco com outras versões do NumPy e do scikit-learn.
