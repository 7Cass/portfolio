"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { copy, profile } from "@/data/site"
import { cn } from "@/lib/utils"
import { Icon, type IconName } from "./icons"
import { Menu, type MenuItem } from "./Menu"
import { useDesktop, type AppId } from "./wm"

type Labels = (typeof copy)["pt"]["apps"]
type Kind = "system" | "folder" | "program" | "shortcut"

type Item = { key: string; icon: IconName; label: (t: Labels) => string; kind: Kind; shortcut?: boolean } & (
  | { app: AppId }
  | { href: string }
)

const ITEMS: Item[] = [
  { key: "about", icon: "computer", label: (t) => t.about, kind: "system", app: "about" },
  { key: "projects", icon: "folder", label: (t) => t.projects, kind: "folder", app: "projects" },
  { key: "journey", icon: "taskmgr", label: (t) => t.journey, kind: "program", app: "journey" },
  { key: "contact", icon: "mail", label: (t) => t.contact, kind: "program", app: "contact" },
  { key: "cv", icon: "wordpadDoc", label: (t) => t.cv, kind: "program", app: "cv" },
  { key: "cmd", icon: "cmd", label: (t) => t.cmd, kind: "program", app: "cmd" },
  { key: "github", icon: "globe", label: (t) => t.github, kind: "shortcut", shortcut: true, href: profile.github },
  { key: "linkedin", icon: "people", label: (t) => t.linkedin, kind: "shortcut", shortcut: true, href: profile.linkedin },
  { key: "pinball", icon: "pinball", label: (t) => t.pinball, kind: "shortcut", shortcut: true, app: "pinball" },
  { key: "recycle", icon: "recycleFull", label: (t) => t.recycle, kind: "system", app: "recycle" },
]

/** A grade dos ícones, em px. Repetida no xp.css (`.xp-icons`). */
const CELL_W = 78
const CELL_H = 76
const PAD_X = 6
const PAD_Y = 8
/** Quanto o ponteiro anda antes de um clique virar arrasto. */
const SLOP = 4

const STORE = "xp-icons"

type Point = { x: number; y: number }
type Layout = Record<string, Point>
type Saved = { pos: Layout | null; grid: boolean; order: string[] }

type Drag = {
  pointer: number
  start: Point
  keys: string[]
  origin: Layout
  moved: boolean
}
type Band = { pointer: number; button: number; start: Point; now: Point; base: Set<string>; moved: boolean }
type MenuState = { x: number; y: number; target: "desktop" | "icons" }

const cellOf = (p: Point) => ({ c: Math.round((p.x - PAD_X) / CELL_W), r: Math.round((p.y - PAD_Y) / CELL_H) })
const atCell = (c: number, r: number): Point => ({ x: PAD_X + c * CELL_W, y: PAD_Y + r * CELL_H })

/**
 * Encaixa `moving` na grade perto de onde caíram, sem pisar em ninguém: cada
 * um pega a casa pedida ou a livre mais próxima. Quem não se mexe fica.
 */
function settle(layout: Layout, moving: string[], cols: number, rows: number): Layout {
  const next: Layout = { ...layout }
  const taken = new Set<string>()
  for (const [key, p] of Object.entries(layout)) {
    if (moving.includes(key)) continue
    const { c, r } = cellOf(p)
    taken.add(`${c},${r}`)
  }
  for (const key of moving) {
    const want = cellOf(layout[key])
    const wc = Math.min(Math.max(want.c, 0), cols - 1)
    const wr = Math.min(Math.max(want.r, 0), rows - 1)
    let best: { c: number; r: number } | null = null
    let bestD = Infinity
    for (let c = 0; c < cols; c++) {
      for (let r = 0; r < rows; r++) {
        if (taken.has(`${c},${r}`)) continue
        const d = (c - wc) ** 2 + (r - wr) ** 2
        if (d < bestD) {
          bestD = d
          best = { c, r }
        }
      }
    }
    if (!best) best = { c: wc, r: wr }
    taken.add(`${best.c},${best.r}`)
    next[key] = atCell(best.c, best.r)
  }
  return next
}

function load(): Saved | null {
  try {
    const raw = localStorage.getItem(STORE)
    return raw ? (JSON.parse(raw) as Saved) : null
  } catch {
    return null
  }
}

/**
 * Os ícones da área de trabalho, como no XP.
 *
 * - Um clique seleciona, dois abrem; Enter e toque abrem direto.
 * - Arrastar move o ícone (ou todos os selecionados); com "Alinhar à grade"
 *   ele cai na casa livre mais perto. A posição fica guardada no navegador.
 * - Arrastar no vazio, com o botão esquerdo ou o direito, desenha o
 *   retângulo de seleção; Ctrl soma à seleção. Com o direito, ao soltar
 *   abre o menu de contexto.
 *
 * Antes de alguém arrastar, a posição é CSS (uma grade que flui em colunas),
 * igual no servidor e no cliente. Só vira número no primeiro arrasto.
 */
/** O filtro do ícone selecionado (um por página: o desktop só monta uma vez). */
const SELECTED_FILTER = "xp-selected-icon"

export function DesktopIcons() {
  const { locale, open, notify } = useDesktop()
  const t = copy[locale]
  const [selected, setSelected] = useState<Set<string>>(() => new Set())
  const [pos, setPos] = useState<Layout | null>(null)
  const [grid, setGrid] = useState(true)
  const [order, setOrder] = useState<string[]>(() => ITEMS.map((i) => i.key))
  const [refresh, setRefresh] = useState(0)
  const [menu, setMenu] = useState<MenuState | null>(null)
  const [band, setBand] = useState<Band | null>(null)
  const [ghost, setGhost] = useState<string[] | null>(null)
  const [box, setBox] = useState<{ w: number; h: number } | null>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const ghostRef = useRef<HTMLDivElement>(null)
  const nodes = useRef(new Map<string, HTMLLIElement>())
  const drag = useRef<Drag | null>(null)
  const bandRef = useRef<Band | null>(null)
  const touch = useRef(false)
  const skipClick = useRef(false)
  const menuAt = useRef(0)
  const rightAt = useRef(-Infinity)

  const byKey = useMemo(() => new Map(ITEMS.map((i) => [i.key, i])), [])
  const items = order.map((k) => byKey.get(k)).filter((i): i is Item => !!i)

  // O que ficou guardado da última visita, e o tamanho da área (para caber).
  useEffect(() => {
    const saved = load()
    if (saved) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- o localStorage não existe no servidor
      setGrid(saved.grid)
      if (saved.order?.length === ITEMS.length) setOrder(saved.order)
      if (saved.pos && ITEMS.every((i) => saved.pos![i.key])) setPos(saved.pos)
    }
    const node = listRef.current
    if (!node) return
    const observer = new ResizeObserver(() => setBox({ w: node.clientWidth, h: node.clientHeight }))
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  const save = useCallback((next: Partial<Saved>) => {
    try {
      const prev = load() ?? { pos: null, grid: true, order: ITEMS.map((i) => i.key) }
      localStorage.setItem(STORE, JSON.stringify({ ...prev, ...next }))
    } catch {
      // Sem storage, a arrumação vale só para esta visita.
    }
  }, [])

  const cols = box ? Math.max(1, Math.floor((box.w - PAD_X) / CELL_W)) : 1
  const rows = box ? Math.max(1, Math.floor((box.h - PAD_Y) / CELL_H)) : 1

  // A tela encolheu? Quem ficou de fora volta para a casa livre mais perto.
  const shown = useMemo(() => {
    if (!pos || !box) return pos
    const out = Object.keys(pos).filter((k) => {
      const p = pos[k]
      return p.x < 0 || p.y < 0 || p.x + CELL_W > box.w + 2 || p.y + CELL_H > box.h + 2
    })
    if (!out.length) return pos
    const clamped: Layout = { ...pos }
    for (const k of out) {
      clamped[k] = {
        x: Math.min(Math.max(pos[k].x, PAD_X), box.w - CELL_W),
        y: Math.min(Math.max(pos[k].y, PAD_Y), box.h - CELL_H),
      }
    }
    return settle(clamped, out, cols, rows)
  }, [pos, box, cols, rows])

  // Abaixo de 640px a grade é sempre a do CSS (em linhas), sem arrastar.
  const narrow = box !== null && box.w <= 640
  const placed = narrow ? null : shown

  /** As posições na tela agora, lidas do DOM (vale para a grade do CSS também). */
  const snapshot = (): Layout => {
    const out: Layout = {}
    for (const [key, node] of nodes.current) out[key] = { x: node.offsetLeft, y: node.offsetTop }
    return out
  }

  const activate = (item: Item) => {
    if ("app" in item) open(item.app)
    else window.open(item.href, "_blank", "noopener,noreferrer")
  }

  const openMenu = (at: number, x: number, y: number, target: MenuState["target"]) => {
    menuAt.current = at
    setMenu({ x: Math.min(x, window.innerWidth - 200), y, target })
  }

  // --- Arrastar ícones --------------------------------------------------

  const onIconDown = (item: Item) => (event: React.PointerEvent<HTMLButtonElement>) => {
    touch.current = event.pointerType === "touch"
    if (touch.current) return
    if (event.button === 2) rightAt.current = event.timeStamp
    const additive = event.ctrlKey || event.metaKey
    let keys: string[]
    if (additive) {
      keys = [...selected]
    } else if (selected.has(item.key)) {
      keys = [...selected]
    } else {
      keys = [item.key]
      setSelected(new Set(keys))
    }
    if (event.button !== 0 || additive || narrow) return
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = { pointer: event.pointerId, start: { x: event.clientX, y: event.clientY }, keys, origin: {}, moved: false }
  }

  const onIconMove = (event: React.PointerEvent) => {
    const d = drag.current
    if (!d || d.pointer !== event.pointerId) return
    const dx = event.clientX - d.start.x
    const dy = event.clientY - d.start.y
    if (!d.moved) {
      if (Math.hypot(dx, dy) < SLOP) return
      d.moved = true
      d.origin = placed ?? snapshot()
      if (!pos) setPos(d.origin)
      setGhost(d.keys)
    }
    if (ghostRef.current) ghostRef.current.style.transform = `translate(${dx}px, ${dy}px)`
  }

  const recycleHit = (x: number, y: number) => {
    const node = nodes.current.get("recycle")?.querySelector("button")
    if (!node) return false
    const r = node.getBoundingClientRect()
    return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom
  }

  const onIconUp = (event: React.PointerEvent) => {
    const d = drag.current
    if (!d || d.pointer !== event.pointerId) return
    drag.current = null
    if (!d.moved) return
    skipClick.current = true
    setGhost(null)
    // Jogou na Lixeira: o XP perguntaria; aqui ninguém sai.
    if (!d.keys.includes("recycle") && recycleHit(event.clientX, event.clientY)) {
      notify(t.context.deleteTitle, t.context.deleteBody)
      return
    }
    const dx = event.clientX - d.start.x
    const dy = event.clientY - d.start.y
    const next: Layout = { ...d.origin }
    const bw = box?.w ?? window.innerWidth
    const bh = box?.h ?? window.innerHeight
    for (const k of d.keys) {
      next[k] = {
        x: Math.min(Math.max(d.origin[k].x + dx, 0), bw - CELL_W),
        y: Math.min(Math.max(d.origin[k].y + dy, 0), bh - CELL_H),
      }
    }
    const placed = grid ? settle(next, d.keys, cols, rows) : next
    setPos(placed)
    save({ pos: placed })
  }

  // --- Retângulo de seleção ---------------------------------------------

  const hits = (b: Band) => {
    const left = Math.min(b.start.x, b.now.x)
    const right = Math.max(b.start.x, b.now.x)
    const top = Math.min(b.start.y, b.now.y)
    const bottom = Math.max(b.start.y, b.now.y)
    const out = new Set(b.base)
    for (const [key, node] of nodes.current) {
      for (const part of node.querySelectorAll("svg, .xp-icon-label")) {
        const r = part.getBoundingClientRect()
        if (r.right >= left && r.left <= right && r.bottom >= top && r.top <= bottom) {
          out.add(key)
          break
        }
      }
    }
    return out
  }

  const onSurfaceDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "touch") {
      setSelected(new Set())
      return
    }
    if (event.button !== 0 && event.button !== 2) return
    if (event.button === 2) rightAt.current = event.timeStamp
    const additive = event.ctrlKey || event.metaKey
    const base = additive ? new Set(selected) : new Set<string>()
    if (!additive) setSelected(base)
    event.currentTarget.setPointerCapture(event.pointerId)
    const b: Band = {
      pointer: event.pointerId,
      button: event.button,
      start: { x: event.clientX, y: event.clientY },
      now: { x: event.clientX, y: event.clientY },
      base,
      moved: false,
    }
    bandRef.current = b
  }

  const onSurfaceMove = (event: React.PointerEvent) => {
    const b = bandRef.current
    if (!b || b.pointer !== event.pointerId) return
    b.now = { x: event.clientX, y: event.clientY }
    if (!b.moved && Math.hypot(b.now.x - b.start.x, b.now.y - b.start.y) < SLOP) return
    b.moved = true
    setBand({ ...b })
    setSelected(hits(b))
  }

  const onSurfaceUp = (event: React.PointerEvent) => {
    const b = bandRef.current
    if (!b || b.pointer !== event.pointerId) return
    bandRef.current = null
    setBand(null)
    if (b.button !== 2) return
    const picked = b.moved ? hits(b) : b.base
    openMenu(event.timeStamp, event.clientX, event.clientY, picked.size ? "icons" : "desktop")
  }

  /**
   * O menu de contexto pelo teclado (Shift+F10, tecla de menu) e pelo toque
   * longo. O do mouse abre no `pointerup` (acima), porque o retângulo com o
   * botão direito só se resolve ao soltar — e o Chrome dispara este evento
   * no `pointerdown` em alguns sistemas e no `pointerup` em outros.
   */
  const onContextMenu = (target: MenuState["target"]) => (event: React.MouseEvent) => {
    event.preventDefault()
    const now = event.timeStamp
    if (bandRef.current || now - menuAt.current < 400 || now - rightAt.current < 3000) return
    let { clientX: x, clientY: y } = event
    if (x === 0 && y === 0) {
      const r = (event.target as HTMLElement).getBoundingClientRect()
      x = r.left + r.width / 2
      y = r.top + r.height / 2
    }
    openMenu(now, x, y, target)
  }

  // --- Menus --------------------------------------------------------------

  const arrange = (kind: "name" | "type") => {
    const rank: Record<Kind, number> = { system: 0, folder: 1, program: 2, shortcut: 3 }
    const sorted = [...ITEMS].sort((a, b) =>
      kind === "type" && rank[a.kind] !== rank[b.kind]
        ? rank[a.kind] - rank[b.kind]
        : a.label(t.apps).localeCompare(b.label(t.apps), locale)
    )
    const keys = sorted.map((i) => i.key)
    setOrder(keys)
    setPos(null)
    save({ order: keys, pos: null })
  }

  const desktopMenu: MenuItem[] = [
    {
      label: t.context.arrange,
      items: [
        { label: t.context.byName, onSelect: () => arrange("name") },
        { label: t.context.byType, onSelect: () => arrange("type") },
        "-",
        {
          label: t.context.grid,
          checked: grid,
          onSelect: () => {
            const next = !grid
            setGrid(next)
            if (next && pos) {
              const placed = settle(pos, Object.keys(pos), cols, rows)
              setPos(placed)
              save({ grid: next, pos: placed })
            } else save({ grid: next })
          },
        },
      ],
    },
    { label: t.context.refresh, onSelect: () => setRefresh((r) => r + 1) },
    "-",
    { label: t.context.paste, disabled: true },
    { label: t.context.pasteShortcut, disabled: true },
    "-",
    { label: t.context.properties, onSelect: () => open("display") },
  ]

  const chosen = items.filter((i) => selected.has(i.key))
  const iconMenu: MenuItem[] = [
    { label: t.context.open, bold: true, onSelect: () => chosen.forEach(activate) },
    "-",
    ...(chosen.length === 1 && chosen[0].key === "recycle"
      ? [{ label: t.recycle.empty, onSelect: () => notify(t.apps.recycle, t.recycle.emptyDenied) }]
      : [{ label: t.context.delete, onSelect: () => notify(t.context.deleteTitle, t.context.deleteBody) }]),
  ]


  return (
    <>
      <div
        className="xp-desktop-surface"
        onPointerDown={onSurfaceDown}
        onPointerMove={onSurfaceMove}
        onPointerUp={onSurfaceUp}
        onPointerCancel={onSurfaceUp}
        onContextMenu={onContextMenu("desktop")}
      />
      <ul
        ref={listRef}
        role="list"
        className={cn("xp-icons", placed && "is-placed", refresh % 2 === 1 && "is-refresh")}
        key={refresh}
      >
        {items.map((item) => (
          <li
            key={item.key}
            ref={(node) => {
              if (node) nodes.current.set(item.key, node)
              else nodes.current.delete(item.key)
            }}
            style={placed ? { left: placed[item.key].x, top: placed[item.key].y } : undefined}
          >
            <IconButton
              item={item}
              label={item.label(t.apps)}
              pressed={selected.has(item.key)}
              onPointerDown={onIconDown(item)}
              onPointerMove={onIconMove}
              onPointerUp={onIconUp}
              onPointerCancel={onIconUp}
              onContextMenu={onContextMenu("icons")}
              onPointerUpCapture={(event) => {
                if (event.button === 2 && !drag.current) openMenu(event.timeStamp, event.clientX, event.clientY, "icons")
              }}
              onClick={(event) => {
                if (skipClick.current) {
                  skipClick.current = false
                  return
                }
                if (event.ctrlKey || event.metaKey) {
                  setSelected((prev) => {
                    const next = new Set(prev)
                    if (next.has(item.key)) next.delete(item.key)
                    else next.add(item.key)
                    return next
                  })
                  return
                }
                setSelected(new Set([item.key]))
                if (event.detail === 0 || touch.current) activate(item)
              }}
              onDoubleClick={() => activate(item)}
            />
          </li>
        ))}
      </ul>

      {ghost && placed && (
        <div ref={ghostRef} className="xp-icons-ghost" aria-hidden="true">
          {ghost.map((key) => {
            const item = byKey.get(key)!
            return (
              <div key={key} className="xp-icon is-ghost" style={{ left: placed[key].x, top: placed[key].y }}>
                <IconFace item={item} label={item.label(t.apps)} />
              </div>
            )
          })}
        </div>
      )}

      {/* O ícone selecionado do XP: metade dele, metade do azul de seleção do
          esquema (o `--c-highlight`), só onde o ícone tem tinta. Fora da tela,
          mas não em display:none, que o Chrome não pinta. */}
      <svg className="xp-select-filter" width="0" height="0" aria-hidden="true" focusable="false">
        <filter id={SELECTED_FILTER} colorInterpolationFilters="sRGB">
          <feFlood className="xp-select-flood" result="tint" />
          <feComposite in="tint" in2="SourceGraphic" operator="in" result="shape" />
          <feComposite in="shape" in2="SourceGraphic" operator="arithmetic" k1={0} k2={0.5} k3={0.5} k4={0} />
        </filter>
      </svg>

      {band && (
        <div
          className="xp-band"
          aria-hidden="true"
          style={{
            left: Math.min(band.start.x, band.now.x),
            top: Math.min(band.start.y, band.now.y),
            width: Math.abs(band.now.x - band.start.x),
            height: Math.abs(band.now.y - band.start.y),
          }}
        />
      )}

      {menu && (
        <Menu
          items={menu.target === "icons" ? iconMenu : desktopMenu}
          style={{ left: menu.x, top: menu.y }}
          onClose={() => setMenu(null)}
        />
      )}
    </>
  )
}

function IconFace({ item, label }: { item: Item; label: string }) {
  return (
    <>
      <span className="xp-icon-art">
        <Icon name={item.icon} size={32} />
        {item.shortcut && <Shortcut />}
      </span>
      <span className="xp-icon-label">{label}</span>
    </>
  )
}

function IconButton({
  item,
  label,
  pressed,
  ...handlers
}: { item: Item; label: string; pressed: boolean } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type="button" className="xp-icon" aria-pressed={pressed} {...handlers}>
      <IconFace item={item} label={label} />
    </button>
  )
}

/** A setinha de atalho no canto do ícone. */
function Shortcut() {
  return (
    <svg className="xp-icon-shortcut" viewBox="0 0 11 11" width={11} height={11} aria-hidden="true" focusable="false">
      <rect x={0.5} y={0.5} width={10} height={10} fill="#fff" stroke="#7b7b7b" />
      <path d="M3 8.2V6.4C3 4.6 4.3 3.6 6 3.6H7.2V2.2L9.4 4.4L7.2 6.6V5.2H6.2C5 5.2 4.4 5.8 4.4 7V8.2Z" fill="#1c4fc4" />
    </svg>
  )
}
