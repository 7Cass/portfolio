"use client"

import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion"
import { useEffect, useRef, useState, useSyncExternalStore } from "react"
import { copy, profile, type Locale } from "@/data/site"
import { EASE, fadeUp, stagger, viewport } from "@/lib/motion"
import { useReducedMotionQuery } from "@/lib/pointer"
import { TypeField } from "@/components/kinetic/TypeField"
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
      className="group relative inline-flex h-12 items-center gap-3 overflow-hidden border border-signal-ink px-5 font-mono text-micro uppercase tracking-[0.14em] transition-colors duration-300 hover:bg-signal-ink hover:text-signal"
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
 * O fim da página é a única superfície de cor. Tudo antes dela foi papel;
 * chegar aqui é virar a página para o sinal.
 *
 * Por dentro tudo é `signal-ink`, nunca `ink`: em tema escuro a tinta é
 * clara e sumiria no laranja, e no tema Laranja o sinal é preto. O contrato
 * `signal-ink` sobre `signal` cobre os dois sentidos (texto sobre o sinal e
 * botão de `signal-ink` com rótulo no sinal).
 *
 * A virada é literal: a superfície entra recortada, mais estreita que a
 * página e com os cantos arredondados, e abre até a borda conforme sobe — a
 * página dobrando para a cor. É recorte (`clip-path`), não tamanho: nada
 * reflui, e o nome de baixo mede a largura certa desde o começo.
 */
export function Contact({ locale }: { locale: Locale }) {
  const t = copy[locale]
  const year = useYear()
  const ref = useRef<HTMLElement>(null)
  const reduced = useReducedMotionQuery()
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start 25%"] })
  const clipPath = useTransform(scrollYProgress, (v) => {
    const k = 1 - Math.min(1, Math.max(0, v))
    return `inset(0% ${(k * 6).toFixed(2)}% 0% ${(k * 6).toFixed(2)}% round ${(k * 48).toFixed(1)}px ${(k * 48).toFixed(1)}px 0 0)`
  })

  return (
    <motion.section
      ref={ref}
      id="contato"
      data-surface="signal"
      // Sempre um style, nunca `undefined`: o servidor manda o recorte, e
      // tirar o valor depois da hidratação não o limpa — com movimento
      // reduzido o contato ficava recortado para sempre.
      style={{ clipPath: reduced ? "none" : clipPath }}
      className="relative scroll-mt-0 bg-signal text-signal-ink selection:bg-signal-ink selection:text-signal [&_:focus-visible]:outline-signal-ink"
    >
      <div className="px-5 pt-24 pb-8 md:px-10 md:pt-32">
        <SectionLabel index="04" tone="signal">
          {t.contact.label}
        </SectionLabel>

        <TypeField lines={t.contact.lines} label={t.contact.lines.join(" ")} className="mt-14 md:mt-20" />

        <motion.div
          variants={stagger(0.08)}
          initial="hidden"
          whileInView="visible"
          viewport={viewport}
          className="mt-16 flex flex-col gap-8 md:mt-24 md:flex-row md:items-end md:justify-between"
        >
          <motion.div variants={fadeUp} className="min-w-0">
            <Magnetic strength={0.08} className="inline-block max-w-full">
              <a
                href={`mailto:${profile.email}`}
                data-cursor={t.cursor.write}
                className="group relative inline-block max-w-full font-display text-[clamp(1.5rem,0.6rem+3.6vw,4.4rem)] leading-none tracking-[-0.03em] break-all"
              >
                <span className="vf wght-500 group-hover:wght-760">{profile.email}</span>
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 -bottom-2 h-[3px] origin-right scale-x-0 bg-signal-ink transition-transform duration-700 ease-out-expo group-hover:origin-left group-hover:scale-x-100"
                />
              </a>
            </Magnetic>
            <p className="mt-6 font-mono text-micro uppercase tracking-[0.14em]">{t.contact.body}</p>
          </motion.div>

          <motion.div variants={fadeUp} className="shrink-0">
            <CopyButton locale={locale} />
          </motion.div>
        </motion.div>

        <footer className="mt-24 flex flex-wrap items-center justify-between gap-x-8 gap-y-4 border-t border-signal-ink/40 pt-6 font-mono text-micro uppercase tracking-[0.14em] md:mt-32">
          <p className="tabular-nums">
            © {year ?? ""} {profile.name}
          </p>
          <ul role="list" className="flex items-center gap-6">
            {[
              { label: "GitHub", href: profile.github },
              { label: "LinkedIn", href: profile.linkedin },
            ].map((link) => (
              <li key={link.label}>
                <a
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor={t.cursor.visit}
                  className="group inline-flex items-center gap-1.5"
                >
                  <Roll>{link.label}</Roll>
                  <span aria-hidden="true">↗</span>
                </a>
              </li>
            ))}
            <li>
              <a href="#topo" data-cursor={t.cursor.top} className="group inline-flex items-center gap-2">
                <Roll>{t.footer.top}</Roll>
                <span
                  aria-hidden="true"
                  className="inline-block transition-transform duration-500 ease-out-expo group-hover:-translate-y-1"
                >
                  ↑
                </span>
              </a>
            </li>
          </ul>
        </footer>
      </div>
    </motion.section>
  )
}
