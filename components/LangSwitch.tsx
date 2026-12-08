"use client"

import { animate, motion } from "framer-motion"
import { useEffect } from "react"
import { copy, locales, type Locale } from "@/data/site"
import { EASE } from "@/lib/motion"
import { cn } from "@/lib/utils"

const FLAG = "lang-wipe"
const PANEL = "lang-wipe-panel"

/**
 * PT / EN, com cortina.
 *
 * As duas línguas são duas páginas estáticas com raízes próprias (`<html
 * lang>` certo em cada uma), então a troca é uma navegação de verdade. Em vez
 * de esconder isso, a troca vira gesto: uma placa laranja sobe com o código
 * da língua de destino, a página troca por baixo, e a placa sai pelo topo
 * na página nova.
 *
 * A saída depende de um script no <head> (ver `WipeScript`) que marca o
 * <html> antes da primeira pintura — sem ele a página nova apareceria um
 * instante antes de a placa cobrir. Pelo mesmo motivo a placa (`Wipe`) é
 * renderizada no servidor, direto no <body>: um portal só existiria depois
 * da hidratação, e um `fixed` dentro do header (que anda por transform)
 * ficaria preso a ele.
 */
export function LangSwitch({ locale, className }: { locale: Locale; className?: string }) {

  const go = (target: Locale) => (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (target === locale) {
      event.preventDefault()
      return
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const panel = document.getElementById(PANEL)
    if (reduced || event.metaKey || event.ctrlKey || event.shiftKey || !panel) return
    event.preventDefault()
    try {
      sessionStorage.setItem(FLAG, "1")
    } catch {
      // Sem sessionStorage a página nova só não faz a saída da placa.
    }
    const code = panel.querySelector("[data-code]")
    if (code) code.textContent = locales[target].label
    animate(panel, { y: ["101%", "0%"] }, { duration: 0.7, ease: [0.85, 0, 0.15, 1] }).then(() => {
      window.location.assign(locales[target].path)
    })
  }

  const t = copy[locale].nav

  return (
      <nav aria-label={t.language} className={cn("flex items-center gap-1 font-mono text-micro", className)}>
        {(Object.keys(locales) as Locale[]).map((code, index) => (
          <span key={code} className="flex items-center gap-1">
            {index > 0 && <span className="text-ink-faint" aria-hidden="true">/</span>}
            <a
              href={locales[code].path}
              hrefLang={locales[code].htmlLang}
              lang={locales[code].htmlLang}
              onClick={go(code)}
              aria-current={code === locale ? "true" : undefined}
              data-cursor={code === locale ? undefined : copy[locale].nav.switchTo}
              className={cn(
                "relative px-0.5 transition-colors",
                code === locale ? "text-ink" : "text-ink-faint hover:text-ink"
              )}
            >
              {locales[code].label}
              {code === locale && (
                <motion.span layoutId="lang-mark" className="absolute inset-x-0 -bottom-1 h-px bg-ink" />
              )}
            </a>
          </span>
        ))}
      </nav>
  )
}

/** A placa da troca. Uma por página, renderizada no servidor. */
export function Wipe({ locale }: { locale: Locale }) {
  // Página nova: se viemos de uma troca, a placa já está cobrindo — tira.
  useEffect(() => {
    const root = document.documentElement
    const panel = document.getElementById(PANEL)
    if (!panel) return

    // Voltar pelo histórico pode restaurar a página antiga do bfcache com a
    // placa ainda cobrindo tudo, parada onde a troca a deixou.
    const onShow = (event: PageTransitionEvent) => {
      if (event.persisted) animate(panel, { y: "-101%" }, { duration: 0.6, ease: EASE })
    }
    window.addEventListener("pageshow", onShow)

    if (root.classList.contains("wipe-enter")) {
      panel.style.transform = "translateY(0%)"
      root.classList.remove("wipe-enter")
      animate(panel, { y: ["0%", "-101%"] }, { duration: 0.9, ease: EASE, delay: 0.15 })
    }
    return () => window.removeEventListener("pageshow", onShow)
  }, [])

  return (
    <div
      id={PANEL}
      aria-hidden="true"
      className="wipe pointer-events-none fixed inset-0 z-[95] flex items-center justify-center bg-signal"
    >
      <span
        data-code
        className="font-display text-[34vw] leading-none text-signal-ink"
        style={{ fontVariationSettings: '"wdth" 150, "wght" 900' }}
      >
        {locales[locale].label}
      </span>
    </div>
  )
}

/**
 * Roda antes da primeira pintura: se a página nasce de uma troca de língua,
 * marca o <html> para a placa já começar cobrindo.
 */
export function WipeScript() {
  return (
    <script
      suppressHydrationWarning
      dangerouslySetInnerHTML={{
        __html: `try{if(sessionStorage.getItem('${FLAG}')){sessionStorage.removeItem('${FLAG}');document.documentElement.classList.add('wipe-enter')}}catch(e){}`,
      }}
    />
  )
}
