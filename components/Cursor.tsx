"use client"

import { AnimatePresence, motion, useMotionValue, useSpring } from "framer-motion"
import { useEffect, useState } from "react"
import { EASE } from "@/lib/motion"
import { onPointerMove, pointer, trackPointer, useFinePointer } from "@/lib/pointer"
import { cn } from "@/lib/utils"

const INTERACTIVE = "a[href], button, [role='button'], summary, label"

interface CursorState {
  /** Sobre uma superfície do sinal (`data-surface="signal"`): desenha em signal-ink. */
  signal: boolean
  label: string | null
  hovering: boolean
  pressed: boolean
  inside: boolean
}

/**
 * O cursor: um quadrado de tinta — a mesma peça que separa os itens da faixa.
 *
 * Sobre algo clicável ele abre num anel; sobre um elemento com
 * `data-cursor="Abrir"` vira uma etiqueta com a palavra. É o cursor que diz o
 * que o clique faz, então a página não precisa de legenda solta — mas como
 * ele só existe em mouse, o rótulo nunca é a única pista de uma ação.
 *
 * O nativo só some depois que este monta (`has-cursor`): se o JS falhar, o
 * ponteiro continua lá.
 */
export function Cursor() {
  const enabled = useFinePointer()
  const [state, setState] = useState<CursorState>({
    signal: false,
    label: null,
    hovering: false,
    pressed: false,
    inside: false,
  })

  const x = useMotionValue(-100)
  const y = useMotionValue(-100)
  const sx = useSpring(x, { stiffness: 900, damping: 60, mass: 0.3 })
  const sy = useSpring(y, { stiffness: 900, damping: 60, mass: 0.3 })
  const rx = useSpring(x, { stiffness: 260, damping: 28, mass: 0.6 })
  const ry = useSpring(y, { stiffness: 260, damping: 28, mass: 0.6 })

  useEffect(() => {
    if (!enabled) return
    const root = document.documentElement
    root.classList.add("has-cursor")
    const stop = trackPointer()

    const unsubscribe = onPointerMove((px, py) => {
      x.set(px)
      y.set(py)
      setState((s) => (s.inside ? s : { ...s, inside: true }))
    })

    const onOver = (event: PointerEvent) => {
      const target = event.target as Element | null
      const labelled = target?.closest?.<HTMLElement>("[data-cursor]")
      const label = labelled?.dataset.cursor ?? null
      const hovering = Boolean(labelled) || Boolean(target?.closest?.(INTERACTIVE))
      // A tinta do cursor não tem contrato contra o sinal: no tema Laranja
      // os dois são o mesmo preto e o cursor sumia no contato inteiro.
      const signal = Boolean(target?.closest?.("[data-surface='signal']"))
      setState((s) =>
        s.label === label && s.hovering === hovering && s.signal === signal ? s : { ...s, label, hovering, signal }
      )
    }
    const onDown = () => setState((s) => ({ ...s, pressed: true }))
    const onUp = () => setState((s) => ({ ...s, pressed: false }))
    const onOut = (event: PointerEvent) => {
      if (!event.relatedTarget) setState((s) => ({ ...s, inside: false }))
    }

    window.addEventListener("pointerover", onOver, { passive: true })
    window.addEventListener("pointerdown", onDown, { passive: true })
    window.addEventListener("pointerup", onUp, { passive: true })
    window.addEventListener("pointerout", onOut, { passive: true })

    // Se o ponteiro já estava na página antes de montar.
    if (pointer.inside) {
      x.set(pointer.x)
      y.set(pointer.y)
    }

    return () => {
      root.classList.remove("has-cursor")
      unsubscribe()
      stop()
      window.removeEventListener("pointerover", onOver)
      window.removeEventListener("pointerdown", onDown)
      window.removeEventListener("pointerup", onUp)
      window.removeEventListener("pointerout", onOut)
    }
  }, [enabled, x, y])

  if (!enabled) return null

  const { label, hovering, pressed, inside, signal } = state
  const ring = hovering && !label

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[80]">
      {/* O ponto. Some quando vira etiqueta ou anel. */}
      <motion.div style={{ x: sx, y: sy }} className="absolute top-0 left-0">
        <motion.div
          initial={false}
          animate={{
            scale: !inside || label || ring ? 0 : pressed ? 0.6 : 1,
            rotate: pressed ? 45 : 0,
          }}
          transition={{ duration: 0.3, ease: EASE }}
          className={cn("-ml-[5px] -mt-[5px] h-[10px] w-[10px]", signal ? "bg-signal-ink" : "bg-ink")}
        />
      </motion.div>

      {/* O anel e a etiqueta seguem com atraso: o ponto é a mão, o anel é o
          rastro dela. */}
      <motion.div style={{ x: rx, y: ry }} className="absolute top-0 left-0">
        <motion.div
          initial={false}
          animate={{
            width: label ? "auto" : ring ? 58 : 0,
            height: label ? 34 : ring ? 58 : 0,
            borderRadius: label ? 2 : 999,
            opacity: inside && (label || ring) ? 1 : 0,
            scale: pressed ? 0.86 : 1,
          }}
          transition={{ duration: 0.45, ease: EASE }}
          className={
            label
              ? cn(
                  "flex -translate-x-1/2 -translate-y-1/2 items-center px-3.5",
                  signal ? "bg-signal-ink text-signal" : "bg-ink text-paper"
                )
              : cn("-translate-x-1/2 -translate-y-1/2 border", signal ? "border-signal-ink" : "border-ink")
          }
        >
          <AnimatePresence mode="wait">
            {label && (
              <motion.span
                key={label}
                initial={{ y: 10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -10, opacity: 0 }}
                transition={{ duration: 0.25, ease: EASE }}
                className="block font-mono text-micro whitespace-nowrap uppercase tracking-[0.14em]"
              >
                {label}
              </motion.span>
            )}
          </AnimatePresence>
        </motion.div>
      </motion.div>
    </div>
  )
}
