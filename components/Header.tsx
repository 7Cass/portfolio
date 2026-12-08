"use client"

import { motion, useMotionValueEvent, useScroll, useSpring } from "framer-motion"
import { useEffect, useRef, useState } from "react"
import { copy, profile, type Locale } from "@/data/site"
import { EASE } from "@/lib/motion"
import { cn } from "@/lib/utils"
import { BURST_EVENT } from "./eggs/Eggs"
import { ThemeSwitch } from "./theme/ThemeSwitch"
import { Roll } from "./ui/Roll"
import { LangSwitch } from "./LangSwitch"

/** Cliques seguidos no quadrado até ele estourar. */
const BURST_AT = 7
/** Intervalo máximo entre dois cliques para continuar contando. */
const BURST_WINDOW = 900

/**
 * A barra de cima.
 *
 * Some quando você desce e volta quando você sobe: descendo, a pessoa está
 * lendo e a barra é ruído; subindo, ela está procurando alguma coisa. No
 * topo da página ela é transparente — o hero tem o papel inteiro — e ganha
 * fundo só depois de rolar — e o nome só depois que o do hero saiu.
 *
 * A régua de baixo é o avanço da leitura, em laranja.
 *
 * O quadrado da marca guarda um easter egg: cada clique seguido gira ele
 * mais um quarto de volta e o incha um pouco; no sétimo ele estoura (ver
 * `components/eggs`). O link continua sendo só um link para o topo.
 */
export function Header({ locale }: { locale: Locale }) {
  const t = copy[locale]
  const { scrollY, scrollYProgress } = useScroll()
  const [hidden, setHidden] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [pastHero, setPastHero] = useState(false)
  const advance = useSpring(scrollYProgress, { stiffness: 200, damping: 34, restDelta: 0.001 })
  const [spins, setSpins] = useState(0)
  const lastClick = useRef(0)
  const resetSpins = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(resetSpins.current), [])
  const square = useRef<HTMLSpanElement>(null)

  const onBrand = () => {
    const now = performance.now()
    const next = now - lastClick.current < BURST_WINDOW ? spins + 1 : 1
    lastClick.current = now
    // Um clique comum (voltar ao topo) não pode deixar o quadrado inchado:
    // a contagem expira junto com a janela.
    window.clearTimeout(resetSpins.current)
    resetSpins.current = window.setTimeout(() => setSpins(0), BURST_WINDOW)
    if (next >= BURST_AT) {
      const box = square.current?.getBoundingClientRect()
      window.dispatchEvent(
        new CustomEvent(BURST_EVENT, {
          detail: { x: box ? box.left + box.width / 2 : 0, y: box ? box.top + box.height / 2 : 0 },
        })
      )
      setSpins(0)
      return
    }
    setSpins(next)
  }

  useMotionValueEvent(scrollY, "change", (current) => {
    const previous = scrollY.getPrevious() ?? 0
    setScrolled(current > 40)
    setPastHero(current > window.innerHeight * 0.7)
    // Um limiar evita que a barra pisque com a inércia do trackpad.
    if (current > 240 && current - previous > 4) setHidden(true)
    else if (previous - current > 4 || current < 240) setHidden(false)
  })

  const links = [
    { href: "#sobre", label: t.nav.about },
    { href: "#trabalhos", label: t.nav.work },
    { href: "#trajetoria", label: t.nav.journey },
    { href: "#contato", label: t.nav.contact },
  ]

  return (
    <motion.header
      initial={{ y: "-100%" }}
      animate={{ y: hidden ? "-100%" : "0%" }}
      transition={{ duration: 0.7, ease: EASE, delay: hidden ? 0 : 0.05 }}
      className="fixed inset-x-0 top-0 z-50"
    >
      <div
        aria-hidden="true"
        className={cn(
          "absolute inset-0 bg-paper/85 backdrop-blur-md transition-opacity duration-500",
          scrolled ? "opacity-100" : "opacity-0"
        )}
      />

      <div className="relative mx-auto flex w-full max-w-[110rem] items-center justify-between gap-6 px-5 py-4 md:px-10 md:py-5">
        <a href="#topo" onClick={onBrand} className="group flex items-center gap-3">
          {/* A marca é a peça do site: o quadrado laranja, que gira 45° no
              hover — o mesmo gesto do cursor quando aperta. Duas camadas: o
              hover é CSS na de fora, a contagem de cliques é Framer na de
              dentro — dois donos no mesmo transform se atropelam. */}
          <span className="block transition-transform duration-700 ease-out-expo group-hover:rotate-45">
            <motion.span
              ref={square}
              aria-hidden="true"
              className="block h-3 w-3 bg-signal"
              animate={{ rotate: spins * 90, scale: 1 + spins * 0.14 }}
              transition={{ type: "spring", stiffness: 320, damping: 14 }}
            />
          </span>
          {/* O nome só entra depois que o nome gigante do hero sai da tela:
              no topo seriam dois nomes, um em cima do outro. */}
          <span
            className={cn(
              "overflow-hidden font-mono text-micro whitespace-nowrap uppercase tracking-[0.14em] transition-[max-width,opacity] duration-700 ease-out-expo max-sm:hidden",
              pastHero ? "max-w-[16rem] opacity-100" : "max-w-0 opacity-0"
            )}
          >
            <Roll>{profile.name}</Roll>
          </span>
          <span className="sr-only">— {t.nav.home}</span>
        </a>

        <nav aria-label={t.nav.main} className="hidden md:block">
          <ul role="list" className="flex items-center gap-8 font-mono text-micro uppercase tracking-[0.14em]">
            {links.map((link, index) => (
              <li key={link.href}>
                <a href={link.href} className="group flex items-baseline gap-1.5">
                  <span className="text-ink-faint tabular-nums" aria-hidden="true">
                    0{index + 1}
                  </span>
                  <Roll>{link.label}</Roll>
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-4 md:gap-7">
          <ThemeSwitch locale={locale} />
          <LangSwitch locale={locale} className="uppercase tracking-[0.14em]" />
        </div>
      </div>

      <motion.div
        aria-hidden="true"
        style={{ scaleX: advance }}
        className="absolute inset-x-0 bottom-0 h-[2px] origin-left bg-signal"
      />
    </motion.header>
  )
}
