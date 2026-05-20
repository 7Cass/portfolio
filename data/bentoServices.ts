import type { BentoService } from "@/types/bento"

export const allServices: BentoService[] = [
  {
    variant: "hero",
    accent: "primary",
    label: "Core",
    icon: "✦",
    title: "IA & Automação",
    description:
      "Agentes, RAG e automações que conectam dados, ferramentas e fluxos reais de negócio.",
    tags: ["OpenAI", "LangChain", "RAG", "Vector DB", "Workflows"],
    highlights: [
      "Agentes com memória e contexto persistente",
      "Integração com CRMs, ERPs e ferramentas externas",
      "Automação de tarefas repetitivas com IA generativa",
    ],
  },
  {
    variant: "wide",
    accent: "blue",
    label: "Engineering",
    icon: "⌘",
    title: "Desenvolvimento Fullstack",
    description:
      "Interfaces rápidas e APIs bem estruturadas para transformar ideias em produtos escaláveis.",
    tags: ["React", "Next.js", "Angular", "TypeScript"],
    highlights: [
      "Experiências web responsivas e performáticas",
      "Integração ponta a ponta entre frontend e backend",
    ],
  },
  {
    variant: "wide",
    accent: "emerald",
    label: "Backend",
    icon: "◇",
    title: "Arquitetura Backend",
    description:
      "APIs, filas, jobs e integrações pensadas para crescer com segurança e previsibilidade.",
    tags: ["NestJS", "REST", "Queues", "OpenAPI"],
    highlights: [
      "Serviços desacoplados e fáceis de evoluir",
      "Processamento assíncrono com retries e observabilidade",
    ],
  },
  {
    variant: "compact",
    accent: "sky",
    label: "Data",
    icon: "▣",
    title: "Dados & Performance",
    description:
      "Modelagem, cache e queries otimizadas para reduzir latência e sustentar crescimento.",
    tags: ["PostgreSQL", "Redis", "MongoDB"],
  },
  {
    variant: "compact",
    accent: "amber",
    label: "Delivery",
    icon: "☁",
    title: "Cloud & Deploy",
    description:
      "Deploys previsíveis, storage, containers e pipelines para colocar produto em produção.",
    tags: ["AWS", "Docker", "CI/CD"],
  },
  {
    variant: "compact",
    accent: "violet",
    label: "Team",
    icon: "◎",
    title: "Liderança Técnica",
    description:
      "Mentoria, revisão de código e decisões técnicas alinhadas ao produto e ao time.",
    tags: ["Mentoria", "Code Review", "Arquitetura"],
  },
  {
    variant: "compact",
    accent: "slate",
    label: "Product",
    icon: "↗",
    title: "Produto & Comunicação",
    description:
      "Tradução entre negócio e tecnologia para priorizar melhor e entregar com clareza.",
    tags: ["Discovery", "Docs", "Stakeholders"],
  },
]
