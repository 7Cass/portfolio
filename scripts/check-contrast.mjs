/**
 * Valida os contratos de contraste declarados em app/globals.css.
 *
 * Cada token semantico tem um papel (texto, traco, superficie) com um piso de
 * contraste. O tema escuro e o claro sao verificados separadamente, porque um
 * valor que funciona sobre preto pode desaparecer sobre papel — foi exatamente
 * assim que o lime puro acabou em 1.06:1 no tema claro, e e a mesma armadilha
 * do azul-gelo que entrou no lugar dele.
 *
 * Os dois contratos do destaque se empurram: branco sobre o preenchimento pede
 * um violeta escuro, e o preenchimento contra o fundo pede um violeta claro. O
 * valor de hoje passa nos dois com folga minima — mexer nele sem rodar isto
 * aqui quebra um dos lados.
 *
 * E cada papel e medido contra AS DUAS superficies do site, nao so o fundo:
 * a Trajetoria roda inteira sobre --color-sunken, onde o piso e mais baixo
 * pela propria definicao de laje rebaixada. Enquanto a validacao olhava so
 * para --color-bg, o label mono dessa secao passava pelo script com 4.88:1
 * e chegava na tela com 4.28:1 — abaixo do AA, nos dois temas.
 *
 *   node scripts/check-contrast.mjs
 */
import { readFileSync } from "node:fs"

const CSS = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8")

/** Lê os pares `--token: valor` de um bloco delimitado por chaves. */
function readBlock(selector) {
  const start = CSS.indexOf(selector)
  if (start === -1) throw new Error(`bloco não encontrado: ${selector}`)
  const open = CSS.indexOf("{", start)
  const body = CSS.slice(open + 1, CSS.indexOf("\n}", open))
  return Object.fromEntries(
    [...body.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)].map(([, k, v]) => [
      k,
      v.trim(),
    ])
  )
}

const base = { ...readBlock("@theme {"), ...readBlock(":root {") }
const dark = base
const light = { ...base, ...readBlock(".light {") }

function luminance(hex) {
  const h = hex.replace("#", "")
  const full =
    h.length === 3
      ? h
          .split("")
          .map((c) => c + c)
          .join("")
      : h
  const channels = [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16) / 255)
  const [r, g, b] = channels.map((c) =>
    c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  )
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contrast(a, b) {
  const [x, y] = [luminance(a), luminance(b)]
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)
}

/**
 * token, contra o quê, piso, para que serve.
 *
 * `--color-bg` e `--color-sunken` sao as duas superficies onde texto assenta.
 * Tudo que e texto ou traco aparece duas vezes: uma por superficie. O piso
 * sobre a laje e um degrau mais baixo porque a laje ja gastou parte da faixa
 * — mas continua sendo um piso, e e ele que faltava.
 */
const CONTRACTS = [
  ["--color-fg", "--color-bg", 12, "texto principal"],
  ["--color-fg", "--color-sunken", 11, "texto principal na laje"],
  ["--color-fg-muted", "--color-bg", 6, "texto de corpo"],
  ["--color-fg-muted", "--color-sunken", 5, "texto de corpo na laje"],
  ["--color-fg-faint", "--color-bg", 4.5, "label mono pequeno"],
  ["--color-fg-faint", "--color-sunken", 4.5, "label mono na laje"],
  ["--color-accent-text", "--color-bg", 4.5, "destaque como texto"],
  ["--color-accent-text", "--color-sunken", 4.5, "destaque como texto na laje"],
  ["--color-accent-line", "--color-bg", 3, "destaque como traço/ponto"],
  ["--color-accent-line", "--color-sunken", 3, "destaque como traço na laje"],
  ["--color-line-strong", "--color-bg", 3, "borda de controle"],
  ["--color-line-strong", "--color-sunken", 3, "borda de controle na laje"],
  ["--color-line", "--color-bg", 1.9, "divisória sutil"],
  ["--color-line", "--color-sunken", 1.65, "divisória sutil na laje"],
  ["--color-sunken", "--color-bg", 1.25, "seção rebaixada"],
  // 6, nao 9 nem 12: ver a nota no token. A escada foi lime 16.8 -> gelo 9.6
  // -> indigo 6.2 -> violeta 6.38. Luminancia media nao da 9:1 com tinta nem
  // com papel, e uma cor marcante e de luminancia media por definicao.
  ["--color-accent-ink", "--color-accent", 6, "texto sobre preenchimento"],
  // O preenchimento tambem e uma SUPERFICIE: um botao que nao se destaca do
  // fundo e um retangulo invisivel com texto dentro. Piso de componente
  // grafico do WCAG. Foi este contrato que impediu escurecer o violeta ainda
  // mais — em #2f3f9e a tinta subia para 9:1 e o botao sumia no escuro.
  ["--color-accent", "--color-bg", 3, "preenchimento como superficie"],
  // Os quatro abaixo sao cor de ENTRADA de shader, nao o que chega na tela: o
  // ladrilho parado sai com ~0.14 de alfa e so a crista chega inteira. O piso
  // aqui e so um minimo de sanidade; quem decide se a superficie aparece e o
  // screenshot. Ver a nota em globals.css.
  ["--field-base", "--color-bg", 1.35, "ladrilho em repouso"],
  ["--field-accent", "--color-bg", 1.9, "ladrilho na crista"],
  ["--lens-base", "--color-bg", 1.9, "reticulado da lente"],
  ["--lens-accent", "--color-bg", 1.9, "realce da lente"],
]

let failed = 0

for (const [themeName, tokens] of [
  ["escuro", dark],
  ["claro", light],
]) {
  console.log(`\n  TEMA ${themeName.toUpperCase()}`)
  console.log(
    `  ${"token".padEnd(20)}${"sobre".padEnd(10)}${"ratio".padStart(9)}  ${"piso".padStart(6)}  papel`
  )
  console.log(`  ${"-".repeat(86)}`)

  for (const [token, against, floor, role] of CONTRACTS) {
    const value = tokens[token]
    const reference = tokens[against]
    if (!value || !reference) {
      console.log(`  ${token.padEnd(20)}${against.replace("--color-", "").padEnd(10)}${"ausente".padStart(9)}`)
      failed++
      continue
    }
    // emph-bg pode ser transparent; nada a medir.
    if (!value.startsWith("#") || !reference.startsWith("#")) continue

    const ratio = contrast(value, reference)
    const ok = ratio >= floor
    if (!ok) failed++
    console.log(
      `  ${token.padEnd(20)}${against
        .replace("--color-", "")
        .padEnd(10)}${ratio.toFixed(2).padStart(7)}:1  ${floor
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
console.log("  Todos os contratos de contraste passaram.\n")
