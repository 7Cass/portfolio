"use client"

import { motion } from "framer-motion"
import { ScrollReveal } from "./animations/ScrollReveal"
import { Badge } from "./Badge"

interface ExperienceItem {
  period: string
  title: string
  company: string
  type: string
  achievements: string[]
  technologies?: string[]
}

const experiences: ExperienceItem[] = [
  {
    period: "Fev 2025 - Presente",
    title: "Desenvolvedor Fullstack Pleno",
    company: "CIPA - Participações e Administração S/A",
    type: "Remota",
    achievements: [
      "Desenvolvimento de soluções fullstack com Angular e NestJS",
      "Implementação de funcionalidades com PostgreSQL e Redis",
      "Integrações com AWS S3 para armazenamento",
      "Processamento assíncrono com Queue Jobs",
    ],
    technologies: ["Angular", "NestJS", "PostgreSQL", "Redis", "AWS S3", "Queue Jobs"],
  },
  {
    period: "Dez 2021 - Fev 2025",
    title: "Desenvolvedor Fullstack Júnior",
    company: "CIPA - Participações e Administração S/A",
    type: "Presencial",
    achievements: [
      "Desenvolvimento de aplicações web com Angular e NestJS",
      "Gerenciamento de banco de dados PostgreSQL",
      "Implementação de integrações com AWS",
      "Automação com Cron Jobs e Queue Jobs",
    ],
    technologies: ["Angular", "NestJS", "PostgreSQL", "AWS", "Redis", "Cron Jobs"],
  },
  {
    period: "Jan 2021 - Set 2021",
    title: "Peer Coach",
    company: "Kenzie Academy Brasil",
    type: "Curitiba/PR",
    achievements: [
      "Mentoria de alunos em JavaScript, React e Python",
      "Suporte no desenvolvimento de projetos com Flask",
      "Orientação sobre versionamento com Git",
      "Gerenciamento de banco de dados PostgreSQL e MongoDB",
    ],
    technologies: ["JavaScript", "React", "Python", "Flask", "Git", "PostgreSQL", "MongoDB"],
  },
]

export function Experience() {
  return (
    <section id="experience" className="py-32 px-6 md:px-12 lg:px-24 bg-muted/30">
      <div className="max-w-6xl mx-auto">
        <ScrollReveal>
          <div className="flex items-end justify-between mb-16">
            <div>
              <p className="text-sm text-muted-foreground uppercase tracking-[0.3em] mb-4">
                Trajetória Profissional
              </p>
              <h2 className="text-4xl md:text-5xl font-semibold text-foreground">
                Minha Jornada
              </h2>
            </div>
            <span className="text-accent text-6xl font-light hidden md:block">
              05+
            </span>
          </div>
        </ScrollReveal>

        <ScrollReveal delay={0.2}>
          <p className="text-lg text-secondary max-w-3xl mb-16">
            Ao longo de mais de 5 anos, trabalhei em empresas de diferentes tamanhos e setores,
            sempre buscando entregar valor através de código limpo, arquitetura bem planejada
            e soluções escaláveis.
          </p>
        </ScrollReveal>

        {/* Timeline */}
        <div className="relative">
          {/* Vertical line */}
          <div className="absolute left-0 md:left-12 top-0 bottom-0 w-px bg-border" />

          {/* Experience items */}
          <div className="space-y-12 md:space-y-16">
            {experiences.map((exp, index) => (
              <ScrollReveal key={exp.period} delay={0.3 + index * 0.1}>
                <motion.div
                  className="group relative pl-8 md:pl-20 p-6 rounded-2xl border border-transparent"
                  whileHover={{
                    // borderColor: "rgba(var(--accent) / 0.5)",
                    // backgroundColor: "rgba(var(--card) / 0.8)",
                    // boxShadow: "0 10px 40px -10px rgba(var(--foreground) / 0.1)",
                    x: 10
                    // backdropFilter: "blur(8px)",
                  }}
                  transition={{ duration: 0.2, ease: [0.25, 0.4, 0.25, 1] }}
                >
                  {/* Timeline dot */}
                  <motion.div
                    className="absolute left-4 md:left-12 top-8 w-4 h-4 rounded-full bg-primary border-4 border-background -translate-x-[7px] z-10"
                    whileHover={{ scale: 1.25, backgroundColor: "rgb(var(--accent))" }}
                    transition={{ duration: 0.2 }}
                  />

                  {/* Period badge */}
                  <div className="mb-3">
                    <span className="inline-block px-3 py-1 text-xs font-medium bg-primary/10 text-primary rounded-full border border-primary/20">
                      {exp.period}
                    </span>
                  </div>

                  {/* Title and company */}
                  <motion.h3
                    className="text-xl md:text-2xl font-semibold text-foreground mb-1"
                    whileHover={{ color: "rgb(var(--primary))" }}
                    transition={{ duration: 0.2 }}
                  >
                    {exp.title}
                  </motion.h3>
                  <div className="flex flex-wrap items-center gap-2 mb-4">
                    <p className="text-base text-primary font-medium">
                      {exp.company}
                    </p>
                    {exp.type && (
                      <>
                        <span className="text-muted-foreground">•</span>
                        <span className="text-sm text-secondary">{exp.type}</span>
                      </>
                    )}
                  </div>

                  {/* Achievements */}
                  <ul className="space-y-2 mb-4">
                    {exp.achievements.map((achievement) => (
                      <li
                        key={achievement}
                        className="flex items-start gap-3 text-secondary text-sm md:text-base"
                      >
                        <span className="text-accent mt-1">•</span>
                        <span>{achievement}</span>
                      </li>
                    ))}
                  </ul>

                  {/* Technologies */}
                  {exp.technologies && (
                    <div className="flex flex-wrap gap-2">
                      {exp.technologies.map((tech) => (
                        <Badge key={tech} variant="outline">{tech}</Badge>
                      ))}
                    </div>
                  )}
                </motion.div>
              </ScrollReveal>
            ))}
          </div>
        </div>

      </div>
    </section>
  )
}
