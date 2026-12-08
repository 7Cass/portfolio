"use client"

import { AnimatePresence, motion } from "framer-motion"
import { useEffect, useRef, useState } from "react"
import { copy, profile, type Locale } from "@/data/site"
import { EASE } from "@/lib/motion"
import { SECRET, THEMES, setTheme, unlockSecret, type Theme } from "@/lib/theme"
import { burst } from "./burst"

/**
 * Os easter eggs. Nenhum deles intercepta nada que a navegação normal use:
 * escutam teclas sem `preventDefault`, um evento próprio do header e a
 * visibilidade da aba — e o que anunciam vai para uma região viva.
 *
 * - **Konami** (↑ ↑ ↓ ↓ ← → ← → B A): destrava o tema escondido e troca para
 *   ele, com o losango nascendo do meio da tela.
 * - **Console**: um recado para quem abre o DevTools, e um `jp` global para
 *   brincar com os temas por lá.
 * - **O quadrado**: sete cliques seguidos no quadrado laranja do header e
 *   ele estoura em quadrados (ver `burst.ts`). O header só conta e dispara
 *   `egg:burst`; o desenho mora aqui.
 * - **Aba**: saindo da aba, o título chama de volta.
 * - **404**: fica em `app/global-not-found.tsx`.
 */

const KONAMI = ["arrowup", "arrowup", "arrowdown", "arrowdown", "arrowleft", "arrowright", "arrowleft", "arrowright", "b", "a"]

export const BURST_EVENT = "egg:burst"

export function Eggs({ locale }: { locale: Locale }) {
  const t = copy[locale].eggs
  const [toast, setToast] = useState<string | null>(null)
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => {
    const say = (message: string) => {
      setToast(message)
      window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => setToast(null), 3400)
    }

    // Konami. Uma janela deslizante das últimas teclas; digitar num campo
    // não conta.
    let typed: string[] = []
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      if (target?.closest("input, textarea, select, [contenteditable='true']")) return
      typed = [...typed, event.key.toLowerCase()].slice(-KONAMI.length)
      if (typed.join() === KONAMI.join()) {
        typed = []
        unlockSecret()
        setTheme(SECRET)
        say(t.konami)
      }
    }

    const onBurst = (event: Event) => {
      const { x, y } = (event as CustomEvent<{ x: number; y: number }>).detail
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      if (!reduced) burst(x, y)
      say(t.burst)
    }

    // A aba chama de volta. O título original é lido na hora de sair, não
    // na montagem: assim ele acompanha qualquer troca que o Next faça.
    let original = ""
    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        original = document.title
        document.title = t.away
      } else if (original) {
        document.title = original
        original = ""
      }
    }

    window.addEventListener("keydown", onKey)
    window.addEventListener(BURST_EVENT, onBurst)
    document.addEventListener("visibilitychange", onVisibility)
    return () => {
      window.removeEventListener("keydown", onKey)
      window.removeEventListener(BURST_EVENT, onBurst)
      document.removeEventListener("visibilitychange", onVisibility)
      window.clearTimeout(timer.current)
    }
  }, [t])

  // O recado do console, uma vez por carregamento.
  useEffect(() => {
    const w = window as typeof window & { jp?: unknown }
    if (w.jp) return
    const pt = locale === "pt"
    console.log(
      `%c■%c ${profile.name}\n%c${
        pt ? "Oi, dev. O código deste site está aberto:" : "Hi, dev. This site's code is open:"
      } ${profile.github}/portfolio\n${
        pt ? "Experimente" : "Try"
      } jp.theme("ink") — ${pt ? "ou" : "or"} ↑ ↑ ↓ ↓ ← → ← → B A.`,
      "color:#ff4a14;font-size:20px",
      "font:700 14px/1.4 monospace",
      "font:12px/1.6 monospace"
    )
    w.jp = {
      themes: THEMES.filter((theme) => theme !== SECRET),
      theme: (name: Theme) => {
        if (!THEMES.includes(name)) return `${pt ? "Temas" : "Themes"}: ${THEMES.filter((x) => x !== SECRET).join(", ")}`
        if (name === SECRET) unlockSecret()
        setTheme(name)
        return "■"
      },
      hire: () => {
        window.location.href = `mailto:${profile.email}`
        return "✉"
      },
    }
  }, [locale])

  return (
    <div aria-live="polite" className="pointer-events-none fixed bottom-5 left-5 z-[85] md:bottom-8 md:left-10">
      <AnimatePresence>
        {toast && (
          <motion.p
            key={toast}
            initial={{ y: 24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -12, opacity: 0 }}
            transition={{ duration: 0.5, ease: EASE }}
            className="flex items-center gap-3 bg-ink px-4 py-3 font-mono text-micro uppercase tracking-[0.14em] text-paper"
          >
            <span aria-hidden="true" className="block h-2 w-2 rotate-45 bg-paper" />
            {toast}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  )
}
