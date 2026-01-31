"use client"

import { motion } from "framer-motion"
import { ScrollReveal } from "./animations/ScrollReveal"

const projects = [
  {
    title: "API Gateway Microservices",
    category: "Backend",
    description: "Gateway de APIs com autenticação, rate limiting e roteamento inteligente.",
    tags: ["Node.js", "Redis", "Docker", "Kubernetes"],
    year: "2024",
  },
  {
    title: "Dashboard Analytics",
    category: "Fullstack",
    description: "Dashboard completo para visualização de métricas em tempo real com WebSockets.",
    tags: ["Next.js", "PostgreSQL", "Chart.js", "Tailwind"],
    year: "2024",
  },
  {
    title: "E-commerce Platform",
    category: "Fullstack",
    description: "Plataforma de e-commerce escalável com integração de pagamentos e estoque.",
    tags: ["React", "Node.js", "MongoDB", "Stripe"],
    year: "2023",
  },
]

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
          <div className="flex items-end justify-between mb-16">
            <div>
              <p className="text-sm text-muted-foreground uppercase tracking-[0.3em] mb-4">
                Trabalhos Selecionados
              </p>
              <h2 className="text-4xl md:text-5xl font-semibold text-foreground">
                Projetos
              </h2>
            </div>
            <span className="text-accent text-6xl font-light">
              03
            </span>
          </div>
        </ScrollReveal>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project, index) => (
            <ScrollReveal key={project.title} delay={index * 0.1}>
              <motion.a
                href="#"
                className="group block bg-card rounded-2xl border border-border shadow-md hover:shadow-lg hover:-translate-y-1 transition-all p-6"
                initial={{ opacity: 0 }}
                whileHover={{ y: -4 }}
                transition={{ duration: 0.3, ease: [0.25, 0.4, 0.25, 1] }}
              >
                <div className="flex items-center gap-3 mb-4">
                  <span className="text-xs text-accent uppercase tracking-wider font-medium">
                    {project.category}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {project.year}
                  </span>
                </div>

                <h3 className="text-xl font-medium text-foreground group-hover:text-primary transition-colors mb-3">
                  {project.title}
                </h3>

                <p className="text-secondary text-sm leading-relaxed mb-4">
                  {project.description}
                </p>

                <div className="flex flex-wrap gap-2">
                  {project.tags.map((tag) => (
                    <span
                      key={tag}
                      className="text-xs px-3 py-1 bg-primary/10 text-primary rounded-full border border-primary/20"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="mt-4 flex items-center gap-2 text-muted-foreground group-hover:text-primary transition-colors">
                  <span className="text-sm">Ver projeto</span>
                  <motion.svg
                    width="16"
                    height="16"
                    viewBox="0 0 20 20"
                    fill="none"
                    className="group-hover:translate-x-1 transition-transform"
                  >
                    <path
                      d="M4 10H16M16 10L12 6M16 10L12 14"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </motion.svg>
                </div>
              </motion.a>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  )
}
