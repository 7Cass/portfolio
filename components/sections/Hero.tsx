"use client"

import { motion } from "framer-motion"
import { copy, type Locale } from "@/data/site"
import { EASE } from "@/lib/motion"
import { HeroSurface } from "@/components/field/HeroSurface"
import { TypeField } from "@/components/kinetic/TypeField"

const enter = (delay: number) => ({
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 1, ease: EASE, delay },
})

/**
 * O nome, do tamanho da tela, sobre uma superfície que responde à mão.
 *
 * Duas camadas, uma assinatura: o nome incha na direção do cursor (ver
 * `TypeField`) e, atrás dele, a malha de ladrilhos ondula com o mesmo gesto
 * (ver `components/field`). O nome manda; a malha é textura e só acende onde
 * a mão passa. Nada mais na primeira tela além de três etiquetas: quem é,
 * se está livre, e para onde ir.
 */
export function Hero({ locale }: { locale: Locale }) {
  const t = copy[locale].hero

  return (
    <section
      id="topo"
      className="relative isolate flex min-h-[100svh] flex-col overflow-hidden px-5 pt-24 pb-6 md:px-10 md:pt-28 md:pb-8"
    >
      <HeroSurface className="-z-10" />

      {/* Duas composições, uma escondida por CSS: no celular "JOÃO PEDRO"
          numa linha só sai pequeno demais. Trocar por media query em JS
          faria a composição pular depois da hidratação. A escondida está em
          display:none — fora da árvore de acessibilidade e com o loop
          parado, porque o observer nunca a vê na tela. */}
      <TypeField
        as="h1"
        lines={t.nameLines}
        label={`João Pedro Arruda — ${t.role}`}
        immediate
        delay={0.15}
        className="my-auto hidden py-10 sm:block"
      />
      <TypeField
        as="h1"
        lines={t.nameLinesNarrow}
        label={`João Pedro Arruda — ${t.role}`}
        immediate
        delay={0.15}
        className="my-auto py-10 sm:hidden"
      />

      <div className="grid grid-cols-12 items-end gap-x-6 gap-y-5 font-mono text-micro uppercase tracking-[0.14em]">
        <motion.p {...enter(0.9)} className="col-span-12 flex items-center gap-3 sm:col-span-5">
          <span className="h-px w-8 bg-ink" aria-hidden="true" />
          {t.role}
        </motion.p>

        <motion.p {...enter(1)} className="col-span-8 flex items-center gap-3 sm:col-span-4">
          <span className="relative flex h-2 w-2" aria-hidden="true">
            <span className="absolute inset-0 animate-[pulse-ring_2s_var(--ease-out-expo)_infinite] bg-signal" />
            <span className="relative h-2 w-2 bg-signal" />
          </span>
          {t.available}
        </motion.p>

        <motion.a
          {...enter(1.1)}
          href="#sobre"
          className="group col-span-4 flex items-center justify-end gap-3 sm:col-span-3"
        >
          {t.scroll}
          {/* A seta desce num trilho curto e volta: indica sem gritar. */}
          <span className="relative block h-6 w-px overflow-hidden bg-rule" aria-hidden="true">
            <span className="absolute inset-x-0 top-0 h-1/2 animate-[scroll-cue_1.8s_var(--ease-out-expo)_infinite] bg-ink" />
          </span>
        </motion.a>
      </div>
    </section>
  )
}
