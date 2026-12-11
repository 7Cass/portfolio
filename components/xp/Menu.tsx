"use client"

import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { cn } from "@/lib/utils"
import { Icon, type IconName } from "./icons"

export type MenuItem =
  | {
      label: string
      icon?: IconName
      onSelect?: () => void
      disabled?: boolean
      bold?: boolean
      /** Atalho à direita, como "F2" ou "Alt+F4". */
      hint?: string
      /** Item com marca (✓): vira `menuitemcheckbox`. */
      checked?: boolean
      /** Abre um submenu ao lado, como "Organizar ícones por ▸". */
      items?: MenuItem[]
    }
  | "-"

/** Quanto o mouse precisa parar num item com seta para o submenu abrir. */
const HOVER_OPEN = 280

/**
 * Um menu do XP: o de contexto, o "Todos os programas" e as cascatas.
 *
 * Mouse: passar por cima destaca; parar num item com seta abre o submenu ao
 * lado (e vira para a esquerda se não couber). Teclado: setas para cima e
 * para baixo andam, → abre o submenu, ← e Esc fecham só o submenu, Enter
 * escolhe. O menu de fora (`root`) fecha no clique fora, no Esc e quando a
 * aba perde o foco.
 */
export function Menu({
  items,
  onClose,
  className,
  style,
  label,
  root = true,
  icons = false,
  focusFirst = true,
}: {
  items: MenuItem[]
  /** Fecha tudo. `refocus`: devolver o foco a quem abriu (teclado). */
  onClose: (refocus: boolean) => void
  className?: string
  style?: React.CSSProperties
  label?: string
  root?: boolean
  /** Menu com ícones de 16px (os do menu Iniciar). */
  icons?: boolean
  focusFirst?: boolean
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState<number | null>(null)
  const [keyOpened, setKeyOpened] = useState(false)
  const hover = useRef<number | undefined>(undefined)

  // Cabe na tela? Se não, vira para o outro lado (submenu) ou sobe. Direto
  // no DOM, antes de pintar: é medida, não estado.
  useLayoutEffect(() => {
    const node = ref.current
    if (!node) return
    const box = node.getBoundingClientRect()
    const bottom = window.innerHeight - 30
    if (!root && box.right > window.innerWidth) node.classList.add("is-flipped")
    if (box.bottom > bottom) node.style.translate = `0 ${-Math.min(box.top, box.bottom - bottom)}px`
  }, [root])

  useEffect(() => {
    if (focusFirst) ref.current?.querySelector<HTMLElement>(":scope > [role^=menuitem]:not(:disabled), :scope > div > [role^=menuitem]:not(:disabled)")?.focus()
  }, [focusFirst])

  useEffect(() => {
    if (!root) return
    const onPointer = (event: PointerEvent) => {
      if (ref.current?.contains(event.target as Node)) return
      onClose(false)
    }
    const onBlur = () => onClose(false)
    window.addEventListener("pointerdown", onPointer, true)
    window.addEventListener("blur", onBlur)
    return () => {
      window.removeEventListener("pointerdown", onPointer, true)
      window.removeEventListener("blur", onBlur)
    }
  }, [root, onClose])

  useEffect(() => () => window.clearTimeout(hover.current), [])

  const entries = () => [...(ref.current?.querySelectorAll<HTMLElement>(":scope > div > [role^=menuitem]:not(:disabled)") ?? [])]

  const onKeyDown = (event: React.KeyboardEvent) => {
    const list = entries()
    const index = list.indexOf(document.activeElement as HTMLElement)
    if (index < 0 && event.key !== "Escape") return
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault()
      event.stopPropagation()
      const next = (index + (event.key === "ArrowDown" ? 1 : -1) + list.length) % list.length
      list[next]?.focus()
    } else if (event.key === "ArrowRight") {
      const slot = Number(list[index]?.dataset.slot)
      const item = items[slot]
      if (item !== "-" && item?.items) {
        event.preventDefault()
        event.stopPropagation()
        setKeyOpened(true)
        setOpen(slot)
      }
    } else if ((event.key === "ArrowLeft" || event.key === "Escape") && !root) {
      event.preventDefault()
      event.stopPropagation()
      onClose(true)
    } else if (event.key === "Escape") {
      event.preventDefault()
      event.stopPropagation()
      onClose(true)
    }
  }

  return (
    <div
      ref={ref}
      role="menu"
      aria-label={label}
      className={cn("xp-menu", icons && "has-icons", !root && "xp-submenu", className)}
      style={style}
      onKeyDown={onKeyDown}
      onContextMenu={(event) => event.preventDefault()}
    >
      {items.map((item, slot) => {
        if (item === "-") return <hr key={slot} />
        const sub = !!item.items
        const checkable = item.checked !== undefined
        return (
          <div key={slot} className="xp-menu-slot">
            <button
              type="button"
              role={checkable ? "menuitemcheckbox" : "menuitem"}
              aria-checked={checkable ? item.checked : undefined}
              aria-haspopup={sub ? "menu" : undefined}
              aria-expanded={sub ? open === slot : undefined}
              data-slot={slot}
              disabled={item.disabled}
              className={cn("xp-menu-item", item.bold && "font-bold", open === slot && "is-open")}
              onPointerEnter={(event) => {
                if (event.pointerType !== "mouse") return
                event.currentTarget.focus({ preventScroll: true })
                window.clearTimeout(hover.current)
                if (open === slot) return
                hover.current = window.setTimeout(() => {
                  setKeyOpened(false)
                  setOpen(sub ? slot : null)
                }, HOVER_OPEN)
              }}
              onClick={() => {
                if (sub) {
                  window.clearTimeout(hover.current)
                  setKeyOpened(true)
                  setOpen(open === slot ? null : slot)
                  return
                }
                onClose(false)
                item.onSelect?.()
              }}
            >
              <span className="xp-menu-check" aria-hidden="true">
                {item.checked ? "✓" : null}
              </span>
              {icons && (item.icon ? <Icon name={item.icon} size={16} className="shrink-0" /> : <span className="xp-menu-noicon" />)}
              <span className="xp-menu-label">{item.label}</span>
              {item.hint && <span className="xp-menu-hint">{item.hint}</span>}
              {sub && <span className="xp-menu-arrow" aria-hidden="true" />}
            </button>
            {sub && open === slot && (
              <Menu
                items={item.items!}
                root={false}
                icons={icons}
                label={item.label}
                focusFirst={keyOpened}
                onClose={(refocus) => {
                  setOpen(null)
                  if (refocus) ref.current?.querySelector<HTMLElement>(`[data-slot="${slot}"]`)?.focus()
                  else onClose(false)
                }}
              />
            )}
          </div>
        )
      })}
    </div>
  )
}
