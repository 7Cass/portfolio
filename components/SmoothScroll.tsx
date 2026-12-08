"use client"

import { useEffect } from "react"
import type Lenis from "lenis"

/**
 * Rolagem amortecida, com âncoras: os links `#secao` passam pelo Lenis em vez
 * de saltar. Desligada com movimento reduzido — rolagem com inércia é
 * justamente o tipo de movimento que essa preferência pede para tirar.
 */
export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

    let instance: Lenis | null = null
    let frame = 0
    let cancelled = false

    import("lenis").then(({ default: LenisCtor }) => {
      if (cancelled) return
      instance = new LenisCtor({
        duration: 1.15,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        anchors: { offset: 0 },
      })
      const raf = (time: number) => {
        instance?.raf(time)
        frame = requestAnimationFrame(raf)
      }
      frame = requestAnimationFrame(raf)
    })

    return () => {
      cancelled = true
      cancelAnimationFrame(frame)
      instance?.destroy()
      instance = null
    }
  }, [])

  return null
}
