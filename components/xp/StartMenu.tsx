"use client"

import { useEffect, useRef, useState } from "react"
import { copy, profile, projects } from "@/data/site"
import { cn } from "@/lib/utils"
import { chime } from "./chimes"
import { Icon, type IconName } from "./icons"
import { Menu, type MenuItem } from "./Menu"
import { useDesktop, type AppId } from "./wm"

type Entry = {
  icon: IconName
  label: string
  sub?: string
  app?: AppId
  arg?: string
  href?: string
  run?: () => void
  bold?: boolean
  cascade?: Cascade
}
type Cascade = "all" | "recent"

/** Quanto o mouse para num item antes de abrir (ou fechar) uma cascata. */
const HOVER = 360

/**
 * O menu Iniciar do XP, em duas colunas.
 *
 * À esquerda (branca): os fixados no alto — a categoria em negrito, o
 * programa embaixo, em cinza —, os mais usados com ícone grande e, no pé,
 * "Todos os programas", que abre em cascata (Acessórios, Jogos, Projetos).
 * À direita (azul): os lugares em negrito, o Painel de controle, Executar.
 *
 * Parar o mouse num item com seta abre a cascata; parar em outro a fecha.
 * Teclado: setas para cima e para baixo, → entra na cascata, Esc fecha.
 */
export function StartMenu({
  onClose,
  anchor,
  onSwitchLocale,
}: {
  onClose: (refocus: boolean) => void
  anchor: React.RefObject<HTMLButtonElement | null>
  onSwitchLocale: () => void
}) {
  const { locale, open, setPhase, showTurnOff } = useDesktop()
  const t = copy[locale]
  const ref = useRef<HTMLDivElement>(null)
  const [cascade, setCascade] = useState<Cascade | null>(null)
  const [byKey, setByKey] = useState(false)
  const hover = useRef<number | undefined>(undefined)

  useEffect(() => {
    ref.current?.querySelector<HTMLElement>(".xp-start-item")?.focus()
    const onPointer = (event: PointerEvent) => {
      const target = event.target as Node
      if (ref.current?.contains(target) || anchor.current?.contains(target)) return
      onClose(false)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose(true)
    }
    window.addEventListener("pointerdown", onPointer)
    window.addEventListener("keydown", onKey)
    return () => {
      window.removeEventListener("pointerdown", onPointer)
      window.removeEventListener("keydown", onKey)
      window.clearTimeout(hover.current)
    }
  }, [onClose, anchor])

  const go = (entry: Entry) => {
    onClose(false)
    if (entry.run) entry.run()
    else if (entry.app) open(entry.app, entry.arg)
    else if (entry.href) window.open(entry.href, "_blank", "noopener,noreferrer")
  }

  const own = () => [...(ref.current?.querySelectorAll<HTMLElement>(".xp-start-item, .xp-startmenu-foot button") ?? [])]

  const onKeyDown = (event: React.KeyboardEvent) => {
    const items = own()
    const index = items.indexOf(document.activeElement as HTMLElement)
    if (index < 0) return
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault()
      const next = (index + (event.key === "ArrowDown" ? 1 : -1) + items.length) % items.length
      items[next]?.focus()
    } else if (event.key === "ArrowRight") {
      const which = items[index].dataset.cascade as Cascade | undefined
      if (which) {
        event.preventDefault()
        setByKey(true)
        setCascade(which)
      }
    }
  }

  /** Parar o mouse num item: abre a cascata dele, ou fecha a que estiver aberta. */
  const onHover = (which: Cascade | null) => (event: React.PointerEvent<HTMLElement>) => {
    if (event.pointerType !== "mouse") return
    event.currentTarget.focus({ preventScroll: true })
    window.clearTimeout(hover.current)
    if (cascade === which) return
    hover.current = window.setTimeout(() => {
      setByKey(false)
      setCascade(which)
    }, HOVER)
  }

  const pinned: Entry[] = [
    { icon: "globe", label: t.start.internet, sub: t.apps.github, href: profile.github },
    { icon: "mail", label: t.start.email, sub: t.contact.title, app: "contact" },
  ]
  const recent: Entry[] = [
    { icon: "computer", label: t.apps.about, app: "about" },
    { icon: "taskmgr", label: t.journey.title, app: "journey" },
    { icon: "cmd", label: t.apps.cmd, app: "cmd" },
    { icon: "pinball", label: t.apps.pinball, app: "pinball" },
    { icon: "msn", label: t.msn.title, app: "msn" },
  ]
  const places: Entry[] = [
    { icon: "folderOpen", label: t.apps.projects, app: "projects", bold: true },
    { icon: "document", label: t.start.recent, bold: true, cascade: "recent" },
    { icon: "computer", label: t.start.computer, app: "about", bold: true },
  ]
  const system: Entry[] = [
    { icon: "display", label: t.start.control, app: "display" },
    { icon: "people", label: t.start.network, href: profile.linkedin },
  ]
  const tools: Entry[] = [
    { icon: "run", label: t.start.run, app: "run" },
    { icon: "globe", label: t.start.language, run: onSwitchLocale },
  ]

  const leaf = (entry: Entry): MenuItem => ({ label: entry.label, icon: entry.icon, onSelect: () => go(entry) })
  const projectItems: MenuItem[] = projects.map((p) => leaf({ icon: "project", label: p.name, app: "project", arg: p.slug }))
  const allPrograms: MenuItem[] = [
    {
      label: t.start.accessories,
      icon: "folderPrograms",
      items: [
        leaf({ icon: "cmd", label: t.apps.cmd, app: "cmd" }),
        leaf({ icon: "taskmgr", label: t.journey.title, app: "journey" }),
        leaf({ icon: "mail", label: t.contact.title, app: "contact" }),
        leaf({ icon: "run", label: t.start.run, app: "run" }),
        leaf({ icon: "wordpad", label: t.wordpad.name, app: "cv" }),
      ],
    },
    {
      label: t.start.games,
      icon: "folderPrograms",
      items: [
        leaf({ icon: "mines", label: t.apps.mines, app: "mines" }),
        leaf({ icon: "solitaire", label: t.apps.solitaire, app: "solitaire" }),
        leaf({ icon: "pinball", label: t.apps.pinball, app: "pinball" }),
        "-",
        leaf({ icon: "bughunt", label: t.apps.bughunt, app: "bughunt" }),
        leaf({ icon: "klondike", label: t.apps.klondike, app: "klondike" }),
        leaf({ icon: "pinball", label: t.apps.deploy, app: "deploy" }),
      ],
    },
    { label: t.start.projects, icon: "folderPrograms", items: projectItems },
    "-",
    leaf({ icon: "msn", label: t.msn.title, app: "msn" }),
    leaf({ icon: "computer", label: t.apps.about, app: "about" }),
    leaf({ icon: "folderOpen", label: t.apps.projects, app: "projects" }),
    leaf({ icon: "globe", label: t.apps.github, href: profile.github }),
    leaf({ icon: "people", label: t.apps.linkedin, href: profile.linkedin }),
  ]

  const closeCascade = (refocus: boolean) => {
    const which = cascade
    setCascade(null)
    if (refocus) ref.current?.querySelector<HTMLElement>(`[data-cascade="${which}"]`)?.focus()
    else onClose(false)
  }

  const item = (entry: Entry, key: string, size: 24 | 32) => (
    <div key={key} className="xp-start-slot">
      <button
        type="button"
        role="menuitem"
        className={cn("xp-start-item", cascade && cascade === entry.cascade && "is-open")}
        data-cascade={entry.cascade}
        aria-haspopup={entry.cascade ? "menu" : undefined}
        aria-expanded={entry.cascade ? cascade === entry.cascade : undefined}
        onPointerEnter={onHover(entry.cascade ?? null)}
        onClick={() => {
          if (entry.cascade) {
            setByKey(true)
            setCascade(cascade === entry.cascade ? null : entry.cascade)
          } else go(entry)
        }}
      >
        <Icon name={entry.icon} size={size} />
        <span>
          <span className={entry.bold || entry.sub ? "font-bold" : undefined}>{entry.label}</span>
          {entry.sub && <span className="xp-start-sub">{entry.sub}</span>}
        </span>
        {entry.cascade && <span className="xp-start-arrow" aria-hidden="true" />}
      </button>
      {entry.cascade === "recent" && cascade === "recent" && (
        <Menu
          items={[leaf({ icon: "wordpadDoc", label: t.apps.cv, app: "cv" }), ...projectItems]}
          root={false}
          icons
          label={entry.label}
          focusFirst={byKey}
          className="xp-start-cascade"
          onClose={closeCascade}
        />
      )}
    </div>
  )

  return (
    <div ref={ref} className="xp-startmenu" role="menu" aria-label={t.start.button} onKeyDown={onKeyDown}>
      <div className="xp-startmenu-head">
        <span className="xp-avatar">
          <Icon name="avatarOwner" size={42} />
        </span>
        <strong>{t.welcome.owner}</strong>
      </div>
      <div className="xp-startmenu-cols">
        <div className="xp-startmenu-left">
          {pinned.map((e, i) => item(e, `p${i}`, 32))}
          <hr />
          {recent.map((e, i) => item(e, `r${i}`, 32))}
          <div className="xp-startmenu-spacer" />
          <hr />
          <div className="xp-start-slot xp-allprograms">
            <button
              type="button"
              role="menuitem"
              data-cascade="all"
              aria-haspopup="menu"
              aria-expanded={cascade === "all"}
              className={cn("xp-start-item xp-allprograms-button", cascade === "all" && "is-open")}
              onPointerEnter={onHover("all")}
              onClick={() => {
                setByKey(true)
                setCascade(cascade === "all" ? null : "all")
              }}
            >
              <span className="font-bold">{t.start.allPrograms}</span>
              <span className="xp-allprograms-arrow" aria-hidden="true" />
            </button>
            {cascade === "all" && (
              <Menu
                items={allPrograms}
                root={false}
                icons
                label={t.start.allPrograms}
                focusFirst={byKey}
                className="xp-start-cascade xp-allprograms-menu"
                onClose={closeCascade}
              />
            )}
          </div>
        </div>
        <div className="xp-startmenu-right">
          {places.map((e, i) => item(e, `l${i}`, 24))}
          <hr />
          {system.map((e, i) => item(e, `s${i}`, 24))}
          <hr />
          {tools.map((e, i) => item(e, `t${i}`, 24))}
        </div>
      </div>
      <div className="xp-startmenu-foot">
        <button
          type="button"
          role="menuitem"
          onPointerEnter={onHover(null)}
          onClick={() => {
            onClose(false)
            chime("logoff")
            setPhase("welcome")
          }}
        >
          <Icon name="logOff" size={24} />
          {t.start.logOff}
        </button>
        <button
          type="button"
          role="menuitem"
          onPointerEnter={onHover(null)}
          onClick={() => {
            onClose(false)
            showTurnOff()
          }}
        >
          <Icon name="power" size={24} />
          {t.start.turnOff}
        </button>
      </div>
    </div>
  )
}
