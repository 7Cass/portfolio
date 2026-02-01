"use client"

import { ScrollReveal } from "./animations/ScrollReveal"

export function About() {
  const frontendSkills = [
    "Angular",
    "React",
    "Next.js",
    "TypeScript",
    "Tailwind CSS",
  ]

  const backendSkills = [
    "NestJS",
    "Express",
    "PostgreSQL",
    "MongoDB",
    "Redis",
    "AWS",
  ]

  const otherSkills = [
    { name: "Clean Code", level: "Avançado" },
    { name: "Clean Architecture", level: "Avançado" },
    { name: "Integrações com IA", level: "Intermediário" },
    { name: "CI/CD", level: "Intermediário" },
  ]

  const integrations = [
    "Stripe (pagamentos)",
    "AWS (S3, Lambda, EC2)",
    "GitHub Actions",
    "Queue Jobs",
    "Webhooks / APIs externas",
  ]

  return (
    <section id="about" className="py-32 px-6 md:px-12 lg:px-24 bg-muted/30">
      <div className="max-w-6xl mx-auto">
        <ScrollReveal>
          <p className="text-sm text-muted-foreground uppercase tracking-[0.3em] mb-4">
            Sobre
          </p>
        </ScrollReveal>
        <ScrollReveal delay={0.1}>
          <h2 className="text-4xl md:text-5xl font-semibold text-foreground mb-6">
            Desenvolvedor Fullstack
          </h2>
        </ScrollReveal>
        <ScrollReveal delay={0.2}>
          <p className="text-lg text-secondary max-w-3xl leading-relaxed">
            Com mais de 5 anos de experiência, desenvolvi expertise tanto no frontend
            quanto no backend, com foco especial em soluções escaláveis.
            Acredito em código limpo, arquitetura bem planejada e entrega contínua de valor.
          </p>
        </ScrollReveal>

        {/* Skills Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mt-12">
          {/* Frontend */}
          <ScrollReveal delay={0.3}>
            <div className="bg-card p-5 rounded-xl border border-border hover:-translate-y-0.5 transition-transform duration-200">
              <h3 className="text-sm font-semibold text-primary mb-4 flex items-center gap-2">
                <span className="text-lg">⚛️</span>
                Frontend
              </h3>
              <ul className="space-y-2">
                {frontendSkills.map((skill) => (
                  <li key={skill} className="text-sm text-secondary">
                    • {skill}
                  </li>
                ))}
              </ul>
            </div>
          </ScrollReveal>

          {/* Backend */}
          <ScrollReveal delay={0.35}>
            <div className="bg-card p-5 rounded-xl border border-border hover:-translate-y-0.5 transition-transform duration-200">
              <h3 className="text-sm font-semibold text-accent mb-4 flex items-center gap-2">
                <span className="text-lg">⚙️</span>
                Backend
              </h3>
              <ul className="space-y-2">
                {backendSkills.map((skill) => (
                  <li key={skill} className="text-sm text-secondary">
                    • {skill}
                  </li>
                ))}
              </ul>
            </div>
          </ScrollReveal>

          {/* Other Skills */}
          <ScrollReveal delay={0.4}>
            <div className="bg-primary/5 p-5 rounded-xl border border-primary/20 relative overflow-hidden hover:-translate-y-0.5 transition-transform duration-200">
              <div className="absolute top-0 right-0 px-2 py-0.5 bg-primary text-primary-foreground text-xs font-medium rounded-bl-lg">
                Destaque
              </div>
              <h3 className="text-sm font-semibold text-primary mb-4 flex items-center gap-2">
                <span className="text-lg">🚀</span>
                Práticas
              </h3>
              <ul className="space-y-2">
                {otherSkills.map((skill) => (
                  <li key={skill.name} className="flex justify-between items-center text-sm">
                    <span className="text-secondary">{skill.name}</span>
                    <span className="text-xs text-primary font-medium">
                      {skill.level}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </ScrollReveal>

          {/* Integrations */}
          <ScrollReveal delay={0.45}>
            <div className="bg-card p-5 rounded-xl border border-border hover:-translate-y-0.5 transition-transform duration-200">
              <h3 className="text-sm font-semibold text-info mb-4 flex items-center gap-2">
                <span className="text-lg">🔗</span>
                Integrações
              </h3>
              <ul className="space-y-2">
                {integrations.map((integration) => (
                  <li key={integration} className="text-sm text-secondary">
                    • {integration}
                  </li>
                ))}
              </ul>
            </div>
          </ScrollReveal>
        </div>

        {/* How I Work */}
        <ScrollReveal delay={0.6}>
          <div className="mt-12 p-6 md:p-8 bg-card rounded-2xl border border-border">
            <h3 className="text-lg font-semibold text-foreground mb-4">
              Como Eu Trabalho
            </h3>
            <div className="grid md:grid-cols-3 gap-6">
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">
                  Metodologia
                </p>
                <p className="text-sm text-secondary">
                  Desenvolvimento ágil com sprints semanais, demonstrações frequentes
                  e ajustes baseados em feedback contínuo.
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">
                  Comunicação
                </p>
                <p className="text-sm text-secondary">
                  Canais diretos para dúvidas, relatórios de progresso
                  e transparência total sobre o status do projeto.
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">
                  Entrega
                </p>
                <p className="text-sm text-secondary">
                  Código limpo, testado e documentado. Deploy em produção com suporte
                  pós-lançamento para garantir estabilidade.
                </p>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  )
}
