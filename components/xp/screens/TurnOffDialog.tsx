"use client"

import { useEffect, useEffectEvent, useId, useRef, type KeyboardEvent } from "react"
import { copy, type Locale } from "@/data/site"
import { Icon, type IconName } from "../icons"

/**
 * "Desligar o computador": a tela de trás desbota para o cinza (o
 * `backdrop-filter` do véu) e o diálogo azul fica no meio, com os três botões
 * grandes.
 *
 * Modal de verdade: o foco nasce no Desligar, o Tab dá a volta dentro dele,
 * as setas andam entre os três, Esc cancela, e ao fechar o foco volta para
 * onde estava.
 */
export function TurnOffDialog({
  locale,
  onCancel,
  onStandBy,
  onTurnOff,
  onRestart,
}: {
  locale: Locale
  onCancel: () => void
  onStandBy: () => void
  onTurnOff: () => void
  onRestart: () => void
}) {
  const t = copy[locale]
  const titleId = useId()
  const box = useRef<HTMLDivElement>(null)
  const off = useRef<HTMLButtonElement>(null)
  const cancel = useEffectEvent(onCancel)

  useEffect(() => {
    const before = document.activeElement as HTMLElement | null
    off.current?.focus({ preventScroll: true })
    return () => {
      if (before?.isConnected) before.focus({ preventScroll: true })
    }
  }, [])

  // Esc pela janela: o foco pode ter escapado (clique no véu) e o Esc ainda
  // tem de cancelar.
  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key !== "Escape") return
      e.preventDefault()
      e.stopPropagation()
      cancel()
    }
    window.addEventListener("keydown", onKey, true)
    return () => window.removeEventListener("keydown", onKey, true)
  }, [])

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const root = box.current
    if (!root) return
    if (e.key === "Tab") {
      const all = Array.from(root.querySelectorAll<HTMLButtonElement>("button"))
      const i = all.indexOf(document.activeElement as HTMLButtonElement)
      const next = all[(i + (e.shiftKey ? -1 : 1) + all.length) % all.length]
      e.preventDefault()
      next?.focus()
      return
    }
    const step = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.key]
    if (!step) return
    const actions = Array.from(root.querySelectorAll<HTMLButtonElement>(".xp-turnoff-action"))
    const i = actions.indexOf(document.activeElement as HTMLButtonElement)
    if (i < 0) return
    e.preventDefault()
    actions[(i + step + actions.length) % actions.length]?.focus()
  }

  const actions: { icon: IconName; label: string; run: () => void; main?: boolean }[] = [
    { icon: "standby", label: t.turnOff.standBy, run: onStandBy },
    { icon: "power", label: t.turnOff.turnOff, run: onTurnOff, main: true },
    { icon: "restart", label: t.turnOff.restart, run: onRestart },
  ]

  return (
    <div className="xp-shade">
      <div ref={box} className="xp-turnoff" role="dialog" aria-modal="true" aria-labelledby={titleId} onKeyDown={onKeyDown}>
        <div className="xp-turnoff-head">
          <h2 id={titleId} className="xp-turnoff-title">
            {t.turnOff.title}
          </h2>
          <Icon name="logo" size={30} className="xp-turnoff-logo" />
        </div>
        <div className="xp-turnoff-body">
          {actions.map((a) => (
            <button key={a.icon} ref={a.main ? off : undefined} type="button" className="xp-turnoff-action" onClick={a.run}>
              <Icon name={a.icon} size={40} />
              <span>{a.label}</span>
            </button>
          ))}
        </div>
        <div className="xp-turnoff-foot">
          <button type="button" className="xp-turnoff-cancel" onClick={onCancel}>
            {t.turnOff.cancel}
          </button>
        </div>
      </div>
    </div>
  )
}
