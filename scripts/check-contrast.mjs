/**
 * Valida os contratos de contraste declarados em app/globals.css, em TODOS
 * os temas.
 *
 * Cada cor tem um papel (texto, traço, superfície) e um piso. Há três
 * superfícies onde texto assenta — o papel, o painel aberto de um projeto
 * (paper-deep) e o sinal (o contato inteiro, o hover das linhas de
 * trabalho) — e todo papel de texto é medido contra a superfície onde ele de
 * fato aparece.
 *
 * O tema padrão é o bloco `@theme {`; os outros são blocos
 * `[data-theme="nome"] {` que trocam valores por cima dele. Um tema que
 * esquece um token herda o do padrão — e é medido com ele, como no browser.
 *
 *   npm run check:contrast
 */
import { readFileSync } from "node:fs"

const CSS = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8")

function block(selector) {
  const start = CSS.indexOf(selector)
  if (start === -1) return null
  const open = CSS.indexOf("{", start)
  const body = CSS.slice(open + 1, CSS.indexOf("\n}", open))
  return Object.fromEntries(
    [...body.matchAll(/(--color-[\w-]+)\s*:\s*(#[0-9a-fA-F]{3,6})\s*;/g)].map(([, k, v]) => [k, v])
  )
}

const base = block("@theme {")
if (!base) throw new Error("bloco @theme não encontrado")

const themes = { paper: base }
for (const [, name] of CSS.matchAll(/\[data-theme="([\w-]+)"\]\s*\{/g)) {
  themes[name] = { ...base, ...block(`[data-theme="${name}"]`) }
}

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

/**
 * token, contra o quê, piso, para que serve.
 *
 * Os pisos valem para todos os temas, então são os que um papel laranja
 * consegue cumprir: o laranja tem luminância alta demais para a tinta passar
 * de ~7.5. O tema Papel passa muito acima deles (tinta em ~16).
 */
const CONTRACTS = [
  ["--color-ink", "--color-paper", 7, "texto principal"],
  ["--color-ink", "--color-paper-deep", 6.5, "texto principal no painel"],
  ["--color-ink-soft", "--color-paper", 6, "texto de corpo"],
  ["--color-ink-soft", "--color-paper-deep", 5.5, "texto de corpo no painel"],
  ["--color-ink-faint", "--color-paper", 4.5, "etiqueta mono pequena"],
  ["--color-ink-faint", "--color-paper-deep", 4.5, "etiqueta mono no painel"],
  ["--color-signal-text", "--color-paper", 4.5, "sinal como texto"],
  ["--color-rule-strong", "--color-paper", 3, "borda de controle"],
  ["--color-rule-strong", "--color-paper-deep", 3, "borda de controle no painel"],
  ["--color-rule", "--color-paper", 1.3, "divisória decorativa"],
  ["--color-paper-deep", "--color-paper", 1.08, "painel aberto se separa do papel"],
  // O sinal é superfície: o contato inteiro e o preenchimento das linhas de
  // trabalho no hover. Texto sobre ele é sempre signal-ink — e o inverso
  // (botão em signal-ink com rótulo no sinal) é o mesmo par.
  ["--color-signal-ink", "--color-signal", 4.5, "texto sobre o sinal"],
  ["--color-signal", "--color-paper", 2.5, "sinal se destaca do papel"],
]

let failed = 0

for (const [name, tokens] of Object.entries(themes)) {
  console.log(`\n  tema: ${name}`)
  console.log(`  ${"token".padEnd(22)}${"sobre".padEnd(14)}${"ratio".padStart(9)}  ${"piso".padStart(6)}  papel`)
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
}

console.log()
if (failed > 0) {
  console.error(`  ${failed} contrato(s) violado(s).\n`)
  process.exit(1)
}
console.log(`  Todos os contratos passaram nos ${Object.keys(themes).length} temas.\n`)
