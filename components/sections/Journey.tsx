"use client"

import { motion, useScroll, useSpring, useTransform } from "framer-motion"
import type { MotionValue } from "framer-motion"
import { useRef } from "react"
import { journey, type Job } from "@/data/site"
import { fadeUp, stagger, viewport } from "@/lib/motion"
import { Cutout } from "@/components/ui/Cutout"
import { SectionIntro } from "@/components/ui/SectionIntro"

/** Centro da coluna do ponto. O trilho e os quadrados dividem esta medida. */
const RAIL = "0.875rem"

interface ItemProps {
  job: Job
  /** Avanco do trilho, 0 a 1. */
  progress: MotionValue<number>
  /** Ponto da barra em que este item acende. */
  at: number
}

/**
 * Um item por componente porque cada um precisa dos proprios useTransform —
 * hook dentro de map nao e permitido.
 */
function JourneyItem({ job, progress, at }: ItemProps) {
  // Acende um pouco antes do trilho chegar: a luz precede a linha, senao
  // parece que o ponto reagiu atrasado.
  const lit = useTransform(progress, [at - 0.06, at], [0, 1])
  const pop = useTransform(lit, [0, 1], [0.7, 1])

  return (
    <motion.li
      variants={fadeUp}
      className="grid grid-cols-[1.75rem_1fr] gap-x-4 py-8 md:grid-cols-[1.75rem_9rem_1fr] md:gap-x-8 md:py-11"
    >
      <span className="row-span-full justify-self-center pt-2">
        {/* A caixa de 8px precisa ser o pai posicionado: o span de fora ocupa
            a altura toda da linha do grid, e um inset-0 nele esticaria o
            quadrado em barra. */}
        <span className="relative block h-2 w-2">
          {/* Apagado por baixo, aceso por cima: opacidade nao interpola cor,
              entao duas camadas evitam animar background-color. */}
          <span className="absolute inset-0 bg-line-strong" />
          <motion.span
            style={{ opacity: lit, scale: pop }}
            className="absolute inset-0 bg-accent-line"
          />
        </span>
      </span>

      <p className="font-mono text-micro uppercase tracking-[0.18em] text-accent-text md:pt-1.5">
        {job.period}
      </p>

      <div className="col-start-2 max-w-[62ch] md:col-start-3">
        <h3 className="mt-4 text-h3 font-medium leading-tight tracking-[-0.02em] md:mt-0">
          {job.title}
        </h3>

        <p className="mt-2 font-mono text-micro uppercase tracking-[0.18em] text-fg-faint">
          {job.company} · {job.mode}
        </p>

        <p className="mt-5 leading-relaxed text-pretty text-fg-muted">
          {job.body}
        </p>

        <p className="mt-5 font-mono text-micro text-fg-faint">
          {job.stack.join("  ·  ")}
        </p>
      </div>
    </motion.li>
  )
}

export function Journey() {
  const rail = useRef<HTMLDivElement>(null)

  // Comeca quando o topo da lista sobe acima de 80% da tela e termina quando
  // o fim dela passa dos 60%: o trilho fecha antes da secao sair, senao os
  // ultimos itens acendem fora do campo de visao.
  const { scrollYProgress } = useScroll({
    target: rail,
    offset: ["start 80%", "end 60%"],
  })
  const progress = useSpring(scrollYProgress, {
    stiffness: 90,
    damping: 26,
    mass: 0.35,
  })

  const head = useTransform(progress, [0, 1], ["0%", "100%"])
  // A cabeca some no fim: parada no rodape do trilho ela vira enfeite.
  const headFade = useTransform(progress, [0, 0.04, 0.94, 1], [0, 1, 1, 0])

  return (
    <section
      id="trajetoria"
      className="relative isolate scroll-mt-20 border-y border-line"
    >
      {/* A cor da secao mora aqui, nao no <section>: assim o cursor pode
          abrir um furo nela e o reticulado da lente aparece por baixo.

          Sem alfa: `bg-sunken/80` fazia a superficie renderizada nao ser a
          que o `npm run check:contrast` valida, e o piso da laje virava
          ficcao — a secao lia 1.14:1 contra o fundo com o contrato dizendo
          1.29:1. A laje pinta o token inteiro. */}
      <Cutout className="bg-sunken" />

      <div className="relative z-10 mx-auto w-full max-w-[92rem] px-6 py-24 md:px-10 md:py-32 lg:px-16">
        <SectionIntro index="01" label="Trajetória" title="Onde isso foi testado." />

        <div ref={rail} className="relative mt-14 md:mt-20">
          {/* Trilho apagado, do primeiro ao ultimo ponto. */}
          <span
            aria-hidden="true"
            className="absolute top-3 bottom-3 w-px bg-line"
            style={{ left: RAIL }}
          />
          {/* Trilho aceso, desenhado de cima para baixo conforme rola. */}
          <motion.span
            aria-hidden="true"
            style={{ left: RAIL, scaleY: progress }}
            className="absolute top-3 bottom-3 w-px origin-top bg-accent-line"
          />
          {/* Cabeca do traco: acompanha a ponta do que ja foi desenhado. */}
          <motion.span
            aria-hidden="true"
            style={{ left: RAIL, top: head, opacity: headFade }}
            className="absolute h-6 w-px -translate-x-px bg-gradient-to-b from-transparent to-accent-line"
          />

          <motion.ol
            variants={stagger(0.12)}
            initial="hidden"
            whileInView="visible"
            viewport={viewport}
            role="list"
          >
            {journey.map((job, index) => (
              <JourneyItem
                key={`${job.company}-${job.period}`}
                job={job}
                progress={progress}
                at={(index + 0.5) / journey.length}
              />
            ))}
          </motion.ol>
        </div>
      </div>
    </section>
  )
}
