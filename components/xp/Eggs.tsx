"use client"

import { useEffect } from "react"
import { copy, profile, repoUrl } from "@/data/site"
import { SECRET, THEMES, setTheme, unlockSecret, type Theme } from "@/lib/theme"
import { useDesktop } from "./wm"

const KONAMI = ["arrowup", "arrowup", "arrowdown", "arrowdown", "arrowleft", "arrowright", "arrowleft", "arrowright", "b", "a"]

/**
 * Os easter eggs que não têm lugar fixo na tela. Nenhum intercepta o que a
 * navegação usa: teclas sem `preventDefault` e a visibilidade da aba.
 *
 * - **Konami** (↑ ↑ ↓ ↓ ← → ← → B A): destrava o esquema Clássico e aplica.
 * - **Aba**: saindo da aba, o título chama de volta.
 * - **Console**: um recado e um `jp` global.
 *
 * Os outros moram onde acontecem: `format c:` no prompt (tela azul), a
 * Lixeira que não esvazia, o Gerenciador que não finaliza o cargo atual, o
 * usuário com senha na tela de boas-vindas.
 */
export function Eggs() {
  const { locale, notify, open } = useDesktop()
  const t = copy[locale]

  useEffect(() => {
    let typed: string[] = []
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      if (target?.closest("input, textarea, select, [contenteditable='true']")) return
      typed = [...typed, event.key.toLowerCase()].slice(-KONAMI.length)
      if (typed.join() === KONAMI.join()) {
        typed = []
        unlockSecret()
        setTheme(SECRET)
        notify(t.apps.display, t.eggs.konami, () => open("display"))
      }
    }

    let original = ""
    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        original = document.title
        document.title = t.eggs.away
      } else if (original) {
        document.title = original
        original = ""
      }
    }

    window.addEventListener("keydown", onKey)
    document.addEventListener("visibilitychange", onVisibility)
    return () => {
      window.removeEventListener("keydown", onKey)
      document.removeEventListener("visibilitychange", onVisibility)
    }
  }, [notify, open, t.apps.display, t.eggs.konami, t.eggs.away])

  // O recado do console, uma vez por carregamento.
  useEffect(() => {
    const w = window as typeof window & { jp?: unknown }
    if (w.jp) return
    w.jp = {
      theme: (name: Theme) => (THEMES.includes(name) ? (setTheme(name), name) : THEMES),
      hire: () => window.open(`mailto:${profile.email}`, "_self"),
      source: repoUrl,
    }
    console.log(
      "%cJP XP%c\n" + (locale === "pt" ? "Código: " : "Source: ") + repoUrl + "\njp.theme('olive') · jp.hire()",
      "font: italic bold 22px 'Franklin Gothic Medium', Arial; color: #3a8e26",
      "font: 12px Tahoma, sans-serif"
    )
  }, [locale])

  return null
}
