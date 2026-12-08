/**
 * Todo o texto do site, nas duas línguas.
 *
 * Os componentes não têm copy própria: para mudar uma frase, mude aqui. O que
 * não depende de língua (e-mail, links, stack, anos) fica fora de `copy`.
 */

export type Locale = "pt" | "en"

export const locales: Record<
  Locale,
  { path: string; htmlLang: string; label: string; ogLocale: string }
> = {
  pt: { path: "/", htmlLang: "pt-BR", label: "PT", ogLocale: "pt_BR" },
  en: { path: "/en", htmlLang: "en", label: "EN", ogLocale: "en_US" },
}

export const profile = {
  name: "João Pedro Arruda",
  email: "jaaopbr@gmail.com",
  github: "https://github.com/7Cass",
  linkedin: "https://www.linkedin.com/in/jparruda",
  timeZone: "America/Sao_Paulo",
  since: 2021,
} as const

type L<T = string> = Record<Locale, T>

export interface Project {
  slug: string
  /** Nome curto, o que aparece gigante na lista. */
  name: string
  year: number
  kind: L
  summary: L
  highlights: L<string[]>
  stack: string[]
  repo: string
  live?: string
}

/**
 * Escritos a partir do README de cada repositório. Ordem: o que melhor mostra
 * o tipo de trabalho que eu quero receber vem primeiro.
 */
export const projects: Project[] = [
  {
    slug: "hockpay",
    name: "HockPay",
    year: 2026,
    kind: { pt: "Plataforma de pagamentos", en: "Payments platform" },
    summary: {
      pt: "Plataforma de pagamentos Pix simulada, feita para quem desenvolve: API de cobranças, worker assíncrono, dashboard do lojista, checkout hospedado e console de operação, num monorepo TypeScript.",
      en: "A developer-first simulated Pix payments platform: charges API, async worker, merchant dashboard, hosted checkout and operator console, in a TypeScript monorepo.",
    },
    highlights: {
      pt: [
        "API de pagamentos idempotente, com testes dedicados a concorrência e a Redis fora do ar.",
        "Webhooks por outbox transacional: assinatura HMAC, retentativas, fila de mensagens mortas e circuit breaker por destino.",
        "Saldos em ledger, com ambientes TEST e LIVE separados e aprovação de operador com trilha de auditoria.",
      ],
      en: [
        "Idempotent payments API, with dedicated tests for concurrency and Redis outages.",
        "Webhooks through a transactional outbox: HMAC signatures, retries, dead-letter queue and a per-destination circuit breaker.",
        "Ledger-based balances, separate TEST and LIVE environments, and operator approval with an audit trail.",
      ],
    },
    stack: ["NestJS", "BullMQ", "Redis", "PostgreSQL", "Prisma", "Angular", "Next.js", "Turborepo"],
    repo: "https://github.com/7Cass/HockPay",
  },
  {
    slug: "slopwatch",
    name: "Slopwatch",
    year: 2026,
    kind: { pt: "Observabilidade de agentes de IA", en: "AI agent observability" },
    summary: {
      pt: "Observabilidade local para agentes de código trabalhando em vários projetos ao mesmo tempo: lê sessões e forks e infere o que está ativo, bloqueado, com falha ou concluído — sem tocar na fonte.",
      en: "Local observability for coding agents working across many projects at once: it reads sessions and forks and infers what is active, blocked, failed or finished — without touching the source.",
    },
    highlights: {
      pt: [
        "Coleta idempotente: lê as fontes quantas vezes precisar e nunca as modifica.",
        "Estado inferido por evidência — espera, erro terminal e conclusão viram Blocked, Failed e Finished.",
        "Cada fork ligado à sessão de origem, observado como unidade de trabalho própria.",
      ],
      en: [
        "Idempotent collection: reads sources as often as needed and never modifies them.",
        "State inferred from evidence — waiting, terminal errors and completion become Blocked, Failed and Finished.",
        "Every fork linked to its origin session and observed as its own unit of work.",
      ],
    },
    stack: ["Bun", "Hono", "Drizzle", "PostgreSQL", "React", "Vite"],
    repo: "https://github.com/7Cass/slopwatch",
  },
  {
    slug: "worldbuilding",
    name: "Worldbuilding",
    year: 2026,
    kind: { pt: "Ferramenta de escrita", en: "Writing tool" },
    summary: {
      pt: "App para moldar e navegar um cânone de ficção que mora no Notion. O Notion continua sendo a fonte da verdade; um Postgres ao lado guarda só o estado derivado.",
      en: "An app for shaping and navigating a fiction canon that lives in Notion. Notion stays the source of truth; a Postgres sidecar keeps only derived state.",
    },
    highlights: {
      pt: [
        "Provisionamento idempotente no Notion: personagens, locais, facções, eventos, lore e fontes.",
        "Sincronização por upsert — rodar de novo atualiza, nunca duplica.",
        "Workspace por entidade, com contagem e atividade recente no painel do cânone.",
      ],
      en: [
        "Idempotent provisioning in Notion: characters, locations, factions, events, lore and sources.",
        "Upsert-based sync — running it again updates, never duplicates.",
        "A workspace per entity, with counts and recent activity on the canon dashboard.",
      ],
    },
    stack: ["Next.js", "Notion API", "Drizzle", "PostgreSQL", "Docker"],
    repo: "https://github.com/7Cass/worldbuilding-companion",
  },
  {
    slug: "wisp",
    name: "Wisp",
    year: 2025,
    kind: { pt: "Engine de simulação", en: "Simulation engine" },
    summary: {
      pt: "Mini-engine de simulação em TypeScript, baseada em ECS e eventos, com mundo procedural gerado por chunks, IA reativa e narrativa orientada a eventos — desenhada em ASCII, no terminal.",
      en: "A TypeScript simulation mini-engine built on ECS and events, with a chunked procedural world, reactive AI and event-driven storytelling — drawn in ASCII, in the terminal.",
    },
    highlights: {
      pt: [
        "ECS com barramento de eventos: percepção, IA, movimento e combate desacoplados.",
        "Determinística por seed, com RNG próprio e geração de mundo reproduzível.",
        "Nenhuma engine de jogo por baixo — só TypeScript e um terminal.",
      ],
      en: [
        "ECS with an event bus: perception, AI, movement and combat fully decoupled.",
        "Seed-deterministic, with its own RNG and reproducible world generation.",
        "No game engine underneath — just TypeScript and a terminal.",
      ],
    },
    stack: ["TypeScript", "Node.js", "ECS"],
    repo: "https://github.com/7Cass/Wisp",
  },
  {
    slug: "fleo",
    name: "Fleo",
    year: 2025,
    kind: { pt: "CRM / ERP white label", en: "White-label CRM / ERP" },
    summary: {
      pt: "Front-end de um CRM/ERP white label em Next.js: autenticação, dashboard e fluxo de vendas com pagamento, feito para trocar de marca sem trocar de código.",
      en: "Front end for a white-label CRM/ERP in Next.js: auth, dashboard and a sales flow with payments, built to change brand without changing code.",
    },
    highlights: {
      pt: [
        "Design system sobre Radix e Tailwind, com tema claro e escuro.",
        "Formulários tipados de ponta a ponta com React Hook Form e Zod.",
        "Estado global enxuto com Zustand.",
      ],
      en: [
        "Design system on top of Radix and Tailwind, with light and dark themes.",
        "End-to-end typed forms with React Hook Form and Zod.",
        "Lean global state with Zustand.",
      ],
    },
    stack: ["Next.js", "React", "Radix UI", "Tailwind", "Zod", "Zustand"],
    repo: "https://github.com/7Cass/Fleo",
    live: "https://fleo-nu.vercel.app",
  },
  {
    slug: "athenalinks",
    name: "AthenaLinks",
    year: 2025,
    kind: { pt: "Encurtador com analytics", en: "Link analytics" },
    summary: {
      pt: "Encurtador de URLs com painel de métricas — cliques, localização, dispositivo —, templates para a página de redirecionamento, planos pagos e IA para sugerir melhorias nos links.",
      en: "A URL shortener with a metrics dashboard — clicks, location, device —, templates for the redirect page, paid plans and AI that suggests improvements to links.",
    },
    highlights: {
      pt: [
        "Analytics por link com gráficos interativos.",
        "Templates personalizáveis para a página de redirecionamento.",
        "Planos com Stripe e autenticação com NextAuth.",
      ],
      en: [
        "Per-link analytics with interactive charts.",
        "Customisable templates for the redirect page.",
        "Plans through Stripe and authentication with NextAuth.",
      ],
    },
    stack: ["Next.js", "Prisma", "PostgreSQL", "NextAuth", "Stripe"],
    repo: "https://github.com/7Cass/AthenaLinks",
  },
]

export interface Job {
  period: string
  company: string
  role: L
  mode: L
  body: L
  stack: string[]
}

/**
 * Júnior e pleno na mesma empresa como duas entradas, de propósito: separadas
 * elas mostram a progressão que uma linha só esconderia.
 */
export const journey: Job[] = [
  {
    period: "2025 — ",
    company: "CIPA Participações e Administração",
    role: { pt: "Desenvolvedor Fullstack Pleno", en: "Mid-level Fullstack Developer" },
    mode: { pt: "Remoto", en: "Remote" },
    body: {
      pt: "Conduzo features críticas de ponta a ponta: levantamento de requisito, definição técnica, implementação, validação e acompanhamento depois que sobe. Sento com UX, usuário interno e negócio para transformar necessidade de operação em decisão técnica.",
      en: "I lead critical features end to end: requirements, technical design, implementation, validation and follow-up after release. I work with UX, internal users and the business to turn operational needs into technical decisions.",
    },
    stack: ["Angular", "RxJS", "NestJS", "PostgreSQL", "Redis", "BullMQ", "AWS S3"],
  },
  {
    period: "2021 — 2025",
    company: "CIPA Participações e Administração",
    role: { pt: "Desenvolvedor Fullstack Júnior", en: "Junior Fullstack Developer" },
    mode: { pt: "Remoto", en: "Remote" },
    body: {
      pt: "Anos construindo e sustentando a mesma aplicação corporativa em produção. Migrei APIs de sistemas legados em Ruby e Java para Node.js, refatorei Angular antigo até virar código que dá para evoluir e sincronizei dados entre bancos diferentes.",
      en: "Years building and maintaining the same corporate application in production. I migrated legacy Ruby and Java APIs to Node.js, refactored old Angular into code that can keep evolving, and synced data across different databases.",
    },
    stack: ["Angular", "TypeScript", "NestJS", "Node.js", "PostgreSQL", "Firebase"],
  },
  {
    period: "2021",
    company: "Kenzie Academy",
    role: { pt: "Peer Coach", en: "Peer Coach" },
    mode: { pt: "Remoto", en: "Remote" },
    body: {
      pt: "Mentoria de alunos na formação fullstack: revisão de código em JavaScript, React, Python e Flask, e o ano inteiro explicando o mesmo bug de dez jeitos até achar o que funcionava para cada pessoa.",
      en: "Mentoring students in the fullstack program: code review in JavaScript, React, Python and Flask, and a whole year explaining the same bug ten ways until one clicked for each person.",
    },
    stack: ["JavaScript", "React", "Python", "Flask", "PostgreSQL", "MongoDB"],
  },
]

export interface Service {
  title: L
  body: L
  tags: string[]
}

export const services: Service[] = [
  {
    title: { pt: "Produto web", en: "Web product" },
    body: {
      pt: "Do levantamento ao deploy: interface, API e banco, com o cuidado de quem vai continuar mantendo depois que sobe.",
      en: "From discovery to deploy: interface, API and database, built with the care of someone who will keep maintaining it after launch.",
    },
    tags: ["Next.js", "React", "Angular", "TypeScript"],
  },
  {
    title: { pt: "Sistemas e integrações", en: "Systems & integrations" },
    body: {
      pt: "APIs, filas, webhooks e migração de legado. A parte que ninguém vê — e que todo mundo sente quando quebra.",
      en: "APIs, queues, webhooks and legacy migration. The part nobody sees — and everybody feels when it breaks.",
    },
    tags: ["NestJS", "Node.js", "PostgreSQL", "Redis", "BullMQ"],
  },
  {
    title: { pt: "IA aplicada", en: "Applied AI" },
    body: {
      pt: "Agentes, RAG e automação onde eles pagam o próprio custo — e uma conversa franca quando não pagam.",
      en: "Agents, RAG and automation where they pay for themselves — and an honest conversation when they don't.",
    },
    tags: ["LLMs", "RAG", "Agents", "Automation"],
  },
]

/** Os textos soltos da página, por língua. */
export const copy = {
  pt: {
    meta: {
      title: "João Pedro Arruda — Desenvolvedor Fullstack",
      description:
        "Desenvolvedor fullstack em São Paulo. Construo produto sob medida — web, sistemas e IA aplicada — para operações que ainda fazem tudo na mão.",
    },
    skip: "Pular para o conteúdo",
    nav: {
      about: "Sobre",
      work: "Trabalhos",
      journey: "Trajetória",
      contact: "Contato",
      home: "Início",
      main: "Principal",
      language: "Idioma",
      switchTo: "Read in English",
    },
    clock: { city: "São Paulo", now: (h: string, m: string) => `Agora são ${h}:${m} em São Paulo` },
    hero: {
      edition: "Portfólio — São Paulo",
      nameLines: ["JOÃO PEDRO", "ARRUDA"],
      /** No celular, uma palavra por linha: cada uma enche a largura. */
      nameLinesNarrow: ["JOÃO", "PEDRO", "ARRUDA"],
      role: "Desenvolvedor fullstack",
      statement:
        "Construo produto sob medida — web, sistemas e IA aplicada — para operações que ainda fazem tudo na mão.",
      available: "Disponível para novos projetos",
      scroll: "Role",
      hint: "Passe o cursor pelo nome",
    },
    marquee: ["Produto sob medida", "Sistemas", "Automação", "IA aplicada", "APIs", "Integrações"],
    about: {
      label: "Sobre",
      highlight: ["mão"],
      manifesto:
        "Eu construo o software que sua operação ainda faz na mão. Desde 2021 levando produto do requisito à produção — e ficando por perto depois que sobe.",
      bio: "Hoje sou pleno na CIPA, onde conduzo features críticas de ponta a ponta. Antes disso, anos sustentando a mesma aplicação em produção e um ano ensinando a programar na Kenzie Academy. Gosto da parte chata: a fila que não pode perder mensagem, o webhook que precisa chegar, a migração que não pode parar o sistema.",
      facts: [
        ["Base", "São Paulo, Brasil"],
        ["Formato", "Remoto"],
        ["Em produção desde", "2021"],
        ["Foco", "Produto, sistemas, IA aplicada"],
      ] as [string, string][],
    },
    work: {
      label: "Trabalhos",
      title: "Trabalhos selecionados",
      lead: "Projetos abertos no GitHub. Clique num nome para ver o que tem dentro.",
      open: "Abrir",
      close: "Fechar",
      repo: "Código",
      live: "Ao vivo",
      stack: "Stack",
      more: "Ver tudo no GitHub",
    },
    services: {
      label: "Serviços",
      title: "O que eu faço",
    },
    journey: {
      label: "Trajetória",
      title: "Onde isso foi testado",
      now: "agora",
    },
    contact: {
      label: "Contato",
      lines: ["VAMOS", "CONVERSAR?"],
      body: "Manda o que precisa existir, para quem e quando. Respondo em até 1 dia útil — inclusive quando a resposta é que não sou a pessoa certa.",
      write: "Escrever e-mail",
      copy: "Copiar",
      copied: "Copiado",
      elsewhere: "Também em",
    },
    footer: {
      made: "Feito à mão em São Paulo",
      top: "Voltar ao topo",
    },
    cursor: { open: "Abrir", close: "Fechar", visit: "Visitar", write: "Escrever", copy: "Copiar", top: "Topo" },
  },
  en: {
    meta: {
      title: "João Pedro Arruda — Fullstack Developer",
      description:
        "Fullstack developer in São Paulo. I build custom product — web, systems and applied AI — for operations still running on manual work.",
    },
    skip: "Skip to content",
    nav: {
      about: "About",
      work: "Work",
      journey: "Experience",
      contact: "Contact",
      home: "Home",
      main: "Main",
      language: "Language",
      switchTo: "Ler em português",
    },
    clock: { city: "São Paulo", now: (h: string, m: string) => `It is ${h}:${m} in São Paulo` },
    hero: {
      edition: "Portfolio — São Paulo",
      nameLines: ["JOÃO PEDRO", "ARRUDA"],
      nameLinesNarrow: ["JOÃO", "PEDRO", "ARRUDA"],
      role: "Fullstack developer",
      statement:
        "I build custom product — web, systems and applied AI — for operations still running on manual work.",
      available: "Available for new projects",
      scroll: "Scroll",
      hint: "Run your cursor over the name",
    },
    marquee: ["Custom product", "Systems", "Automation", "Applied AI", "APIs", "Integrations"],
    about: {
      label: "About",
      highlight: ["hand"],
      manifesto:
        "I build the software your operation still does by hand. Since 2021, taking product from requirement to production — and sticking around after it ships.",
      bio: "Today I'm a mid-level developer at CIPA, leading critical features end to end. Before that, years keeping the same application alive in production and a year teaching people to code at Kenzie Academy. I like the boring part: the queue that can't lose a message, the webhook that has to arrive, the migration that can't stop the system.",
      facts: [
        ["Based in", "São Paulo, Brazil"],
        ["Format", "Remote"],
        ["Shipping since", "2021"],
        ["Focus", "Product, systems, applied AI"],
      ] as [string, string][],
    },
    work: {
      label: "Work",
      title: "Selected work",
      lead: "Open-source projects on GitHub. Click a name to see what's inside.",
      open: "Open",
      close: "Close",
      repo: "Code",
      live: "Live",
      stack: "Stack",
      more: "See everything on GitHub",
    },
    services: {
      label: "Services",
      title: "What I do",
    },
    journey: {
      label: "Experience",
      title: "Where this was tested",
      now: "now",
    },
    contact: {
      label: "Contact",
      lines: ["LET'S", "TALK"],
      body: "Tell me what needs to exist, for whom and by when. I reply within 1 business day — even when the answer is that I'm not the right person.",
      write: "Write an email",
      copy: "Copy",
      copied: "Copied",
      elsewhere: "Also on",
    },
    footer: {
      made: "Handmade in São Paulo",
      top: "Back to top",
    },
    cursor: { open: "Open", close: "Close", visit: "Visit", write: "Write", copy: "Copy", top: "Top" },
  },
}

export type Copy = (typeof copy)["pt"]
