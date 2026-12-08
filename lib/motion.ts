import type { Transition, Variants } from "framer-motion"

/** Curva unica do site. Saida rapida, chegada longa. */
export const EASE = [0.16, 1, 0.3, 1] as const

export const transition: Transition = {
  duration: 0.9,
  ease: EASE,
}

export const fast: Transition = {
  duration: 0.45,
  ease: EASE,
}

/** Container que escalona os filhos ao entrar na viewport. */
export const stagger = (amount = 0.08, delay = 0): Variants => ({
  hidden: {},
  visible: {
    transition: { staggerChildren: amount, delayChildren: delay },
  },
})

/** Sobe de dentro de um pai com overflow-hidden (.mask-line). */
export const maskUp: Variants = {
  hidden: { y: "110%" },
  visible: { y: "0%", transition },
}

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition },
}

/** Viewport padrao: dispara um pouco antes de entrar de fato. */
export const viewport = { once: true, margin: "-12% 0px -12% 0px" } as const
