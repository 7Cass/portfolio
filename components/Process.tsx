"use client"

import { motion } from "framer-motion"
import { ScrollReveal } from "./animations/ScrollReveal"

interface ProcessStep {
  number: string
  title: string
  description: string
  icon: string
}

const processSteps: ProcessStep[] = [
  {
    number: "01",
    title: "Discovery",
    description: "Entendimento profundo do problema, objetivos do negócio e expectativas. Reuniões de alinhamento para definir escopo inicial.",
    icon: "🔍",
  },
  {
    number: "02",
    title: "Proposta",
    description: "Apresentação de solução técnica, cronograma detalhado, orçamento transparente e definição de marcos de entrega.",
    icon: "📋",
  },
  {
    number: "03",
    title: "Desenvolvimento",
    description: "Sprints ágeis com entregas parciais. Comunicação constante via Slack/WhatsApp e demonstrações semanais do progresso.",
    icon: "⚡",
  },
  {
    number: "04",
    title: "Review",
    description: "Sessões de feedback para ajustes e refinamentos. Testes automatizados e garantia de qualidade antes da entrega final.",
    icon: "🔧",
  },
  {
    number: "05",
    title: "Entrega",
    description: "Deploy em produção, documentação completa, treinamento da equipe e suporte pós-lançamento para garantir estabilidade.",
    icon: "🚀",
  },
]

export function Process() {
  return (
    <section id="process" className="py-32 px-6 md:px-12 lg:px-24 bg-muted/20">
      <div className="max-w-6xl mx-auto">
        <ScrollReveal>
          <div className="text-center mb-16">
            <p className="text-sm text-muted-foreground uppercase tracking-[0.3em] mb-4">
              Metodologia de Trabalho
            </p>
            <h2 className="text-4xl md:text-5xl font-semibold text-foreground">
              Como Vamos Trabalhar Juntos
            </h2>
            <p className="mt-6 text-lg text-secondary max-w-2xl mx-auto">
              Processo ágil e transparente com comunicação constante.
              Você sempre saberá o status do seu projeto.
            </p>
          </div>
        </ScrollReveal>

        {/* Process steps */}
        <div className="grid md:grid-cols-5 gap-4 md:gap-6">
          {processSteps.map((step, index) => (
            <ScrollReveal key={step.number} delay={index * 0.1}>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileHover={{ y: -4 }}
                transition={{ duration: 0.3 }}
                className="relative group"
              >
                {/* Connector line */}
                {index < processSteps.length - 1 && (
                  <div className="hidden md:block absolute top-8 left-full w-full h-0.5 bg-border -z-10" />
                )}

                {/* Step card */}
                <div className="bg-card p-6 rounded-2xl border border-border group-hover:border-primary/30 transition-all h-full">
                  {/* Icon */}
                  <div className="text-3xl mb-4">{step.icon}</div>

                  {/* Step number */}
                  <div className="text-xs font-medium text-primary mb-2">
                    {step.number}
                  </div>

                  {/* Title */}
                  <h3 className="text-lg font-semibold text-foreground mb-3">
                    {step.title}
                  </h3>

                  {/* Description */}
                  <p className="text-sm text-secondary leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </motion.div>
            </ScrollReveal>
          ))}
        </div>

        {/* Commitments */}
        <ScrollReveal delay={0.6}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            className="mt-16 grid md:grid-cols-3 gap-6"
          >
            {[
              {
                title: "Comunicação Transparente",
                description: "Atualizações semanais, relatórios de progresso e canal direto para dúvidas.",
              },
              {
                title: "Código de Qualidade",
                description: "Clean code, testes automatizados, documentação e boas práticas de desenvolvimento.",
              },
              {
                title: "Entrega no Prazo",
                description: "Cronograma realista com marcos definidos. Compromisso com os prazos acordados.",
              },
            ].map((commitment, i) => (
              <motion.div
                key={commitment.title}
                initial={{ opacity: 0, y: 20 }}
                whileHover={{ y: -2 }}
                transition={{ delay: 0.6 + i * 0.1 }}
                className="p-6 bg-card rounded-xl border border-border"
              >
                <h4 className="font-semibold text-foreground mb-2">
                  {commitment.title}
                </h4>
                <p className="text-sm text-secondary">
                  {commitment.description}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </ScrollReveal>

        {/* Tools */}
        <ScrollReveal delay={0.8}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            className="mt-12 p-6 bg-muted/50 rounded-2xl border border-border"
          >
            <p className="text-sm text-muted-foreground uppercase tracking-wider mb-4 text-center">
              Ferramentas de Comunicação e Gestão
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              {["Slack", "WhatsApp", "Notion", "GitHub", "Zoom", "Figma"].map((tool) => (
                <span
                  key={tool}
                  className="px-4 py-2 bg-background text-foreground rounded-lg text-sm font-medium border border-border"
                >
                  {tool}
                </span>
              ))}
            </div>
          </motion.div>
        </ScrollReveal>
      </div>
    </section>
  )
}
