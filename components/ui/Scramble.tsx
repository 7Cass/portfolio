"use client"

import { useEffect, useRef, useState } from "react"
import { useInView } from "framer-motion"

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/\\<>[]{}*#"

interface ScrambleProps {
  children: string
  className?: string
  /** ms por caractere resolvido. */
  speed?: number
}

/**
 * Resolve o texto caractere a caractere quando entra na tela.
 * O texto final fica num sr-only e o embaralhado e aria-hidden: leitor de
 * tela nunca deve ouvir os glifos intermediarios.
 */
export function Scramble({ children, className, speed = 34 }: ScrambleProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, margin: "-20% 0px" })
  const [display, setDisplay] = useState(children)

  useEffect(() => {
    if (!inView) return

    // Com movimento reduzido nao ha nada a fazer: o estado ja nasce
    // com o texto final e nenhum embaralhamento chega a acontecer.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

    let frame = 0
    const id = window.setInterval(() => {
      frame += 1
      setDisplay(
        children
          .split("")
          .map((char, index) => {
            if (char === " ") return " "
            if (index < frame) return char
            return GLYPHS[Math.floor(Math.random() * GLYPHS.length)]
          })
          .join("")
      )
      if (frame >= children.length) window.clearInterval(id)
    }, speed)

    return () => window.clearInterval(id)
  }, [inView, children, speed])

  return (
    <span ref={ref} className={className}>
      <span className="sr-only">{children}</span>
      <span aria-hidden="true">{display}</span>
    </span>
  )
}
