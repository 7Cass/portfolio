"use client"

import { motion } from "framer-motion"
import { copy, services, type Locale } from "@/data/site"
import { fadeUp, stagger, viewport } from "@/lib/motion"
import { SectionLabel } from "@/components/ui/SectionLabel"

/**
 * Três frentes, três colunas. O numeral é a peça: largo e finíssimo em
 * repouso, ele ganha peso inteiro no hover — o mesmo eixo que move o resto
 * do site, aqui no detalhe.
 */
export function Services({ locale }: { locale: Locale }) {
  const t = copy[locale].services

  return (
    <section id="servicos" className="scroll-mt-16 px-5 py-28 md:px-10 md:py-44">
      <SectionLabel index="03">{t.label}</SectionLabel>

      <h2 className="vf mt-14 font-display text-section tracking-[-0.03em] wdth-88 wght-560 md:mt-24">
        {t.title}
      </h2>

      <motion.ol
        role="list"
        variants={stagger(0.1)}
        initial="hidden"
        whileInView="visible"
        viewport={viewport}
        className="mt-14 grid gap-x-6 gap-y-14 md:mt-20 md:grid-cols-3"
      >
        {services.map((service, index) => (
          <motion.li key={service.title.pt} variants={fadeUp} className="group border-t border-ink pt-6">
            <span
              aria-hidden="true"
              className="vf block font-display text-[clamp(4.5rem,3rem+5vw,9rem)] leading-[0.8] tabular-nums wdth-150 wght-140 group-hover:wght-900"
            >
              {String(index + 1).padStart(2, "0")}
            </span>
            <h3 className="mt-8 font-display text-[clamp(1.5rem,1.1rem+1vw,2.1rem)] leading-tight tracking-[-0.015em]">
              {service.title[locale]}
            </h3>
            <p className="mt-4 max-w-[40ch] text-pretty text-ink-soft">{service.body[locale]}</p>
            <p className="mt-6 font-mono text-micro uppercase tracking-[0.12em] text-ink-faint">
              {service.tags.join(" / ")}
            </p>
          </motion.li>
        ))}
      </motion.ol>
    </section>
  )
}
