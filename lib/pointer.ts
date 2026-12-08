"use client"

import { useCallback, useSyncExternalStore } from "react"

/**
 * Uma fonte só para a posição do ponteiro.
 *
 * O cursor e os campos tipográficos leem daqui. `pointer` é mutável de
 * propósito: quem consome lê uma vez por frame dentro de um loop de rAF, e
 * virar estado de React daria um re-render por movimento do mouse.
 *
 * Os listeners de janela são contados por referência: por mais consumidores
 * que existam, há um conjunto só.
 */
export const pointer = {
  x: -9999,
  y: -9999,
  /** Está dentro da janela agora. */
  inside: false,
  /** `performance.now()` do último movimento. */
  movedAt: 0,
}

type MoveListener = (x: number, y: number) => void
const moveListeners = new Set<MoveListener>()

let refs = 0
let detach: (() => void) | null = null

function attach() {
  const onMove = (event: PointerEvent) => {
    // Toque não conta: no celular o dedo rola a página, e um campo que
    // persegue o dedo brigaria com a rolagem.
    if (event.pointerType === "touch") return
    pointer.x = event.clientX
    pointer.y = event.clientY
    pointer.inside = true
    pointer.movedAt = performance.now()
    for (const listener of moveListeners) listener(event.clientX, event.clientY)
  }

  // `pointerout` sem `relatedTarget` é o ponteiro saindo da janela — o
  // jeito confiável de saber isso em todos os browsers.
  const onOut = (event: PointerEvent) => {
    if (!event.relatedTarget) pointer.inside = false
  }
  const onBlur = () => {
    pointer.inside = false
  }

  window.addEventListener("pointermove", onMove, { passive: true })
  window.addEventListener("pointerout", onOut, { passive: true })
  window.addEventListener("blur", onBlur)

  return () => {
    window.removeEventListener("pointermove", onMove)
    window.removeEventListener("pointerout", onOut)
    window.removeEventListener("blur", onBlur)
  }
}

/** Liga o rastreio e devolve a função que desliga. */
export function trackPointer() {
  refs += 1
  if (refs === 1) detach = attach()
  return () => {
    refs -= 1
    if (refs === 0) {
      detach?.()
      detach = null
      pointer.inside = false
    }
  }
}

export function onPointerMove(listener: MoveListener) {
  moveListeners.add(listener)
  return () => {
    moveListeners.delete(listener)
  }
}

/** Media query como estado, sem erro de hidratação: no servidor é `false`. */
export function useMediaQuery(query: string) {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const list = window.matchMedia(query)
      list.addEventListener("change", onChange)
      return () => list.removeEventListener("change", onChange)
    },
    [query]
  )
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false
  )
}

/** Mouse de verdade, com hover, e sem pedido de movimento reduzido. */
export const FINE_POINTER =
  "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)"

export function useFinePointer() {
  return useMediaQuery(FINE_POINTER)
}

export function useReducedMotionQuery() {
  return useMediaQuery("(prefers-reduced-motion: reduce)")
}
