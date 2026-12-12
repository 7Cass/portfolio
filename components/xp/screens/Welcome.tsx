"use client"

import { useEffect, useEffectEvent, useId, useRef, useState, type FormEvent, type KeyboardEvent } from "react"
import { copy, type Locale } from "@/data/site"
import { Icon } from "../icons"
import { chime } from "../chimes"
import { Wordmark } from "./Boot"

/** Quanto o "Bem-vindo" fica na tela antes da área de trabalho. */
const LOADING = 1200
/** Vindo do boot, sem ninguém mexer, entra como Visitante sozinho depois disto. */
const AUTO = 2500

type Mode = "idle" | "owner" | "loading"

/**
 * A tela de boas-vindas: faixas azuis em cima e embaixo, a marca à esquerda
 * do divisor e os dois usuários à direita.
 *
 * O Visitante entra. O dono abre o campo de senha, como no XP — mas não há
 * senha: qualquer tentativa sacode o campo e mostra a dica, que aponta para o
 * e-mail (e, de quebra, para o Visitante).
 */
export function Welcome({
  locale,
  auto = false,
  onLogin,
  onTurnOff,
}: {
  locale: Locale
  /** Entrar sozinho como Visitante se ninguém tocar em nada (quem chega pelo link não precisa clicar). */
  auto?: boolean
  onLogin: () => void
  onTurnOff: () => void
}) {
  const t = copy[locale]
  const w = t.welcome
  const [mode, setMode] = useState<Mode>("idle")
  const [hint, setHint] = useState(false)
  const [shake, setShake] = useState(false)
  const guest = useRef<HTMLButtonElement>(null)
  const owner = useRef<HTMLButtonElement>(null)
  const field = useRef<HTMLInputElement>(null)
  const formId = useId()
  const hintId = useId()
  const login = useEffectEvent(onLogin)

  useEffect(() => {
    guest.current?.focus({ preventScroll: true })
  }, [])

  // Entrada automática: qualquer clique ou tecla antes do tempo a cancela.
  const [waiting, setWaiting] = useState(auto)
  useEffect(() => {
    if (!waiting || mode !== "idle") return
    const stop = () => setWaiting(false)
    const timer = window.setTimeout(() => setMode("loading"), AUTO)
    window.addEventListener("pointerdown", stop, true)
    window.addEventListener("keydown", stop, true)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener("pointerdown", stop, true)
      window.removeEventListener("keydown", stop, true)
    }
  }, [waiting, mode])

  useEffect(() => {
    if (mode === "owner") field.current?.focus({ preventScroll: true })
    if (mode !== "loading") return
    const timer = window.setTimeout(login, LOADING)
    return () => window.clearTimeout(timer)
  }, [mode])

  const closeOwner = () => {
    setMode("idle")
    setHint(false)
    owner.current?.focus({ preventScroll: true })
  }

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape" && mode === "owner") {
      e.preventDefault()
      closeOwner()
    }
  }

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setHint(true)
    setShake(true)
    field.current?.select()
  }

  if (mode === "loading") {
    return (
      <div className="xp-welcome is-loading">
        <div className="xp-welcome-top" />
        <div className="xp-welcome-mid">
          <p className="xp-welcome-loading" role="status">
            {w.loading}
          </p>
        </div>
        <div className="xp-welcome-bottom" />
      </div>
    )
  }

  return (
    <div className="xp-welcome" onKeyDown={onKeyDown}>
      <div className="xp-welcome-top" />
      <div className="xp-welcome-mid">
        <div className="xp-welcome-brand">
          <div className="xp-welcome-mark">
            <Icon name="logo" size={64} />
            <Wordmark name={t.os.name} className="xp-welcome-os" />
          </div>
          <p className="xp-welcome-begin">{w.begin}</p>
        </div>

        <div className="xp-welcome-divider" aria-hidden="true" />

        <ul className="xp-welcome-users" role="list">
          <li>
            <button ref={guest} type="button" className="xp-user" onClick={() => {
                chime("startup")
                setMode("loading")
              }}>
              <span className="xp-user-frame">
                <Icon name="avatarGuest" size={56} />
              </span>
              <span className="xp-user-text">
                <span className="xp-user-name">{w.guest}</span>
              </span>
            </button>
          </li>
          <li className={mode === "owner" ? "is-open" : undefined}>
            <button
              ref={owner}
              type="button"
              className="xp-user"
              aria-expanded={mode === "owner"}
              aria-controls={formId}
              onClick={() => (mode === "owner" ? closeOwner() : setMode("owner"))}
            >
              <span className="xp-user-frame">
                <Icon name="avatarOwner" size={56} />
              </span>
              <span className="xp-user-text">
                <span className="xp-user-name">{w.owner}</span>
                <span className="xp-user-role">{w.ownerRole}</span>
              </span>
            </button>
            <form id={formId} className="xp-user-login" hidden={mode !== "owner"} onSubmit={submit}>
              <label className="xp-user-label" htmlFor={`${formId}-pw`}>
                {w.password}
              </label>
              <div className="xp-user-row">
                <input
                  ref={field}
                  id={`${formId}-pw`}
                  className={shake ? "xp-user-pw is-shaking" : "xp-user-pw"}
                  type="password"
                  autoComplete="off"
                  aria-describedby={hint ? hintId : undefined}
                  onAnimationEnd={() => setShake(false)}
                />
                <button type="submit" className="xp-user-go" aria-label={t.projects.go}>
                  <Icon name="go" size={28} />
                </button>
              </div>
              <div aria-live="polite">
                {hint && (
                  <p id={hintId} className="xp-pwhint">
                    {w.hint}
                  </p>
                )}
              </div>
            </form>
          </li>
        </ul>
      </div>
      <div className="xp-welcome-bottom">
        <button type="button" className="xp-welcome-power" onClick={onTurnOff}>
          <Icon name="power" size={26} />
          <span>{w.turnOff}</span>
        </button>
      </div>
    </div>
  )
}
