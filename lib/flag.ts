/**
 * A bandeira do JP XP: quatro vidros numa grade que ondula ao vento, num
 * quadro de 48 × 48.
 *
 * Mora fora de `components/xp/icons.tsx` (que é "use client") porque o
 * favicon e o card social, que rodam no servidor, também desenham a
 * bandeira — e constante importada de módulo cliente chega ao servidor como
 * referência, não como valor.
 */

/** Cada vidro é o pedaço (s0..s1, t0..t1) da grade deformada por `wave`. */
function wave(s: number, t: number): [number, number] {
  const x = 4 + 39 * s + 2.2 * Math.sin(Math.PI * t) - 1.2 * t
  const y = 8.5 + 31 * t - 4.2 * Math.sin(Math.PI * s * 0.95) + 3.4 * s * s
  return [x, y]
}

/** O contorno de um vidro, amostrado em segmentos curtos para sair curvo. */
function pane(s0: number, s1: number, t0: number, t1: number) {
  const pts: [number, number][] = []
  const n = 10
  for (let i = 0; i <= n; i++) pts.push(wave(s0 + ((s1 - s0) * i) / n, t0))
  for (let i = 1; i <= n; i++) pts.push(wave(s1, t0 + ((t1 - t0) * i) / n))
  for (let i = 1; i <= n; i++) pts.push(wave(s1 - ((s1 - s0) * i) / n, t1))
  for (let i = 1; i < n; i++) pts.push(wave(s0, t1 - ((t1 - t0) * i) / n))
  return "M" + pts.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join("L") + "Z"
}

const GAP = 0.03

/** Vermelho, verde, azul, amarelo: claro (alto), meio, escuro (baixo). */
export const FLAG: readonly { d: string; tone: readonly [string, string, string] }[] = [
  { d: pane(0, 0.5 - GAP, 0, 0.5 - GAP), tone: ["#ff8b5a", "#f25520", "#c2330b"] },
  { d: pane(0.5 + GAP, 1, 0, 0.5 - GAP), tone: ["#b6ea5c", "#7fbe22", "#4c8c0b"] },
  { d: pane(0, 0.5 - GAP, 0.5 + GAP, 1), tone: ["#5fcbff", "#16a2f2", "#0b6cc0"] },
  { d: pane(0.5 + GAP, 1, 0.5 + GAP, 1), tone: ["#ffdf63", "#ffba12", "#dc8a00"] },
]

/** A bandeira como SVG solto (para o next/og, que não lê os componentes). */
export function flagSvg(size: number) {
  const paths = FLAG.map(
    (p, i) =>
      `<linearGradient id="f${i}" x1="0" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="${p.tone[0]}"/><stop offset="0.45" stop-color="${p.tone[1]}"/><stop offset="1" stop-color="${p.tone[2]}"/></linearGradient>`
  ).join("")
  const shapes = FLAG.map((p, i) => `<path d="${p.d}" fill="url(#f${i})"/>`).join("")
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="${size}" height="${size}"><defs>${paths}</defs>${shapes}</svg>`
  return `data:image/svg+xml;base64,${btoa(svg)}`
}
