"use client"

import { AnimatePresence, motion } from "framer-motion"
import { useEffect, useRef, useState, useSyncExternalStore } from "react"
import { copy, profile, type Locale } from "@/data/site"
import { EASE, fadeUp, stagger, viewport } from "@/lib/motion"
import { cn } from "@/lib/utils"
import { TypeField } from "@/components/kinetic/TypeField"
import { Clock } from "@/components/ui/Clock"
import { Magnetic } from "@/components/ui/Magnetic"
import { Roll } from "@/components/ui/Roll"
import { SectionLabel } from "@/components/ui/SectionLabel"

const noop = () => () => {}

/**
 * O ano do rodapé. A página é estática: `new Date()` no render sairia
 * congelado no ano do build e, na virada, o cliente hidrataria com outro
 * número. O servidor entrega vazio e o cliente preenche.
 */
function useYear() {
  return useSyncExternalStore(noop, () => new Date().getFullYear(), () => null)
}

function CopyButton({ locale }: { locale: Locale }) {
  const t = copy[locale].contact
  const [copied, setCopied] = useState(false)
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
    } catch {
      // Sem permissão de clipboard o botão não mente: não diz "copiado".
      return
    }
    setCopied(true)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setCopied(false), 2200)
  }

  return (
    <button
      type="button"
      onClick={onCopy}
      data-cursor={copy[locale].cursor.copy}
      className="group relative inline-flex h-12 items-center gap-3 overflow-hidden border border-ink px-5 font-mono text-micro uppercase tracking-[0.14em] transition-colors duration-300 hover:bg-ink hover:text-signal"
    >
      {/* O rótulo troca rolando, como os outros — e o anúncio vai para o
          leitor de tela pela região viva, não pela troca visual. */}
      <span className="relative block h-[1.45em] overflow-hidden">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={copied ? "done" : "idle"}
            initial={{ y: "100%" }}
            animate={{ y: "0%" }}
            exit={{ y: "-100%" }}
            transition={{ duration: 0.45, ease: EASE }}
            className="block"
          >
            {copied ? `${t.copied} ✓` : t.copy}
          </motion.span>
        </AnimatePresence>
      </span>
      <span className="sr-only" aria-live="polite">
        {copied ? t.copied : ""}
      </span>
    </button>
  )
}

/**
 * O fim da página é a única superfície laranja. Tudo antes dela foi papel;
 * chegar aqui é virar a página para a cor.
 */
export function Contact({ locale }: { locale: Locale }) {
  const t = copy[locale]
  const year = useYear()

  return (
    <section
      id="contato"
      className="relative scroll-mt-0 bg-signal text-signal-ink selection:bg-ink selection:text-signal"
    >
      <div className="px-5 pt-24 pb-8 md:px-10 md:pt-32">
        <SectionLabel index="05" tone="signal">
          {t.contact.label}
        </SectionLabel>

        <TypeField as="h2" lines={t.contact.lines} label={t.contact.lines.join(" ")} className="mt-14 md:mt-20" />

        <motion.div
          variants={stagger(0.08)}
          initial="hidden"
          whileInView="visible"
          viewport={viewport}
          className="mt-16 grid grid-cols-12 gap-x-6 gap-y-12 md:mt-24"
        >
          <motion.p variants={fadeUp} className="col-span-12 max-w-[44ch] text-lead text-pretty md:col-span-5">
            {t.contact.body}
          </motion.p>

          <motion.div variants={fadeUp} className="col-span-12 md:col-span-7 md:col-start-6 lg:col-span-6 lg:col-start-7">
            <Magnetic strength={0.08} className="inline-block max-w-full">
              <a
                href={`mailto:${profile.email}`}
                data-cursor={t.cursor.write}
                className="group relative inline-block max-w-full font-display text-[clamp(1.5rem,0.6rem+3.6vw,4.4rem)] leading-none tracking-[-0.03em] break-all"
              >
                <span className="vf wght-500 group-hover:wght-760">{profile.email}</span>
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 -bottom-2 h-[3px] origin-right scale-x-0 bg-ink transition-transform duration-700 ease-out-expo group-hover:origin-left group-hover:scale-x-100"
                />
              </a>
            </Magnetic>

            <div className="mt-10 flex flex-wrap items-center gap-3">
              <a
                href={`mailto:${profile.email}`}
                data-cursor={t.cursor.write}
                className="group inline-flex h-12 items-center gap-3 bg-ink px-5 font-mono text-micro uppercase tracking-[0.14em] text-signal"
              >
                <Roll>{t.contact.write}</Roll>
                <span aria-hidden="true" className="transition-transform duration-500 ease-out-expo group-hover:translate-x-1">
                  →
                </span>
              </a>
              <CopyButton locale={locale} />
            </div>

            <p className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-micro uppercase tracking-[0.14em]">
              <span>{t.contact.elsewhere}</span>
              {[
                { label: "GitHub", href: profile.github },
                { label: "LinkedIn", href: profile.linkedin },
              ].map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor={t.cursor.visit}
                  className="group inline-flex items-center gap-1.5 underline decoration-1 underline-offset-4"
                >
                  <Roll>{link.label}</Roll>
                  <span aria-hidden="true">↗</span>
                </a>
              ))}
            </p>
          </motion.div>
        </motion.div>

        <footer className="mt-24 grid grid-cols-2 items-center gap-x-6 gap-y-4 border-t border-ink/40 pt-6 font-mono text-micro uppercase tracking-[0.14em] md:mt-32 md:grid-cols-4">
          <p className="tabular-nums">
            © {year ?? ""} {profile.name}
          </p>
          <p className="md:text-center">{t.footer.made}</p>
          <p className="flex items-center gap-2 md:justify-center">
            <span aria-hidden="true">{t.clock.city}</span>
            <Clock label={t.clock.now} />
          </p>
          <p className="text-right">
            <a href="#topo" data-cursor={t.cursor.top} className={cn("group inline-flex items-center gap-2")}>
              <Roll>{t.footer.top}</Roll>
              <span
                aria-hidden="true"
                className="inline-block transition-transform duration-500 ease-out-expo group-hover:-translate-y-1"
              >
                ↑
              </span>
            </a>
          </p>
        </footer>
      </div>
    </section>
  )
}
