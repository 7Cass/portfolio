"use client"

import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "framer-motion"
import { useRef } from "react"
import { useReducedMotionQuery } from "@/lib/pointer"
import { cn } from "@/lib/utils"

/**
 * Faixa que corre com a rolagem.
 *
 * Parada, ela anda devagar. Rolando, a velocidade da página soma à dela, a
 * direção acompanha o sentido da rolagem e as letras se esticam na largura —
 * o texto fica literalmente mais largo quanto mais rápido você passa.
 *
 * A posição é em PORCENTAGEM da trilha, não em pixels: duas cópias lado a
 * lado e um laço em 0–50%. Com a largura das letras mudando a cada quadro,
 * um laço em pixels pularia na emenda; em porcentagem ele não sabe nem quer
 * saber quanto a trilha mede.
 */

const BASE_SPEED = 2.2 // % da trilha por segundo

interface VelocityMarqueeProps {
  items: string[]
  className?: string
}

export function VelocityMarquee({ items, className }: VelocityMarqueeProps) {
  const reduced = useReducedMotionQuery()
  const { scrollY } = useScroll()
  const velocity = useVelocity(scrollY)
  const smooth = useSpring(velocity, { damping: 50, stiffness: 300 })
  const boost = useTransform(smooth, [-2400, 0, 2400], [-5, 0, 5], { clamp: false })
  const stretch = useTransform(smooth, (v) => {
    const k = Math.min(1, Math.abs(v) / 2200)
    return `"wdth" ${(78 + 72 * k).toFixed(1)}, "wght" ${(620 + 220 * k).toFixed(0)}`
  })
  const skew = useTransform(smooth, [-2400, 2400], [7, -7])

  const position = useMotionValue(0)
  const direction = useRef(1)

  useAnimationFrame((_, delta) => {
    if (reduced) return
    const b = boost.get()
    if (b < -0.05) direction.current = -1
    else if (b > 0.05) direction.current = 1

    let next = position.get() - direction.current * (BASE_SPEED + Math.abs(b) * 6) * (delta / 1000)
    // Laço em 0..-50%: a segunda cópia é idêntica à primeira.
    if (next <= -50) next += 50
    if (next > 0) next -= 50
    position.set(next)
  })

  const x = useTransform(position, (v) => `${v}%`)

  const run = (copy: number) =>
    items.map((item, index) => (
      <span key={`${copy}-${index}`} className="flex items-center">
        <motion.span className="font-display uppercase" style={{ fontVariationSettings: stretch }}>
          {item}
        </motion.span>
        {/* O separador é o quadrado do sinal — a mesma peça do cursor. */}
        <span className="mx-[0.45em] inline-block h-[0.22em] w-[0.22em] shrink-0 bg-signal" />
      </span>
    ))

  return (
    <div
      className={cn("relative overflow-hidden border-y border-rule py-5 md:py-7", className)}
      aria-hidden="true"
    >
      <motion.div style={{ x, skewX: reduced ? 0 : skew }} className="flex w-max whitespace-nowrap">
        <div className="flex">{run(0)}</div>
        <div className="flex">{run(1)}</div>
      </motion.div>
    </div>
  )
}
