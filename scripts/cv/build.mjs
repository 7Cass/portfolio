/**
 * O currículo do WordPad: copia o HTML do currículo (que mora fora do
 * repositório, em ../Joao-Pedro-Arruda-Curriculo.html e -Resume.html) para
 * public/cv/, sem o telefone, e gera o PDF de cada um a partir dele.
 *
 *   node scripts/cv/build.mjs --playwright /caminho/para/node_modules/playwright
 *
 * O Playwright não é dependência do projeto: aponte para uma instalação fora
 * dele. Sem `--playwright`, só os HTML são gerados.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { dirname, join, resolve } from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..")
const source = resolve(root, "..")
const out = join(root, "public/cv")

const FILES = [
  { from: "Joao-Pedro-Arruda-Curriculo.html", html: "curriculo.html", pdf: "Joao-Pedro-Arruda-Curriculo.pdf" },
  { from: "Joao-Pedro-Arruda-Resume.html", html: "resume.html", pdf: "Joao-Pedro-Arruda-Resume.pdf" },
]

// Na tela (dentro do WordPad) a folha ganha margem; impresso, vale o @page do original.
const SCREEN = `<base target="_blank">
<style>
  @media screen {
    html { background: #fff; }
    body { margin: 14px 22px 28px; }
  }
</style>`

mkdirSync(out, { recursive: true })
for (const file of FILES) {
  let html = readFileSync(join(source, file.from), "utf8")
  const before = html
  // O telefone sai da versão pública: "+55 12 9…  |  " na linha de contato.
  html = html.replace(/\+\d[\d\s-]{8,}\d\s*&nbsp;\|&nbsp;\s*/g, "")
  if (html === before || /\+\d{2}\s?\d{2}/.test(html)) throw new Error(`telefone não removido em ${file.from}`)
  html = html.replace("</head>", `${SCREEN}\n</head>`)
  writeFileSync(join(out, file.html), html)
  console.log(`public/cv/${file.html}`)
}

const at = process.argv.indexOf("--playwright")
if (at > 0) {
  const { chromium } = await import(pathToFileURL(join(process.argv[at + 1], "index.mjs")).href)
  const browser = await chromium.launch()
  const page = await browser.newPage()
  for (const file of FILES) {
    await page.goto(pathToFileURL(join(out, file.html)).href)
    await page.pdf({ path: join(out, file.pdf), format: "A4", preferCSSPageSize: true, printBackground: true })
    console.log(`public/cv/${file.pdf}`)
  }
  await browser.close()
}
