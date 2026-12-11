/**
 * Valida os contratos de contraste declarados em app/xp.css, em TODOS os
 * esquemas de cor.
 *
 * O XP é cheio de gradiente; o texto assenta numa faixa dele. Por isso cada
 * superfície com texto tem um token sólido `--c-*` (o `-mid` é a cor do meio
 * do gradiente, onde o rótulo fica) e cada papel de texto é medido contra a
 * superfície onde aparece de fato.
 *
 * O Azul é o primeiro bloco `:root {`; os outros são `[data-theme="nome"] {`
 * que trocam valores por cima dele. Um esquema que esquece um token herda o
 * do Azul — e é medido com ele, como no browser.
 *
 *   npm run check:contrast
 */
import { readFileSync } from "node:fs"

const CSS = readFileSync(new URL("../app/xp.css", import.meta.url), "utf8")

function block(selector) {
  const start = CSS.indexOf(selector)
  if (start === -1) return null
  const open = CSS.indexOf("{", start)
  const body = CSS.slice(open + 1, CSS.indexOf("\n}", open))
  return Object.fromEntries(
    [...body.matchAll(/(--c-[\w-]+)\s*:\s*(#[0-9a-fA-F]{3,6})\s*;/g)].map(([, k, v]) => [k, v])
  )
}

const base = block(":root {")
if (!base) throw new Error("bloco :root não encontrado")

const themes = { blue: base }
for (const [, name] of CSS.matchAll(/^\[data-theme="([\w-]+)"\]\s*\{/gm)) {
  themes[name] = { ...base, ...block(`[data-theme="${name}"] {`) }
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

const WHITE = "#ffffff"

/**
 * texto, contra o quê, piso, para que serve. Valores literais (como o
 * branco do menu Iniciar no hover) entram como hex.
 *
 * O título da janela é negrito de 13px com sombra; o piso dele é o de texto
 * pequeno mesmo (4.5) — a sombra ajuda, mas não conta.
 */
const CONTRACTS = [
  ["--c-text", "--c-face", 7, "texto da janela"],
  ["--c-text-soft", "--c-face", 4.5, "texto secundário na janela"],
  ["--c-text-soft", WHITE, 4.5, "texto secundário no branco (explorer, página)"],
  ["--c-highlight-text", "--c-highlight", 4.5, "item selecionado"],
  ["--c-legend", "--c-face", 4.5, "legenda de grupo"],
  ["--c-link", WHITE, 4.5, "link"],
  ["--c-title-text", "--c-title-mid", 4.5, "título da janela ativa"],
  ["--c-task-text", "--c-task-mid", 4.5, "botão de janela na barra"],
  ["--c-task-active-text", "--c-task-active-mid", 4.5, "botão da janela da frente"],
  ["--c-task-flash-text", "--c-task-flash-mid", 4.5, "botão piscando (mensagem nova)"],
  ["--c-tray-text", "--c-tray-mid", 4.5, "relógio e idioma na bandeja"],
  ["--c-sm-left-text", WHITE, 7, "menu Iniciar, coluna branca"],
  ["--c-sm-right-text", "--c-sm-right", 4.5, "menu Iniciar, coluna da direita"],
  [WHITE, "--c-sm-hover", 4.5, "menu Iniciar, item sob o mouse"],
  ["--c-sm-foot-text", "--c-sm-foot-mid", 4.5, "Fazer logoff / Desligar"],
  ["--c-pane-head-text", WHITE, 4.5, "cabeçalho do painel de tarefas"],
  ["--c-pane-body-text", "--c-pane-body", 4.5, "links do painel de tarefas"],
  ["--c-field-border", WHITE, 2, "borda de campo"],
]

let failed = 0

for (const [name, tokens] of Object.entries(themes)) {
  console.log(`\n${name}`)
  const value = (key) => (key.startsWith("#") ? key : tokens[key])
  for (const [fg, bg, floor, role] of CONTRACTS) {
    const a = value(fg)
    const b = value(bg)
    if (!a || !b) {
      console.log(`  ✗ ${role}: token ausente (${!a ? fg : bg})`)
      failed++
      continue
    }
    const ratio = contrast(a, b)
    const ok = ratio >= floor
    if (!ok) failed++
    console.log(`  ${ok ? "✓" : "✗"} ${ratio.toFixed(2).padStart(5)}  ≥ ${floor}  ${role}  (${fg} sobre ${bg})`)
  }
}

if (failed) {
  console.error(`\n${failed} contrato(s) quebrado(s).`)
  process.exit(1)
}
console.log("\nTodos os contratos passam.")
