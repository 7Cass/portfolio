"use client"

import { useEffect } from "react"
import type Lenis from "lenis"

export function SmoothScroll({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    let lenisInstance: Lenis | null = null
    let rafId = 0
    let cancelled = false

    const initLenis = async () => {
      const LenisCtor = (await import("lenis")).default

      // O import é assíncrono: se o componente desmontar antes dele
      // resolver, não adianta mais instanciar nada.
      if (cancelled) return

      lenisInstance = new LenisCtor({
        duration: 1.2,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      })

      const raf = (time: number) => {
        lenisInstance?.raf(time)
        rafId = requestAnimationFrame(raf)
      }

      rafId = requestAnimationFrame(raf)
    }

    initLenis()

    return () => {
      cancelled = true
      cancelAnimationFrame(rafId)
      lenisInstance?.destroy()
      lenisInstance = null
    }
  }, [])

  return <>{children}</>
}
