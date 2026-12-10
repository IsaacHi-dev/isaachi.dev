export const contact = {
  whatsapp: "https://wa.me/5581989653114",
  email: "isaac.isaac.henrique@gmail.com",
  linkedin: "https://www.linkedin.com/in/isaac-henrique-802a53131",
  github: "https://github.com/Isaachi1",
};

export const site = "https://isaachi.dev";

export const langs = ["pt", "en"] as const;
export type Lang = (typeof langs)[number];

type Project = { file: string; name: string; meta: string; short: string; text: string; tags: string[]; url?: string; repo?: string };

const pt = {
  htmlLang: "pt-BR",
  title: "Isaac Henrique · Engenheiro de Software Sênior",
  description: "Isaac Henrique, Engenheiro de Software Sênior full stack com IA aplicada. Desde 2017 com React, React Native, Node.js, Java, Python, Google Cloud e AWS.",
  ogLocale: "pt_BR",
  role: "Engenheiro de Software Sênior. Full stack com IA aplicada.",
  summary: "Desde 2017 construindo e evoluindo software: projetos corporativos de grande porte, integrações e produtos do zero.",
  nav: { log: "experiência", projects: "projetos", stack: "stack", contact: "contato" },
  cta: "Chamar no WhatsApp",
  email: "E-mail",
  waText: "Olá, Isaac! Vi seu site isaachi.dev e gostaria de conversar.",
  now: { label: "Atualmente", text: "SAUTER · desde mai/2023" },
  site: "Abrir site",
  code: "Ver código",
  terminal: "Terminal",
  copy: { action: "Copiar e-mail", done: "E-mail copiado.", fail: "Não foi possível copiar. O endereço é" },
  h: { log: "Experiência", projects: "Projetos", stack: "Stack", study: "Formação", contact: "Contato" },
  note: "Os clientes citados foram atendidos por meio das empresas em que trabalhei.",
  term: {
    label: "Digite um comando",
    hint: "Digite help, ls ou cat tmuxlive. Ou clique em um comando.",
    unknown: "comando não encontrado. Tente: help",
    help: "ajuda",
    clear: "limpar",
    clearButton: "Limpar terminal",
    opening: "abrindo",
    goTo: "ir para a seção",
    output: "Saída do terminal",
    missing: "arquivo ou diretório não encontrado",
    isDir: "é um diretório",
    sudo: "visitor não está no arquivo sudoers.",
  },
  log: [
    { when: "mai/2023 – atual", role: "Engenheiro de Software Sênior", org: "SAUTER", text: "Inovação e desenvolvimento sob medida. Decisões técnicas e arquiteturais junto ao Tech Lead e à equipe de Arquitetura.", work: ["CIMED (atual): sustentação e evolução de soluções no Google Cloud", "Burger King FastDrive: solução construída desde a concepção, com React, React Native e Java", "Prati-Donaduzzi: funcionalidades e integrações no Google Cloud"] },
    { when: "set/2021 – fev/2023", role: "Desenvolvedor Pleno", org: "Zappts", text: "Aplicações web e mobile, com foco no segmento financeiro.", work: ["Porto Seguro: React, React Native, Objective-C, Android e WordPress", "Getnet: Java e Kotlin"] },
    { when: "abr/2021 – set/2021", role: "Desenvolvedor Pleno", org: "Stefanini", text: "Interfaces web e mobile.", work: ["Cencosud: React e React Native", "SuperApp interno no ecossistema React"] },
    { when: "ago/2018 – ago/2020", role: "Engenheiro de Software", org: "Locus", text: "Full stack web e mobile.", work: ["AG Club 7: plataforma de apostas esportivas com React, React Native e Django", "Caixa Rápido"] },
    { when: "dez/2017 – ago/2018", role: "Desenvolvedor Full Stack Júnior", org: "Fusion by nstech", text: "Portal de rastreamento de encomendas e gestão de entregas.", work: ["Node.js, Vue.js e React; integração com PHP e PostgreSQL"] },
  ],
  projects: [
    { file: "tmuxlive", name: "TmuxLive", meta: "Código aberto (MIT)", short: "Sessões tmux de várias VPSes em abas, por HTTPS e sem SSH.", text: "Aplicativo desktop que conecta a uma ou mais VPSes por HTTPS, sem SSH, e abre cada sessão tmux em uma aba. Se a conexão cai, a sessão continua no servidor e a aba reconecta sozinha.", tags: ["Rust", "tmux", "HTTPS", "Linux · macOS · Windows"], url: "https://tmuxlive.github.io/tmuxlive/", repo: "https://github.com/TmuxLive/tmuxlive" },
    { file: "soren-coder", name: "Soren Coder", meta: "Fundador e desenvolvedor", short: "Plataforma desktop multiagente de IA para programação.", text: "Plataforma desktop multiagente de IA para programação, que orquestra Claude, Codex e Copilot. Roteamento de modelos, permissões, custos e validações automáticas com rollback.", tags: ["Tauri", "Rust", "Supabase", "Stripe", "Next.js"] },
    { file: "soren-doctor", name: "Soren Doctor", meta: "Em desenvolvimento", short: "Diagnóstico de falhas em integrações corporativas com IA.", text: "Plataforma SaaS B2B que coleta, correlaciona e diagnostica falhas em integrações corporativas (SAP, Salesforce, Google Cloud), com regras determinísticas, RAG e LLM, mostrando causas prováveis com evidências verificáveis.", tags: ["Python", "FastAPI", "Supabase", "pgvector", "Next.js", "Terraform"] },
    { file: "meu-emissor", name: "Meu Emissor", meta: "2026 · Engenheiro de todo o desenvolvimento", short: "Automação da emissão de certidões jurídicas, criada do zero.", text: "Plataforma criada do zero para automatizar a emissão de certidões jurídicas a partir de um CPF ou CNPJ, em fontes como e-SAJ, e-Proc, TRT2, TRF3, Receita Federal, CNDT e TCU. Emissão em massa por planilha, controle de certidões vencidas para reemissão, entrega em PDF ou ZIP e cobrança por uso.", tags: ["React", "Supabase", "RabbitMQ", "Python"], url: "https://meuemissor.com" },
    { file: "onekey", name: "OneKey", meta: "2025", short: "Check-in digital para hotelaria com reconhecimento facial.", text: "Check-in digital para hotelaria, da concepção à entrega, com reconhecimento facial.", tags: ["React Native", "AWS", "Rekognition", "DynamoDB", "CI/CD"] },
  ] as Project[],
  stackNames: ["Front-end e mobile", "Back-end e APIs", "Dados e mensageria", "Cloud e DevOps", "IA"],
  study: ["Análise e Desenvolvimento de Sistemas, UniGrande (conclusão prevista: jul/2028)", "Microsoft Certified: Azure AI Fundamentals (nov/2026)", "Engenharia de Prompts (nov/2026)", "Scrum Foundation Professional Certificate (jul/2020)"],
  contactText: "Tem uma vaga full stack?",
};

const en: typeof pt = {
  htmlLang: "en",
  title: "Isaac Henrique · Senior Software Engineer",
  description: "Isaac Henrique, Senior Full Stack Software Engineer with applied AI. Since 2017 with React, React Native, Node.js, Java, Python, Google Cloud and AWS.",
  ogLocale: "en_US",
  role: "Senior Software Engineer. Full stack with applied AI.",
  summary: "Building and evolving software since 2017: large corporate projects, integrations and products from scratch.",
  nav: { log: "experience", projects: "projects", stack: "stack", contact: "contact" },
  cta: "Message on WhatsApp",
  email: "Email",
  waText: "Hi Isaac, I found your site isaachi.dev and would like to talk.",
  now: { label: "Currently", text: "SAUTER · since May 2023" },
  site: "Open site",
  code: "View code",
  terminal: "Terminal",
  copy: { action: "Copy email", done: "Email copied.", fail: "Could not copy. The address is" },
  h: { log: "Experience", projects: "Projects", stack: "Stack", study: "Education", contact: "Contact" },
  note: "Client work listed here was delivered through the companies that employed me.",
  term: {
    label: "Type a command",
    hint: "Type help, ls or cat tmuxlive. Or click a command.",
    unknown: "command not found. Try: help",
    help: "help",
    clear: "clear",
    clearButton: "Clear terminal",
    opening: "opening",
    goTo: "go to section",
    output: "Terminal output",
    missing: "No such file or directory",
    isDir: "Is a directory",
    sudo: "visitor is not in the sudoers file.",
  },
  log: [
    { when: "May 2023 – now", role: "Senior Software Engineer", org: "SAUTER", text: "Innovation and custom development. Technical and architectural decisions with the Tech Lead and Architecture team.", work: ["CIMED (current): maintaining and evolving solutions on Google Cloud", "Burger King FastDrive: built from conception with React, React Native and Java", "Prati-Donaduzzi: features and integrations on Google Cloud"] },
    { when: "Sep 2021 – Feb 2023", role: "Mid-level Developer", org: "Zappts", text: "Web and mobile applications, focused on the financial sector.", work: ["Porto Seguro: React, React Native, Objective-C, Android and WordPress", "Getnet: Java and Kotlin"] },
    { when: "Apr 2021 – Sep 2021", role: "Mid-level Developer", org: "Stefanini", text: "Web and mobile interfaces.", work: ["Cencosud: React and React Native", "Internal SuperApp in the React ecosystem"] },
    { when: "Aug 2018 – Aug 2020", role: "Software Engineer", org: "Locus", text: "Full stack web and mobile.", work: ["AG Club 7: sports betting platform with React, React Native and Django", "Caixa Rápido"] },
    { when: "Dec 2017 – Aug 2018", role: "Junior Full Stack Developer", org: "Fusion by nstech", text: "Parcel tracking and delivery management portal.", work: ["Node.js, Vue.js and React; integration with PHP and PostgreSQL"] },
  ],
  projects: [
    { file: "tmuxlive", name: "TmuxLive", meta: "Open source (MIT)", short: "tmux sessions from several VPSes in tabs, over HTTPS, no SSH.", text: "Desktop app that connects to one or more VPSes over HTTPS, without SSH, and opens each tmux session in a tab. If the connection drops, the session keeps running on the server and the tab reconnects on its own.", tags: ["Rust", "tmux", "HTTPS", "Linux · macOS · Windows"], url: "https://tmuxlive.github.io/tmuxlive/", repo: "https://github.com/TmuxLive/tmuxlive" },
    { file: "soren-coder", name: "Soren Coder", meta: "Founder and developer", short: "Multi-agent AI desktop platform for programming.", text: "Multi-agent AI desktop platform for programming that orchestrates Claude, Codex and Copilot. Model routing, permissions, cost tracking and automated checks with rollback.", tags: ["Tauri", "Rust", "Supabase", "Stripe", "Next.js"] },
    { file: "soren-doctor", name: "Soren Doctor", meta: "In development", short: "AI diagnosis of failures in corporate integrations.", text: "B2B SaaS platform that collects, correlates and diagnoses failures in corporate integrations (SAP, Salesforce, Google Cloud) using deterministic rules, RAG and LLMs, showing likely causes with verifiable evidence.", tags: ["Python", "FastAPI", "Supabase", "pgvector", "Next.js", "Terraform"] },
    { file: "meu-emissor", name: "Meu Emissor", meta: "2026 · Engineer behind all development", short: "Automated issuance of Brazilian legal certificates, built from scratch.", text: "Platform built from scratch to automate the issuance of Brazilian legal certificates (certidões) from an individual or company taxpayer ID, across sources such as e-SAJ, e-Proc, TRT2, TRF3, Receita Federal, CNDT and TCU. Bulk issuance from spreadsheets, tracking of expired certificates for reissue, PDF or ZIP delivery and pay-per-use pricing.", tags: ["React", "Supabase", "RabbitMQ", "Python"], url: "https://meuemissor.com" },
    { file: "onekey", name: "OneKey", meta: "2025", short: "Digital hotel check-in with face recognition.", text: "Digital hotel check-in, from conception to delivery, with face recognition.", tags: ["React Native", "AWS", "Rekognition", "DynamoDB", "CI/CD"] },
  ],
  stackNames: ["Front end and mobile", "Back end and APIs", "Data and messaging", "Cloud and DevOps", "AI"],
  study: ["Systems Analysis and Development, UniGrande (expected: Jul 2028)", "Microsoft Certified: Azure AI Fundamentals (Nov 2026)", "Prompt Engineering (Nov 2026)", "Scrum Foundation Professional Certificate (Jul 2020)"],
  contactText: "Hiring for a full stack role?",
};

export const stack = [
  "React · React Native · Next.js · TypeScript · JavaScript",
  "Java · Kotlin · Python · Node.js · Spring Boot · NestJS · Django · REST · GraphQL",
  "PostgreSQL · MongoDB · BigQuery · Kafka · RabbitMQ",
  "GCP · AWS · Firebase · Apigee · Docker · GitHub Actions · GitLab CI/CD",
  "LLMs · RAG · Prompt Engineering · agents · Claude · Codex · Copilot",
];

export const content: Record<Lang, typeof pt> = { pt, en };

/** WhatsApp link with a greeting already typed in the visitor's language. */
export const whatsapp = (lang: Lang) => `${contact.whatsapp}?text=${encodeURIComponent(content[lang].waText)}`;
