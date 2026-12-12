"use client"

import { useState } from "react"
import { copy } from "@/data/site"
import { Menu, type MenuItem } from "../Menu"
import { useDesktop } from "../wm"

/**
 * A barra de menu (Arquivo, Editar, Exibir...). É cenário: os menus não
 * abrem, então não são botões — só texto, fora da árvore de acessibilidade,
 * para o leitor de tela não anunciar seis controles que não fazem nada.
 */
export function MenuBar() {
  const { locale } = useDesktop()
  return (
    <div className="xp-menubar" aria-hidden="true">
      {copy[locale].menu.map((item) => (
        <span key={item}>
          <u>{item[0]}</u>
          {item.slice(1)}
        </span>
      ))}
    </div>
  )
}

/**
 * A barra de menu de verdade dos jogos: um item ("Jogo") que abre um `Menu`.
 * Ao fechar sem ser pelo teclado, o foco volta para o tabuleiro.
 */
export function GameMenuBar({ label, items, onFocusBack }: { label: string; items: MenuItem[]; onFocusBack?: () => void }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="xp-menubar xp-menubar-live">
      <button
        type="button"
        className="xp-menubar-item"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <u>{label[0]}</u>
        {label.slice(1)}
      </button>
      {open && (
        <Menu
          items={items}
          style={{ left: 0, top: "100%" }}
          onClose={(refocus) => {
            setOpen(false)
            if (!refocus) onFocusBack?.()
          }}
        />
      )}
    </div>
  )
}

/**
 * Barra de menu com alguns menus de verdade (os de `menus`) e o resto cenário
 * (`rest`, só texto). Passar o mouse de um menu aberto para o vizinho abre o
 * vizinho, como no XP.
 */
export function AppMenuBar({
  menus,
  rest = [],
  onFocusBack,
}: {
  menus: { label: string; items: MenuItem[] }[]
  rest?: string[]
  onFocusBack?: () => void
}) {
  const [open, setOpen] = useState<number | null>(null)
  return (
    <div className="xp-menubar xp-menubar-live">
      {menus.map((menu, i) => (
        <div key={menu.label} className="xp-menubar-slot">
          <button
            type="button"
            className="xp-menubar-item"
            aria-haspopup="menu"
            aria-expanded={open === i}
            onClick={() => setOpen((o) => (o === i ? null : i))}
            onPointerEnter={() => open !== null && open !== i && setOpen(i)}
          >
            <u>{menu.label[0]}</u>
            {menu.label.slice(1)}
          </button>
          {open === i && (
            <Menu
              items={menu.items}
              style={{ left: 0, top: "100%" }}
              onClose={(refocus) => {
                setOpen((o) => (o === i ? null : o))
                if (!refocus) onFocusBack?.()
              }}
            />
          )}
        </div>
      ))}
      {rest.map((item) => (
        <span key={item} aria-hidden="true">
          <u>{item[0]}</u>
          {item.slice(1)}
        </span>
      ))}
    </div>
  )
}
