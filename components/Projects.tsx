"use client"

import { ScrollReveal } from "./animations/ScrollReveal"
import { Badge } from "./Badge"
import { ProjectTagBadge } from "./ProjectTagBadge"

type ProjectCategory = "Fullstack" | "Backend" | "SaaS"

interface Project {
  title: string
  category: ProjectCategory
  description: string
  challenge: string
  solution: string
  tags: string[]
  year: string
  featured?: boolean
  demoUrl?: string
  repoUrl?: string
}

const projects: Project[] = [
  // DESTAQUE - Plataforma de Agentes IA
  {
    title: "Plataforma de Agentes IA",
    category: "Fullstack",
    description: "Plataforma completa de agentes autônomos com memória de longo prazo, integração com ferramentas externas e orquestração multi-agente para automação inteligente.",
    challenge: "Empresa precisava automatizar atendimento ao cliente com contexto completo do histórico e capacidade de executar ações.",
    solution: "Sistema de agentes com RAG, integração CRM, memória persistente e respostas contextuais com execução de tarefas.",
    tags: ["Next.js", "NestJS", "PostgreSQL", "Vector DB", "LangChain", "OpenAI"],
    year: "2024",
    featured: true,
    demoUrl: "#",
    repoUrl: "https://github.com/7Cass",
  },
  // CRM com Assistente IA
  {
    title: "CRM com Assistente IA",
    category: "SaaS",
    description: "CRM moderno para pequenas empresas com assistente de IA integrado que analisa pipelines, sugere próximas ações e gera propostas automaticamente.",
    challenge: "Pequenos negócios precisavam gestionar clientes e vendas sem equipe de marketing/vendas dedicada.",
    solution: "CRM completo com IA que sugere próximas ações, gera propostas personalizadas e analisa pipelines de vendas.",
    tags: ["React", "Node.js", "PostgreSQL", "Integrações com IA", "shadcn/ui"],
    year: "2024",
    demoUrl: "#",
    repoUrl: "https://github.com/7Cass",
  },
  // URL Shortener Analytics
  {
    title: "URL Shortener Analytics",
    category: "Backend",
    description: "Serviço de encurtamento de links com analytics avançados, QR codes e dashboard para monitoramento de cliques em tempo real.",
    challenge: "Serviço precisa ser extremamente rápido e escalar para milhões de requisições diárias com baixa latência.",
    solution: "API otimizada com Redis para cache, PostgreSQL para persistência e dashboard analítico com métricas detalhadas.",
    tags: ["Next.js", "Redis", "PostgreSQL", "shadcn/ui"],
    year: "2023",
    demoUrl: "#",
    repoUrl: "https://github.com/7Cass",
  },
  // NOVO - Sistema de Notificações Real-time
  {
    title: "Notification Hub",
    category: "Backend",
    description: "Sistema centralizado de notificações com suporte a múltiplos canais (email, SMS, push, webhook) e templates dinâmicos.",
    challenge: "Empresa precisava unificar disparo de notificações em uma única infraestrutura confiável e escalável.",
    solution: "Arquitetura baseada em filas com retries, rate limiting e suporte a múltiplos providers por canal.",
    tags: ["NestJS", "RabbitMQ", "PostgreSQL", "SendGrid", "Twilio", "Firebase"],
    year: "2024",
    demoUrl: "#",
    repoUrl: "https://github.com/7Cass",
  },
  // NOVO - Plataforma de Conteúdo com IA
  {
    title: "ContentForge AI",
    category: "SaaS",
    description: "Plataforma de criação de conteúdo marketing com IA que gera posts, artigos e campanhas otimizadas para diferentes canais.",
    challenge: "Equipes de marketing precisavam escalar produção de conteúdo mantendo qualidade e consistência de voz.",
    solution: "Sistema com templates customizáveis, calibração de voz da marca e integração com redes sociais.",
    tags: ["Next.js", "OpenAI", "PostgreSQL", "Instagram API", "LinkedIn API"],
    year: "2024",
    demoUrl: "#",
    repoUrl: "https://github.com/7Cass",
  },
]

const categoryColors: Record<ProjectCategory, { bg: string; text: string; border: string }> = {
  "Fullstack": {
    bg: "bg-accent/10",
    text: "text-accent",
    border: "border-accent/20",
  },
  "Backend": {
    bg: "bg-success/10",
    text: "text-success",
    border: "border-success/20",
  },
  "SaaS": {
    bg: "bg-info/10",
    text: "text-info",
    border: "border-info/20",
  },
}

export function Projects() {
  return (
    <section id="projects" className="py-32 px-6 md:px-12 lg:px-24 bg-muted/20 relative">
      {/* Background pattern - dots */}
      <div className="absolute inset-0 opacity-[0.03]" style={{
        backgroundImage: `radial-gradient(circle, currentColor 1px, transparent 1px)`,
        backgroundSize: '24px 24px'
      }} />

      <div className="max-w-6xl mx-auto relative z-10">
        <ScrollReveal>
          <div className="flex items-end justify-between mb-6">
            <div>
              <p className="text-sm text-muted-foreground uppercase tracking-[0.3em] mb-4">
                Trabalhos Selecionados
              </p>
              <h2 className="text-4xl md:text-5xl font-semibold text-foreground">
                Projetos
              </h2>
            </div>
            <span className="text-accent text-6xl font-light hidden md:block">
              05 → 05
            </span>
          </div>
        </ScrollReveal>

        <ScrollReveal delay={0.1}>
          <p className="text-lg text-secondary max-w-3xl mb-12">
            Uma seleção de projetos que demonstram minha experiência em
            <span className="text-primary font-medium"> Fullstack</span>,
            <span className="text-accent font-medium"> Backend</span> e
            <span className="text-info font-medium"> SaaS</span>.
          </p>
        </ScrollReveal>

        {/* Featured project */}
        {projects.filter((p) => p.featured).map((project) => (
          <ScrollReveal key={project.title} delay={0.2}>
            <div className="mb-8 p-6 md:p-8 bg-gradient-to-br from-primary/10 via-primary/5 to-transparent rounded-2xl border border-primary/20 shadow-sm hover:shadow-md hover:bg-primary/5 transition-all duration-200">
              <div className="flex flex-col md:flex-row md:items-center gap-4 mb-4">
                <span className="inline-block px-3 py-1 text-xs font-medium bg-primary text-primary-foreground rounded-full">
                  ⭐ Destaque
                </span>
                <span className="text-xs text-muted-foreground">
                  {project.year}
                </span>
              </div>

              <h3 className="text-2xl md:text-3xl font-semibold text-foreground mb-3">
                {project.title}
              </h3>

              <p className="text-secondary mb-4">
                {project.description}
              </p>

              <div className="grid md:grid-cols-2 gap-4 mb-6">
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">
                    🎯 Desafio
                  </p>
                  <p className="text-sm text-secondary">{project.challenge}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">
                    💡 Solução
                  </p>
                  <p className="text-sm text-secondary">{project.solution}</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 mb-4">
                {project.tags.map((tag) => (
                  <Badge key={tag} variant="outline">{tag}</Badge>
                ))}
              </div>

              <div className="flex gap-3">
                <a
                  href={project.demoUrl}
                  className="px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors"
                >
                  Ver Demo
                </a>
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 border border-border text-foreground rounded-lg text-sm font-medium hover:bg-muted transition-colors"
                >
                  GitHub
                </a>
              </div>
            </div>
          </ScrollReveal>
        ))}

        {/* Other projects grid */}
        <div className="grid md:grid-cols-2 gap-6">
          {projects.filter((p) => !p.featured).map((project, index) => (
            <ScrollReveal key={project.title} delay={0.3 + index * 0.1}>
              <div className={`group rounded-2xl border shadow-sm hover:shadow-md hover:bg-opacity-80 transition-all duration-200 p-6 h-full flex flex-col ${categoryColors[project.category].bg} ${categoryColors[project.category].border}`}>
                <div className="flex items-center gap-3 mb-4">
                  <span
                    className={`text-xs uppercase tracking-wider font-medium px-2 py-0.5 rounded-full ${categoryColors[project.category].bg} ${categoryColors[project.category].text}`}
                  >
                    {project.category}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {project.year}
                  </span>
                </div>

                <h3 className={`text-xl font-medium transition-colors mb-3 ${categoryColors[project.category].text}`}>
                  {project.title}
                </h3>

                <p className="text-secondary text-sm leading-relaxed mb-4 flex-grow">
                  {project.description}
                </p>

                <div className="mb-4">
                  <ProjectTagBadge
                    tags={project.tags}
                    categoryColors={categoryColors[project.category]}
                  />
                </div>

                <div className="flex items-center gap-4 text-muted-foreground">
                  <a
                    href={project.demoUrl}
                    className={`text-sm transition-colors flex items-center gap-1 ${categoryColors[project.category].text}`}
                  >
                    Demo
                    <svg width="14" height="14" viewBox="0 0 20 20" fill="none" className="inline-block">
                      <path
                        d="M4 10H16M16 10L12 6M16 10L12 14"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </a>
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`text-sm transition-colors ${categoryColors[project.category].text}`}
                  >
                    GitHub
                  </a>
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>

        {/* More projects CTA */}
        <ScrollReveal delay={0.6}>
          <div className="mt-12 text-center">
            <p className="text-secondary mb-4">
              Quer ver mais projetos ou discutir algo similar?
            </p>
            <a
              href="https://github.com/7Cass"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 border-2 border-border text-foreground rounded-full hover:border-primary hover:text-primary transition-colors"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" />
              </svg>
              Ver todos no GitHub
            </a>
          </div>
        </ScrollReveal>
      </div>
    </section>
  )
}
