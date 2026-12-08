import type { Transition, Variants } from "framer-motion"

/** A curva do site: sai rápido, chega devagar. */
export const EASE = [0.16, 1, 0.3, 1] as const

export const transition: Transition = { duration: 1, ease: EASE }

/** Container que escalona os filhos ao entrar na viewport. */
export const stagger = (amount = 0.07, delay = 0): Variants => ({
  hidden: {},
  visible: { transition: { staggerChildren: amount, delayChildren: delay } },
})

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 28 },
  visible: { opacity: 1, y: 0, transition },
}

/** Sobe de dentro de um pai com overflow-hidden. */
export const maskUp: Variants = {
  hidden: { y: "105%" },
  visible: { y: "0%", transition },
}

/** Dispara um pouco antes de entrar de fato. */
export const viewport = { once: true, margin: "0px 0px -12% 0px" } as const
