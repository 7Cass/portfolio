"use client"

import { useEffect, useEffectEvent, useRef } from "react"
import { copy, type Locale } from "@/data/site"
import { Icon } from "../icons"
import { useAnyInput } from "./Off"

/**
 * "JP XP": o que vem antes do último espaço é o nome grande, o resto vai em
 * laranja, menor, por cima e à direita. Usado no boot e nas boas-vindas.
 */
export function Wordmark({ name, className }: { name: string; className?: string }) {
  const cut = name.lastIndexOf(" ")
  if (cut < 1) return <span className={className}>{name}</span>
  return (
    <span className={className}>
      <span className="sr-only">{name}</span>
      <span aria-hidden="true">
        {name.slice(0, cut)}
        <span className="xp-sup">{name.slice(cut + 1)}</span>
      </span>
    </span>
  )
}

/** Quanto o boot dura depois de a página hidratar. */
const DURATION = 2600

/**
 * A tela de boot: a marca, a trilha com os três blocos correndo e o
 * copyright no canto.
 *
 * Vem no HTML do servidor e anima só com CSS, então já roda antes da
 * hidratação. Quando esta aba já ligou, o script do <head> marca `booted` no
 * <html> e o CSS a esconde antes de pintar (`.xp-boot:not(.is-live)`). Com a
 * página viva (`live`), conta o tempo e aceita qualquer tecla ou clique.
 */
export function Boot({ locale, live, onDone }: { locale: Locale; live: boolean; onDone: () => void }) {
  const t = copy[locale]
  const done = useRef(false)
  const finish = () => {
    if (done.current) return
    done.current = true
    onDone()
  }
  const onTimeout = useEffectEvent(finish)

  useAnyInput(finish, { enabled: live, grace: 0 })

  useEffect(() => {
    if (!live) return
    const timer = window.setTimeout(onTimeout, DURATION)
    return () => window.clearTimeout(timer)
  }, [live])

  return (
    <div className={live ? "xp-boot is-live" : "xp-boot"} role="status" aria-label={t.os.name}>
      <div className="xp-boot-center" aria-hidden="true">
        <div className="xp-boot-brand">
          <Icon name="logo" size={76} className="xp-boot-logo" />
          <div className="xp-boot-word">
            <Wordmark name={t.os.name} className="xp-boot-name" />
            <span className="xp-boot-edition">{t.os.edition}</span>
          </div>
        </div>
        <div className="xp-boot-track">
          <div className="xp-boot-run">
            <i />
            <i />
            <i />
          </div>
        </div>
      </div>
      <p className="xp-boot-copy">{t.boot.copyright}</p>
      <button type="button" className="xp-boot-skip" onClick={finish}>
        {t.boot.skip}
      </button>
    </div>
  )
}
