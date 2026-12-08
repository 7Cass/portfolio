"use client"

import { motion, useScroll, useTransform, type MotionValue } from "framer-motion"
import { useRef } from "react"
import { useReducedMotionQuery } from "@/lib/pointer"
import { cn } from "@/lib/utils"

/**
 * Texto que se desdobra conforme a leitura.
 *
 * Cada palavra nasce comprimida e fina (wdth 50, wght 180) e abre até o
 * desenho final quando a rolagem passa por ela. O problema de animar eixo de
 * largura num parágrafo é que a linha reflui: a palavra cresce, empurra a
 * vizinha, e a quebra de linha muda no meio da leitura.
 *
 * Por isso cada palavra reserva o próprio lugar: uma cópia invisível já no
 * desenho final ocupa o espaço, e a versão animada corre por cima, presa à
 * esquerda. Como os dois eixos só crescem, a animada nunca passa da
 * reservada — o parágrafo é diagramado uma vez e não se mexe mais.
 */

const FINAL_W = 100
const FINAL_G = 480

interface UnfoldTextProps {
  children: string
  className?: string
  /** Palavras que recebem o sinal laranja quando abertas. */
  highlight?: string[]
}

function Word({
  word,
  progress,
  range,
  lit,
}: {
  word: string
  progress: MotionValue<number>
  range: [number, number]
  lit: boolean
}) {
  const t = useTransform(progress, range, [0, 1], { clamp: true })
  const settings = useTransform(
    t,
    (v) => `"wdth" ${(50 + (FINAL_W - 50) * v).toFixed(1)}, "wght" ${(180 + (FINAL_G - 180) * v).toFixed(0)}`
  )
  const opacity = useTransform(t, [0, 1], [0.16, 1])

  return (
    <span className="relative inline-block">
      <span className="invisible" style={{ fontVariationSettings: `"wdth" ${FINAL_W}, "wght" ${FINAL_G}` }}>
        {word}
      </span>
      <motion.span
        aria-hidden="true"
        className={cn("absolute top-0 left-0 whitespace-nowrap", lit && "text-signal-text")}
        style={{ fontVariationSettings: settings, opacity }}
      >
        {word}
      </motion.span>
    </span>
  )
}

export function UnfoldText({ children, className, highlight = [] }: UnfoldTextProps) {
  const ref = useRef<HTMLParagraphElement>(null)
  const reduced = useReducedMotionQuery()
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 88%", "end 52%"],
  })

  const words = children.split(" ")
  const lit = new Set(highlight)

  if (reduced) {
    return (
      <p className={cn("font-display", className)} style={{ fontVariationSettings: `"wdth" ${FINAL_W}, "wght" ${FINAL_G}` }}>
        {children}
      </p>
    )
  }

  return (
    <p ref={ref} className={cn("font-display", className)}>
      <span className="sr-only">{children}</span>
      {words.map((word, index) => {
        // Janelas sobrepostas: cada palavra abre num trecho de 18% da
        // rolagem, e a próxima começa antes de a anterior terminar.
        const start = (index / words.length) * 0.82
        return (
          <span key={index} aria-hidden="true">
            <Word
              word={word}
              progress={scrollYProgress}
              range={[start, start + 0.18]}
              lit={lit.has(word.replace(/[.,—]/g, ""))}
            />
            {index < words.length - 1 ? " " : null}
          </span>
        )
      })}
    </p>
  )
}
