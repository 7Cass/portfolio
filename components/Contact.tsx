"use client"

import { motion } from "framer-motion"
import { ScrollReveal } from "./animations/ScrollReveal"

export function Contact() {
  return (
    <section id="contact" className="py-32 px-6 md:px-12 lg:px-24 bg-gradient-to-br from-primary/10 via-accent/5 to-transparent">
      <div className="max-w-6xl mx-auto">
        <ScrollReveal>
          <div className="text-center max-w-2xl mx-auto">
            <p className="text-sm text-muted-foreground uppercase tracking-[0.3em] mb-4">
              Contato
            </p>
            <h2 className="text-4xl md:text-5xl lg:text-6xl font-semibold text-foreground">
              Vamos criar algo juntos?
            </h2>
            <p className="mt-6 text-lg text-secondary">
              Estou sempre aberto a novos projetos e colaborações.
              Entre em contato e vamos conversar.
            </p>
          </div>
        </ScrollReveal>

        <ScrollReveal delay={0.2}>
          <motion.div
            className="mt-12 flex flex-col sm:flex-row items-center justify-center gap-4"
            initial={{ opacity: 0 }}
            whileHover={{ y: -2 }}
            transition={{ duration: 0.3 }}
          >
            <a
              href="mailto:hello@example.com"
              className="text-2xl md:text-3xl font-medium text-foreground hover:text-primary transition-colors"
            >
              hello@example.com
            </a>
          </motion.div>
        </ScrollReveal>

        <ScrollReveal delay={0.3}>
          <div className="mt-16 flex items-center justify-center gap-4">
            {[
              { name: "GitHub", href: "https://github.com", icon: "GH" },
              { name: "LinkedIn", href: "https://linkedin.com", icon: "IN" },
              { name: "Twitter", href: "https://twitter.com", icon: "TW" },
            ].map((link, index) => (
              <motion.a
                key={link.name}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 + index * 0.1 }}
                className="group px-6 py-3 bg-card rounded-xl border border-border shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all"
              >
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-muted-foreground group-hover:text-primary transition-colors">
                    {link.icon}
                  </span>
                  <span className="text-sm text-muted-foreground group-hover:text-foreground transition-colors">
                    {link.name}
                  </span>
                </div>
              </motion.a>
            ))}
          </div>
        </ScrollReveal>

        {/* Footer */}
        <ScrollReveal delay={0.5}>
          <div className="mt-24 pt-8 border-t border-border text-center">
            <p className="text-sm text-muted-foreground">
              © 2024 João Pedro Arruda. Design & Código.
            </p>
          </div>
        </ScrollReveal>
      </div>
    </section>
  )
}
