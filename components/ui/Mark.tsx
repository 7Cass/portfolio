"use client"

import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from "framer-motion"
import { useEffect } from "react"
import { cn } from "@/lib/utils"

/**
 * A marca.
 *
 * Existiam duas: uma grade 3x3 com uma diagonal acesa (rodape, favicon, OG) e
 * um monograma "JP" num reticulado 9x7 (header). Duas por um motivo pratico —
 * o JP em 32px vira papa — e o resultado era um site com dois logotipos.
 *
 * Esta e uma so, e e a REGRA do hero na menor escala que existe: quatro torres
 * de blocos, com um bloco no ar, onde a crista levanta o bloco e acende o
 * violeta — a mesma coisa que a superficie do hero faz com mil ladrilhos. O
 * mesmo motivo em quatro tamanhos (superficie 3D, lente, textura `.lattice`,
 * marca) e o que a identidade deste site tem para oferecer; inventar um
 * desenho a parte para o logotipo desperdicava isso.
 *
 * As alturas sobem 1, 2, 3 — e a quarta torre pula um nivel: tem 0 e 1,
 * nada no 2, e fecha no 3. O bloco de cima fica solto no ar, e e ele que
 * carrega o violeta parado. E o que separa a marca de um grafico de barras: a
 * escada nao termina onde a mao alcanca, o proximo bloco ja esta subindo.
 */

/** Niveis ocupados de cada torre, de baixo (0) para cima. */
const TOWERS = [
  [0],
  [0, 1],
  [0, 1, 2],
  [0, 1, 3],
]

const PITCH = 8
const BLOCK = 6
const ROWS = 4

const SIDE = BLOCK + (TOWERS.length - 1) * PITCH

/** Maior `col + level` da grade: normaliza o atraso da diagonal em 0..1. */
const MAX_PHASE = Math.max(
  ...TOWERS.flatMap((levels, col) => levels.map((level) => col + level))
)

const CELLS = TOWERS.flatMap((levels, col) =>
  levels.map((level) => ({
    col,
    level,
    x: BLOCK / 2 + col * PITCH,
    // Nivel 0 e o chao: y cresce para baixo no SVG.
    y: BLOCK / 2 + (ROWS - 1 - level) * PITCH,
    phase: (col + level) / MAX_PHASE,
    /** Bloco sem nada embaixo: o que ficou no ar. */
    floating: level > 0 && !levels.includes(level - 1),
  }))
)

/**
 * Janela da onda, em fracao do progresso. `SPAN` e o quanto a diagonal
 * espalha os atrasos; `RISE`/`FALL` e a subida e a descida de cada bloco.
 * SPAN + FALL fica abaixo de 1 de proposito: no fim do ciclo toda crista ja
 * voltou a zero, entao o loop reinicia em 0 sem piscar.
 */
const SPAN = 0.62
const RISE = 0.12
const FALL = 0.34

/** Quanto o bloco sobe na crista, em unidades do viewBox (~1/4 de bloco). */
const LIFT = -1.7

interface CellProps {
  x: number
  y: number
  phase: number
  floating: boolean
  progress: MotionValue<number>
}

/**
 * Um bloco. Componente proprio porque cada um deriva a propria crista do
 * progresso com `useTransform` — dentro do `.map()` seria hook em callback.
 *
 * A crista faz as duas coisas de uma vez: levanta o bloco e acende o violeta.
 * E a mesma regra da lente e da superficie, onde o realce so aparece no ponto
 * mais alto — o destaque mora no movimento, nao no desenho parado.
 */
function Cell({ x, y, phase, floating, progress }: CellProps) {
  const start = phase * SPAN
  const crest = useTransform(
    progress,
    [start, start + RISE, start + FALL],
    [0, 1, 0]
  )
  const lift = useTransform(crest, [0, 1], [0, LIFT])

  return (
    <motion.g style={{ y: lift }}>
      {/* Dois niveis por bloco em vez de animar `fill`: o nivel neutro usa
          currentColor e segue o tema, e o realce e este rect por cima.
          Interpolar de currentColor para uma cor concreta nao funciona. */}
      <rect
        x={x - BLOCK / 2}
        y={y - BLOCK / 2}
        width={BLOCK}
        height={BLOCK}
        fill="currentColor"
        opacity={floating ? 0 : 1}
      />
      <motion.rect
        x={x - BLOCK / 2}
        y={y - BLOCK / 2}
        width={BLOCK}
        height={BLOCK}
        className="fill-accent-line"
        // O bloco no ar ja nasce aceso; os outros so acendem na passagem.
        style={floating ? undefined : { opacity: crest }}
      />
    </motion.g>
  )
}

interface MarkProps {
  className?: string
  /** Onda em loop enquanto true. Ver a nota sobre o header fixo no Nav. */
  wave?: boolean
}

/**
 * **Uma animacao so, nao uma por bloco.** A onda e um unico motion value que
 * vai de 0 a 1; cada bloco le dele a propria crista. Oito tweens repetindo em
 * paralelo custam oito animacoes agendadas para desenhar um gesto que e um.
 */
export function Mark({ className, wave = false }: MarkProps) {
  const reduced = useReducedMotion()
  const progress = useMotionValue(0)

  useEffect(() => {
    if (reduced) return

    if (wave) {
      progress.set(0)
      const controls = animate(progress, 1, {
        duration: 1.6,
        ease: "easeInOut",
        repeat: Infinity,
        repeatDelay: 2.4,
      })
      return () => controls.stop()
    }

    // Sem loop, a onda em curso so termina o percurso — em vez de cortar no
    // meio, ela para onde nao ha crista acesa nenhuma. Parada em 1 isto e um
    // no-op, e nao uma varredura extra a cada vez que o ponteiro sai.
    const controls = animate(progress, 1, { duration: 0.7, ease: "easeOut" })
    return () => controls.stop()
  }, [wave, reduced, progress])

  return (
    <svg
      viewBox={`0 0 ${SIDE} ${SIDE}`}
      aria-hidden="true"
      className={cn("h-full w-auto overflow-visible", className)}
    >
      {CELLS.map((cell) => (
        <Cell
          key={`${cell.col}-${cell.level}`}
          x={cell.x}
          y={cell.y}
          phase={cell.phase}
          floating={cell.floating}
          progress={progress}
        />
      ))}
    </svg>
  )
}

/**
 * Lockup do rodape: marca + nome em mono aberto. Fica no fim da pagina, onde
 * a assinatura tem espaco para respirar.
 */
export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("flex items-center gap-3", className)}>
      <span className="h-5 w-5 shrink-0 text-fg-faint">
        <Mark />
      </span>
      <span className="font-mono text-micro uppercase tracking-[0.3em]">
        João Pedro Arruda
      </span>
    </span>
  )
}
