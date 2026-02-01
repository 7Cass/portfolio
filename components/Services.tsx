"use client"

import { ScrollReveal } from "./animations/ScrollReveal"
import { Badge } from "./Badge"

interface Service {
  icon: string
  title: string
  description: string
  technologies: string[]
}

const services: Service[] = [
  {
    icon: "🤖",
    title: "IA & Automação",
    description: "Chatbots inteligentes, agentes autônomos e sistemas RAG para automatizar processos de negócio.",
    technologies: ["Integrações com IA", "RAG Systems", "Vector DB", "Agentes Autônomos"],
  },
  {
    icon: "🌐",
    title: "Web Apps",
    description: "Aplicações web completas e escaláveis, desde a concepção até o deploy, com foco em performance e UX.",
    technologies: ["Angular", "React", "Next.js", "TypeScript", "Tailwind"],
  },
  {
    icon: "⚙️",
    title: "APIs & Backends",
    description: "Sistemas robustos, documentados e escaláveis com arquitetura de microsserviços ou monólitos modulares.",
    technologies: ["NestJS", "Express", "PostgreSQL", "MongoDB", "Redis"],
  },
  {
    icon: "🛒",
    title: "E-commerce",
    description: "Lojas virtuais completas com integração de pagamentos, gestão de estoque e pedidos em tempo real.",
    technologies: ["Shopify", "Stripe", "Mercado Pago", "Custom Next.js"],
  },
  {
    icon: "📊",
    title: "Dashboards & Analytics",
    description: "Painéis interativos para visualização de dados em tempo real com gráficos e métricas de negócio.",
    technologies: ["Chart.js", "Recharts", "WebSockets", "PostgreSQL"],
  },
  {
    icon: "🔍",
    title: "Consultoria & Code Review",
    description: "Análise técnica de arquitetura, refatoração de código, otimização de performance e auditoria de segurança.",
    technologies: ["Auditoria", "Refatoração", "Best Practices", "Mentoria"],
  },
]

export function Services() {
  return (
    <section id="services" className="py-32 px-6 md:px-12 lg:px-24 bg-muted/20 relative">
      {/* Background pattern - dots */}
      <div className="absolute inset-0 opacity-[0.03]" style={{
        backgroundImage: `radial-gradient(circle, currentColor 1px, transparent 1px)`,
        backgroundSize: '24px 24px'
      }} />

      <div className="max-w-6xl mx-auto relative z-10">
        <ScrollReveal>
          <div className="text-center mb-16">
            <p className="text-sm text-muted-foreground uppercase tracking-[0.3em] mb-4">
              Especialidades
            </p>
            <h2 className="text-4xl md:text-5xl font-semibold text-foreground">
              Serviços
            </h2>
            <p className="mt-6 text-lg text-secondary max-w-2xl mx-auto">
              Especializado em transformar ideias em produtos digitais escaláveis,
              com foco em soluções de IA e integrações inteligentes.
            </p>
          </div>
        </ScrollReveal>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((service, index) => (
            <ScrollReveal key={service.title} delay={index * 0.08}>
              <div className="group relative p-6 rounded-2xl border border-border bg-card shadow-sm hover:shadow-md hover:border-primary/30 hover:bg-muted/30 transition-all duration-200 ease-out h-full flex flex-col">
                {/* Title & Icon */}
                <div className="flex items-start gap-3 mb-3">
                  <span className="text-2xl">{service.icon}</span>
                  <h3 className="text-lg font-semibold text-foreground group-hover:text-primary transition-colors">
                    {service.title}
                  </h3>
                </div>

                {/* Description */}
                <p className="text-secondary text-sm leading-relaxed mb-4 flex-grow">
                  {service.description}
                </p>

                {/* Technologies com Badge component */}
                <div className="flex flex-wrap gap-2">
                  {service.technologies.map((tech) => (
                    <Badge key={tech} variant="outline">{tech}</Badge>
                  ))}
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>

        {/* CTA */}
        <ScrollReveal delay={0.6}>
          <div className="mt-12 text-center">
            <p className="text-secondary mb-4">
              Quer discutir um projeto ou precisa de mais informações?
            </p>
            <a
              href="#contact"
              className="inline-flex items-center gap-2 px-6 py-3 border-2 border-border text-foreground rounded-full hover:border-primary hover:text-primary transition-all duration-200"
            >
              Entre em contato
            </a>
          </div>
        </ScrollReveal>
      </div>
    </section>
  )
}
