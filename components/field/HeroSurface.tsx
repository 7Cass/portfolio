"use client"

import { useEffect, useRef, useState } from "react"
import { useReducedMotionQuery } from "@/lib/pointer"
import { cn } from "@/lib/utils"
import type { Surface } from "./engine"

/**
 * A superfície atrás do nome no hero — o invólucro, não o desenho.
 *
 * Este arquivo é pequeno de propósito: ele vai no bundle da página, e o
 * motor (`engine.ts`) não. O motor só é pedido quando o host está na tela E
 * a página já respirou (`requestIdleCallback`). A superfície é textura de
 * fundo; ela não pode disputar a primeira pintura com o nome, que é a peça.
 *
 * Por baixo, sempre, a mesma malha em CSS: um ponto por célula. É o que o
 * servidor manda, o que aparece antes do canvas, e o que fica quando o motor
 * não deve rodar — movimento reduzido, economia de dados, sem WebGL2, ou o
 * próprio motor desistindo (contexto perdido, aparelho lento). O canvas
 * entra por cima em fade e a grade sai no mesmo passo, então não há salto.
 *
 * A célula é uma variável de CSS no host (`--cell`), lida também pelo motor:
 * uma fonte só, e a troca no celular fica numa media query em vez de JS —
 * trocar por JS faria a grade pular depois da hidratação.
 */

/** Espera o navegador ficar ocioso, com teto: o Safari não tem
 *  `requestIdleCallback`, e uma página que nunca fica ociosa não pode
 *  deixar o hero sem superfície para sempre. */
function whenIdle(run: () => void) {
  if (typeof window.requestIdleCallback === "function") {
    const id = window.requestIdleCallback(run, { timeout: 1500 })
    return () => window.cancelIdleCallback(id)
  }
  const id = window.setTimeout(run, 1500)
  return () => window.clearTimeout(id)
}

/** Se vale a pena sequer baixar o motor. A detecção de WebGL2 é pelo
 *  construtor, não por um contexto de teste: um contexto a mais custa e
 *  conta no teto do browser, e o motor já devolve `null` se falhar. */
function canAnimate() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } })
    .connection
  if (connection?.saveData) return false
  return typeof WebGL2RenderingContext !== "undefined"
}

export function HeroSurface({ className }: { className?: string }) {
  const host = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const [live, setLive] = useState(false)
  // A preferência pode mudar com a página aberta. Pedida no meio, ela
  // desmonta o motor (o efeito roda de novo) e a grade parada volta.
  const reduced = useReducedMotionQuery()

  useEffect(() => {
    const node = host.current
    const surfaceCanvas = canvas.current
    if (reduced || !node || !surfaceCanvas || !canAnimate()) return

    let cancelled = false
    let surface: Surface | null = null
    let cancelIdle: (() => void) | null = null

    const load = async () => {
      const { createSurface } = await import("./engine")
      if (cancelled) return
      surface = createSurface(surfaceCanvas, node, {
        onReady: () => setLive(true),
        onFail: () => {
          surface = null
          setLive(false)
        },
      })
    }

    // Uma vez só: o motor tem o próprio observer para pausar fora da tela.
    // Este só decide quando vale baixar.
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      cancelIdle = whenIdle(() => {
        cancelIdle = null
        load().catch(() => {
          // Chunk que não veio (rede caiu): fica a grade parada.
        })
      })
    })
    observer.observe(node)

    return () => {
      cancelled = true
      observer.disconnect()
      cancelIdle?.()
      surface?.destroy()
      surface = null
      setLive(false)
    }
  }, [reduced])

  const showCanvas = live && !reduced

  return (
    <div
      ref={host}
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden [--cell:44px] max-md:[--cell:56px]",
        className
      )}
    >
      {/* A transição de opacidade é CSS em nós que o Framer não toca: o
          Framer escreve opacity inline a cada quadro e as duas brigariam. */}
      <div
        className={cn(
          "absolute inset-0 transition-opacity duration-1000 ease-out",
          showCanvas ? "opacity-0" : "opacity-100"
        )}
        style={{
          backgroundImage:
            "radial-gradient(circle, color-mix(in srgb, var(--color-ink) 18%, transparent) 2.4px, transparent 2.9px)",
          backgroundSize: "var(--cell) var(--cell)",
          // Centrado numa célula, como a grade do motor: a troca de uma pela
          // outra cai no mesmo lugar.
          backgroundPosition: "center",
        }}
      />
      {/* Um canvas novo a cada vez que o motor pode voltar: o `destroy` perde
          o contexto de propósito, e um contexto perdido não volta no mesmo
          canvas — desligar e religar o movimento reduzido deixava a grade
          parada para sempre. */}
      <canvas
        key={reduced ? "off" : "on"}
        ref={canvas}
        className={cn(
          "absolute inset-0 block h-full w-full transition-opacity duration-1000 ease-out",
          showCanvas ? "opacity-100" : "opacity-0"
        )}
      />
    </div>
  )
}
