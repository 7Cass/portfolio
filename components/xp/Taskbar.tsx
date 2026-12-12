"use client"

import { useEffect, useRef, useState, useSyncExternalStore } from "react"
import { copy, locales, type Copy, type Locale } from "@/data/site"
import { cn } from "@/lib/utils"
import { APPS } from "./apps/registry"
import { Icon } from "./icons"
import { Menu } from "./Menu"
import { chime } from "./chimes"
import { DEFAULT_VOLUME, getVolume, isMuted, setMuted, setVolume, subscribeMuted } from "./sound"
import { StartMenu } from "./StartMenu"
import { useDesktop } from "./wm"
import { DesktopPortal, systemMenu } from "./Window"

export interface Balloon {
  title: string
  body: string
  onClick?: () => void
  key: number
}

/* O relógio: um minuto por vez, lido de um store externo (sem hidratação
   discordante — no servidor ele não existe). */
function subscribeMinute(onChange: () => void) {
  const id = window.setInterval(onChange, 15_000)
  return () => window.clearInterval(id)
}
const minuteNow = () => Math.floor(Date.now() / 60_000)

const STEP_KEYS = new Set(["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "PageUp", "PageDown", "Home", "End"])

/**
 * O alto-falante da bandeja. Um clique abre o controle do XP: a régua de volume
 * (soltar toca o "ding" no volume novo) e o Mudo. Clicar fora fecha.
 */
function Volume({ t }: { t: Copy["tray"] }) {
  const muted = useSyncExternalStore(subscribeMuted, isMuted, () => false)
  const volume = useSyncExternalStore(subscribeMuted, getVolume, () => DEFAULT_VOLUME)
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const slider = useRef<HTMLInputElement>(null)
  const label = muted ? t.soundOff : `${t.volume}: ${Math.round(volume * 100)}%`

  useEffect(() => {
    if (!open) return
    slider.current?.focus()
    const down = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false)
    }
    const key = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return
      setOpen(false)
      button.current?.focus()
    }
    document.addEventListener("pointerdown", down, true)
    document.addEventListener("keydown", key)
    return () => {
      document.removeEventListener("pointerdown", down, true)
      document.removeEventListener("keydown", key)
    }
  }, [open])

  return (
    <div ref={root} className="xp-volume">
      {open && (
        <div className="xp-volume-pop" role="group" aria-label={t.volume}>
          <p aria-hidden="true">{t.volume}</p>
          <div className="xp-volume-rail">
            <input
              ref={slider}
              type="range"
              min={0}
              max={100}
              step={5}
              className="xp-volume-slider"
              aria-label={t.volume}
              aria-valuetext={`${Math.round(volume * 100)}%`}
              value={Math.round(volume * 100)}
              onChange={(event) => setVolume(Number(event.target.value) / 100)}
              onPointerUp={() => chime("ding")}
              onKeyUp={(event) => STEP_KEYS.has(event.key) && chime("ding")}
            />
          </div>
          <label className="xp-volume-mute">
            <input type="checkbox" checked={muted} onChange={(event) => setMuted(event.target.checked)} />
            {t.mute}
          </label>
        </div>
      )}
      <button
        ref={button}
        type="button"
        className="xp-tray-icon"
        aria-expanded={open}
        title={label}
        aria-label={label}
        onClick={() => setOpen((o) => !o)}
      >
        <svg viewBox="0 0 16 16" width={16} height={16} aria-hidden="true" focusable="false">
          <path d="M2 5.5H5L8.5 2.5V13.5L5 10.5H2Z" fill="#e8e8e8" stroke="#3a3a3a" strokeWidth={0.9} strokeLinejoin="round" />
          {muted ? (
            <g stroke="#e3261b" strokeWidth={1.8} strokeLinecap="round">
              <path d="M10.5 5.5L14.5 10.5M14.5 5.5L10.5 10.5" />
            </g>
          ) : (
            <g fill="none" stroke="#fff" strokeWidth={1.1} strokeLinecap="round">
              <path d="M10.5 5.6Q11.8 8 10.5 10.4" />
              <path d="M12.3 4Q14.6 8 12.3 12" />
            </g>
          )}
        </svg>
      </button>
    </div>
  )
}

function Clock({ locale }: { locale: Locale }) {
  const minute = useSyncExternalStore(subscribeMinute, minuteNow, () => null)
  if (minute === null) return <span className="xp-clock" />
  const date = new Date(minute * 60_000)
  const lang = locales[locale].htmlLang
  return (
    <time
      className="xp-clock"
      dateTime={date.toISOString()}
      title={date.toLocaleDateString(lang, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
    >
      {date.toLocaleTimeString(lang, { hour: "2-digit", minute: "2-digit" })}
    </time>
  )
}

/**
 * A barra de tarefas: Iniciar, um botão por janela, e a bandeja com a
 * língua e o relógio. O botão de uma janela faz o que fazia no XP: se ela
 * está na frente, minimiza; senão, traz para a frente.
 *
 * O balão sai da bandeja (é ali que o XP avisava as coisas) e some sozinho.
 */
export function Taskbar({
  balloon,
  onBalloonClose,
  onSwitchLocale,
}: {
  balloon: Balloon | null
  onBalloonClose: () => void
  onSwitchLocale: () => void
}) {
  const { locale, windows, focused, dispatch, open, attention } = useDesktop()
  const t = copy[locale]
  const [startOpen, setStartOpen] = useState(false)
  const [menu, setMenu] = useState<{ x: number; y: number; win?: string } | null>(null)

  // Ctrl+Esc abre o Iniciar, como a tecla do logo.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.ctrlKey && event.key === "Escape") {
        event.preventDefault()
        setStartOpen((o) => !o)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])
  const startRef = useRef<HTMLButtonElement>(null)

  // Ordem de abertura, não de foco: os botões não trocam de lugar a cada clique.
  const tasks = windows

  useEffect(() => {
    if (!balloon) return
    const id = window.setTimeout(onBalloonClose, 9000)
    return () => window.clearTimeout(id)
  }, [balloon, onBalloonClose])

  return (
    <>
      <div
        className="xp-taskbar"
        role="navigation"
        aria-label={t.start.button}
        onContextMenu={(event) => {
          event.preventDefault()
          const task = (event.target as HTMLElement).closest<HTMLElement>("[data-task]")
          setMenu({ x: event.clientX, y: event.clientY - 4, win: task?.dataset.task })
        }}
      >
        <button
          ref={startRef}
          type="button"
          className="xp-start"
          aria-expanded={startOpen}
          aria-haspopup="menu"
          onClick={() => setStartOpen((open) => !open)}
        >
          <Icon name="logo" size={20} />
          <span>{t.start.button}</span>
        </button>
        <ul role="list" className="xp-tasks">
          {tasks.map((win) => {
            const def = APPS[win.app]
            const title = def.title(t, win.arg)
            const isFront = focused === win.id
            return (
              <li key={win.id}>
                <button
                  type="button"
                  className={cn("xp-task", isFront && "is-active", attention.has(win.id) && "is-flashing")}
                  data-task={win.id}
                  aria-pressed={isFront}
                  title={title}
                  onClick={() => dispatch(isFront ? { type: "minimize", id: win.id } : { type: "focus", id: win.id })}
                >
                  <Icon name={def.icon} size={16} />
                  <span>{title}</span>
                </button>
              </li>
            )
          })}
        </ul>
        <div className="xp-tray">
          <button type="button" className="xp-lang" onClick={onSwitchLocale} title={t.tray.language} aria-label={t.tray.language}>
            {locales[locale].label}
          </button>
          <button
            type="button"
            className="xp-tray-icon"
            title={`${t.msn.title} - ${t.msn.online}`}
            aria-label={t.msn.title}
            onClick={() => open("msn")}
          >
            <Icon name="msn" size={16} />
          </button>
          <Volume t={t.tray} />
          <Clock locale={locale} />
        </div>
      </div>

      {menu && (
        <DesktopPortal>
          <Menu
            items={(() => {
              const win = windows.find((w) => w.id === menu.win)
              if (win) {
                const def = APPS[win.app]
                return systemMenu(win, t.window, dispatch, { resizable: def.resizable !== false, dialog: def.dialog })
              }
              return [
                { label: t.taskbar.cascade, disabled: !windows.some((w) => !w.min), onSelect: () => dispatch({ type: "cascade" }) },
                "-",
                { label: t.taskbar.showDesktop, onSelect: () => dispatch({ type: "minimizeAll" }) },
                "-",
                { label: t.taskbar.taskManager, onSelect: () => open("journey") },
                "-",
                { label: t.taskbar.properties, onSelect: () => open("display") },
              ]
            })()}
            style={{ left: Math.min(menu.x, window.innerWidth - 200), bottom: window.innerHeight - menu.y }}
            onClose={() => setMenu(null)}
          />
        </DesktopPortal>
      )}

      {startOpen && (
        <StartMenu
          onClose={(refocus) => {
            setStartOpen(false)
            if (refocus) startRef.current?.focus()
          }}
          anchor={startRef}
          onSwitchLocale={onSwitchLocale}
        />
      )}

      {balloon && (
        <div className="xp-balloon" role="status" key={balloon.key}>
          <div className="xp-balloon-head">
            <Icon name="info" size={16} />
            <strong>{balloon.title}</strong>
            <button type="button" className="xp-balloon-close" aria-label={t.balloon.close} onClick={onBalloonClose} />
          </div>
          {balloon.onClick ? (
            <button
              type="button"
              className="xp-balloon-body"
              onClick={() => {
                balloon.onClick?.()
                onBalloonClose()
              }}
            >
              {balloon.body}
            </button>
          ) : (
            <p className="xp-balloon-body">{balloon.body}</p>
          )}
        </div>
      )}
    </>
  )
}
