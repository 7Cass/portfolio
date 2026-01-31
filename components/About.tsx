"use client"

import { motion } from "framer-motion"
import { ScrollReveal } from "./animations/ScrollReveal"

export function About() {
  const skills = [
    "React / Next.js",
    "Node.js / Express",
    "TypeScript",
    "PostgreSQL / MongoDB",
    "Docker / AWS",
    "CI/CD & Testing",
  ]

  return (
    <section id="about" className="py-32 px-6 md:px-12 lg:px-24 bg-muted/30">
      <div className="max-w-6xl mx-auto">
        <div className="grid md:grid-cols-2 gap-16 md:gap-24">
          {/* Left Column */}
          <div>
            <ScrollReveal>
              <p className="text-sm text-muted-foreground uppercase tracking-[0.3em] mb-4">
                Sobre
              </p>
            </ScrollReveal>
            <ScrollReveal delay={0.1}>
              <h2 className="text-4xl md:text-5xl font-semibold text-foreground">
                Desenvolvedor Fullstack com foco em soluções completas
              </h2>
            </ScrollReveal>
            <ScrollReveal delay={0.2}>
              <p className="mt-8 text-lg text-secondary leading-relaxed">
                Com mais de 5 anos de experiência, desenvolvi expertise tanto
                no frontend quanto no backend, criando aplicações escaláveis
                e mantíveis que resolvem problemas reais.
              </p>
            </ScrollReveal>
            <ScrollReveal delay={0.3}>
              <p className="mt-6 text-lg text-secondary leading-relaxed">
                Atuo como Fullstack Pleno, trabalhando com as tecnologias
                mais modernas do mercado. Acredito em código limpo,
                arquitetura bem planejada e entrega contínua de valor.
              </p>
            </ScrollReveal>
          </div>

          {/* Right Column */}
          <div>
            <ScrollReveal delay={0.4}>
              <h3 className="text-sm text-muted-foreground uppercase tracking-[0.3em] mb-8">
                Stack Tecnológico
              </h3>
            </ScrollReveal>
            <div className="space-y-4">
              {skills.map((skill, index) => (
                <ScrollReveal key={skill} delay={0.4 + index * 0.05}>
                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    whileHover={{ x: 8 }}
                    transition={{ duration: 0.2 }}
                    className="flex items-center gap-4 py-3 border-b border-border group cursor-default"
                  >
                    <span className="text-accent font-medium w-6">
                      0{index + 1}
                    </span>
                    <span className="text-foreground group-hover:text-primary transition-colors">
                      {skill}
                    </span>
                  </motion.div>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
