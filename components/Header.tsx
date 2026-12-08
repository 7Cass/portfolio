"use client"

import { motion, useMotionValueEvent, useScroll, useSpring } from "framer-motion"
import { useState } from "react"
import { copy, profile, type Locale } from "@/data/site"
import { EASE } from "@/lib/motion"
import { cn } from "@/lib/utils"
import { Clock } from "./ui/Clock"
import { Roll } from "./ui/Roll"
import { LangSwitch } from "./LangSwitch"

/**
 * A barra de cima.
 *
 * Some quando você desce e volta quando você sobe: descendo, a pessoa está
 * lendo e a barra é ruído; subindo, ela está procurando alguma coisa. No
 * topo da página ela é transparente — o hero tem o papel inteiro — e ganha
 * fundo só depois de rolar.
 *
 * A régua de baixo é o avanço da leitura, em laranja.
 */
export function Header({ locale }: { locale: Locale }) {
  const t = copy[locale]
  const { scrollY, scrollYProgress } = useScroll()
  const [hidden, setHidden] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const advance = useSpring(scrollYProgress, { stiffness: 200, damping: 34, restDelta: 0.001 })

  useMotionValueEvent(scrollY, "change", (current) => {
    const previous = scrollY.getPrevious() ?? 0
    setScrolled(current > 40)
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
        <a href="#topo" data-cursor={t.cursor.top} className="group flex items-center gap-3">
          {/* A marca é a peça do site: o quadrado laranja, que gira 45° no
              hover — o mesmo gesto do cursor quando aperta. */}
          <span className="block h-3 w-3 bg-signal transition-transform duration-700 ease-out-expo group-hover:rotate-45" />
          <span className="font-mono text-micro uppercase tracking-[0.14em]">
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

        <div className="flex items-center gap-5 md:gap-7">
          <span className="hidden items-center gap-2 font-mono text-micro uppercase tracking-[0.14em] text-ink-faint lg:flex">
            <span aria-hidden="true">{t.clock.city}</span>
            <Clock label={t.clock.now} className="text-ink" />
          </span>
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
