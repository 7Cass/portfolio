"use client"

import { AnimatePresence, motion } from "framer-motion"
import { copy, type Locale } from "@/data/site"
import { EASE } from "@/lib/motion"
import { useEffect } from "react"
import { SECRET, SWATCH, THEMES, setTheme, syncBrowserBar, useTheme, useUnlocked, type Theme } from "@/lib/theme"
import { cn } from "@/lib/utils"

/**
 * O seletor de tema: uma amostra por tema, sem palavra nenhuma.
 *
 * Cada amostra é o papel do tema com o sinal dele no canto — o tema visto de
 * fora, estando em outro. A atual gira 45° (o gesto do quadrado do site); o
 * nome de cada uma vai para o leitor de tela e para a etiqueta do cursor.
 *
 * A amostra do tema escondido só existe depois do código Konami, e entra
 * girando.
 */
export function ThemeSwitch({ locale, className }: { locale: Locale; className?: string }) {
  const t = copy[locale]
  const current = useTheme()
  const unlocked = useUnlocked()
  useEffect(syncBrowserBar, [])
  const visible = THEMES.filter((theme) => theme !== SECRET || unlocked || current === SECRET)

  const pick = (theme: Theme) => (event: React.MouseEvent<HTMLButtonElement>) => {
    // Teclado dispara clique sem coordenada: o losango nasce da amostra.
    const box = event.currentTarget.getBoundingClientRect()
    const fromKeyboard = event.detail === 0
    setTheme(theme, {
      x: fromKeyboard ? box.left + box.width / 2 : event.clientX,
      y: fromKeyboard ? box.top + box.height / 2 : event.clientY,
    })
  }

  return (
    <div role="group" aria-label={t.nav.theme} className={cn("flex items-center gap-2.5", className)}>
      <AnimatePresence initial={false}>
        {visible.map((theme) => {
          const active = current === theme
          return (
            <motion.button
              key={theme}
              type="button"
              onClick={pick(theme)}
              aria-pressed={active}
              aria-label={t.themes[theme]}
              data-cursor={active ? undefined : t.themes[theme]}
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: active ? 45 : 0 }}
              exit={{ scale: 0 }}
              whileHover={{ rotate: 45 }}
              transition={{ duration: 0.6, ease: EASE }}
              className={cn(
                // A área de toque é maior que a amostra: 24px de alvo, 12 de desenho.
                "relative grid h-6 w-6 place-items-center",
                "after:absolute after:inset-0 after:content-['']"
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "relative block h-3 w-3 border transition-[border-color] duration-300",
                  active ? "border-ink" : "border-rule-strong"
                )}
                style={{ background: SWATCH[theme].paper }}
              >
                <span
                  className="absolute right-0 bottom-0 block h-1.5 w-1.5"
                  style={{ background: SWATCH[theme].signal }}
                />
              </span>
            </motion.button>
          )
        })}
      </AnimatePresence>
    </div>
  )
}
