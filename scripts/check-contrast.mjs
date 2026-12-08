/**
 * Valida os contratos de contraste declarados em app/globals.css.
 *
 * Cada cor tem um papel (texto, traço, superfície) e um piso. O site tem um
 * tema só, mas três superfícies onde texto assenta: o papel, o painel aberto
 * de um projeto (paper-deep) e o laranja do contato (signal). Todo papel de
 * texto é medido contra a superfície onde ele de fato aparece.
 *
 *   npm run check:contrast
 */
import { readFileSync } from "node:fs"

const CSS = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8")

/** Lê os pares `--token: valor` do primeiro bloco `@theme {`. */
function readTheme() {
  const start = CSS.indexOf("@theme {")
  if (start === -1) throw new Error("bloco @theme não encontrado")
  const open = CSS.indexOf("{", start)
  const body = CSS.slice(open + 1, CSS.indexOf("\n}", open))
  return Object.fromEntries(
    [...body.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)].map(([, k, v]) => [k, v.trim()])
  )
}

const tokens = readTheme()

function luminance(hex) {
  const h = hex.replace("#", "")
  const full = h.length === 3 ? [...h].map((c) => c + c).join("") : h
  const [r, g, b] = [0, 2, 4]
    .map((i) => parseInt(full.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contrast(a, b) {
  const [x, y] = [luminance(a), luminance(b)]
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)
}

/** token, contra o quê, piso, para que serve. */
const CONTRACTS = [
  ["--color-ink", "--color-paper", 15, "texto principal"],
  ["--color-ink", "--color-paper-deep", 13, "texto principal no painel"],
  ["--color-ink-soft", "--color-paper", 7, "texto de corpo"],
  ["--color-ink-soft", "--color-paper-deep", 6.5, "texto de corpo no painel"],
  ["--color-ink-faint", "--color-paper", 4.5, "etiqueta mono pequena"],
  ["--color-ink-faint", "--color-paper-deep", 4.5, "etiqueta mono no painel"],
  ["--color-signal-text", "--color-paper", 4.5, "laranja como texto"],
  ["--color-rule-strong", "--color-paper", 3, "borda de controle"],
  ["--color-rule-strong", "--color-paper-deep", 3, "borda de controle no painel"],
  ["--color-rule", "--color-paper", 1.3, "divisória decorativa"],
  ["--color-paper-deep", "--color-paper", 1.08, "painel aberto se separa do papel"],
  // O laranja é superfície: o contato inteiro e o preenchimento das linhas
  // de trabalho no hover. Texto sobre ele é sempre a tinta cheia.
  ["--color-signal-ink", "--color-signal", 4.5, "texto sobre o laranja"],
  ["--color-signal", "--color-paper", 2.5, "laranja se destaca do papel"],
  // O inverso: o botão de tinta no contato, com o rótulo em laranja.
  ["--color-signal", "--color-ink", 4.5, "laranja sobre botão de tinta"],
]

let failed = 0
console.log(`\n  ${"token".padEnd(22)}${"sobre".padEnd(14)}${"ratio".padStart(9)}  ${"piso".padStart(6)}  papel`)
console.log(`  ${"-".repeat(86)}`)

for (const [token, against, floor, role] of CONTRACTS) {
  const value = tokens[token]
  const reference = tokens[against]
  if (!value || !reference) {
    console.log(`  ${token.padEnd(22)}${against.replace("--color-", "").padEnd(14)}${"ausente".padStart(9)}`)
    failed++
    continue
  }
  const ratio = contrast(value, reference)
  const ok = ratio >= floor
  if (!ok) failed++
  console.log(
    `  ${token.padEnd(22)}${against.replace("--color-", "").padEnd(14)}${ratio.toFixed(2).padStart(7)}:1  ${floor
      .toFixed(2)
      .padStart(6)}  ${role}${ok ? "" : "   <-- ABAIXO DO PISO"}`
  )
}

console.log()
if (failed > 0) {
  console.error(`  ${failed} contrato(s) violado(s).\n`)
  process.exit(1)
}
console.log("  Todos os contratos de contraste passaram.\n")
