"use client"

import { motion } from "framer-motion"
import { copy, journey, type Locale } from "@/data/site"
import { fadeUp, stagger, viewport } from "@/lib/motion"
import { SectionLabel } from "@/components/ui/SectionLabel"

/**
 * Trajetória como tabela de jornal: período, cargo, o que foi feito. Sem
 * linha do tempo desenhada — três entradas não pedem trilho.
 */
export function Journey({ locale }: { locale: Locale }) {
  const t = copy[locale].journey

  return (
    <section id="trajetoria" className="scroll-mt-16 px-5 py-28 md:px-10 md:py-44">
      <SectionLabel index="04">{t.label}</SectionLabel>

      <h2 className="vf mt-14 font-display text-section tracking-[-0.03em] wdth-88 wght-560 md:mt-24">
        {t.title}
      </h2>

      <motion.ol
        role="list"
        variants={stagger(0.1)}
        initial="hidden"
        whileInView="visible"
        viewport={viewport}
        className="mt-14 border-t border-ink md:mt-20"
      >
        {journey.map((job) => {
          const current = job.period.trim().endsWith("—")
          return (
            <motion.li
              key={`${job.company}-${job.period}`}
              variants={fadeUp}
              className="group grid grid-cols-12 gap-x-6 gap-y-4 border-b border-rule py-10 md:py-12"
            >
              <p className="col-span-12 flex items-center gap-3 font-mono text-micro uppercase tracking-[0.14em] tabular-nums md:col-span-3">
                {current && <span aria-hidden="true" className="block h-2 w-2 bg-signal" />}
                <span>
                  {job.period}
                  {current && <span className="text-signal-text">{t.now}</span>}
                </span>
              </p>

              <div className="col-span-12 md:col-span-4">
                <h3 className="vf font-display text-[clamp(1.5rem,1.1rem+1vw,2.1rem)] leading-tight tracking-[-0.015em] wght-500 group-hover:wdth-112 group-hover:wght-700">
                  {job.role[locale]}
                </h3>
                <p className="mt-2 font-mono text-micro uppercase tracking-[0.12em] text-ink-faint">
                  {job.company} · {job.mode[locale]}
                </p>
              </div>

              <div className="col-span-12 md:col-span-5">
                <p className="text-pretty text-ink-soft">{job.body[locale]}</p>
                <p className="mt-5 font-mono text-micro text-ink-faint">{job.stack.join("  ·  ")}</p>
              </div>
            </motion.li>
          )
        })}
      </motion.ol>
    </section>
  )
}
