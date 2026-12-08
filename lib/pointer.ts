"use client"

import { useEffect, useState, useSyncExternalStore } from "react"

/**
 * Estado do ponteiro compartilhado entre o cursor customizado e a lente 3D.
 *
 * Antes cada um instalava os proprios listeners de janela e derivava o mesmo
 * `data-cursor` do mesmo elemento. Como o anel do cursor e a abertura da lente
 * precisam ser a mesma coisa na tela, eles precisam ler o mesmo estado — duas
 * leituras independentes do mesmo evento saem de sincronia no primeiro frame
 * em que uma delas re-renderiza e a outra nao.
 */

export interface PointerState {
  /** Ha um elemento interativo sob o ponteiro. */
  hovering: boolean
  /** Rotulo pedido por `data-cursor`. */
  label: string | null
  /** Botao pressionado. */
  pressed: boolean
  /** O ponteiro esta dentro do documento. Falso enquanto ele passeia pela
   *  barra do browser ou por outra janela — a lente fecha em vez de ficar
   *  parada num canto. */
  inside: boolean
}

const INTERACTIVE = "a[href], button, [role='button'], input, textarea"

/**
 * Posicao em pixels da janela. E um objeto mutavel de proposito: quem le isso
 * le uma vez por frame, dentro de um loop de render. Virar estado de React
 * daria um re-render por movimento do mouse.
 */
export const pointerPosition = { x: -9999, y: -9999 }

const IDLE: PointerState = {
  hovering: false,
  label: null,
  pressed: false,
  inside: false,
}

let state: PointerState = IDLE
const stateListeners = new Set<() => void>()
const moveListeners = new Set<(x: number, y: number) => void>()

let refs = 0
let detach: (() => void) | null = null

function publish(next: PointerState) {
  if (
    next.hovering === state.hovering &&
    next.label === state.label &&
    next.pressed === state.pressed &&
    next.inside === state.inside
  ) {
    return
  }
  state = next
  for (const listener of stateListeners) listener()
}

function attach() {
  const onMove = (event: PointerEvent) => {
    pointerPosition.x = event.clientX
    pointerPosition.y = event.clientY
    if (!state.inside) publish({ ...state, inside: true })
    for (const listener of moveListeners) listener(event.clientX, event.clientY)
  }

  // Sair pela borda da janela e um caso real: o ponteiro some, mas o ultimo
  // evento de movimento fica valendo e a lente ficaria aberta num canto.
  const onLeave = () => publish({ ...state, inside: false, pressed: false })

  const onOver = (event: PointerEvent) => {
    const target = event.target as Element | null
    const labelled = target?.closest?.("[data-cursor]") as HTMLElement | null
    publish({
      ...state,
      label: labelled?.dataset.cursor ?? null,
      hovering: Boolean(labelled) || Boolean(target?.closest?.(INTERACTIVE)),
    })
  }

  const onDown = () => publish({ ...state, pressed: true })
  const onUp = () => publish({ ...state, pressed: false })

  window.addEventListener("pointermove", onMove, { passive: true })
  window.addEventListener("pointerover", onOver, { passive: true })
  window.addEventListener("pointerdown", onDown, { passive: true })
  window.addEventListener("pointerup", onUp, { passive: true })
  window.addEventListener("pointercancel", onUp, { passive: true })
  document.addEventListener("pointerleave", onLeave)
  window.addEventListener("blur", onLeave)

  return () => {
    window.removeEventListener("pointermove", onMove)
    window.removeEventListener("pointerover", onOver)
    window.removeEventListener("pointerdown", onDown)
    window.removeEventListener("pointerup", onUp)
    window.removeEventListener("pointercancel", onUp)
    document.removeEventListener("pointerleave", onLeave)
    window.removeEventListener("blur", onLeave)
  }
}

/**
 * Liga o rastreio. Contado por referencia: por mais consumidores que existam,
 * ha um unico conjunto de listeners na janela.
 */
export function trackPointer() {
  refs += 1
  if (refs === 1) detach = attach()

  return () => {
    refs -= 1
    if (refs === 0) {
      detach?.()
      detach = null
      publish(IDLE)
    }
  }
}

export function subscribePointerState(listener: () => void) {
  stateListeners.add(listener)
  return () => {
    stateListeners.delete(listener)
  }
}

export function getPointerState() {
  return state
}

/** No servidor nao existe ponteiro, e o snapshot precisa ser estavel. */
export function getServerPointerState() {
  return IDLE
}

export function subscribePointerMove(listener: (x: number, y: number) => void) {
  moveListeners.add(listener)
  return () => {
    moveListeners.delete(listener)
  }
}

/** Le o estado discreto do ponteiro sem re-renderizar a cada movimento. */
export function usePointerState() {
  return useSyncExternalStore(
    subscribePointerState,
    getPointerState,
    getServerPointerState
  )
}

const FINE =
  "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)"

/**
 * Ponteiro fino, com hover e sem pedido de movimento reduzido. Tanto o cursor
 * quanto a lente so existem aqui: os dois sao gestos de mouse e nao tem
 * equivalente honesto no toque.
 */
export function useFinePointer() {
  const [fine, setFine] = useState(false)

  useEffect(() => {
    const query = window.matchMedia(FINE)
    const sync = () => setFine(query.matches)
    sync()
    query.addEventListener("change", sync)
    return () => query.removeEventListener("change", sync)
  }, [])

  return fine
}
