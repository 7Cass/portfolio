"use client"

import { MotionConfig } from "framer-motion"

/**
 * `reducedMotion="user"` corta transform e layout no Framer todo, mantendo a
 * opacidade: quem pede menos movimento vê o conteúdo aparecer sem se mover.
 * A regra de CSS do globals.css não alcança o Framer, que escreve inline.
 */
export function Motion({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>
}
