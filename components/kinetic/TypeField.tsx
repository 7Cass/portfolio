"use client"

import { motion, useInView } from "framer-motion"
import { useEffect, useRef } from "react"
import { EASE } from "@/lib/motion"
import { pointer, trackPointer, useReducedMotionQuery } from "@/lib/pointer"
import { cn } from "@/lib/utils"

/**
 * O campo tipográfico: letras que incham na direção da mão.
 *
 * Cada letra é uma instância da fonte variável (Anybody, wdth 50–150 e
 * wght 100–900). Perto do ponteiro ela alarga e engorda; longe, comprime e
 * afina. A soma é conservada por linha — o que uma letra ganha, as vizinhas
 * cedem —, então a linha não muda de comprimento: o nome respira, mas a
 * composição não se mexe.
 *
 * Quatro decisões seguram isso:
 *
 * 1. **A influência é calculada contra a posição de repouso de cada letra**,
 *    medida uma vez depois do ajuste de tamanho. Medir a posição viva a cada
 *    quadro realimenta o cálculo: a letra que alarga empurra a vizinha para
 *    longe do cursor, que afina, que puxa a primeira de volta — e a linha
 *    treme.
 * 2. **A conservação é por média, e o resto vira um viés corrigido por
 *    medida.** Os eixos não são perfeitamente lineares em largura de avanço e
 *    o clamp nas pontas quebra a soma; um controlador lê a largura real da
 *    linha (uma leitura por linha, no começo do quadro, antes de qualquer
 *    escrita) e empurra o eixo base de volta até ela fechar na largura útil.
 * 3. **Sem mouse, o campo não morre.** Quando o ponteiro está parado, fora,
 *    ou não existe (toque), um foco virtual passeia devagar pelas linhas.
 *    No celular metade das visitas nunca teria o efeito.
 * 4. **O tamanho é de ajuste, não de tabela.** Cada linha ocupa a largura
 *    inteira do container: a fonte é medida a 100px e escalada. Antes da
 *    medida (SSR) entra uma estimativa em `cqw` para não piscar.
 */

const W_REST = 100
const W_MIN = 50
const W_MAX = 150
const G_REST = 520
const G_MIN = 140
const G_MAX = 900

/** Quanto do desvio de influência vira eixo. */
const W_GAIN = 150
const G_GAIN = 900

/** Depois de quanto tempo parado o ponteiro devolve o campo ao passeio. */
const IDLE_AFTER = 2600

/** Média de avanço de uma maiúscula da Anybody em repouso, em em. */
const EM_PER_CHAR = 0.66

const REST = `"wdth" ${W_REST}, "wght" ${G_REST}`

interface TypeFieldProps {
  lines: string[]
  /** Texto completo, para leitor de tela. */
  label: string
  as?: "h1" | "h2" | "p"
  className?: string
  lineClassName?: string
  /** Atraso da entrada, em segundos. */
  delay?: number
  /** Revela ao montar (hero) em vez de esperar entrar na tela. */
  immediate?: boolean
  /**
   * Quanto do desvio vira eixo, de 0 a 1. Linha curta pede menos: com três
   * letras a média é feita de quase nada, o clamp nas pontas engole a
   * conservação e a linha deixa de fechar a largura (a 404 mostrou isso).
   */
  intensity?: number
}

interface Glyph {
  el: HTMLSpanElement
  line: number
  cx: number
  cy: number
  f: number
  w: number
  g: number
}

export function TypeField({
  lines,
  label,
  as: Tag = "p",
  className,
  lineClassName,
  delay = 0,
  immediate = false,
  intensity = 1,
}: TypeFieldProps) {
  const root = useRef<HTMLSpanElement>(null)
  const reduced = useReducedMotionQuery()
  // A entrada é disparada pelo host, não por letra: cada letra nasce
  // escondida dentro de uma linha com overflow escondido, e o
  // IntersectionObserver considera um elemento recortado por ancestral como
  // fora da tela — o `whileInView` por letra nunca disparava.
  const inView = useInView(root, { once: true, margin: "0px 0px -10% 0px" })
  const shown = immediate || inView

  useEffect(() => {
    const host = root.current
    if (!host) return

    const lineEls = Array.from(host.querySelectorAll<HTMLSpanElement>("[data-line]"))
    const innerEls = lineEls.map((line) => line.querySelector<HTMLSpanElement>("[data-inner]")!)
    const glyphs: Glyph[] = []
    lineEls.forEach((line, index) => {
      line.querySelectorAll<HTMLSpanElement>("[data-char]").forEach((el) => {
        glyphs.push({ el, line: index, cx: 0, cy: 0, f: 0, w: W_REST, g: G_REST })
      })
    })

    const bias = lineEls.map(() => 0)
    const lineHeights = lineEls.map(() => 1)
    let width = 1
    let height = 1

    // 4. Ajuste: tudo em repouso, mede a 100px, escala para a largura útil.
    const fit = () => {
      for (const glyph of glyphs) {
        glyph.el.style.fontVariationSettings = REST
        glyph.w = W_REST
        glyph.g = G_REST
      }
      lineEls.forEach((line, index) => {
        line.style.fontSize = "100px"
        const natural = innerEls[index].offsetWidth
        const available = line.clientWidth
        if (natural > 0) line.style.fontSize = `${(100 * available) / natural}px`
        bias[index] = 0
      })

      // 1. Posições de repouso, relativas ao host. Por offset e não por
      // retângulo: durante a entrada as letras estão deslocadas por
      // transform, e o retângulo mediria onde elas estão passando, não onde
      // elas moram.
      width = host.offsetWidth || 1
      height = host.offsetHeight || 1
      lineEls.forEach((line, index) => {
        lineHeights[index] = line.offsetHeight || 1
      })
      for (const glyph of glyphs) {
        const line = lineEls[glyph.line]
        glyph.cx = line.offsetLeft + glyph.el.offsetLeft + glyph.el.offsetWidth / 2
        glyph.cy = line.offsetTop + glyph.el.offsetTop + glyph.el.offsetHeight / 2
      }
    }

    fit()
    let disposed = false
    document.fonts?.ready.then(() => {
      if (!disposed) fit()
    })

    const resize = new ResizeObserver(() => fit())
    resize.observe(host)

    if (reduced) {
      return () => {
        disposed = true
        resize.disconnect()
      }
    }

    const stopTracking = trackPointer()

    const focus = { x: width * 0.5, y: height * 0.5, strength: 0 }
    let frame = 0
    let running = false

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick)

      // Leituras primeiro, todas juntas: retângulo do host e largura real de
      // cada linha. Depois só escritas — nada de ler layout no meio.
      const box = host.getBoundingClientRect()
      const measured = innerEls.map((inner) => inner.offsetWidth)
      const available = lineEls.map((line) => line.clientWidth)

      const px = pointer.x - box.left
      const py = pointer.y - box.top
      const margin = box.height * 0.35
      const engaged =
        pointer.inside &&
        now - pointer.movedAt < IDLE_AFTER &&
        py > -margin &&
        py < box.height + margin

      let tx: number
      let ty: number
      if (engaged) {
        tx = px
        ty = py
      } else {
        // 3. O passeio: uma Lissajous lenta, que cruza as linhas.
        const t = now / 1000
        tx = (0.5 + 0.46 * Math.sin(t * 0.38)) * width
        ty = (0.5 + 0.55 * Math.sin(t * 0.71 + 1.3)) * height
      }

      focus.x += (tx - focus.x) * (engaged ? 0.14 : 0.05)
      focus.y += (ty - focus.y) * (engaged ? 0.14 : 0.05)
      focus.strength += ((engaged ? 1 : 0.7) - focus.strength) * 0.04

      const radius = Math.max(width * 0.15, 90)

      // Influência alvo de cada letra, amortecida.
      for (const glyph of glyphs) {
        const dx = (glyph.cx - focus.x) / radius
        const dy = (glyph.cy - focus.y) / (lineHeights[glyph.line] * 0.95)
        const target = Math.exp(-(dx * dx + dy * dy)) * focus.strength
        glyph.f += (target - glyph.f) * 0.14
      }

      // 2. Viés por linha, a partir da largura medida no quadro anterior.
      lineEls.forEach((_, index) => {
        if (measured[index] > 0 && available[index] > 0) {
          const error = available[index] / measured[index] - 1
          bias[index] = Math.max(-38, Math.min(38, bias[index] + error * 90))
        }
      })

      const sums = lineEls.map(() => 0)
      const counts = lineEls.map(() => 0)
      for (const glyph of glyphs) {
        sums[glyph.line] += glyph.f
        counts[glyph.line] += 1
      }

      for (const glyph of glyphs) {
        const mean = sums[glyph.line] / counts[glyph.line]
        const delta = glyph.f - mean
        const w = Math.max(W_MIN, Math.min(W_MAX, W_REST + bias[glyph.line] + delta * W_GAIN * intensity))
        const g = Math.max(G_MIN, Math.min(G_MAX, G_REST + delta * G_GAIN * intensity))
        // Só escreve quando muda de verdade: cada escrita custa um layout.
        if (Math.abs(w - glyph.w) > 0.15 || Math.abs(g - glyph.g) > 1) {
          glyph.w = w
          glyph.g = g
          glyph.el.style.fontVariationSettings = `"wdth" ${w.toFixed(1)}, "wght" ${g.toFixed(0)}`
        }
      }
    }

    const start = () => {
      if (running) return
      running = true
      frame = requestAnimationFrame(tick)
    }
    const stop = () => {
      running = false
      cancelAnimationFrame(frame)
    }

    // Fora da tela, o loop para.
    const visibility = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) start()
      else stop()
    })
    visibility.observe(host)

    return () => {
      disposed = true
      stop()
      visibility.disconnect()
      resize.disconnect()
      stopTracking()
    }
  }, [reduced, lines, intensity])

  let charIndex = 0

  return (
    <Tag className={cn("relative block", className)}>
      <span className="sr-only">{label}</span>
      <span
        ref={root}
        aria-hidden="true"
        className="relative block select-none [container-type:inline-size]"
      >
        {lines.map((line, lineIndex) => (
          <span
            key={lineIndex}
            data-line
            // O padding de cima é o espaço do til de "JOÃO": com entrelinha
            // apertada e overflow escondido, o acento seria cortado.
            className={cn(
              "relative -mt-[0.2em] block overflow-hidden pt-[0.2em] leading-[0.84] whitespace-nowrap transition-none",
              lineClassName
            )}
            style={{ fontSize: `calc(100cqw / ${(line.length * EM_PER_CHAR).toFixed(2)})` }}
          >
            {/* `transition-none` nas três camadas: o ajuste escreve o
                tamanho e mede no mesmo instante. Com qualquer transição
                ativa — e a regra de movimento reduzido liga uma de 0.01ms
                em TUDO — a medida lê o valor antigo e o nome sai fora de
                escala. */}
            <span data-inner className="inline-block transition-none">
              {Array.from(line).map((char) => {
                const index = charIndex++
                return (
                  <motion.span
                    key={index}
                    data-char
                    // O padding de cima com margem negativa igual dá à caixa
                    // da letra o espaço do acento sem mexer na linha: o til
                    // sai da caixa quando a letra muda de largura, e o que
                    // é pintado fora da caixa nem sempre é repintado —
                    // ficava um traço fantasma acima do "Ã".
                    className="-mt-[0.25em] inline-block pt-[0.25em] font-display transition-none"
                    style={{ fontVariationSettings: REST }}
                    initial={{ y: "112%" }}
                    animate={{ y: shown ? "0%" : "112%" }}
                    transition={{ duration: 1.1, ease: EASE, delay: delay + index * 0.035 }}
                  >
                    {char === " " ? " " : char}
                  </motion.span>
                )
              })}
            </span>
          </span>
        ))}
      </span>
    </Tag>
  )
}
