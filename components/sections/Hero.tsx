"use client"

import { motion } from "framer-motion"
import { copy, type Locale } from "@/data/site"
import { EASE } from "@/lib/motion"
import { useFinePointer } from "@/lib/pointer"
import { TypeField } from "@/components/kinetic/TypeField"

const enter = (delay: number) => ({
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 1, ease: EASE, delay },
})

/**
 * O nome, do tamanho da tela.
 *
 * Não há imagem, cena nem fundo animado: a peça é o próprio nome, e ele
 * responde à mão (ver `TypeField`). Cada linha ocupa a largura inteira, então
 * "ARRUDA" sai maior que "JOÃO PEDRO" — é a composição de cartaz que a
 * medida por linha dá de graça.
 */
export function Hero({ locale }: { locale: Locale }) {
  const t = copy[locale].hero
  const fine = useFinePointer()

  return (
    <section
      id="topo"
      className="relative flex min-h-[100svh] flex-col justify-between px-5 pt-24 pb-6 md:px-10 md:pt-28 md:pb-8"
    >
      <div className="flex items-start justify-between gap-6 font-mono text-micro uppercase tracking-[0.14em] text-ink-faint">
        <motion.p {...enter(0.5)}>{t.edition}</motion.p>
        <motion.p {...enter(0.6)} className="hidden tabular-nums md:block" aria-hidden="true">
          23°33′S — 46°38′W
        </motion.p>
        {/* A dica só existe onde ela é verdade: com mouse. No toque o nome
            respira sozinho e não há o que passar por cima. */}
        <motion.p {...enter(0.7)} className="text-right">
          {fine && (
            <>
              {t.hint} <span className="inline-block text-signal-text">↘</span>
            </>
          )}
        </motion.p>
      </div>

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
        className="my-10 hidden sm:block md:my-6"
      />
      <TypeField
        as="h1"
        lines={t.nameLinesNarrow}
        label={`João Pedro Arruda — ${t.role}`}
        immediate
        delay={0.15}
        className="my-10 sm:hidden"
      />

      <div className="grid grid-cols-12 items-end gap-x-6 gap-y-8">
        <motion.div {...enter(0.9)} className="col-span-12 md:col-span-6 lg:col-span-5">
          <p className="mb-3 flex items-center gap-3 font-mono text-micro uppercase tracking-[0.14em]">
            <span className="h-px w-8 bg-ink" aria-hidden="true" />
            {t.role}
          </p>
          <p className="text-lead text-pretty text-ink-soft">{t.statement}</p>
        </motion.div>

        <motion.p
          {...enter(1)}
          className="col-span-8 flex items-center gap-3 font-mono text-micro uppercase tracking-[0.14em] md:col-span-4 md:col-start-8 lg:col-span-3 lg:col-start-8"
        >
          <span className="relative flex h-2 w-2" aria-hidden="true">
            <span className="absolute inset-0 animate-[pulse-ring_2s_var(--ease-out-expo)_infinite] bg-signal" />
            <span className="relative h-2 w-2 bg-signal" />
          </span>
          {t.available}
        </motion.p>

        <motion.a
          {...enter(1.1)}
          href="#sobre"
          className="group col-span-4 flex items-center justify-end gap-3 font-mono text-micro uppercase tracking-[0.14em] md:col-span-1 md:col-start-12"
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
