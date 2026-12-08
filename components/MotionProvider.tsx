"use client"

import { MotionConfig } from "framer-motion"

/**
 * A regra de `prefers-reduced-motion` no CSS zera animation e transition, mas
 * nao alcanca o Framer Motion: ele escreve transform e opacity inline a cada
 * frame. Sem isto, quem pede menos movimento recebia o site inteiro animado —
 * titulos por mascara, trilho da timeline, acordeao e barra de progresso.
 *
 * `reducedMotion="user"` desliga transform e layout no Framer todo, mantendo
 * a opacidade, entao o conteudo continua aparecendo sem se mover.
 */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>
}
