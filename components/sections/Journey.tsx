"use client"

import { motion } from "framer-motion"
import { copy, journey, type Locale } from "@/data/site"
import { fadeUp, stagger, viewport } from "@/lib/motion"
import { SectionLabel } from "@/components/ui/SectionLabel"

/**
 * Trajetória em três linhas: quando, o quê, onde. A descrição de cada cargo
 * saiu — o cargo e a progressão dizem o bastante, e o detalhe cabe numa
 * conversa. No hover o cargo alarga no eixo de largura, como o resto do site.
 */
export function Journey({ locale }: { locale: Locale }) {
  const t = copy[locale].journey

  return (
    <section id="trajetoria" className="scroll-mt-16 px-5 py-28 md:px-10 md:py-44">
      <SectionLabel index="03">{t.label}</SectionLabel>

      <motion.ol
        role="list"
        variants={stagger(0.1)}
        initial="hidden"
        whileInView="visible"
        viewport={viewport}
        className="mt-14 border-t border-ink md:mt-24"
      >
        {journey.map((job) => {
          const current = job.period.trim().endsWith("—")
          return (
            <motion.li
              key={`${job.company}-${job.period}`}
              variants={fadeUp}
              className="group grid grid-cols-12 items-baseline gap-x-6 gap-y-2 border-b border-rule py-7 md:py-9"
            >
              <p className="col-span-12 flex items-center gap-3 font-mono text-micro uppercase tracking-[0.14em] tabular-nums md:col-span-3">
                {current && <span aria-hidden="true" className="block h-2 w-2 bg-signal" />}
                <span>
                  {job.period}
                  {current && <span className="text-signal-text">{t.now}</span>}
                </span>
              </p>

              <h3 className="vf col-span-12 font-display text-[clamp(1.6rem,1rem+1.8vw,3rem)] leading-tight tracking-[-0.02em] wght-500 group-hover:wdth-118 group-hover:wght-760 md:col-span-6">
                {job.role[locale]}
              </h3>

              <p className="col-span-12 font-mono text-micro uppercase tracking-[0.12em] text-ink-faint md:col-span-3 md:text-right">
                {job.company}
              </p>
            </motion.li>
          )
        })}
      </motion.ol>
    </section>
  )
}
