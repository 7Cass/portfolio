"use client"

import { motion } from "framer-motion"
import { TextReveal } from "./animations/TextReveal"

interface HeroProps {
  className?: string
}

export function Hero({ className }: HeroProps) {
  return (
    <section
      className={`relative min-h-screen flex flex-col justify-center px-6 md:px-12 lg:px-24 bg-gradient-to-br from-primary/8 via-accent/5 to-transparent ${className || ""}`}
    >

      {/* Content */}
      <div className="max-w-6xl mx-auto w-full">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8 }}
          className="overflow-hidden"
        >
          <motion.div
            initial={{ y: 100 }}
            animate={{ y: 0 }}
            transition={{
              duration: 0.8,
              ease: [0.25, 0.4, 0.25, 1],
            }}
            className="flex items-center gap-3 mb-6"
          >
            <span className="px-2 py-0.5 bg-accent/10 text-accent rounded-full border border-accent/20 text-sm uppercase tracking-[0.3em] font-medium">
              Fullstack Developer & AI Enthusiast
            </span>
            {/* <motion.span
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 1.0, type: "spring", stiffness: 200 }}
              className="px-2 py-0.5 text-xs font-medium bg-primary/10 text-primary rounded-full border border-primary/20"
            >
              Disponível
            </motion.span> */}
          </motion.div>
        </motion.div>

        <h1 className="text-6xl md:text-6xl lg:text-8xl md:max-w-md lg:max-w-lg font-semibold text-foreground leading-[1.15] tracking-tight">
          <TextReveal delay={1} stagger={0.2}>
            João Pedro Arruda
          </TextReveal>
        </h1>

        {/* <h2 className="text-2xl md:text-4xl font-semibold text-primary mt-4">
          <TextReveal delay={0.6} stagger={0.2}>
            Desenvolvedor Fullstack
          </TextReveal>
        </h2> */}

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.8,
            delay: 1.3,
            ease: [0.25, 0.4, 0.25, 1],
          }}
          className="mt-8 max-w-2xl"
        >
          <p className="text-base md:text-lg text-secondary leading-relaxed">
            Transformo ideias em soluções web escaláveis. Com <span className="text-xl text-primary">5+ anos</span> de experiência,
            especializado em <span className="text-primary font-medium">Angular</span>,{" "}
            <span className="text-primary font-medium">NestJS</span> e <span className="text-primary font-medium">integrações com IA</span>.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{
            duration: 0.8,
            delay: 1.1,
          }}
          className="mt-10 flex flex-col sm:flex-row items-center gap-4"
        >
          <motion.a
            href="#projects"
            className="group relative px-8 py-3.5 bg-primary text-primary-foreground rounded-full overflow-hidden shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 transition-all w-full sm:w-auto text-center"
            whileHover={{ y: -2 }}
            transition={{ duration: 0.3, ease: [0.25, 0.4, 0.25, 1] }}
          >
            <span className="relative z-10 text-sm font-medium">Ver Projetos</span>
          </motion.a>

          <motion.a
            href="#contact"
            className="group px-8 py-3.5 border-2 border-primary text-primary rounded-full hover:bg-primary hover:text-primary-foreground transition-all w-full sm:w-auto text-center"
            whileHover={{ y: -2 }}
            transition={{ duration: 0.3, ease: [0.25, 0.4, 0.25, 1] }}
          >
            <span className="text-sm font-medium">Contato</span>
          </motion.a>
        </motion.div>
      </div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{
          duration: 0.8,
          delay: 1.4,
        }}
        className="absolute bottom-12 left-1/2 -translate-x-1/2"
      >
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="w-6 h-10 rounded-full border-2 border-border flex items-start justify-center p-2"
        >
          <motion.div
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="w-1 h-2 bg-muted-foreground rounded-full"
          />
        </motion.div>
      </motion.div>
    </section>
  )
}
