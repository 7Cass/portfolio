"use client"

import { useEffect, useId, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { copy, type Copy } from "@/data/site"
import { cn } from "@/lib/utils"
import { Icon, type IconName } from "./icons"
import { Menu, type MenuItem } from "./Menu"
import { useDesktop, type Action, type Win } from "./wm"

/**
 * O menu de sistema da janela (o do ícone da barra de título, e o do clique
 * direito no título ou no botão da barra de tarefas).
 */
export function systemMenu(
  win: Win,
  t: Copy["window"],
  dispatch: (action: Action) => void,
  { resizable = true, dialog = false }: { resizable?: boolean; dialog?: boolean } = {}
): MenuItem[] {
  const id = win.id
  return [
    {
      label: t.restore,
      disabled: !win.max && !win.min,
      onSelect: () => dispatch(win.min ? { type: "focus", id } : { type: "toggleMax", id }),
    },
    { label: t.minimize, disabled: dialog || win.min, onSelect: () => dispatch({ type: "minimize", id }) },
    {
      label: t.maximize,
      disabled: !resizable || dialog || win.max,
      onSelect: () => dispatch({ type: "toggleMax", id }),
    },
    "-",
    { label: t.close, bold: true, hint: "Alt+F4", onSelect: () => dispatch({ type: "close", id }) },
  ]
}

/** Menus soltos moram na área de trabalho (posição fixa), não dentro da janela. */
export function DesktopPortal({ children }: { children: React.ReactNode }) {
  const host = typeof document === "undefined" ? null : document.getElementById("area-de-trabalho")
  return host ? createPortal(children, host) : null
}

/** Abaixo disto a janela é sempre maximizada pelo CSS, e não se arrasta. */
export const NARROW = "(max-width: 640px)"
/** Altura da barra de tarefas; repetida no xp.css (`--taskbar`). */
const TASKBAR = 30
const MIN_W = 260
const MIN_H = 160

type Drag = {
  kind: "move" | "resize"
  pointer: number
  startX: number
  startY: number
  x: number
  y: number
  w: number
  h: number
}

/**
 * A moldura de uma janela: barra de título, os três botões, o corpo e a alça
 * de redimensionar.
 *
 * Arrastar escreve `left`/`top` direto no estilo a cada movimento e só manda
 * a posição para o estado no fim — re-renderizar o desktop inteiro a cada
 * pixel faria o cmd e o explorer piscarem.
 *
 * Minimizar não desmonta: o histórico do prompt e o texto do e-mail
 * continuam lá quando a janela volta. A janela minimizada fica
 * `visibility: hidden` (fora da árvore de acessibilidade e do Tab) depois de
 * encolher em direção à barra de tarefas.
 *
 * É um `role="dialog"` não modal: cada janela é uma região com nome, e a
 * barra de tarefas é o jeito de chegar às outras.
 */
export function Window({
  win,
  title,
  icon,
  resizable = true,
  dialog = false,
  children,
  className,
}: {
  win: Win
  title: string
  icon: IconName
  resizable?: boolean
  dialog?: boolean
  children: React.ReactNode
  className?: string
}) {
  const { locale, dispatch, focused } = useDesktop()
  const t = copy[locale].window
  const ref = useRef<HTMLElement>(null)
  const drag = useRef<Drag | null>(null)
  const titleId = useId()
  const [sys, setSys] = useState<{ x: number; y: number } | null>(null)
  const active = focused === win.id

  // Ao abrir (ou voltar de minimizada), o foco vai para a janela — quem abriu
  // pelo teclado continua no lugar certo. Só se o foco não já estiver dentro
  // dela, para não roubar o cursor de um campo.
  useEffect(() => {
    const node = ref.current
    if (!node || win.min || !active) return
    if (!node.contains(document.activeElement)) node.focus({ preventScroll: true })
  }, [active, win.min])

  const begin = (kind: Drag["kind"]) => (event: React.PointerEvent) => {
    if (event.button !== 0 || win.max) return
    if (window.matchMedia(NARROW).matches) return
    const node = ref.current
    if (!node) return
    event.preventDefault()
    ;(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId)
    drag.current = {
      kind,
      pointer: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      x: node.offsetLeft,
      y: node.offsetTop,
      w: node.offsetWidth,
      h: node.offsetHeight,
    }
    dispatch({ type: "focus", id: win.id })
  }

  const onMove = (event: React.PointerEvent) => {
    const d = drag.current
    const node = ref.current
    if (!d || !node || event.pointerId !== d.pointer) return
    const dx = event.clientX - d.startX
    const dy = event.clientY - d.startY
    if (d.kind === "move") {
      // A barra de título nunca sai inteira da tela: sempre sobra um pedaço
      // para pegar de volta.
      const x = Math.min(Math.max(d.x + dx, 80 - d.w), window.innerWidth - 80)
      const y = Math.min(Math.max(d.y + dy, 0), window.innerHeight - TASKBAR - 28)
      node.style.left = `${x}px`
      node.style.top = `${y}px`
    } else {
      node.style.width = `${Math.max(MIN_W, d.w + dx)}px`
      node.style.height = `${Math.max(MIN_H, d.h + dy)}px`
    }
  }

  const end = (event: React.PointerEvent) => {
    const d = drag.current
    const node = ref.current
    if (!d || !node || event.pointerId !== d.pointer) return
    drag.current = null
    if (d.kind === "move") {
      dispatch({ type: "move", id: win.id, x: node.offsetLeft, y: node.offsetTop })
    } else {
      dispatch({
        type: "resize",
        id: win.id,
        w: node.offsetWidth,
        h: node.offsetHeight,
        x: node.offsetLeft,
        y: node.offsetTop,
      })
    }
  }

  // Centrada até ser arrastada: a mesma conta no servidor e no cliente.
  const style: React.CSSProperties = {
    zIndex: win.z,
    width: win.w,
    height: win.h,
    left: win.x ?? `max(8px, calc(50% - ${win.w / 2}px))`,
    top: win.y ?? `max(8px, calc(50% - ${win.h / 2}px - ${TASKBAR / 2}px))`,
  }

  const stop = (event: React.PointerEvent) => event.stopPropagation()

  return (
    <section
      ref={ref}
      role="dialog"
      aria-labelledby={titleId}
      tabIndex={-1}
      data-active={active || undefined}
      data-win={win.id}
      className={cn("xp-window", win.max && "is-max", win.min && "is-min", className)}
      style={style}
      onPointerDown={() => !active && dispatch({ type: "focus", id: win.id })}
    >
      <header
        className="xp-titlebar"
        onPointerDown={begin("move")}
        onPointerMove={onMove}
        onPointerUp={end}
        onPointerCancel={end}
        onDoubleClick={() => resizable && !dialog && dispatch({ type: "toggleMax", id: win.id })}
        onContextMenu={(event) => {
          event.preventDefault()
          setSys({ x: event.clientX, y: event.clientY })
        }}
      >
        <button
          type="button"
          className="xp-title-icon"
          aria-label={t.menu}
          aria-haspopup="menu"
          aria-expanded={!!sys}
          onPointerDown={stop}
          onClick={(event) => {
            const r = event.currentTarget.getBoundingClientRect()
            setSys(sys ? null : { x: r.left, y: r.bottom + 4 })
          }}
          onDoubleClick={(event) => {
            // Como no XP: dois cliques no ícone fecham a janela.
            event.stopPropagation()
            dispatch({ type: "close", id: win.id })
          }}
        >
          <Icon name={icon} size={16} />
        </button>
        <h2 id={titleId} className="xp-title">
          {title}
        </h2>
        <div className="xp-controls" onPointerDown={stop} onDoubleClick={(e) => e.stopPropagation()}>
          {!dialog && (
            <button
              type="button"
              className="xp-control"
              data-kind="min"
              aria-label={t.minimize}
              title={t.minimize}
              onClick={() => dispatch({ type: "minimize", id: win.id })}
            />
          )}
          {resizable && !dialog && (
            <button
              type="button"
              className="xp-control"
              data-kind={win.max ? "restore" : "max"}
              aria-label={win.max ? t.restore : t.maximize}
              title={win.max ? t.restore : t.maximize}
              onClick={() => dispatch({ type: "toggleMax", id: win.id })}
            />
          )}
          <button
            type="button"
            className="xp-control"
            data-kind="close"
            aria-label={t.close}
            title={t.close}
            onClick={() => dispatch({ type: "close", id: win.id })}
          />
        </div>
      </header>
      <div className="xp-body">{children}</div>
      {resizable && !win.max && (
        <div
          className="xp-grip"
          aria-hidden="true"
          onPointerDown={begin("resize")}
          onPointerMove={onMove}
          onPointerUp={end}
          onPointerCancel={end}
        />
      )}
      {sys && (
        <DesktopPortal>
          <Menu
            items={systemMenu(win, t, dispatch, { resizable, dialog })}
            label={t.menu}
            style={{ left: Math.min(sys.x, window.innerWidth - 200), top: sys.y }}
            onClose={() => setSys(null)}
          />
        </DesktopPortal>
      )}
    </section>
  )
}
