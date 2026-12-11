"use client"

import { useState } from "react"
import { copy } from "@/data/site"
import { SECRET, SWATCH, THEMES, setTheme, useTheme, useUnlocked, type Theme } from "@/lib/theme"
import { cn } from "@/lib/utils"
import { Wallpaper } from "../Wallpaper"
import { useDesktop, type Win } from "../wm"

/**
 * Propriedades de Vídeo, aba Aparência: o seletor de esquema de cor. O
 * monitor mostra uma prévia (barra de título e barra de tarefas na cor
 * escolhida) e só "Aplicar"/"OK" trocam de verdade — como no XP.
 */
export function Display({ win }: { win: Win }) {
  const { locale, dispatch } = useDesktop()
  const t = copy[locale]
  const current = useTheme() ?? "blue"
  const unlocked = useUnlocked()
  const [choice, setChoice] = useState<Theme | null>(null)
  const picked = choice ?? current
  const options = THEMES.filter((theme) => theme !== SECRET || unlocked)

  const close = () => dispatch({ type: "close", id: win.id })

  return (
    <div className="xp-dialog-body">
      <div className="xp-tabs" role="presentation">
        <span className="xp-tab is-active">{t.display.tab}</span>
      </div>
      <div className="xp-tabpanel xp-display">
        <div className="xp-monitor" aria-hidden="true">
          <div className="xp-monitor-screen" data-theme-preview={picked}>
            <Wallpaper className="xp-monitor-wallpaper" />
            <div className="xp-monitor-window">
              <div className="xp-monitor-title" />
              <div className="xp-monitor-face" />
            </div>
            <div className="xp-monitor-bar" style={{ background: SWATCH[picked].bar }}>
              <span style={{ background: SWATCH[picked].accent }} />
            </div>
          </div>
        </div>
        <fieldset className="xp-fieldset">
          <legend>{t.display.scheme}</legend>
          {options.map((theme) => (
            <label key={theme} className={cn("xp-radio", theme === SECRET && "is-secret")}>
              <input
                type="radio"
                name={`scheme-${win.id}`}
                checked={picked === theme}
                onChange={() => setChoice(theme)}
              />
              <span className="xp-swatch" style={{ background: SWATCH[theme].bar }} aria-hidden="true" />
              {t.themes[theme]}
            </label>
          ))}
        </fieldset>
      </div>
      <div className="xp-dialog-actions">
        <button
          type="button"
          className="xp-button"
          onClick={() => {
            setTheme(picked)
            close()
          }}
        >
          {t.display.ok}
        </button>
        <button type="button" className="xp-button" onClick={close}>
          {t.display.cancel}
        </button>
        <button type="button" className="xp-button" disabled={picked === current} onClick={() => setTheme(picked)}>
          {t.display.apply}
        </button>
      </div>
    </div>
  )
}
