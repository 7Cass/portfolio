"use client"

import { AnimatePresence, motion, useMotionValue, useSpring } from "framer-motion"
import { useEffect } from "react"
import { EASE } from "@/lib/motion"
import {
  subscribePointerMove,
  trackPointer,
  useFinePointer,
  usePointerState,
} from "@/lib/pointer"

/**
 * Cursor customizado: um ponto que acompanha direto e um anel que atrasa.
 * O cursor nativo so e escondido depois que este monta — se o JS falhar,
 * o usuario continua com um ponteiro visivel.
 *
 * Elementos podem pedir um rotulo com `data-cursor="Abrir"`. O anel vira um
 * disco violeta com a palavra dentro: e o cursor que diz o que o clique faz,
 * entao a interface nao precisa de uma legenda solta na pagina.
 *
 * O anel e a borda visivel da lente: a `LensCanvas` le o mesmo estado daqui
 * (`lib/pointer`) e abre a abertura no mesmo ponto, com o mesmo atraso.
 */
export function Cursor() {
  const enabled = useFinePointer()
  const { hovering, label, pressed, inside } = usePointerState()

  const x = useMotionValue(-100)
  const y = useMotionValue(-100)
  const ringX = useSpring(x, { stiffness: 220, damping: 26, mass: 0.5 })
  const ringY = useSpring(y, { stiffness: 220, damping: 26, mass: 0.5 })

  useEffect(() => {
    if (!enabled) return

    document.documentElement.classList.add("has-cursor")
    const stop = trackPointer()
    const unsubscribe = subscribePointerMove((px, py) => {
      x.set(px)
      y.set(py)
    })

    return () => {
      document.documentElement.classList.remove("has-cursor")
      unsubscribe()
      stop()
    }
  }, [enabled, x, y])

  if (!enabled) return null

  const size = label ? 74 : hovering ? 44 : 26

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[70]">
      <motion.div
        style={{ x, y }}
        animate={{ opacity: label || !inside ? 0 : 1, scale: pressed ? 1.9 : 1 }}
        transition={{ duration: 0.2 }}
        className="absolute -ml-[3px] -mt-[3px] h-1.5 w-1.5 rounded-full bg-accent-line"
      />

      {/* Dois niveis de proposito: o de fora carrega x/y do Framer, o de
          dentro carrega o translate do CSS. Num elemento so eles brigariam
          pela mesma propriedade transform. */}
      <motion.div style={{ x: ringX, y: ringY }} className="absolute top-0 left-0">
        <motion.div
          initial={false}
          animate={{
            width: size * (pressed ? 0.82 : 1),
            height: size * (pressed ? 0.82 : 1),
            opacity: !inside ? 0 : hovering ? 1 : 0.5,
          }}
          transition={{ duration: 0.34, ease: EASE }}
          className="relative grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-accent-line"
        >
          <motion.span
            initial={false}
            animate={{ opacity: label ? 1 : 0 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0 rounded-full bg-accent"
          />
          <AnimatePresence mode="wait">
            {label && (
              <motion.span
                key={label}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18 }}
                className="relative font-mono text-[0.6rem] uppercase tracking-[0.12em] text-accent-ink"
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
