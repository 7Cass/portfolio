"use client"

import { motion, useMotionValueEvent, useScroll, useSpring } from "framer-motion"
import { useEffect, useState } from "react"
import { site } from "@/data/site"
import { transition } from "@/lib/motion"
import { cn } from "@/lib/utils"
import { Mark } from "./ui/Mark"
import { ThemeToggle } from "./ThemeToggle"

/**
 * Barra de topo.
 *
 * Sem indice de secoes: a pagina tem dois blocos e se resolve rolando — um
 * menu para dois destinos e mobilia. O que ganha lugar aqui e o que leva para
 * fora, que e onde esta a prova (GitHub e LinkedIn), o estado (que horas sao
 * aqui) e a unica acao que importa (escrever).
 *
 * Tres decisoes valem o comentario:
 *
 * 1. **A barra e de borda a borda, nao uma capsula flutuante.** A capsula
 *    anterior era um objeto a mais pousado sobre a pagina; a regua de ponta
 *    a ponta e a mesma linha que ja separa as secoes, so que fixa.
 * 2. **O avanco da leitura mora nessa regua.** Era uma barra propria, fixa
 *    no topo em `z-[60]`, disputando 1px com a borda da barra. Sendo a
 *    propria borda que avanca, sao um elemento so e uma ideia so.
 * 3. **O relogio nao e enfeite.** O unico dado que falta a quem chega e se
 *    tem alguem do outro lado agora — o resto da pagina ja diz o que eu
 *    faco. Sao Paulo em mono, com os dois pontos piscando no segundo.
 */
const profiles = [
  { label: "GitHub", href: site.github },
  { label: "LinkedIn", href: site.linkedin },
]

/**
 * Rotulo em duas camadas: a de cima sai por cima, a de baixo entra por baixo.
 * Mesmo gesto da revelacao por mascara do resto do site (`.mask-line`), aqui
 * disparado por hover/foco do `group` em volta.
 *
 * A copia de baixo e `aria-hidden`: o leitor de tela anuncia o rotulo uma vez.
 * So transform e color na transicao — nada de opacidade, para nao haver duas
 * fontes da mesma propriedade num no.
 */
function Roll({ label, accent }: { label: string; accent?: boolean }) {
  return (
    <span className="relative block overflow-hidden">
      <span className="block transition-transform duration-[450ms] ease-out-expo group-hover:-translate-y-full group-focus-visible:-translate-y-full">
        {label}
      </span>
      <span
        aria-hidden="true"
        className={cn(
          "absolute inset-0 block translate-y-full transition-[transform,color] duration-[450ms] ease-out-expo group-hover:translate-y-0 group-focus-visible:translate-y-0",
          accent && "text-accent-text"
        )}
      >
        {label}
      </span>
    </span>
  )
}

const CLOCK = new Intl.DateTimeFormat("pt-BR", {
  timeZone: "America/Sao_Paulo",
  hour: "2-digit",
  minute: "2-digit",
})

/**
 * Hora de Sao Paulo.
 *
 * Comeca vazio e so preenche depois de montar: o servidor renderiza no fuso
 * dele e o cliente no de Sao Paulo, e a diferenca seria um erro de hidratacao
 * num texto que muda sozinho de qualquer jeito. O `tnum` segura a largura
 * para a barra nao dancar quando o digito troca.
 */
function Clock() {
  const [time, setTime] = useState<string | null>(null)

  useEffect(() => {
    const tick = () => setTime(CLOCK.format(new Date()))
    tick()
    const id = setInterval(tick, 20_000)
    return () => clearInterval(id)
  }, [])

  if (!time) return null

  const [hour, minute] = time.split(":")

  return (
    <span className="flex items-center gap-2.5 font-mono text-micro uppercase tracking-[0.22em] text-fg-faint">
      <span>São Paulo</span>
      <span className="h-2.5 w-px bg-line" aria-hidden="true" />
      <span className="tnum" aria-label={`Agora sao ${hour} e ${minute}`}>
        <span aria-hidden="true">
          {hour}
          {/* Pisca por animacao, nao por transicao: a regra de movimento
              reduzido zera a duracao e o ultimo quadro e opacidade 1 —
              o separador simplesmente para aceso. */}
          <span className="animate-[blink_1.6s_steps(1,end)_infinite]">:</span>
          {minute}
        </span>
      </span>
    </span>
  )
}

export function Nav() {
  const { scrollY, scrollYProgress } = useScroll()
  const [scrolled, setScrolled] = useState(false)
  const [markLit, setMarkLit] = useState(false)

  // O avanco e a propria borda da barra. Amortecido, senao o 1px persegue o
  // scroll do Lenis com um frame de atraso e treme.
  const advance = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  })

  useMotionValueEvent(scrollY, "change", (current) => {
    setScrolled(current > 24)
  })

  return (
    // motion.header porque ela entra: desce com o hero em vez de ja estar la
    // no primeiro frame. Transform e opacity ficam com o Framer — a transition
    // global do CSS cobre so cor/borda/fill, de proposito.
    <motion.header
      initial={{ y: -72, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ ...transition, delay: 0.15 }}
      className="fixed inset-x-0 top-0 z-50"
    >
      {/* A laje e um irmao atras do conteudo, nao o fundo do <header>: assim
          ela aparece e some sem levar o conteudo junto.

          Quem anima e a OPACIDADE da laje inteira, nao cada propriedade.
          `backdrop-filter` nao interpola de `none` para `blur()` — a troca
          apareceria como um estalo. Com o blur sempre declarado e a laje indo
          de 0 a 1, o desfoque entra junto com a cor. */}
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-0 bg-bg/72 backdrop-blur-xl transition-opacity duration-500 ease-out-expo",
          scrolled ? "opacity-100" : "opacity-0"
        )}
      />

      <div className="relative mx-auto w-full max-w-[92rem] px-6 md:px-10 lg:px-16">
        <nav
          aria-label="Principal"
          className={cn(
            "flex items-center justify-between gap-4 transition-[padding] duration-700 ease-out-expo",
            scrolled ? "py-3.5" : "py-6"
          )}
        >
          <a
            href="#topo"
            aria-label="Início"
            data-cursor="Topo"
            onMouseEnter={() => setMarkLit(true)}
            onMouseLeave={() => setMarkLit(false)}
            onFocus={() => setMarkLit(true)}
            onBlur={() => setMarkLit(false)}
            className="group flex shrink-0 items-center gap-3.5"
          >
            {/* A marca condensa junto com a barra. `transition-[height]`
                porque a regra global so transiciona cor — e `color` volta na
                lista para a troca de tema nao cortar seco. */}
            <span
              className={cn(
                "text-fg transition-[height,color] duration-700 ease-out-expo",
                scrolled ? "h-4" : "h-5"
              )}
            >
              {/* A onda roda enquanto o topo esta na tela ou o ponteiro esta
                  na marca. Rolando a pagina ela para: o header e fixo e um
                  logotipo pulsando o tempo todo vira ruido de fundo. */}
              <Mark wave={!scrolled || markLit} />
            </span>

            {/* O nome e desenho, nao so documento: e a unica vez que ele
                aparece antes do rodape. Recolhe na rolagem — a marca sozinha
                ja identifica, e a barra condensada fica com uma coisa so.

                `max-w` e nao `display`, para poder animar. O sr-only por
                baixo mantem o nome no documento nos dois estados. */}
            <span
              aria-hidden="true"
              className={cn(
                "hidden overflow-hidden whitespace-nowrap font-mono text-micro uppercase tracking-[0.28em] text-fg-muted transition-[max-width,opacity,color] duration-700 ease-out-expo sm:block",
                scrolled ? "max-w-0 opacity-0" : "max-w-[18rem] opacity-100"
              )}
            >
              {site.name}
            </span>
            <span className="sr-only">{site.name}</span>
          </a>

          {/* Centro absoluto: o relogio nao pode depender da largura dos dois
              lados, senao ele se desloca quando o nome recolhe. */}
          <div className="pointer-events-none absolute inset-x-0 hidden justify-center lg:flex">
            <Clock />
          </div>

          <div className="relative flex items-center gap-1 sm:gap-2">
            {/* Mesmo tratamento mono das etiquetas de secao e do rodape: o
                header nao inventa um estilo de link so dele. */}
            <div className="hidden items-center gap-6 pr-1 font-mono text-micro uppercase tracking-[0.18em] text-fg-muted sm:flex md:gap-7 md:pr-2">
              {profiles.map((profile) => (
                <a
                  key={profile.label}
                  href={profile.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="Abrir"
                  className="group flex items-center gap-1.5"
                >
                  <Roll label={profile.label} accent />
                  <span
                    aria-hidden="true"
                    className="transition-transform duration-[450ms] ease-out-expo group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-focus-visible:-translate-y-0.5 group-focus-visible:translate-x-0.5"
                  >
                    ↗
                  </span>
                </a>
              ))}
            </div>

            {/* Separa o que leva para fora do que age nesta pagina. */}
            <span
              aria-hidden="true"
              className="mx-1 hidden h-3.5 w-px bg-line sm:block md:mx-2"
            />

            <ThemeToggle />

            <a
              href={`mailto:${site.email}`}
              data-cursor="Escrever"
              className="group ml-1 flex items-center gap-2.5 rounded-full bg-accent px-5 py-2.5 font-mono text-micro uppercase tracking-[0.18em] text-accent-ink"
            >
              <Roll label="Contato" />
              <span
                aria-hidden="true"
                className="transition-transform duration-[450ms] ease-out-expo group-hover:translate-x-0.5"
              >
                →
              </span>
            </a>
          </div>
        </nav>

        {/* A regua. Sempre presente e sempre apagada no topo: e ela que separa
            a barra da pagina quando a laje entra. */}
        <div
          aria-hidden="true"
          className={cn(
            "absolute inset-x-0 bottom-0 h-px bg-line transition-opacity duration-500 ease-out-expo",
            scrolled ? "opacity-100" : "opacity-0"
          )}
        />
        {/* O avanco da leitura, por cima da regua e no mesmo 1px. */}
        <motion.div
          aria-hidden="true"
          style={{ scaleX: advance }}
          className="absolute inset-x-0 bottom-0 h-px origin-left bg-accent-line"
        />
      </div>
    </motion.header>
  )
}
