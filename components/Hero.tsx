"use client"

import { motion } from "framer-motion"
import { TextReveal } from "./animations/TextReveal"

interface HeroProps {
  className?: string
}

export function Hero({ className }: HeroProps) {
  return (
    <section
      className={`relative min-h-screen flex flex-col justify-center px-6 md:px-12 lg:px-24 ${className || ""}`}
    >
      {/* Content */}
      <div className="max-w-6xl mx-auto w-full">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8 }}
          className="overflow-hidden"
        >
          <motion.p
            initial={{ y: 100 }}
            animate={{ y: 0 }}
            transition={{
              duration: 0.8,
              ease: [0.25, 0.4, 0.25, 1],
            }}
            className="text-accent text-sm md:text-base uppercase tracking-[0.3em] mb-6 font-medium"
          >
            Fullstack Developer
          </motion.p>
        </motion.div>

        <h1 className="text-5xl md:text-7xl lg:text-8xl font-semibold text-foreground leading-[1.1] tracking-tight">
          <TextReveal delay={0.3} stagger={0.05}>
            João Pedro
          </TextReveal>
          <TextReveal delay={0.5} stagger={0.05} className="text-muted-foreground/60">
            Arruda
          </TextReveal>
        </h1>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.8,
            delay: 0.8,
            ease: [0.25, 0.4, 0.25, 1],
          }}
          className="mt-12 flex items-baseline gap-3"
        >
          <span className="text-6xl md:text-7xl font-light text-accent">
            5+
          </span>
          <span className="text-xl text-secondary">
            anos construindo soluções digitais
          </span>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.8,
            delay: 1.1,
            ease: [0.25, 0.4, 0.25, 1],
          }}
          className="mt-8 max-w-xl"
        >
          <p className="text-lg md:text-xl text-secondary leading-relaxed">
            Desenvolvedor Fullstack Pleno focado em criar aplicações
            escaláveis, performáticas e com excelente experiência do usuário.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{
            duration: 0.8,
            delay: 1.4,
          }}
          className="mt-12 flex items-center gap-6"
        >
          <motion.a
            href="#projects"
            className="group relative px-8 py-4 bg-primary text-primary-foreground rounded-full overflow-hidden shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-0.5 transition-all"
            whileHover={{ y: -2 }}
            transition={{ duration: 0.3, ease: [0.25, 0.4, 0.25, 1] }}
          >
            <span className="relative z-10 text-sm font-medium">Ver projetos</span>
            <motion.div
              className="absolute inset-0 bg-primary/80"
              initial={{ y: "100%" }}
              whileHover={{ y: 0 }}
              transition={{ duration: 0.3, ease: [0.25, 0.4, 0.25, 1] }}
            />
          </motion.a>

          <a
            href="#contact"
            className="text-sm font-medium text-secondary hover:text-foreground transition-colors"
          >
            Entre em contato
          </a>
        </motion.div>
      </div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{
          duration: 0.8,
          delay: 1.7,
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
