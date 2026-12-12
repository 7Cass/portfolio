"use client"

import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from "react"
import { copy, locales, type Locale } from "@/data/site"
import { BOOTED_KEY, SESSION_KEY } from "@/lib/themes"
import { syncBrowserBar } from "@/lib/theme"
import { APPS } from "./apps/registry"
import { MsnToast } from "./apps/msn/Toast"
import { chime } from "./chimes"
import { DesktopIcons } from "./DesktopIcons"
import { Eggs } from "./Eggs"
import { SoftCursor } from "./SoftCursor"
import { Boot } from "./screens/Boot"
import { Bsod } from "./screens/Bsod"
import { Off, Standby } from "./screens/Off"
import { TurnOffDialog } from "./screens/TurnOffDialog"
import { Welcome } from "./screens/Welcome"
import { Taskbar, type Balloon } from "./Taskbar"
import { Wallpaper } from "./Wallpaper"
import { Window } from "./Window"
import { DesktopContext, focusedId, reduce, winId, type AppId, type Desktop as DesktopApi, type Phase, type Toast, type Win } from "./wm"

/** A janela que vem aberta: o "Sobre mim" já diz quem é e o que faz. */
const INITIAL: Win[] = [{ id: "about", app: "about", x: null, y: null, ...APPS.about.size, z: 1, min: false, max: false }]

const BALLOON_KEY = "xp-balloon"
let busyTimer = 0
/** A seta com ampulheta enquanto o programa "abre", como no XP. */
function busy() {
  const root = document.documentElement
  root.classList.add("is-busy")
  window.clearTimeout(busyTimer)
  busyTimer = window.setTimeout(() => root.classList.remove("is-busy"), 650)
}

/** Janelas do Explorer: abrir uma faz o "tec" de navegar. */
const EXPLORER = new Set<AppId>(["projects", "project", "recycle"])
/** O "João Pedro acabou de entrar", uma vez por sessão, depois do balão. */
const SIGNIN_KEY = "xp-msn-signin"

function mark(key: string) {
  try {
    sessionStorage.setItem(key, "1")
  } catch {
    // Sem storage, a próxima página só repete o boot.
  }
}

/**
 * O desktop: fases (boot → boas-vindas → área de trabalho, e desligar,
 * espera, tela azul), as janelas, a barra de tarefas e os diálogos.
 *
 * O servidor manda a área de trabalho pronta com o "Sobre mim" aberto e a
 * tela de boot por cima. O boot é CSS puro até a hidratação; o script do
 * <head> marca `booted` quando esta aba já ligou (ou com movimento
 * reduzido), e aí o CSS esconde o boot antes de ele pintar.
 */
export function Desktop({ locale }: { locale: Locale }) {
  const t = copy[locale]
  const [windows, dispatch] = useReducer(reduce, INITIAL)
  const [phase, setPhaseState] = useState<Phase>("boot")
  const [hydrated, setHydrated] = useState(false)
  const [turnOff, setTurnOff] = useState(false)
  const [balloon, setBalloon] = useState<Balloon | null>(null)
  const [toastState, setToast] = useState<(Toast & { key: number }) | null>(null)
  /** Janela → o `z` dela quando pediu atenção; pisca até subir acima disso. */
  const [flashes, setFlashes] = useState<Record<string, number>>({})
  const cascade = useRef(0)
  /** As boas-vindas vieram do boot (entram sozinhas) ou de um logoff (esperam o clique). */
  const [fromBoot, setFromBoot] = useState(false)
  /** Janelas abertas agora, para o `open` saber se vai abrir uma nova. */
  const openIds = useRef(new Set<string>())
  useEffect(() => {
    openIds.current = new Set(windows.map((w) => w.id))
  }, [windows])

  const setPhase = useCallback((next: Phase) => {
    setPhaseState(next)
    if (next === "desktop") {
      mark(BOOTED_KEY)
      document.documentElement.classList.add("booted")
    }
  }, [])

  // Primeira montagem: decidir a fase e restaurar as janelas da outra língua.
  useEffect(() => {
    const root = document.documentElement
    syncBrowserBar()
    try {
      const saved = sessionStorage.getItem(SESSION_KEY)
      if (saved) {
        sessionStorage.removeItem(SESSION_KEY)
        dispatch({ type: "restore", windows: JSON.parse(saved) as Win[] })
      }
    } catch {
      // Guardado ilegível: fica a janela padrão.
    }
    root.classList.remove("restoring")
    // eslint-disable-next-line react-hooks/set-state-in-effect -- a fase depende do que o <head> marcou no <html>, que o servidor não vê
    setHydrated(true)
    if (root.classList.contains("booted")) setPhaseState("desktop")
  }, [])

  const notify = useCallback((title: string, body: string, onClick?: () => void) => {
    chime("balloon")
    setBalloon({ title, body, onClick, key: Date.now() })
  }, [])

  const toast = useCallback((next: Toast) => setToast({ ...next, key: Date.now() }), [])
  const closeToast = useCallback(() => setToast(null), [])
  const flash = useCallback((win: Win) => setFlashes((f) => ({ ...f, [win.id]: win.z })), [])

  const open = useCallback((app: AppId, arg?: string) => {
    const def = APPS[app]
    if (EXPLORER.has(app)) chime("navigate")
    if (!openIds.current.has(winId(app, arg))) busy()
    // Cada janela nova nasce um degrau abaixo e à direita da anterior, como
    // no XP — senão elas se empilham exatamente uma sobre a outra.
    const step = (cascade.current++ % 6) * 26
    const narrow = window.innerWidth <= 640
    const w = Math.min(def.size.w, window.innerWidth - 16)
    const h = Math.min(def.size.h, window.innerHeight - 30 - 16)
    let x = Math.max(8, Math.round((window.innerWidth - w) / 2) - 80 + step)
    let y = Math.max(8, Math.round((window.innerHeight - 30 - h) / 2) - 50 + step)
    if (def.place === "corner") {
      x = 4
      y = Math.max(8, window.innerHeight - 30 - h - 4)
    }
    if (def.place === "right") {
      x = Math.max(8, window.innerWidth - w - 24)
      y = 24
    }
    dispatch({ type: "open", app, arg, size: { w, h }, at: narrow ? undefined : { x, y } })
  }, [])

  // O balão da bandeja, uma vez por sessão, logo que a área de trabalho aparece.
  useEffect(() => {
    if (phase !== "desktop") return
    try {
      if (sessionStorage.getItem(BALLOON_KEY)) return
    } catch {
      return
    }
    const timer = window.setTimeout(() => {
      mark(BALLOON_KEY)
      notify(t.balloon.title, t.balloon.body, () => open("contact"))
    }, 1800)
    return () => window.clearTimeout(timer)
  }, [phase, notify, open, t.balloon.title, t.balloon.body])

  // O MSN "entra" depois que o balão da bandeja já foi embora.
  useEffect(() => {
    if (phase !== "desktop") return
    try {
      if (sessionStorage.getItem(SIGNIN_KEY)) return
    } catch {
      return
    }
    const timer = window.setTimeout(() => {
      mark(SIGNIN_KEY)
      toast({ title: t.msn.contact, body: t.msn.signedIn, sound: "signin", onClick: () => open("chat") })
    }, 13000)
    return () => window.clearTimeout(timer)
  }, [phase, toast, open, t.msn.contact, t.msn.signedIn])

  /** Troca de língua: navegação de verdade, mas as janelas vão junto. */
  const switchLocale = useCallback(() => {
    const target: Locale = locale === "pt" ? "en" : "pt"
    try {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(windows))
      sessionStorage.setItem(BOOTED_KEY, "1")
    } catch {
      // Sem storage a página nova só começa do zero.
    }
    window.location.assign(locales[target].path)
  }, [locale, windows])

  const focused = focusedId(windows)
  const attention = useMemo(() => {
    const set = new Set<string>()
    for (const w of windows) {
      const z = flashes[w.id]
      if (z !== undefined && w.z <= z && w.id !== focused) set.add(w.id)
    }
    return set
  }, [windows, flashes, focused])

  const api: DesktopApi = useMemo(
    () => ({
      locale,
      windows,
      focused,
      phase,
      open,
      dispatch,
      setPhase,
      notify,
      showTurnOff: () => setTurnOff(true),
      toast,
      flash,
      attention,
    }),
    [locale, windows, focused, phase, open, setPhase, notify, toast, flash, attention]
  )

  const restart = () => {
    setTurnOff(false)
    dispatch({ type: "closeAll" })
    dispatch({ type: "restore", windows: INITIAL })
    setPhaseState("boot")
  }

  return (
    <DesktopContext.Provider value={api}>
      <div className="xp-desktop" id="area-de-trabalho" aria-hidden={phase !== "desktop" && hydrated ? true : undefined}>
        <Wallpaper className="xp-wallpaper" />
        <h1 className="sr-only">
          {locale === "pt" ? "João Pedro Arruda — desenvolvedor fullstack" : "João Pedro Arruda — fullstack developer"}
        </h1>
        <DesktopIcons />
        <div className="xp-windows">
          {windows.map((win) => {
            const def = APPS[win.app]
            const App = def.Component
            return (
              <Window
                key={win.id}
                win={win}
                title={def.title(t, win.arg)}
                icon={def.icon}
                resizable={def.resizable !== false}
                dialog={def.dialog}
              >
                <App win={win} />
              </Window>
            )
          })}
        </div>
        <Taskbar balloon={balloon} onBalloonClose={() => setBalloon(null)} onSwitchLocale={switchLocale} />
        {toastState && phase === "desktop" && (
          <MsnToast key={toastState.key} toast={toastState} onClose={closeToast} />
        )}
      </div>

      {turnOff && (
        <TurnOffDialog
          locale={locale}
          onCancel={() => setTurnOff(false)}
          onStandBy={() => {
            setTurnOff(false)
            setPhaseState("standby")
          }}
          onTurnOff={() => {
            chime("shutdown")
            setTurnOff(false)
            setPhaseState("off")
          }}
          onRestart={() => {
            chime("shutdown")
            restart()
          }}
        />
      )}

      {phase === "boot" && (
        <Boot
          locale={locale}
          live={hydrated}
          onDone={() => {
            setFromBoot(true)
            setPhaseState("welcome")
          }}
        />
      )}
      {phase === "welcome" && (
        <Welcome
          locale={locale}
          auto={fromBoot}
          onLogin={() => {
            setFromBoot(false)
            setPhase("desktop")
          }}
          onTurnOff={() => setTurnOff(true)}
        />
      )}
      {phase === "standby" && <Standby onWake={() => setPhaseState("desktop")} />}
      {phase === "off" && <Off locale={locale} onPowerOn={restart} />}
      {phase === "bsod" && <Bsod locale={locale} onDismiss={restart} />}

      <Eggs />
      <SoftCursor />
    </DesktopContext.Provider>
  )
}
