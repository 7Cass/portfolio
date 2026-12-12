"use client"

import { useId, type ReactNode } from "react"
import { FLAG } from "@/lib/flag"
import { Suit } from "./apps/klondike/cards"

/**
 * Os ícones do JP XP. Arte própria no espírito do Luna (luz do canto superior
 * esquerdo, gradientes ricos, contorno escuro fino, sombra macia), não cópia de
 * nenhum ícone da Microsoft.
 *
 * Desenhados em 48 e mostrados de 16 a 48: silhuetas cheias, nada que dependa
 * de traço fino para ser lido.
 *
 * Cada instância gera os próprios ids (gradientes, recortes). O mesmo ícone
 * aparece várias vezes na página, às vezes dentro de `display: none`, e o
 * Chrome para de pintar um gradiente cujo `<svg>` de origem está escondido —
 * id compartilhado faria o ícone visível perder a cor.
 */

export type IconName =
  | "computer"
  | "folder"
  | "folderOpen"
  | "project"
  | "taskmgr"
  | "mail"
  | "send"
  | "copy"
  | "cmd"
  | "display"
  | "recycleEmpty"
  | "recycleFull"
  | "zip"
  | "document"
  | "wordpad"
  | "wordpadDoc"
  | "globe"
  | "people"
  | "back"
  | "forward"
  | "up"
  | "go"
  | "info"
  | "warning"
  | "error"
  | "question"
  | "standby"
  | "power"
  | "restart"
  | "logOff"
  | "logo"
  | "pinball"
  | "run"
  | "folderPrograms"
  | "avatarGuest"
  | "avatarOwner"
  | "msn"
  | "buddy"
  | "webcam"
  | "mic"
  | "mines"
  | "solitaire"
  | "bughunt"
  | "klondike"

/** Ids de uma instância: `id("k")` para declarar, `u("k")` para usar. */
interface G {
  id: (k: string) => string
  u: (k: string) => string
}

type Stop = readonly [offset: number, color: string, opacity?: number]

function stops(list: readonly Stop[]) {
  return list.map(([o, c, a], i) => <stop key={i} offset={o} stopColor={c} stopOpacity={a ?? 1} />)
}

/** Gradiente linear; por padrão vertical, de cima para baixo. */
function Lin({ id, s, x1 = 0, y1 = 0, x2 = 0, y2 = 1 }: { id: string; s: readonly Stop[]; x1?: number; y1?: number; x2?: number; y2?: number }) {
  return (
    <linearGradient id={id} x1={x1} y1={y1} x2={x2} y2={y2}>
      {stops(s)}
    </linearGradient>
  )
}

function Rad({ id, s, cx = 0.5, cy = 0.5, r = 0.5 }: { id: string; s: readonly Stop[]; cx?: number; cy?: number; r?: number }) {
  return (
    <radialGradient id={id} cx={cx} cy={cy} r={r}>
      {stops(s)}
    </radialGradient>
  )
}

/** Brilho branco que some para baixo — o verniz de tudo que é "botão". */
const GLOSS: readonly Stop[] = [
  [0, "#fff", 0.85],
  [1, "#fff", 0.06],
]

/** Sombra de contato no chão. */
function Shadow({ g, cx = 24, cy = 44.5, rx = 17, ry = 3, k = "sh" }: { g: G; cx?: number; cy?: number; rx?: number; ry?: number; k?: string }) {
  return (
    <>
      <defs>
        <Rad id={g.id(k)} s={[[0, "#000", 0.4], [1, "#000", 0]]} />
      </defs>
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={g.u(k)} />
    </>
  )
}

/** Glifo branco com uma sombra deslocada no tom do contorno. */
function Glyph({ draw, shade }: { draw: (c: string) => ReactNode; shade: string }) {
  return (
    <>
      <g transform="translate(0.6 1)" opacity={0.45}>
        {draw(shade)}
      </g>
      {draw("#fff")}
    </>
  )
}

/* ------------------------------------------------------------------------ */
/* Botões redondos (diálogos, voltar/avançar)                               */
/* ------------------------------------------------------------------------ */

type Tone = readonly [hi: string, mid: string, lo: string, line: string]

const ORB = {
  green: ["#c4f59a", "#4cb92f", "#1c6e12", "#155a0c"],
  blue: ["#b5d8ff", "#3079e2", "#123e9c", "#0c2c74"],
  red: ["#ffb8a1", "#e4441f", "#991504", "#720e02"],
} satisfies Record<string, Tone>

function Orb({ g, tone, draw }: { g: G; tone: keyof typeof ORB; draw: (c: string) => ReactNode }) {
  const [hi, mid, lo, line] = ORB[tone]
  return (
    <>
      <defs>
        <Rad id={g.id("ob")} cx={0.38} cy={0.3} r={0.78} s={[[0, hi], [0.42, mid], [1, lo]]} />
        <Rad id={g.id("or")} cx={0.5} cy={0.5} r={0.5} s={[[0, hi, 0.75], [1, hi, 0]]} />
        <Lin id={g.id("og")} s={GLOSS} />
      </defs>
      <Shadow g={g} rx={15} />
      <circle cx={24} cy={23} r={19} fill={g.u("ob")} stroke={line} strokeWidth={1.6} />
      <ellipse cx={24} cy={35} rx={12} ry={6} fill={g.u("or")} />
      <ellipse cx={24} cy={13.5} rx={13.5} ry={8} fill={g.u("og")} />
      <Glyph draw={draw} shade={line} />
    </>
  )
}

/* ------------------------------------------------------------------------ */
/* Botões quadrados (desligar, logo, ir)                                    */
/* ------------------------------------------------------------------------ */

const TILE = {
  amber: ["#ffeb8c", "#ffbd1c", "#cf7a00", "#8a5000"],
  red: ["#ffa48a", "#e6431d", "#a51a06", "#6e1003"],
  green: ["#bdf283", "#47b22b", "#1b6a10", "#134f09"],
  orange: ["#ffc98a", "#f68a1f", "#b85006", "#7a3403"],
  brand: ["#ffab7d", "#ff4a14", "#c22c00", "#7d1d00"],
} satisfies Record<string, Tone>

function Tile({ g, tone, draw, inset = 5, rx = 8, shadow = true }: { g: G; tone: keyof typeof TILE; draw: (c: string) => ReactNode; inset?: number; rx?: number; shadow?: boolean }) {
  const [hi, mid, lo, line] = TILE[tone]
  const s = 48 - inset * 2
  return (
    <>
      <defs>
        <Lin id={g.id("tb")} x2={0.7} y2={1} s={[[0, hi], [0.48, mid], [1, lo]]} />
        <Lin id={g.id("tg")} s={GLOSS} />
      </defs>
      {shadow && <Shadow g={g} cy={45} rx={s / 2 - 1} ry={2.6} />}
      <rect x={inset} y={inset} width={s} height={s} rx={rx} fill={g.u("tb")} stroke={line} strokeWidth={1.6} />
      <rect x={inset + 1.4} y={inset + 1.4} width={s - 2.8} height={s - 2.8} rx={rx - 1.2} fill="none" stroke="#fff" strokeOpacity={0.35} strokeWidth={1} />
      <rect x={inset + 2.2} y={inset + 2} width={s - 4.4} height={s * 0.46} rx={rx - 2} fill={g.u("tg")} opacity={0.75} />
      <Glyph draw={draw} shade={line} />
    </>
  )
}

/* ------------------------------------------------------------------------ */
/* Pastas                                                                   */
/* ------------------------------------------------------------------------ */

function Folder({ g, open = false }: { g: G; open?: boolean }) {
  const line = "#a9741a"
  return (
    <>
      <defs>
        <Lin id={g.id("fb")} s={[[0, "#f6d677"], [1, "#d39a32"]]} />
        <Lin id={g.id("ff")} s={[[0, "#fff4bf"], [0.35, "#fcdc6a"], [1, "#e8ad35"]]} />
        <Lin id={g.id("fp")} s={[[0, "#ffffff"], [1, "#e4e9f0"]]} />
      </defs>
      <Shadow g={g} cy={43.5} rx={19} />
      <path
        d="M4 11.5Q4 9.5 6 9.5H17Q18.2 9.5 19 10.4L21.2 13H41.5Q43.5 13 43.5 15V40H4Z"
        fill={g.u("fb")}
        stroke={line}
        strokeWidth={1.4}
        strokeLinejoin="round"
      />
      {open ? (
        <>
          <path d="M8.5 15.5L36 13.2L38.6 33L11 35Z" fill={g.u("fp")} stroke="#a7aebb" strokeWidth={0.9} />
          <path d="M12 19.5L33 17.8M12.4 23.5L33.5 21.8M12.8 27.5L30 26.1" stroke="#b9c3d3" strokeWidth={1.3} />
          <path
            d="M10 22.4Q10.3 20.8 12 20.8H45Q46.8 20.8 46.4 22.5L42 39.7Q41.6 41 40.2 41H6Q4.3 41 4.6 39.4Z"
            fill={g.u("ff")}
            stroke={line}
            strokeWidth={1.4}
            strokeLinejoin="round"
          />
          <path d="M12 22.3H44.6" stroke="#fff" strokeOpacity={0.75} strokeWidth={1.2} />
        </>
      ) : (
        <>
          <rect x={7} y={14} width={33.5} height={10} rx={0.6} fill={g.u("fp")} stroke="#b9b29a" strokeWidth={0.8} />
          <path
            d="M3 18.6Q3 17 4.7 17H43.3Q45 17 44.8 18.7L43 39.6Q42.8 41 41.3 41H6.7Q5.2 41 5 39.6Z"
            fill={g.u("ff")}
            stroke={line}
            strokeWidth={1.4}
            strokeLinejoin="round"
          />
          <path d="M5 18.6H43" stroke="#fff" strokeOpacity={0.75} strokeWidth={1.2} />
        </>
      )}
    </>
  )
}

/* ------------------------------------------------------------------------ */
/* Papel, envelope, monitor                                                 */
/* ------------------------------------------------------------------------ */

function Page({ g, x, y, w, h, f = 8, k = "pg" }: { g: G; x: number; y: number; w: number; h: number; f?: number; k?: string }) {
  const rows: number[] = []
  for (let ry = y + f + 3; ry < y + h - 4; ry += 4.4) rows.push(ry)
  return (
    <>
      <defs>
        <Lin id={g.id(k)} x2={0.6} s={[[0, "#ffffff"], [1, "#e6ebf3"]]} />
        <Lin id={g.id(k + "f")} x1={0} y1={1} x2={1} y2={0} s={[[0, "#ffffff"], [1, "#b9c5d8"]]} />
      </defs>
      <path d={`M${x} ${y}H${x + w - f}L${x + w} ${y + f}V${y + h}H${x}Z`} fill={g.u(k)} stroke="#6f7c96" strokeWidth={1.3} strokeLinejoin="round" />
      <path d={`M${x + w - f} ${y}V${y + f}H${x + w}`} fill={g.u(k + "f")} stroke="#6f7c96" strokeWidth={1.1} strokeLinejoin="round" />
      <rect x={x + 3.5} y={y + 4} width={w - f - 6} height={2.2} rx={0.6} fill="#3d6fc4" />
      {rows.map((ry, i) => (
        <rect key={i} x={x + 3.5} y={ry} width={(w - 7) * (i % 3 === 2 ? 0.65 : 1)} height={1.8} rx={0.5} fill="#a3b3cf" />
      ))}
    </>
  )
}

function Envelope({ g, x, y, w, h }: { g: G; x: number; y: number; w: number; h: number }) {
  const line = "#566a92"
  const cx = x + w / 2
  const tip = y + h * 0.58
  return (
    <>
      <defs>
        <Lin id={g.id("eb")} s={[[0, "#ffffff"], [1, "#dce5f3"]]} />
        <Lin id={g.id("ef")} s={[[0, "#fbfdff"], [1, "#cfdcef"]]} />
      </defs>
      <rect x={x} y={y} width={w} height={h} rx={2.2} fill={g.u("eb")} stroke={line} strokeWidth={1.4} />
      <path d={`M${x + 1} ${y + h - 1}L${cx - 4} ${tip - 2}M${x + w - 1} ${y + h - 1}L${cx + 4} ${tip - 2}`} stroke="#aab9d4" strokeWidth={1.3} />
      <path d={`M${x + 0.6} ${y + 1}L${cx} ${tip}L${x + w - 0.6} ${y + 1}Z`} fill={g.u("ef")} stroke={line} strokeWidth={1.3} strokeLinejoin="round" />
    </>
  )
}

const BEIGE: readonly Stop[] = [
  [0, "#fbf8ee"],
  [0.55, "#e2d9bf"],
  [1, "#bcb091"],
]
const BEIGE_LINE = "#6f6750"

/** Tela de área de trabalho em miniatura: céu, morro, reflexo. */
function MiniDesk({ g, x, y, w, h }: { g: G; x: number; y: number; w: number; h: number }) {
  return (
    <>
      <defs>
        <Lin id={g.id("ms")} s={[[0, "#2a6fe0"], [1, "#8cc4f7"]]} />
        <Lin id={g.id("mh")} s={[[0, "#7fd03c"], [1, "#2f8a18"]]} />
      </defs>
      <rect x={x} y={y} width={w} height={h} fill={g.u("ms")} />
      <path d={`M${x} ${y + h * 0.68}Q${x + w * 0.35} ${y + h * 0.42} ${x + w} ${y + h * 0.72}V${y + h}H${x}Z`} fill={g.u("mh")} />
      <path d={`M${x} ${y}H${x + w * 0.5}L${x + w * 0.18} ${y + h}H${x}Z`} fill="#fff" opacity={0.2} />
    </>
  )
}

/* ------------------------------------------------------------------------ */
/* Os ícones                                                                */
/* ------------------------------------------------------------------------ */

type Draw = (g: G) => ReactNode

const arrowLeft = (c: string) => <path d="M12.5 23L22 13.8V19.2H34.5V26.8H22V32.2Z" fill={c} stroke={c} strokeWidth={1.6} strokeLinejoin="round" />

const ICONS: Record<IconName, Draw> = {
  computer: (g) => (
    <>
      <defs>
        <Lin id={g.id("bz")} s={BEIGE} />
        <Lin id={g.id("tw")} x2={1} y2={0} s={[[0, "#f4efdf"], [1, "#d4c9aa"]]} />
      </defs>
      <Shadow g={g} cy={45} rx={21} />
      {/* gabinete atrás */}
      <path d="M28 8.5L32 6H44.5L40.5 8.5Z" fill="#fbf8ee" stroke={BEIGE_LINE} strokeWidth={1.1} strokeLinejoin="round" />
      <path d="M40.5 8.5L44.5 6V37.5L40.5 40Z" fill="#b5a987" stroke={BEIGE_LINE} strokeWidth={1.1} strokeLinejoin="round" />
      <rect x={28} y={8.5} width={12.5} height={31.5} fill={g.u("tw")} stroke={BEIGE_LINE} strokeWidth={1.2} />
      <rect x={30.2} y={12} width={8} height={2.2} fill="#8f8466" />
      <rect x={30.2} y={16.2} width={8} height={2.2} fill="#8f8466" />
      <circle cx={37} cy={36} r={1.1} fill="#3fd13a" />
      {/* monitor */}
      <rect x={2} y={4.5} width={30} height={26} rx={3} fill={g.u("bz")} stroke={BEIGE_LINE} strokeWidth={1.3} />
      <rect x={5} y={7.5} width={24} height={18.5} rx={1.6} fill="#3b404b" />
      <MiniDesk g={g} x={6.2} y={8.7} w={21.6} h={16.1} />
      <path d="M12 30.5H22L23.2 34H10.8Z" fill="#cfc4a4" stroke={BEIGE_LINE} strokeWidth={1} strokeLinejoin="round" />
      <rect x={7.5} y={33.5} width={19} height={3} rx={1.4} fill={g.u("bz")} stroke={BEIGE_LINE} strokeWidth={1} />
      {/* teclado */}
      <path d="M7 38.2H29.5L33 44.2H3.5Z" fill="#efe9d6" stroke={BEIGE_LINE} strokeWidth={1.1} strokeLinejoin="round" />
      <path d="M7.5 40.3H29.8M6.2 42.3H31.2" stroke="#a79c7c" strokeWidth={1.1} strokeDasharray="2.2 0.9" />
    </>
  ),

  folder: (g) => <Folder g={g} />,
  folderOpen: (g) => <Folder g={g} open />,

  project: (g) => (
    <>
      <Folder g={g} />
      <defs>
        <Lin id={g.id("pb")} s={[[0, "#6eaeff"], [0.5, "#2a69dc"], [1, "#163f9e"]]} />
        <Lin id={g.id("pg")} s={GLOSS} />
      </defs>
      <rect x={23.5} y={25.5} width={23} height={18} rx={3.6} fill={g.u("pb")} stroke="#0e2f78" strokeWidth={1.4} />
      <rect x={25} y={26.8} width={20} height={7.5} rx={2.6} fill={g.u("pg")} opacity={0.6} />
      <path d="M30 30L26.8 34.5L30 39M40 30L43.2 34.5L40 39M36.6 29.2L33.4 39.8" fill="none" stroke="#fff" strokeWidth={2.3} strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),

  taskmgr: (g) => (
    <>
      <defs>
        <Lin id={g.id("tt")} s={[[0, "#5fa2ff"], [0.3, "#1a5fe0"], [1, "#0b3fae"]]} />
        <Lin id={g.id("ta")} s={[[0, "#38ff4a", 0.75], [1, "#0b7a1a", 0.15]]} />
      </defs>
      <Shadow g={g} cy={44.5} rx={20} />
      <rect x={3} y={5} width={42} height={37} rx={3.2} fill={g.u("tt")} stroke="#0a2d82" strokeWidth={1.4} />
      <rect x={6} y={7.6} width={20} height={2.4} rx={1} fill="#fff" opacity={0.85} />
      <rect x={37} y={6.8} width={5.4} height={5} rx={1.2} fill="#e25a2b" stroke="#fff" strokeWidth={0.8} />
      <rect x={5} y={13.5} width={38} height={26.5} rx={0.8} fill="#ece9d8" />
      <rect x={8} y={16.5} width={32} height={20.5} fill="#06110a" stroke="#5f6b62" strokeWidth={1.2} />
      <path d="M8 21.5H40M8 26.5H40M8 31.5H40M14 16.5V37M20 16.5V37M26 16.5V37M32 16.5V37M38 16.5V37" stroke="#0f6b28" strokeWidth={0.8} />
      <path d="M8.5 33L12 30.5L15 31.5L18 24.5L21.5 28L24.5 20.5L28 26.5L31 22.5L34.5 28.5L37 21.5L39.5 24.5V37H8.5Z" fill={g.u("ta")} />
      <path d="M8.5 33L12 30.5L15 31.5L18 24.5L21.5 28L24.5 20.5L28 26.5L31 22.5L34.5 28.5L37 21.5L39.5 24.5" fill="none" stroke="#4dff5c" strokeWidth={1.9} strokeLinejoin="round" strokeLinecap="round" />
    </>
  ),

  mail: (g) => (
    <>
      <defs>
        <Lin id={g.id("sw")} x2={1} y2={0} s={[[0, "#2f74e0"], [0.6, "#2fa3c9"], [1, "#56c22f"]]} />
        <Rad id={g.id("se")} cx={0.38} cy={0.32} r={0.7} s={[[0, "#ffb08a"], [0.5, "#ff4a14"], [1, "#b02600"]]} />
      </defs>
      <Shadow g={g} cy={44} rx={19} />
      <Envelope g={g} x={4} y={10.5} w={40} h={28} />
      <path d="M1.5 37C9 45.5 33 47 46.5 31.5C38.5 41.5 15 43.5 1.5 37Z" fill={g.u("sw")} stroke="#1d4f9e" strokeWidth={0.8} strokeLinejoin="round" />
      <circle cx={24} cy={26.5} r={5} fill={g.u("se")} stroke="#8a1e00" strokeWidth={1.1} />
      <path d="M24 23.3L27.2 26.5L24 29.7L20.8 26.5Z" fill="#fff" />
    </>
  ),

  send: (g) => (
    <>
      <defs>
        <Lin id={g.id("sa")} s={[[0, "#b6f07f"], [0.5, "#47b22b"], [1, "#1b6a10"]]} />
      </defs>
      <Shadow g={g} cy={45} rx={18} />
      <path d="M3 14H11M5 19H11.5M3 24H11" stroke="#7fa0d4" strokeWidth={2.2} strokeLinecap="round" />
      <Envelope g={g} x={14.5} y={7.5} w={30} h={21} />
      <path d="M14 33.5H28V28.5L39.5 36.5L28 44.5V39.5H14Z" fill={g.u("sa")} stroke="#134f09" strokeWidth={1.4} strokeLinejoin="round" />
      <path d="M15.5 35H28.5" stroke="#fff" strokeOpacity={0.6} strokeWidth={1.2} />
    </>
  ),

  copy: (g) => (
    <>
      <Shadow g={g} cx={27} cy={44.5} rx={15} />
      <Page g={g} x={6} y={4} w={24} h={30} f={7} k="pa" />
      <Page g={g} x={17} y={13} w={24} h={30} f={7} k="pb" />
    </>
  ),

  cmd: (g) => (
    <>
      <defs>
        <Lin id={g.id("cf")} s={[[0, "#e9e9e9"], [1, "#9a9a9a"]]} />
        <Lin id={g.id("ct")} x2={1} y2={0} s={[[0, "#5f6f8e"], [1, "#2c3a55"]]} />
      </defs>
      <Shadow g={g} cy={45} rx={20} />
      <rect x={3} y={6} width={42} height={36} rx={2.6} fill={g.u("cf")} stroke="#3e3e3e" strokeWidth={1.4} />
      <rect x={4.6} y={7.6} width={38.8} height={5.4} rx={1.2} fill={g.u("ct")} />
      <rect x={6.5} y={9.3} width={2.4} height={2.2} fill="#d8d8d8" />
      <rect x={10.5} y={9.6} width={14} height={1.6} rx={0.6} fill="#fff" opacity={0.75} />
      <rect x={6} y={15} width={36} height={24} fill="#050505" stroke="#555" strokeWidth={0.8} />
      {/* C:\>_ */}
      <g fill="none" stroke="#d6d6d6" strokeWidth={2} strokeLinecap="square">
        <path d="M14.5 20.5H11V27.5H14.5" />
        <path d="M19.5 20.5L23.5 27.5" />
        <path d="M25.5 20.5L29 24L25.5 27.5" strokeLinecap="butt" strokeLinejoin="miter" />
      </g>
      <rect x={16} y={21.2} width={2} height={2} fill="#d6d6d6" />
      <rect x={16} y={25.5} width={2} height={2} fill="#d6d6d6" />
      <rect x={31} y={26.3} width={5} height={2.2} fill="#d6d6d6" />
      <path d="M10 32.5H26" stroke="#8a8a8a" strokeWidth={1.6} />
    </>
  ),

  display: (g) => (
    <>
      <defs>
        <Lin id={g.id("bz")} s={BEIGE} />
        <Lin id={g.id("pl")} x2={0.6} s={[[0, "#f6dfae"], [1, "#c99a52"]]} />
      </defs>
      <Shadow g={g} cy={45} rx={20} />
      <rect x={3} y={3.5} width={36} height={29} rx={3} fill={g.u("bz")} stroke={BEIGE_LINE} strokeWidth={1.3} />
      <rect x={6} y={6.5} width={30} height={22} rx={1.6} fill="#3b404b" />
      <MiniDesk g={g} x={7.2} y={7.7} w={27.6} h={19.6} />
      <path d="M15 32.5H27L28.2 36H13.8Z" fill="#cfc4a4" stroke={BEIGE_LINE} strokeWidth={1} strokeLinejoin="round" />
      <rect x={9.5} y={35.5} width={23} height={3.2} rx={1.5} fill={g.u("bz")} stroke={BEIGE_LINE} strokeWidth={1} />
      {/* paleta e pincel */}
      <path
        d="M26.5 29.5C32 24.8 46 26.5 46 34.5C46 41 38 44.5 31.5 43C28.6 42.3 29.8 39.6 27.6 38.8C24.6 37.8 22.4 33.4 26.5 29.5Z"
        fill={g.u("pl")}
        stroke="#7a5524"
        strokeWidth={1.3}
      />
      <ellipse cx={30.6} cy={36.9} rx={1.9} ry={1.5} fill="#a57a3c" />
      <circle cx={30} cy={31.4} r={2} fill="#e8402a" />
      <circle cx={35.4} cy={30} r={2} fill="#2f74e0" />
      <circle cx={40.6} cy={32.2} r={2} fill="#46b52c" />
      <circle cx={40.2} cy={38} r={2} fill="#ffcf1f" />
      <circle cx={35.2} cy={40.2} r={1.8} fill="#9b48d8" />
      <path d="M47 16.5L38.2 26.6" stroke="#5a2a0c" strokeWidth={3.6} strokeLinecap="round" />
      <path d="M47 16.5L38.2 26.6" stroke="#c8582a" strokeWidth={2} strokeLinecap="round" />
      <path d="M38.8 25.9L36.6 28.4" stroke="#c9ced6" strokeWidth={3.4} />
      <path d="M36.9 27.9L33.6 31.9L35.1 28.1Z" fill="#e8402a" stroke="#3b1a0a" strokeWidth={1.3} strokeLinejoin="round" />
    </>
  ),

  recycleEmpty: (g) => <Bin g={g} full={false} />,
  recycleFull: (g) => <Bin g={g} full />,

  zip: (g) => (
    <>
      <Folder g={g} />
      <defs>
        <Lin id={g.id("zp")} x2={1} y2={0} s={[[0, "#f2f2f2"], [0.5, "#bfc4cc"], [1, "#7c828c"]]} />
      </defs>
      <rect x={21.8} y={17} width={4.4} height={17} fill="#5d5442" />
      {[18.6, 21.6, 24.6, 27.6, 30.6].map((y) => (
        <g key={y}>
          <rect x={21.2} y={y} width={2.8} height={1.6} fill="#e9e9e9" stroke="#6b6b6b" strokeWidth={0.4} />
          <rect x={24} y={y + 1.5} width={2.8} height={1.6} fill="#e9e9e9" stroke="#6b6b6b" strokeWidth={0.4} />
        </g>
      ))}
      <path d="M20.3 33.5H27.7L27 40.2Q26.8 41.4 25.6 41.4H22.4Q21.2 41.4 21 40.2Z" fill={g.u("zp")} stroke="#3f434a" strokeWidth={1.1} strokeLinejoin="round" />
      <rect x={22.6} y={36} width={2.8} height={3.2} rx={1} fill="#4b5059" />
    </>
  ),

  document: (g) => (
    <>
      <Shadow g={g} cy={44.5} rx={14} />
      <Page g={g} x={9.5} y={3.5} w={29} h={39.5} f={9} />
    </>
  ),

  // O WordPad: um bloco de folha pautada com uma caneta-tinteiro deitada por cima.
  wordpad: (g) => (
    <>
      <defs>
        <Lin id={g.id("wb")} x2={1} y2={0} s={[[0, "#6aa3f2"], [0.45, "#2a62c9"], [1, "#163d8a"]]} />
        <Lin id={g.id("wn")} s={[[0, "#ffe9a3"], [0.6, "#e2b13a"], [1, "#9a6c10"]]} />
      </defs>
      <Shadow g={g} cy={44.5} rx={16} />
      <Page g={g} x={7.5} y={4.5} w={28} h={38} f={8} k="wp" />
      <g transform="rotate(-38 28 27)">
        <rect x={14} y={24.5} width={22} height={6} rx={3} fill={g.u("wb")} stroke="#0f2c66" strokeWidth={1.1} />
        <rect x={30} y={24.5} width={3} height={6} fill="#e9c35a" stroke="#0f2c66" strokeWidth={0.8} />
        <path d="M36 25L44.5 27.5L36 30Z" fill={g.u("wn")} stroke="#5f4307" strokeWidth={1} strokeLinejoin="round" />
        <path d="M37.5 27.5H44" stroke="#5f4307" strokeWidth={0.7} />
        <path d="M16 26.2H34" stroke="#fff" strokeOpacity={0.55} strokeWidth={1.1} strokeLinecap="round" />
      </g>
    </>
  ),

  // Um documento do WordPad: a folha, com a caneta pequena no canto.
  wordpadDoc: (g) => (
    <>
      <defs>
        <Lin id={g.id("db")} x2={1} y2={0} s={[[0, "#6aa3f2"], [0.45, "#2a62c9"], [1, "#163d8a"]]} />
        <Lin id={g.id("dn")} s={[[0, "#ffe9a3"], [0.6, "#e2b13a"], [1, "#9a6c10"]]} />
      </defs>
      <Shadow g={g} cy={44.5} rx={14} />
      <Page g={g} x={9.5} y={3.5} w={29} h={39.5} f={9} k="wd" />
      <g transform="rotate(-40 33 36)">
        <rect x={24} y={33.5} width={13} height={4.6} rx={2.3} fill={g.u("db")} stroke="#0f2c66" strokeWidth={1} />
        <path d="M37 33.8L43 35.8L37 37.8Z" fill={g.u("dn")} stroke="#5f4307" strokeWidth={0.9} strokeLinejoin="round" />
      </g>
    </>
  ),

  globe: (g) => (
    <>
      <defs>
        <Rad id={g.id("gs")} cx={0.36} cy={0.3} r={0.8} s={[[0, "#b9e8ff"], [0.4, "#3a92e6"], [1, "#0b3a92"]]} />
        <Lin id={g.id("gl")} s={[[0, "#b4f06a"], [0.5, "#4fae2a"], [1, "#2a7a18"]]} />
        <Lin id={g.id("gg")} s={GLOSS} />
        <clipPath id={g.id("gc")}>
          <circle cx={24} cy={23} r={18.5} />
        </clipPath>
      </defs>
      <Shadow g={g} rx={15} />
      <circle cx={24} cy={23} r={18.5} fill={g.u("gs")} />
      <g clipPath={g.u("gc")}>
        <g fill="none" stroke="#fff" strokeOpacity={0.3} strokeWidth={1}>
          <ellipse cx={24} cy={23} rx={9} ry={18.5} />
          <path d="M5 23H43M7 14H41M7 32H41" />
        </g>
        <g fill={g.u("gl")} stroke="#25661a" strokeWidth={0.9} strokeLinejoin="round">
          <path d="M7 13C11 8 19 7 22.5 10.5C24.5 12.8 21 15.5 22 18.8C23 22 19 24 17.2 28C15.6 31.4 11 30.6 10 27C9.2 24 5.5 22 5.6 18.5Z" />
          <path d="M27 7.5C31 6.5 36.5 8.5 38.8 12.2C36.6 13.4 33.4 12.2 31.2 14.2C29 15.4 26.6 12 27 7.5Z" />
          <path d="M29 20.5C33 18.8 40.5 19.5 42.8 24C44 28.5 40.4 33.6 36.4 37.4C33.4 40.2 30 37.4 31 33.2C31.8 30.2 27 28.4 27 25C27 23 27.8 21.2 29 20.5Z" />
          <path d="M13.5 35.2C17 33.8 21.4 36 22.4 39.4C18.6 41.6 14.6 40.2 13.5 35.2Z" />
        </g>
      </g>
      <ellipse cx={21} cy={13} rx={12} ry={7} fill={g.u("gg")} opacity={0.85} />
      <circle cx={24} cy={23} r={18.5} fill="none" stroke="#0b3480" strokeWidth={1.5} />
    </>
  ),

  people: (g) => (
    <>
      <defs>
        <Rad id={g.id("sk")} cx={0.38} cy={0.35} r={0.7} s={[[0, "#ffe6c8"], [0.6, "#f4bf8c"], [1, "#c98552"]]} />
        <Lin id={g.id("p1")} x2={0.5} s={[[0, "#9ee26a"], [0.5, "#47a82a"], [1, "#236b14"]]} />
        <Lin id={g.id("p2")} x2={0.5} s={[[0, "#8fc4ff"], [0.5, "#2a6ddc"], [1, "#123d94"]]} />
      </defs>
      <Shadow g={g} cy={44.5} rx={19} />
      {/* atrás */}
      <path d="M21 37C21 27.5 25.2 22 31.5 22C37.8 22 42.5 27.5 42.5 37Z" fill={g.u("p1")} stroke="#1d5810" strokeWidth={1.3} strokeLinejoin="round" />
      <circle cx={31.5} cy={13.5} r={6.4} fill={g.u("sk")} stroke="#8a5530" strokeWidth={1.1} />
      <path d="M25.2 13C24.8 6.5 38.2 6 37.8 13C35.6 10.2 28 10.2 25.2 13Z" fill="#7a4520" />
      {/* frente */}
      <path d="M5.5 44C5.5 33 10.8 28 19 28C27.2 28 32.5 33 32.5 44Z" fill={g.u("p2")} stroke="#0f347e" strokeWidth={1.3} strokeLinejoin="round" />
      <path d="M15.6 28.3L19 32.8L22.4 28.3Z" fill="#fff" />
      <circle cx={19} cy={19.5} r={7.6} fill={g.u("sk")} stroke="#8a5530" strokeWidth={1.1} />
      <path d="M11.4 18.8C10.8 10.6 27.4 10.2 26.6 18.8C24 15.6 14 15.6 11.4 18.8Z" fill="#3b2412" />
    </>
  ),

  back: (g) => <Orb g={g} tone="green" draw={arrowLeft} />,
  forward: (g) => <Orb g={g} tone="green" draw={(c) => <g transform="matrix(-1 0 0 1 48 0)">{arrowLeft(c)}</g>} />,

  up: (g) => (
    <>
      <Folder g={g} />
      <defs>
        <Lin id={g.id("ua")} x2={0.6} s={[[0, "#c4f59a"], [0.5, "#4cb92f"], [1, "#1c6e12"]]} />
      </defs>
      <path d="M33.5 2.5L45 14H39V26H28V14H22Z" fill={g.u("ua")} stroke="#134f09" strokeWidth={1.4} strokeLinejoin="round" />
      <path d="M29.6 14.8V24.5" stroke="#fff" strokeOpacity={0.55} strokeWidth={1.3} />
    </>
  ),

  go: (g) => (
    <Tile
      g={g}
      tone="green"
      inset={7}
      rx={6}
      draw={(c) => <path d="M15.5 24H31M24.5 16.8L31.6 24L24.5 31.2" fill="none" stroke={c} strokeWidth={4.4} strokeLinecap="round" strokeLinejoin="round" />}
    />
  ),

  info: (g) => (
    <Orb
      g={g}
      tone="blue"
      draw={(c) => (
        <>
          <circle cx={24} cy={13.6} r={3} fill={c} />
          <path d="M20 19.6H26.4V30.6H28.4V33.6H19.8V30.6H21.6V22.6H20Z" fill={c} stroke={c} strokeWidth={0.6} strokeLinejoin="round" />
        </>
      )}
    />
  ),

  question: (g) => (
    <Orb
      g={g}
      tone="blue"
      draw={(c) => (
        <>
          <path
            d="M18.4 17.2C18.4 13.4 21 11.2 24.3 11.2C27.8 11.2 30.2 13.4 30.2 16.6C30.2 19.6 28 20.8 26.4 21.8C25 22.7 24.3 23.6 24.3 25.6V26.6"
            fill="none"
            stroke={c}
            strokeWidth={4.6}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx={24.3} cy={32.6} r={2.9} fill={c} />
        </>
      )}
    />
  ),

  error: (g) => <Orb g={g} tone="red" draw={(c) => <path d="M17 16L31 30M31 16L17 30" stroke={c} strokeWidth={5.4} strokeLinecap="round" />} />,

  warning: (g) => (
    <>
      <defs>
        <Lin id={g.id("wf")} s={[[0, "#fff5ae"], [0.45, "#ffd21c"], [1, "#e69a00"]]} />
        <Lin id={g.id("wg")} s={GLOSS} />
      </defs>
      <Shadow g={g} cy={44} rx={19} />
      <path d="M24 5L44.5 40H3.5Z" fill={g.u("wf")} stroke="#a86600" strokeWidth={2.4} strokeLinejoin="round" />
      <path d="M24 9.5L34 26.5H14Z" fill={g.u("wg")} opacity={0.55} />
      <rect x={21.6} y={15} width={4.8} height={14.5} rx={2.4} fill="#262626" />
      <circle cx={24} cy={34.4} r={2.7} fill="#262626" />
    </>
  ),

  standby: (g) => <Tile g={g} tone="amber" draw={(c) => <path d="M22.3 13.5A11 11 0 1 0 33.9 27.5A9 9 0 0 1 22.3 13.5Z" fill={c} stroke={c} strokeWidth={0.8} strokeLinejoin="round" />} />,

  power: (g) => (
    <Tile
      g={g}
      tone="red"
      draw={(c) => <path d="M17.3 18.3A9.5 9.5 0 1 0 30.7 18.3M24 12.6V24" fill="none" stroke={c} strokeWidth={4.2} strokeLinecap="round" />}
    />
  ),

  restart: (g) => (
    <Tile
      g={g}
      tone="green"
      draw={(c) => (
        <>
          <path d="M30.9 18.4A9 9 0 1 1 22 15.4" fill="none" stroke={c} strokeWidth={4.2} strokeLinecap="round" />
          <path d="M28.6 15.2L20.4 10.2L21.6 20.6Z" fill={c} stroke={c} strokeWidth={1.2} strokeLinejoin="round" />
        </>
      )}
    />
  ),

  logOff: (g) => (
    <Tile
      g={g}
      tone="orange"
      draw={(c) => (
        <g fill="none" stroke={c} strokeLinecap="round">
          <circle cx={18} cy={18} r={5.6} strokeWidth={4} />
          <path d="M22 22L34.5 34.5M30.5 30.5L27.4 33.6M34.5 34.5L31.6 37.4" strokeWidth={4} />
        </g>
      )}
    />
  ),

  logo: (g) => (
    <>
      <defs>
        {FLAG.map((pane, i) => (
          <Lin key={i} id={g.id(`f${i}`)} x1={0} y1={0} x2={0.85} y2={1} s={[[0, pane.tone[0]], [0.45, pane.tone[1]], [1, pane.tone[2]]]} />
        ))}
        <Lin id={g.id("fg")} s={[[0, "#fff", 0.55], [0.5, "#fff", 0.08], [1, "#fff", 0]]} />
      </defs>
      {FLAG.map((pane, i) => (
        <g key={i}>
          <path d={pane.d} fill={g.u(`f${i}`)} />
          <path d={pane.d} fill={g.u("fg")} />
        </g>
      ))}
    </>
  ),

  pinball: (g) => (
    <>
      <defs>
        <Lin id={g.id("pf")} s={[[0, "#3f6ef0"], [0.55, "#1a3bb4"], [1, "#0c1d6b"]]} />
        <Rad id={g.id("pb")} cx={0.36} cy={0.32} r={0.7} s={[[0, "#ffffff"], [0.35, "#dfe5ee"], [0.75, "#8c96a6"], [1, "#4a5260"]]} />
        <Lin id={g.id("pfl")} s={[[0, "#ffe27a"], [1, "#e08a00"]]} />
      </defs>
      <Shadow g={g} cy={45} rx={18} />
      <path d="M9 4H39L42 42H6Z" fill={g.u("pf")} stroke="#0a1446" strokeWidth={1.4} strokeLinejoin="round" />
      <path d="M11 6.5H37" stroke="#fff" strokeOpacity={0.35} strokeWidth={1.2} />
      <circle cx={17} cy={14} r={4.2} fill="#ff4e2a" stroke="#7a1300" strokeWidth={1} />
      <circle cx={29} cy={12} r={4.2} fill="#ffcf2e" stroke="#7a5200" strokeWidth={1} />
      <circle cx={24} cy={21} r={3.6} fill="#3fd06a" stroke="#0d5a24" strokeWidth={1} />
      <circle cx={16.2} cy={13} r={1.3} fill="#fff" opacity={0.8} />
      <circle cx={28.2} cy={11} r={1.3} fill="#fff" opacity={0.8} />
      <path d="M10 33L20.5 37.5L20 39.4L9.4 35.6Z" fill={g.u("pfl")} stroke="#6e3c00" strokeWidth={0.9} strokeLinejoin="round" />
      <circle cx={31} cy={32} r={8.6} fill={g.u("pb")} stroke="#3a404c" strokeWidth={1.1} />
      <ellipse cx={28.4} cy={29} rx={3} ry={2} fill="#fff" opacity={0.9} />
    </>
  ),

  run: (g) => (
    <>
      <defs>
        <Lin id={g.id("rf")} s={[[0, "#ffffff"], [1, "#d9dde6"]]} />
        <Lin id={g.id("rt")} x2={1} y2={0} s={[[0, "#2e6be6"], [1, "#0a3db0"]]} />
      </defs>
      <Shadow g={g} cy={45} rx={18} />
      <rect x={4} y={8} width={34} height={30} rx={2.4} fill={g.u("rf")} stroke="#2c3e66" strokeWidth={1.4} />
      <rect x={5.4} y={9.4} width={31.2} height={5.6} rx={1.2} fill={g.u("rt")} />
      <path d="M9 20H27M9 25H23M9 30H25" stroke="#9aa3b5" strokeWidth={2} strokeLinecap="round" />
      <g transform="translate(21 19) scale(0.56)">
        <Orb g={g} tone="green" draw={(c) => <g transform="matrix(-1 0 0 1 48 0)">{arrowLeft(c)}</g>} />
      </g>
    </>
  ),

  folderPrograms: (g) => (
    <>
      <Folder g={g} />
      <rect x={17} y={22} width={14} height={11} rx={1.2} fill="#fff" stroke="#1e3f86" strokeWidth={1.2} />
      <rect x={17.6} y={22.6} width={12.8} height={2.6} fill="#2e6be6" />
    </>
  ),

  avatarGuest: (g) => (
    <>
      <defs>
        <Lin id={g.id("as")} s={[[0, "#d7f0ff"], [1, "#6cc0f5"]]} />
        <Lin id={g.id("aw")} s={[[0, "#3aa6ee"], [1, "#0f56b4"]]} />
        <Rad id={g.id("ad")} cx={0.38} cy={0.3} r={0.75} s={[[0, "#fffbb0"], [0.45, "#ffd61c"], [1, "#e08e00"]]} />
      </defs>
      <rect width={48} height={48} fill={g.u("as")} />
      <ellipse cx={11} cy={9} rx={7} ry={2.6} fill="#fff" opacity={0.8} />
      <ellipse cx={37} cy={6} rx={6} ry={2} fill="#fff" opacity={0.6} />
      <rect y={27} width={48} height={21} fill={g.u("aw")} />
      <ellipse cx={24} cy={39.5} rx={15} ry={2.6} fill="#ffd61c" opacity={0.28} />
      <g fill="none" stroke="#fff" strokeOpacity={0.5} strokeWidth={1.2} strokeLinecap="round">
        <path d="M2 31.5Q5 30 8 31.5T14 31.5M34 32.5Q37 31 40 32.5T46 32.5M6 43Q9 41.5 12 43T18 43M28 45Q31 43.5 34 45T40 45" />
      </g>
      {/* pato */}
      <path
        d="M9.5 31C8 26.5 7.4 23.2 8 21.2C11 23.2 13.4 24.2 16.4 24C22.4 22 32.4 22.4 36.2 26.2C39.2 29.4 37 36 28.2 37.5C20.2 38.6 11 37 9.5 31Z"
        fill={g.u("ad")}
        stroke="#a86400"
        strokeWidth={1}
        strokeLinejoin="round"
      />
      <path d="M15.5 28.5C19 25.2 25.6 26 27 30C23.4 32.4 18.4 32.2 15.5 28.5Z" fill="#f2ac00" opacity={0.75} />
      <circle cx={31} cy={16.5} r={7.5} fill={g.u("ad")} stroke="#a86400" strokeWidth={1} />
      <path d="M37 16.2C41 15.4 44.6 16.8 43.6 19C41.6 20.8 38.4 20.4 36.6 18.8Z" fill="#ff8a1a" stroke="#a84600" strokeWidth={0.9} strokeLinejoin="round" />
      <circle cx={33.2} cy={14.4} r={1.7} fill="#1a1a1a" />
      <circle cx={33.7} cy={13.8} r={0.55} fill="#fff" />
      <path d="M8 34.5Q24 40.5 39 34" fill="none" stroke="#fff" strokeOpacity={0.55} strokeWidth={1.2} strokeLinecap="round" />
    </>
  ),

  msn: (g) => (
    <>
      <Shadow g={g} cy={44.5} rx={19} />
      <Buddy g={g} tone="blue" x={17} y={13} k={0.9} key2="mb" />
      <Buddy g={g} tone="green" x={29.5} y={20} key2="mg" />
    </>
  ),

  buddy: (g) => (
    <>
      <Shadow g={g} cy={44.5} rx={14} />
      <Buddy g={g} tone="green" x={24} y={15} k={1.12} key2="bg" />
    </>
  ),

  webcam: (g) => (
    <>
      <defs>
        <Rad id={g.id("wb")} cx={0.35} cy={0.3} r={0.75} s={[[0, "#ffffff"], [0.45, "#d3d9e2"], [1, "#7c8594"]]} />
        <Rad id={g.id("wl")} cx={0.4} cy={0.35} r={0.6} s={[[0, "#8fd8ff"], [0.5, "#1c6fd0"], [1, "#061f52"]]} />
        <Lin id={g.id("ws")} s={[[0, "#c9ced6"], [1, "#6c7482"]]} />
      </defs>
      <Shadow g={g} cy={44.5} rx={14} />
      <path d="M20 31L18 40H30L28 31Z" fill={g.u("ws")} stroke="#4a5160" strokeWidth={1.1} strokeLinejoin="round" />
      <ellipse cx={24} cy={41} rx={10} ry={2.6} fill={g.u("ws")} stroke="#4a5160" strokeWidth={1.1} />
      <circle cx={24} cy={19} r={14} fill={g.u("wb")} stroke="#4a5160" strokeWidth={1.3} />
      <circle cx={24} cy={19} r={7.4} fill="#1d2230" />
      <circle cx={24} cy={19} r={5.6} fill={g.u("wl")} />
      <circle cx={22} cy={17} r={1.6} fill="#fff" opacity={0.85} />
      <circle cx={33} cy={10.5} r={1.5} fill="#3fd06a" stroke="#0d5a24" strokeWidth={0.6} />
    </>
  ),

  mic: (g) => (
    <>
      <defs>
        <Lin id={g.id("mh")} x2={1} y2={0} s={[[0, "#7c8594"], [0.35, "#ffffff"], [0.7, "#c3cad5"], [1, "#6a7280"]]} />
        <Lin id={g.id("ms")} s={[[0, "#c9ced6"], [1, "#6c7482"]]} />
      </defs>
      <Shadow g={g} cy={44.5} rx={12} />
      <path d="M14 22C14 30 18.5 34 24 34C29.5 34 34 30 34 22" fill="none" stroke="#4a5160" strokeWidth={2.4} strokeLinecap="round" />
      <path d="M24 34V40" stroke="#4a5160" strokeWidth={2.4} />
      <ellipse cx={24} cy={41} rx={8} ry={2.4} fill={g.u("ms")} stroke="#4a5160" strokeWidth={1.1} />
      <rect x={18} y={5} width={12} height={23} rx={6} fill={g.u("mh")} stroke="#4a5160" strokeWidth={1.3} />
      <path d="M18.6 11H29.4M18.4 15H29.6M18.4 19H29.6" stroke="#4a5160" strokeOpacity={0.55} strokeWidth={1} />
    </>
  ),

  mines: (g) => (
    <>
      <defs>
        <Lin id={g.id("mt")} s={[[0, "#f4f4f4"], [1, "#b9bcc4"]]} />
        <Rad id={g.id("mb")} cx={0.36} cy={0.32} r={0.7} s={[[0, "#8a8f99"], [0.45, "#2b2e35"], [1, "#050608"]]} />
      </defs>
      <Shadow g={g} cy={45} rx={18} />
      <rect x={5} y={5} width={38} height={38} rx={3} fill={g.u("mt")} stroke="#5d6270" strokeWidth={1.3} />
      <path d="M6.5 41.5V6.5H41.5" fill="none" stroke="#fff" strokeWidth={1.4} />
      <g stroke="#111" strokeWidth={3} strokeLinecap="round">
        <path d="M24 10V38M10 24H38M14 14L34 34M34 14L14 34" />
      </g>
      <circle cx={24} cy={24} r={10} fill={g.u("mb")} stroke="#000" strokeWidth={1} />
      <circle cx={20.5} cy={20.5} r={2.6} fill="#fff" opacity={0.9} />
    </>
  ),

  solitaire: (g) => (
    <>
      <Shadow g={g} cy={45} rx={17} />
      <g transform="rotate(-14 20 30)">
        <rect x={6} y={8} width={24} height={33} rx={2.5} fill="#fff" stroke="#3a3a3a" strokeWidth={1.2} />
        <rect x={8.5} y={10.5} width={19} height={28} rx={1.5} fill="#1d55c4" />
        <path d="M8.5 16L27.5 33M8.5 25L22 38.5M14 10.5L27.5 23M27.5 16L8.5 33M27.5 25L14 38.5M22 10.5L8.5 23" stroke="#4f86e8" strokeWidth={1.1} />
      </g>
      <g transform="rotate(8 30 26)">
        <rect x={18} y={6} width={24} height={33} rx={2.5} fill="#fff" stroke="#3a3a3a" strokeWidth={1.2} />
        <text x={22.5} y={15} fontFamily="Arial, Helvetica, sans-serif" fontWeight={700} fontSize={8} fill="#111">A</text>
        <g transform="translate(30 25) scale(1.25)">
          <Suit s={0} color="#111" />
        </g>
      </g>
    </>
  ),

  bughunt: (g) => (
    <>
      <defs>
        <Rad id={g.id("bs")} cx={0.35} cy={0.3} r={0.8} s={[[0, "#b6f07a"], [0.45, "#3f9e1c"], [1, "#16520a"]]} />
        <Rad id={g.id("bh")} cx={0.4} cy={0.35} r={0.7} s={[[0, "#5a5f6a"], [1, "#16181d"]]} />
      </defs>
      <Shadow g={g} cy={45} rx={15} />
      <g stroke="#1f2228" strokeWidth={2.2} strokeLinecap="round" fill="none">
        <path d="M14 22L6 18M13 29H5M14 36L7 41M34 22L42 18M35 29H43M34 36L41 41" />
        <path d="M20 10L16 4M28 10L32 4" />
      </g>
      <circle cx={24} cy={13} r={6} fill={g.u("bh")} />
      <ellipse cx={24} cy={29} rx={11.5} ry={14} fill={g.u("bs")} stroke="#0f3d06" strokeWidth={1.3} />
      <path d="M24 16V43" stroke="#0f3d06" strokeWidth={1.2} />
      <circle cx={19} cy={26} r={2.2} fill="#0f3d06" opacity={0.6} />
      <circle cx={29} cy={32} r={2.2} fill="#0f3d06" opacity={0.6} />
      <ellipse cx={19.5} cy={21} rx={3.2} ry={2} fill="#fff" opacity={0.55} />
    </>
  ),

  klondike: (g) => (
    <>
      <Shadow g={g} cy={45} rx={17} />
      <g transform="rotate(-12 20 30)">
        <rect x={6} y={8} width={24} height={33} rx={2.5} fill="#fff" stroke="#3a3a3a" strokeWidth={1.2} />
        <rect x={8.5} y={10.5} width={19} height={28} rx={1.5} fill="#1d55c4" />
        <circle cx={18} cy={24.5} r={6.5} fill="#fff" />
        <g transform="translate(12.6 19) scale(0.23)">
          {FLAG.map((pane, i) => (
            <path key={i} d={pane.d} fill={pane.tone[1]} />
          ))}
        </g>
      </g>
      <g transform="rotate(9 30 26)">
        <rect x={18} y={6} width={24} height={33} rx={2.5} fill="#fff" stroke="#3a3a3a" strokeWidth={1.2} />
        <text x={21.5} y={15} fontFamily="Arial, Helvetica, sans-serif" fontWeight={700} fontSize={8} fill="#d0101c">K</text>
        <g transform="translate(30 26) scale(1.3)">
          <Suit s={1} color="#d0101c" />
        </g>
      </g>
    </>
  ),

  avatarOwner: (g) => (
    <>
      <defs>
        <Rad id={g.id("ab")} cx={0.3} cy={0.2} r={0.95} s={[[0, "#ffd98a"], [0.5, "#f08a32"], [1, "#9a3c10"]]} />
        <Lin id={g.id("at")} s={[[0, "#8a5228"], [1, "#4a2810"]]} />
        <Lin id={g.id("am")} x2={1} y2={0} s={[[0, "#d9d0c2"], [0.28, "#ffffff"], [0.7, "#e4ddd1"], [1, "#a59a89"]]} />
        <Lin id={g.id("ac")} s={[[0, "#9a5a2a"], [1, "#4a2410"]]} />
      </defs>
      <rect width={48} height={48} fill={g.u("ab")} />
      <rect y={37} width={48} height={11} fill={g.u("at")} />
      <path d="M0 37H48" stroke="#c88a54" strokeWidth={1} />
      <ellipse cx={22} cy={40} rx={16} ry={3.8} fill="#f4efe7" stroke="#7a6d5c" strokeWidth={1} />
      <path d="M32 23.5C40 22.6 40.6 34 32 34.2" fill="none" stroke="#6e6457" strokeWidth={5.4} strokeLinecap="round" />
      <path d="M32 23.5C40 22.6 40.6 34 32 34.2" fill="none" stroke="#efe9df" strokeWidth={3} strokeLinecap="round" />
      <path d="M10.5 20.5V35.5C10.5 38.6 14.6 40.4 21.2 40.4C27.8 40.4 32 38.6 32 35.5V20.5Z" fill={g.u("am")} stroke="#6e6457" strokeWidth={1.2} />
      <path d="M21.2 25.6L24.6 29L21.2 32.4L17.8 29Z" fill="#ff4a14" />
      <ellipse cx={21.25} cy={20.5} rx={10.75} ry={3.2} fill="#f6f1e9" stroke="#6e6457" strokeWidth={1.1} />
      <ellipse cx={21.25} cy={20.9} rx={9} ry={2.3} fill={g.u("ac")} />
      <g fill="none" stroke="#fff" strokeOpacity={0.75} strokeWidth={2.2} strokeLinecap="round">
        <path d="M15.5 16C13 13.4 18 11.4 15.8 8.2" />
        <path d="M21.5 15.5C19 12.4 24.4 10 21.8 5.8" />
        <path d="M27.4 16C25.2 13.6 29.6 11.6 27.6 8.6" />
      </g>
    </>
  ),
}

/**
 * O bonequinho do Messenger: cabeça de bola e corpo de gota, com verniz.
 * `dx`/`dy` deslocam, `k` escala a partir do centro da cabeça.
 */
const BUDDY_TONES = {
  green: { hi: "#dcffb0", mid: "#5cc22a", lo: "#1f7a0c", line: "#175a08" },
  blue: { hi: "#c8e6ff", mid: "#3d8de8", lo: "#1449a8", line: "#0d3277" },
} as const

function Buddy({ g, tone, x, y, k = 1, key2 }: { g: G; tone: keyof typeof BUDDY_TONES; x: number; y: number; k?: number; key2: string }) {
  const c = BUDDY_TONES[tone]
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <defs>
        <Rad id={g.id(`${key2}h`)} cx={0.36} cy={0.3} r={0.75} s={[[0, c.hi], [0.5, c.mid], [1, c.lo]]} />
        <Rad id={g.id(`${key2}b`)} cx={0.38} cy={0.15} r={0.95} s={[[0, c.hi], [0.45, c.mid], [1, c.lo]]} />
      </defs>
      {/* corpo: ombros redondos que afinam no pescoço */}
      <path
        d="M-12 22C-12.5 12 -6.5 7 0 7C6.5 7 12.5 12 12 22C12 24.2 6.5 25 0 25C-6.5 25 -12 24.2 -12 22Z"
        fill={g.u(`${key2}b`)}
        stroke={c.line}
        strokeWidth={1.2}
        strokeLinejoin="round"
      />
      <ellipse cx={-3.5} cy={11.6} rx={4.6} ry={2.2} fill="#fff" opacity={0.45} />
      <circle cx={0} cy={-2} r={7.6} fill={g.u(`${key2}h`)} stroke={c.line} strokeWidth={1.2} />
      <ellipse cx={-2.4} cy={-5.2} rx={3.6} ry={2.2} fill="#fff" opacity={0.7} />
    </g>
  )
}

/** Cesto translúcido; cheio, com papel amassado saindo pela boca. */
function Bin({ g, full }: { g: G; full: boolean }) {
  const line = "#4a5d76"
  return (
    <>
      <defs>
        <Lin id={g.id("bb")} x2={1} y2={0} s={[[0, "#7d92ad", 0.92], [0.28, "#e3ebf4", 0.8], [0.55, "#b7c6d8", 0.75], [1, "#566b86", 0.95]]} />
        <Lin id={g.id("bi")} s={[[0, "#3c4c63"], [1, "#8ea3bb"]]} />
        <Lin id={g.id("bp")} x2={0.7} s={[[0, "#ffffff"], [1, "#cfd6e0"]]} />
      </defs>
      <Shadow g={g} cy={44.5} rx={15} />
      <ellipse cx={24} cy={10} rx={14} ry={4} fill={g.u("bi")} />
      {full && (
        <g fill={g.u("bp")} stroke="#7b8596" strokeWidth={0.9} strokeLinejoin="round">
          <path d="M14 22L12.5 13L15 6.5L20.5 4.5L25 7.5L23.5 13L25 21Z" />
          <path d="M22 14L23 6L28 2.5L34 4L36.2 9L34 14.5Z" />
          <path d="M29.5 20L28.5 11.5L33.5 8.5L38.5 11L37 18Z" />
          <path d="M15.5 9.5L19 11L18 15M25.5 5L30 7.5L29.5 11M32.5 12L35.5 14" fill="none" />
        </g>
      )}
      <path d="M10 10L13.4 40.6Q24 44.6 34.6 40.6L38 10A14 4 0 0 1 10 10Z" fill={g.u("bb")} stroke={line} strokeWidth={1.4} strokeLinejoin="round" />
      <path d="M17 14.6L18.4 41.6M24 15V43M31 14.6L29.6 41.6" stroke="#fff" strokeOpacity={0.4} strokeWidth={1.4} />
      <path d="M13.6 37.6Q24 41.4 34.4 37.6" fill="none" stroke={line} strokeOpacity={0.5} strokeWidth={1} />
      <ellipse cx={24} cy={10} rx={14} ry={4} fill="none" stroke={line} strokeWidth={2} />
      <path d="M11.5 11.6A13 3.4 0 0 0 36.5 11.6" fill="none" stroke="#fff" strokeOpacity={0.7} strokeWidth={0.9} />
    </>
  )
}

export function Icon({ name, size = 32, className }: { name: IconName; size?: number; className?: string }) {
  const raw = "xi" + useId().replace(/[^a-zA-Z0-9_-]/g, "")
  const g: G = { id: (k) => `${raw}-${k}`, u: (k) => `url(#${raw}-${k})` }
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} className={className} aria-hidden="true" focusable="false">
      {ICONS[name](g)}
    </svg>
  )
}
