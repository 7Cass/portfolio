"use client"

import { motion } from "framer-motion"
import { copy, type Locale } from "@/data/site"
import { fadeUp, stagger, viewport } from "@/lib/motion"
import { UnfoldText } from "@/components/kinetic/UnfoldText"
import { SectionLabel } from "@/components/ui/SectionLabel"

/**
 * O manifesto se desdobra palavra a palavra com a rolagem (ver
 * `UnfoldText`); embaixo, a biografia curta e uma ficha.
 */
export function About({ locale }: { locale: Locale }) {
  const t = copy[locale].about

  return (
    <section id="sobre" className="scroll-mt-16 px-5 py-28 md:px-10 md:py-44">
      <SectionLabel index="01">{t.label}</SectionLabel>

      <UnfoldText
        highlight={t.highlight}
        className="mt-14 max-w-[24ch] text-statement tracking-[-0.025em] md:mt-24"
      >
        {t.manifesto}
      </UnfoldText>

      <div className="mt-20 grid grid-cols-12 gap-x-6 gap-y-12 md:mt-32">
        <motion.dl
          variants={stagger(0.08)}
          initial="hidden"
          whileInView="visible"
          viewport={viewport}
          className="col-span-12 grid grid-cols-2 gap-x-6 gap-y-8 md:col-span-5 lg:col-span-4"
        >
          {t.facts.map(([term, value]) => (
            <motion.div key={term} variants={fadeUp} className="border-t border-rule pt-4">
              <dt className="font-mono text-micro uppercase tracking-[0.14em] text-ink-faint">{term}</dt>
              <dd className="mt-2 text-small text-ink">{value}</dd>
            </motion.div>
          ))}
        </motion.dl>

        <motion.p
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={viewport}
          className="col-span-12 max-w-[56ch] text-lead text-pretty text-ink-soft md:col-span-6 md:col-start-7"
        >
          {t.bio}
        </motion.p>
      </div>
    </section>
  )
}
