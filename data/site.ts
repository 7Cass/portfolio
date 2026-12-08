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
  since: 2021,
} as const

type L<T = string> = Record<Locale, T>

export interface Project {
  slug: string
  /** Nome curto, o que aparece gigante na lista. */
  name: string
  year: number
  kind: L
  /** Uma frase. O resto está no repositório. */
  summary: L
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
      pt: "Plataforma Pix simulada para quem desenvolve: API idempotente, webhooks por outbox, ledger e console de operação.",
      en: "A simulated Pix platform for developers: idempotent API, outbox webhooks, a ledger and an operator console.",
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
      pt: "Observabilidade local para agentes de código: infere o que está ativo, bloqueado, com falha ou concluído — sem tocar na fonte.",
      en: "Local observability for coding agents: it infers what is active, blocked, failed or done — without touching the source.",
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
      pt: "Um cânone de ficção que mora no Notion, com um Postgres ao lado guardando só o estado derivado.",
      en: "A fiction canon that lives in Notion, with a Postgres sidecar keeping only derived state.",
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
      pt: "Mini-engine de simulação em ECS, com mundo procedural determinístico — desenhada em ASCII, no terminal.",
      en: "An ECS simulation mini-engine with a deterministic procedural world — drawn in ASCII, in the terminal.",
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
      pt: "CRM/ERP white label: troca de marca sem trocar de código.",
      en: "A white-label CRM/ERP: change the brand without changing the code.",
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
      pt: "Encurtador de links com analytics, templates de redirecionamento e planos pagos.",
      en: "A link shortener with analytics, redirect templates and paid plans.",
    },
    stack: ["Next.js", "Prisma", "PostgreSQL", "NextAuth", "Stripe"],
    repo: "https://github.com/7Cass/AthenaLinks",
  },
]

export interface Job {
  period: string
  company: string
  role: L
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
  },
  {
    period: "2021 — 2025",
    company: "CIPA Participações e Administração",
    role: { pt: "Desenvolvedor Fullstack Júnior", en: "Junior Fullstack Developer" },
  },
  {
    period: "2021",
    company: "Kenzie Academy",
    role: { pt: "Peer Coach", en: "Peer Coach" },
  },
]

/** Os textos soltos da página, por língua. Pouco texto: o que puder ser gesto, é gesto. */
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
      theme: "Tema",
    },
    themes: { paper: "Papel", ink: "Tinta", signal: "Laranja", blueprint: "Cianotipia" },
    hero: {
      nameLines: ["JOÃO PEDRO", "ARRUDA"],
      /** No celular, uma palavra por linha: cada uma enche a largura. */
      nameLinesNarrow: ["JOÃO", "PEDRO", "ARRUDA"],
      role: "Desenvolvedor fullstack",
      available: "Disponível para projetos",
      scroll: "Role",
    },
    marquee: ["Produto sob medida", "Sistemas", "Integrações", "IA aplicada", "APIs", "Automação"],
    about: {
      label: "Sobre",
      highlight: ["mão"],
      manifesto:
        "Construo o software que sua operação ainda faz na mão — e fico por perto depois que ele sobe.",
    },
    work: {
      label: "Trabalhos",
      repo: "Código",
      live: "Ao vivo",
    },
    journey: {
      label: "Trajetória",
      now: "agora",
    },
    contact: {
      label: "Contato",
      lines: ["VAMOS", "CONVERSAR?"],
      body: "Respondo em até 1 dia útil.",
      copy: "Copiar",
      copied: "Copiado",
    },
    footer: {
      top: "Topo",
    },
    cursor: { open: "Abrir", close: "Fechar", visit: "Visitar", write: "Escrever", copy: "Copiar", top: "Topo" },
    eggs: {
      konami: "Tema secreto destravado: Cianotipia",
      burst: "Calma, é só um quadrado.",
      away: "Volta aqui ■",
    },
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
      theme: "Theme",
    },
    themes: { paper: "Paper", ink: "Ink", signal: "Orange", blueprint: "Blueprint" },
    hero: {
      nameLines: ["JOÃO PEDRO", "ARRUDA"],
      nameLinesNarrow: ["JOÃO", "PEDRO", "ARRUDA"],
      role: "Fullstack developer",
      available: "Available for projects",
      scroll: "Scroll",
    },
    marquee: ["Custom product", "Systems", "Integrations", "Applied AI", "APIs", "Automation"],
    about: {
      label: "About",
      highlight: ["hand"],
      manifesto: "I build the software your operation still does by hand — and stick around after it ships.",
    },
    work: {
      label: "Work",
      repo: "Code",
      live: "Live",
    },
    journey: {
      label: "Experience",
      now: "now",
    },
    contact: {
      label: "Contact",
      lines: ["LET'S", "TALK"],
      body: "I reply within 1 business day.",
      copy: "Copy",
      copied: "Copied",
    },
    footer: {
      top: "Top",
    },
    cursor: { open: "Open", close: "Close", visit: "Visit", write: "Write", copy: "Copy", top: "Top" },
    eggs: {
      konami: "Secret theme unlocked: Blueprint",
      burst: "Easy, it's just a square.",
      away: "Come back ■",
    },
  },
}

export type Copy = (typeof copy)["pt"]
