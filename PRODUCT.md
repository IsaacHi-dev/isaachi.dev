# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Next.js. Deploy no Railway (configurado em railway.json).

## Users

Desde dez/2026 o site é primeiro de conteúdo:

- Principal: devs e estudantes de IA aplicada e engenharia de software que chegam pelos textos e pelo material de estudo.
- Secundário: recrutadores avaliando o perfil para uma vaga full stack. Chegam pela página de trajetória (/[lang]/career) ou pelo link na home.

## Product Purpose

Site pessoal isaachi.dev. A home (/[lang]) é a seção de aprendizado: textos de Isaac (posts em Markdown em content/posts) e uma lista curada de repositórios públicos de terceiros para estudo (lib/resources.ts). A antiga landing page virou a página de trajetória (/[lang]/career), sem mudança de conteúdo. Sucesso: o visitante volta para ler; o recrutador continua conseguindo entrar em contato em um clique a partir de qualquer página.

## Positioning

Engenheiro de Software Sênior, full stack com IA aplicada; experiência desde dez/2017 (cerca de 9 anos; o CV fala em 10, mas o primeiro emprego listado começa em dez/2017, por isso o site diz "desde 2017"). Atua em projetos corporativos de grande porte, integrações e produtos do zero.

## Capabilities and Constraints

- Conteúdo em português e inglês.
- Seções: aprendizado (home: textos e material de estudo) e trajetória (experiência, projetos, stack, formação, contato).
- Posts: content/posts/<slug>/pt.md e/ou en.md, com cabeçalho title, description, date (AAAA-MM-DD), tags e draft. Rascunhos (draft: true) só aparecem em `npm run dev`. Um post pode existir em um idioma só.
- Material de estudo: só título, autor, link, licença e descrição própria em pt/en. Nunca copiar o conteúdo dos repositórios para o site.
- O contato (WhatsApp) fica no fim da home, de cada post e na trajetória.
- Contato: WhatsApp (botão principal), e-mail e LinkedIn.
- Referência visual do usuário: https://cyberleek.co.uk; o visual anterior foi considerado gritante.
- Projeto TmuxLive (https://tmuxlive.github.io/tmuxlive) incluído a pedido do usuário.
- Enquanto não houver texto publicado, a home mostra uma mensagem honesta de "nenhum texto ainda" em vez de posts inventados.
- Visual definido pelo usuário: dev / cyber / hacking.
- Desde dez/2026, direção visual "Laboratório", escolhida pelo usuário a partir de uma referência própria: fundo escuro, brilho verde, títulos grandes em Inter Tight com degradê, texto em Inter, código em Geist Mono. A demo de temperatura abre a home; no post, índice, comando final e curso de origem ficam numa coluna fixa ao lado do texto. Ainda não há tema claro.
- Guias: no cabeçalho do post, `order` define a posição na trilha (01, 02...) e `run` o comando final mostrado nos cartões. No corpo, `<!-- demo:NOME -->` insere um laboratório interativo (temperatura, top-p, quantizacao, memoria, agente, limiar; a lista fica em components/labs/Labs.tsx, e um nome desconhecido quebra o build), `<!-- lacuna: texto -->` marca um ponto que só o autor pode preencher (aparece no `npm run dev`, some no site publicado) e `<!-- video:ID_DO_YOUTUBE|Título -->` um vídeo que só carrega no clique. Página /[lang]/guias lista os guias com filtro por tema, derivado das tags.

## Brand Commitments

- Domínio e nome do site: isaachi.dev.
- Nome profissional no CV: Isaac Henrique Cabral de Souza.
- Em aberto: nome curto de exibição, voz e assets de identidade.

## Evidence on Hand

Fonte principal: CV em PDF enviado pelo usuário (fora do repositório). GitHub: https://github.com/Isaachi1. LinkedIn: https://www.linkedin.com/in/isaac-henrique-802a53131 (conteúdo não lido).

- Experiência: SAUTER, Engenheiro de Software Sênior (mai/2023 até hoje; alocado na CIMED; também Burger King FastDrive e Prati-Donaduzzi). ZAPPTS, Pleno (set/2021 a fev/2023; Porto Seguro, Getnet). Stefanini, Pleno (abr a set/2021; Cencosud). Locus, Engenheiro de Software (ago/2018 a ago/2020). Fusion by nstech, Full Stack Júnior (dez/2017 a ago/2018).
- Clientes foram atendidos por meio das empresas empregadoras; nunca apresentá-los como clientes diretos.
- Projetos selecionados: Soren Coder (autoral; antigo JayV Coder; desktop multiagente de IA; Tauri, Rust, Supabase, Stripe, Next.js), Meu Emissor (2026; Isaac foi o engenheiro de todo o desenvolvimento; emissão de certidões jurídicas por CPF/CNPJ; https://meuemissor.com), OneKey (2025; check-in hoteleiro; React Native, AWS).
- Formação: ADS na UniGrande (conclusão prevista jul/2028); Engenharia de Software, 6 períodos, não concluída.
- Certificações: Azure AI Fundamentals (nov/2026), Engenharia de Prompts (nov/2026), Scrum Foundation (jul/2020); certificado Google Cloud previsto para dez/2026, ainda não obtido.
- Ausentes: textos/artigos publicados (o único post no repo é um modelo em rascunho, content/posts/exemplo), imagens e links de demonstração dos projetos. Não inventar métricas nem depoimentos.
- O README do perfil no GitHub diverge do CV (cargo de arquiteto, CEO de empresas, outros projetos). Em aberto se algo dele entra no site.

## Product Principles

1. Conteúdo primeiro, sem esconder o contato: a home serve quem vem aprender; a trajetória e o WhatsApp ficam a um clique em todas as páginas.
2. Mostrar trabalho e experiência reais; o que faltar fica marcado como pendente.
3. Português e inglês são equivalentes.
