---
title: Exemplo de post (rascunho)
description: Modelo de formato. Não aparece no site publicado porque está marcado como rascunho.
date: 2026-12-10
tags: exemplo
draft: true
---

Este arquivo é só um **modelo**. Ele aparece em `npm run dev` e some do build de produção por causa de `draft: true`.

Para publicar um texto de verdade:

1. Crie `content/posts/<slug>/pt.md` (e, se quiser, `en.md` com o mesmo slug).
2. Preencha `title`, `description` e `date` no cabeçalho.
3. Escreva em Markdown abaixo do cabeçalho.

## Subtítulo

Código funciona assim:

```ts
const resposta = await fetch("/api");
```

> Citações também.

Apague esta pasta quando publicar o primeiro texto.
