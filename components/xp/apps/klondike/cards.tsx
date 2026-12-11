"use client"

import { memo } from "react"
import { FLAG } from "@/lib/flag"
import { rank, red, suit, type Card } from "./engine"

/**
 * O baralho do Klondike, desenhado aqui: naipes, cartas de número com os
 * pips na posição de sempre, figuras com emblema próprio (coroa, tiara,
 * chapéu) e o verso azul com a bandeira do JP XP.
 *
 * Tudo em cores chapadas, sem gradiente com id: são 52 cartas na tela.
 * Cada carta é um SVG de 71 × 96 que estica para o tamanho da carta.
 */

export const CARD_W = 71
export const CARD_H = 96

const INK = { red: "#d0101c", black: "#111" }

/** Um naipe de 10 × 10 centrado em (0, 0). */
export function Suit({ s, color }: { s: number; color: string }) {
  switch (s) {
    case 0:
      return (
        <path
          d="M0 -5C4.3 -1.7 5.1 0.4 5.1 1.8C5.1 3.4 3.9 4.3 2.6 4.3C1.7 4.3 0.9 3.8 0.5 3.1L1.5 5.2H-1.5L-0.5 3.1C-0.9 3.8 -1.7 4.3 -2.6 4.3C-3.9 4.3 -5.1 3.4 -5.1 1.8C-5.1 0.4 -4.3 -1.7 0 -5Z"
          fill={color}
        />
      )
    case 1:
      return (
        <path
          d="M0 4.8C-4.3 1.5 -5.1 -0.6 -5.1 -2.2C-5.1 -4 -3.8 -5 -2.5 -5C-1.3 -5 -0.5 -4.3 0 -3.3C0.5 -4.3 1.3 -5 2.5 -5C3.8 -5 5.1 -4 5.1 -2.2C5.1 -0.6 4.3 1.5 0 4.8Z"
          fill={color}
        />
      )
    case 2:
      return <path d="M0 -5.2L3.7 0L0 5.2L-3.7 0Z" fill={color} />
    default:
      return (
        <g fill={color}>
          <circle cx={0} cy={-2.4} r={2.35} />
          <circle cx={-2.55} cy={1.3} r={2.35} />
          <circle cx={2.55} cy={1.3} r={2.35} />
          <path d="M-0.7 0.6L-1.7 5.2H1.7L0.7 0.6Z" />
        </g>
      )
  }
}

/** Onde ficam os pips de cada carta de número, numa área de 0..1 × 0..1. */
const PIPS: Record<number, [number, number][]> = {
  1: [[0.5, 0.5]],
  2: [[0.5, 0], [0.5, 1]],
  3: [[0.5, 0], [0.5, 0.5], [0.5, 1]],
  4: [[0, 0], [1, 0], [0, 1], [1, 1]],
  5: [[0, 0], [1, 0], [0.5, 0.5], [0, 1], [1, 1]],
  6: [[0, 0], [1, 0], [0, 0.5], [1, 0.5], [0, 1], [1, 1]],
  7: [[0, 0], [1, 0], [0.5, 0.25], [0, 0.5], [1, 0.5], [0, 1], [1, 1]],
  8: [[0, 0], [1, 0], [0.5, 0.25], [0, 0.5], [1, 0.5], [0.5, 0.75], [0, 1], [1, 1]],
  9: [[0, 0], [1, 0], [0, 1 / 3], [1, 1 / 3], [0.5, 0.5], [0, 2 / 3], [1, 2 / 3], [0, 1], [1, 1]],
  10: [[0, 0], [1, 0], [0.5, 1 / 6], [0, 1 / 3], [1, 1 / 3], [0, 2 / 3], [1, 2 / 3], [0.5, 5 / 6], [0, 1], [1, 1]],
}

const LABEL = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"]

/** O emblema das figuras: coroa (Rei), tiara (Dama), chapéu de pluma (Valete). */
function Emblem({ r, color }: { r: number; color: string }) {
  const gold = "#e3a512"
  const line = "#7a5200"
  if (r === 13)
    return (
      <g>
        <path d="M-13 6L-15 -9L-7 -2L0 -12L7 -2L15 -9L13 6Z" fill={gold} stroke={line} strokeWidth={1.1} strokeLinejoin="round" />
        <rect x={-13} y={6} width={26} height={5} rx={1} fill={gold} stroke={line} strokeWidth={1.1} />
        <circle cx={0} cy={1} r={2.4} fill={color} />
        <circle cx={-8} cy={2.5} r={1.6} fill="#2c6fd8" />
        <circle cx={8} cy={2.5} r={1.6} fill="#2c6fd8" />
      </g>
    )
  if (r === 12)
    return (
      <g>
        <path d="M-13 8C-13 -2 -7 -9 0 -9C7 -9 13 -2 13 8Z" fill="none" stroke={gold} strokeWidth={3} />
        <path d="M-13 8C-13 -2 -7 -9 0 -9C7 -9 13 -2 13 8" fill="none" stroke={line} strokeWidth={0.8} />
        <path d="M0 -14L3 -8L0 -4L-3 -8Z" fill={color} stroke={line} strokeWidth={0.8} />
        <circle cx={-9} cy={-2} r={1.8} fill={gold} stroke={line} strokeWidth={0.6} />
        <circle cx={9} cy={-2} r={1.8} fill={gold} stroke={line} strokeWidth={0.6} />
        <rect x={-14} y={8} width={28} height={3.5} rx={1.2} fill={gold} stroke={line} strokeWidth={0.9} />
      </g>
    )
  return (
    <g>
      <path d="M2 -6C8 -16 18 -12 15 -6C12 -9 7 -8 4 -4Z" fill={color} stroke={line} strokeWidth={0.8} strokeLinejoin="round" />
      <path d="M-14 6C-14 -4 -7 -8 0 -8C7 -8 14 -4 14 6Z" fill="#2c6fd8" stroke="#123c86" strokeWidth={1.1} strokeLinejoin="round" />
      <rect x={-16} y={5} width={32} height={5} rx={2.5} fill={gold} stroke={line} strokeWidth={1} />
    </g>
  )
}

function Face({ card }: { card: Card }) {
  const r = rank(card)
  const s = suit(card)
  const color = red(card) ? INK.red : INK.black
  const label = LABEL[r - 1]
  const corner = (
    <g>
      <text x={7} y={14} textAnchor="middle" fontFamily="Arial, Helvetica, sans-serif" fontWeight={700} fontSize={r === 10 ? 11 : 13} fill={color} letterSpacing={r === 10 ? -1 : 0}>
        {label}
      </text>
      <g transform="translate(7 22) scale(0.75)">
        <Suit s={s} color={color} />
      </g>
    </g>
  )
  let middle
  if (r === 1) {
    middle = (
      <g transform={`translate(35.5 48) scale(${s === 0 ? 2.6 : 2})`}>
        <Suit s={s} color={color} />
      </g>
    )
  } else if (r <= 10) {
    middle = PIPS[r].map(([px, py], i) => (
      <g key={i} transform={`translate(${23 + px * 25} ${17 + py * 62}) scale(1.05)${py > 0.5 ? " rotate(180)" : ""}`}>
        <Suit s={s} color={color} />
      </g>
    ))
  } else {
    middle = (
      <g>
        <rect x={15} y={11} width={41} height={74} rx={2} fill="#fdf6e3" stroke={color} strokeWidth={1} />
        <rect x={17.5} y={13.5} width={36} height={69} rx={1.5} fill="none" stroke="#e3a512" strokeWidth={0.8} />
        <g transform="translate(35.5 34)">
          <Emblem r={r} color={color} />
        </g>
        <text x={35.5} y={70} textAnchor="middle" fontFamily="Georgia, 'Times New Roman', serif" fontWeight={700} fontSize={24} fill={color}>
          {label}
        </text>
        <g transform="translate(35.5 54) scale(0.9)">
          <Suit s={s} color={color} />
        </g>
      </g>
    )
  }
  return (
    <>
      <rect x={0.5} y={0.5} width={70} height={95} rx={4} fill="#fff" stroke="#6b6b6b" />
      {corner}
      <g transform="rotate(180 35.5 48)">{corner}</g>
      {middle}
    </>
  )
}

/** O verso: azul do JP XP, treliça clara e a bandeira no meio. */
function Back() {
  const lattice = []
  for (let i = -96; i < 71; i += 8) {
    lattice.push(<path key={`a${i}`} d={`M${i} 4L${i + 92} 96`} />)
    lattice.push(<path key={`b${i}`} d={`M${i + 92} 4L${i} 96`} />)
  }
  return (
    <>
      <rect x={0.5} y={0.5} width={70} height={95} rx={4} fill="#fff" stroke="#6b6b6b" />
      <rect x={4} y={4} width={63} height={88} rx={2.5} fill="#1d55c4" />
      <svg x={4} y={4} width={63} height={88} viewBox="4 4 63 88" overflow="hidden">
        <g stroke="#4f86e8" strokeWidth={1.2}>{lattice}</g>
      </svg>
      <rect x={4} y={4} width={63} height={88} rx={2.5} fill="none" stroke="#0e3a96" strokeWidth={1.4} />
      <circle cx={35.5} cy={48} r={17} fill="#fff" stroke="#0e3a96" strokeWidth={1.4} />
      <g transform="translate(21.5 34) scale(0.58)">
        {FLAG.map((pane, i) => (
          <path key={i} d={pane.d} fill={pane.tone[1]} />
        ))}
      </g>
    </>
  )
}

export const CardArt = memo(function CardArt({ card, up }: { card: Card; up: boolean }) {
  return (
    <svg viewBox={`0 0 ${CARD_W} ${CARD_H}`} width="100%" height="100%" aria-hidden="true" focusable="false" className="xp-card-art">
      {up ? <Face card={card} /> : <Back />}
    </svg>
  )
})
