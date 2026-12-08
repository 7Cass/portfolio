import type { PointerState } from "@/lib/pointer"

/**
 * Medidas da lente, compartilhadas por quem desenha o reticulado e por quem
 * precisa abrir um furo para ele aparecer.
 */

/**
 * Raio da abertura, em px de CSS, por estado do ponteiro. Os degraus
 * acompanham o anel do cursor: onde o anel cresce, o furo cresce junto.
 */
export function apertureFor(state: PointerState) {
  if (!state.inside) return 0
  if (state.pressed) return 118
  if (state.label) return 214
  if (state.hovering) return 186
  return 152
}

/**
 * Onde a lente esta de fato — posicao e raio ja amortecidos, em px de CSS.
 *
 * Escrito pelo loop de render do reticulado e lido por quem precisa recortar
 * algo no mesmo lugar. Recalcular o amortecimento no consumidor daria dois
 * valores levemente diferentes por frame, e um furo que nao coincide com o
 * desenho e pior do que nao ter furo nenhum.
 */
export const lensFocus = { x: -9999, y: -9999, radius: 0 }
