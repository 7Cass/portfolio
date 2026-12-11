"use client"

import { useEffect, useEffectEvent, useRef } from "react"
import { copy, type Locale } from "@/data/site"

const MODIFIERS = new Set(["Shift", "Control", "Alt", "Meta", "CapsLock", "Fn", "OS"])

/**
 * "Qualquer tecla ou clique": o gatilho das telas cheias (desligado, espera,
 * tela azul, boot).
 *
 * Clique e não `pointerdown`: a tela some no gatilho, e o clique que viria
 * depois do `pointerdown` cairia no que estava por baixo (um ícone, um botão
 * de janela). `grace` ignora o que chega logo depois de montar — a repetição
 * da tecla que abriu a tela não pode fechá-la. Atalhos (Cmd+Tab, Ctrl+C) e
 * modificadores sozinhos não contam.
 */
export function useAnyInput(
  fire: () => void,
  { enabled = true, grace = 300, move = false, moveGrace = 600 }: { enabled?: boolean; grace?: number; move?: boolean; moveGrace?: number } = {}
) {
  const onFire = useEffectEvent(fire)

  useEffect(() => {
    if (!enabled) return
    const start = performance.now()
    let done = false
    const trigger = (wait: number) => {
      if (done || performance.now() - start < wait) return
      done = true
      onFire()
    }
    const onKey = (e: KeyboardEvent) => {
      if (MODIFIERS.has(e.key) || e.metaKey || e.ctrlKey || e.altKey) return
      if (e.key !== "Tab") e.preventDefault()
      trigger(grace)
    }
    const onClick = () => trigger(grace)
    const onMove = () => trigger(moveGrace)
    window.addEventListener("keydown", onKey, true)
    window.addEventListener("click", onClick, true)
    if (move) window.addEventListener("pointermove", onMove, true)
    return () => {
      window.removeEventListener("keydown", onKey, true)
      window.removeEventListener("click", onClick, true)
      window.removeEventListener("pointermove", onMove, true)
    }
  }, [enabled, grace, move, moveGrace])
}

/**
 * "Agora é seguro desligar": o laranja sobre preto. A dica de como religar
 * entra depois, por CSS (`animation-delay`), sem estado.
 */
export function Off({ locale, onPowerOn }: { locale: Locale; onPowerOn: () => void }) {
  const t = copy[locale].off
  const ref = useRef<HTMLButtonElement>(null)
  useAnyInput(onPowerOn)

  useEffect(() => {
    ref.current?.focus({ preventScroll: true })
  }, [])

  return (
    // O clique e a tecla chegam pelo `useAnyInput`; o botão é o alvo do foco e
    // o nome que o leitor de tela anuncia.
    <button ref={ref} type="button" className="xp-off">
      <span className="xp-off-safe" role="status">
        {t.safe}
      </span>
      <span className="xp-off-hint">{t.powerOn}</span>
    </button>
  )
}

/** Em espera: tela preta e o LED âmbar piscando devagar no canto. */
export function Standby({ onWake }: { onWake: () => void }) {
  const ref = useRef<HTMLDivElement>(null)
  useAnyInput(onWake, { move: true })

  useEffect(() => {
    ref.current?.focus({ preventScroll: true })
  }, [])

  return (
    <div ref={ref} className="xp-standby" tabIndex={-1}>
      <span className="xp-standby-led" />
    </div>
  )
}
