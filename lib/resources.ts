import type { Lang } from "@/lib/content";

/**
 * Curated study material from other people's repositories.
 * Only title, a short description in our own words and a link: the content
 * itself stays in the original repository, under its own license.
 * Facts here were checked on each repository page in dec/2026.
 * A post with slug `guia-<id>` is linked from the resource card as its beginner guide.
 */
export type Resource = {
  id: string;
  title: string;
  owner: string;
  url: string;
  license?: string;
  tags: string[];
  text: Record<Lang, string>;
};

export const resources: Resource[] = [
  {
    id: "generative-ai-for-beginners",
    title: "Generative AI for Beginners",
    owner: "Microsoft",
    url: "https://github.com/microsoft/generative-ai-for-beginners",
    license: "MIT",
    tags: ["LLM", "prompts", "RAG", "Python", "TypeScript"],
    text: {
      pt: "Curso de 21 lições sobre IA generativa, alternando teoria e prática, com exemplos em Python e TypeScript. Bom ponto de partida para quem nunca construiu nada com LLM.",
      en: "A 21-lesson course on generative AI that alternates theory and hands-on builds, with Python and TypeScript samples. A good starting point if you have never built anything with an LLM.",
    },
  },
  {
    id: "ai-agents-for-beginners",
    title: "AI Agents for Beginners",
    owner: "Microsoft",
    url: "https://github.com/microsoft/ai-agents-for-beginners",
    license: "MIT",
    tags: ["agents", "tool use", "multi-agent", "Python"],
    text: {
      pt: "18 lições sobre agentes de IA: padrões de projeto, uso de ferramentas, planejamento e sistemas multiagente. Os exemplos usam o Microsoft Agent Framework.",
      en: "18 lessons on AI agents: design patterns, tool use, planning and multi-agent systems. Samples use the Microsoft Agent Framework.",
    },
  },
  {
    id: "llm-zoomcamp",
    title: "LLM Zoomcamp",
    owner: "DataTalks.Club",
    url: "https://github.com/DataTalksClub/llm-zoomcamp",
    tags: ["RAG", "vector search", "evals", "monitoring"],
    text: {
      pt: "Curso gratuito para construir aplicações com LLM: RAG, busca vetorial, avaliação e monitoramento, terminando com um projeto completo. Tem turma ao vivo com certificado ou ritmo próprio.",
      en: "Free course on building LLM applications: RAG, vector search, evaluation and monitoring, ending with an end-to-end project. Run as a live cohort with a certificate, or self-paced.",
    },
  },
  {
    id: "made-with-ml",
    title: "Made With ML",
    owner: "Goku Mohandas",
    url: "https://github.com/GokuMohandas/Made-With-ML",
    license: "MIT",
    tags: ["MLOps", "production", "Ray", "MLflow", "PyTorch"],
    text: {
      pt: "Como levar um modelo de ML do notebook para produção: dados, treino distribuído, rastreamento de experimentos, testes, serving e CI/CD.",
      en: "How to take an ML model from notebook to production: data, distributed training, experiment tracking, testing, serving and CI/CD.",
    },
  },
  {
    id: "llm-course",
    title: "LLM Course",
    owner: "Maxime Labonne",
    url: "https://github.com/mlabonne/llm-course",
    license: "Apache-2.0",
    tags: ["fine-tuning", "quantization", "RAG", "roadmap"],
    text: {
      pt: "Roteiro em três partes (fundamentos, cientista de LLM, engenheiro de LLM) com listas de leitura e notebooks no Colab. Cobre do pré-treino e fine-tuning até RAG, agentes e inferência.",
      en: "A three-part roadmap (fundamentals, LLM scientist, LLM engineer) with reading lists and Colab notebooks. Covers pre-training and fine-tuning through RAG, agents and inference.",
    },
  },
  {
    id: "openai-cookbook",
    title: "OpenAI Cookbook",
    owner: "OpenAI",
    url: "https://github.com/openai/openai-cookbook",
    license: "MIT",
    tags: ["OpenAI API", "examples", "Python"],
    text: {
      pt: "Exemplos e guias oficiais de uso da API da OpenAI, a maioria em Python. Melhor usado como consulta, quando você já sabe o que quer fazer.",
      en: "Official examples and guides for the OpenAI API, mostly in Python. Best used as a reference once you know what you want to build.",
    },
  },
  {
    id: "claude-cookbooks",
    title: "Claude Cookbooks",
    owner: "Anthropic",
    url: "https://github.com/anthropics/claude-cookbooks",
    license: "MIT",
    tags: ["Claude API", "tool use", "RAG", "notebooks"],
    text: {
      pt: "Notebooks oficiais com receitas para o Claude: classificação, RAG, uso de ferramentas, visão, subagentes, cache de prompt e avaliações automatizadas.",
      en: "Official notebooks with recipes for Claude: classification, RAG, tool use, vision, sub-agents, prompt caching and automated evals.",
    },
  },
  {
    id: "openai-agents-python",
    title: "OpenAI Agents SDK (Python)",
    owner: "OpenAI",
    url: "https://github.com/openai/openai-agents-python",
    license: "MIT",
    tags: ["agents", "SDK", "guardrails", "tracing", "Python"],
    text: {
      pt: "Framework leve para fluxos multiagente: agentes, handoffs, ferramentas, guardrails, sessões e tracing. É código de biblioteca, não curso; vale ler os exemplos do repositório.",
      en: "Lightweight framework for multi-agent workflows: agents, handoffs, tools, guardrails, sessions and tracing. It is a library, not a course; the examples folder is the place to start.",
    },
  },
  {
    id: "langchain-academy",
    title: "LangChain Academy",
    owner: "LangChain",
    url: "https://github.com/langchain-ai/langchain-academy",
    license: "MIT",
    tags: ["LangGraph", "agents", "notebooks"],
    text: {
      pt: "Notebooks do curso Introduction to LangGraph: da configuração básica a agentes cada vez mais complexos e ao deploy, em seis módulos.",
      en: "Notebooks for the Introduction to LangGraph course: from basic setup to increasingly complex agents and deployment, in six modules.",
    },
  },
  {
    id: "machine-learning-zoomcamp",
    title: "Machine Learning Zoomcamp",
    owner: "DataTalks.Club",
    url: "https://github.com/DataTalksClub/machine-learning-zoomcamp",
    tags: ["classic ML", "deploy", "Kubernetes", "Python"],
    text: {
      pt: "Curso gratuito de cerca de 4 meses de engenharia de ML: regressão, classificação, árvores, redes neurais e deploy com serverless e Kubernetes. Turma ao vivo ou ritmo próprio.",
      en: "Free course of about 4 months on ML engineering: regression, classification, trees, neural networks and deployment with serverless and Kubernetes. Live cohort or self-paced.",
    },
  },
];
