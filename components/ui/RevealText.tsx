"use client"

import { motion } from "framer-motion"
import { cn } from "@/lib/utils"
import { maskUp, stagger, viewport } from "@/lib/motion"

interface RevealTextProps {
  children: string
  className?: string
  /** Intervalo entre palavras. */
  amount?: number
  /** Atraso antes da primeira palavra, para encadear blocos vizinhos. */
  delay?: number
  /** Dispara na montagem em vez de esperar a viewport (hero). */
  immediate?: boolean
}

/**
 * Revela palavra a palavra, cada uma subindo de dentro de um recorte.
 * Os spans animados sao aria-hidden e o texto real vai num irmao sr-only:
 * aria-label num <span> sem role nao e anunciado de forma confiavel, e sem
 * isso o heading inteiro seria lido como vazio.
 */
export function RevealText({
  children,
  className,
  amount = 0.055,
  delay = 0,
  immediate = false,
}: RevealTextProps) {
  const words = children.split(" ")

  return (
    <motion.span
      className={cn("inline", className)}
      variants={stagger(amount, delay)}
      initial="hidden"
      {...(immediate
        ? { animate: "visible" }
        : { whileInView: "visible", viewport })}
    >
      <span className="sr-only">{children}</span>

      {words.map((word, index) => (
        <span key={`${word}-${index}`} aria-hidden="true">
          {/* pb/-mb evitam que o recorte corte descendentes (g, p, j) */}
          <span className="inline-block overflow-hidden pb-[0.12em] -mb-[0.12em] align-bottom">
            <motion.span className="inline-block" variants={maskUp}>
              {word}
            </motion.span>
          </span>
          {index < words.length - 1 ? " " : null}
        </span>
      ))}
    </motion.span>
  )
}
