"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { copy } from "@/data/site"
import { useDesktop, type Win } from "../wm"
import { AppMenuBar } from "./chrome"

/**
 * O currículo no WordPad. O documento é o HTML do currículo
 * (`public/cv/`, gerado por `scripts/cv/build.mjs`, sem o telefone) num
 * iframe do mesmo site em `designMode`: dá para escrever, pôr negrito,
 * mudar a fonte — só na tela, nada é salvo. "Salvar" e "Visualizar
 * impressão" entregam o PDF de verdade; "Abrir" devolve o original.
 *
 * Os botões usam `execCommand`, velho e ainda presente em todo navegador:
 * é o mesmo motor de edição que o WordPad da época imitava.
 */
const FONTS = ["Arial", "Courier New", "Tahoma", "Times New Roman", "Trebuchet MS", "Verdana"]
const SIZES = [8, 9, 10, 11, 12, 14, 16, 18, 20, 22, 24, 26, 28, 36, 48, 72]
const COLORS = [
  "#000000", "#800000", "#008000", "#808000", "#000080", "#800080", "#008080", "#808080",
  "#c0c0c0", "#ff0000", "#00ff00", "#ffff00", "#0000ff", "#ff00ff", "#00ffff", "#ffffff",
]

/** O que a barra de formatação mostra: o estado do texto onde o cursor está. */
interface Format {
  bold: boolean
  italic: boolean
  underline: boolean
  font: string
  size: number
  align: "left" | "center" | "right" | "justify"
  bullets: boolean
}

const EMPTY: Format = { bold: false, italic: false, underline: false, font: "Tahoma", size: 10, align: "left", bullets: false }

export function WordPad({ win }: { win: Win }) {
  const { locale, dispatch } = useDesktop()
  const t = copy[locale].wordpad
  const file = locale === "pt" ? "curriculo" : "resume"
  const pdf = `/cv/${locale === "pt" ? "Joao-Pedro-Arruda-Curriculo" : "Joao-Pedro-Arruda-Resume"}.pdf`
  const frame = useRef<HTMLIFrameElement>(null)
  const [format, setFormat] = useState<Format>(EMPTY)
  const [palette, setPalette] = useState(false)
  const [reload, setReload] = useState(0)

  const doc = () => frame.current?.contentDocument ?? null

  const read = useCallback(() => {
    const d = frame.current?.contentDocument
    if (!d) return
    const node = d.getSelection()?.anchorNode
    const el = node ? (node.nodeType === 1 ? (node as Element) : node.parentElement) : null
    const style = el ? d.defaultView?.getComputedStyle(el) : null
    const family = (style?.fontFamily ?? "Tahoma").split(",")[0].replace(/["']/g, "").trim()
    const align = d.queryCommandState("justifyCenter")
      ? "center"
      : d.queryCommandState("justifyRight")
        ? "right"
        : d.queryCommandState("justifyFull")
          ? "justify"
          : "left"
    setFormat({
      bold: d.queryCommandState("bold"),
      italic: d.queryCommandState("italic"),
      underline: d.queryCommandState("underline"),
      font: family,
      size: Math.round(parseFloat(style?.fontSize ?? "13") * 0.75),
      align,
      bullets: d.queryCommandState("insertUnorderedList"),
    })
  }, [])

  // O iframe carregou: liga a edição e escuta o que acontece lá dentro.
  const onLoad = () => {
    const d = doc()
    if (!d) return
    // Na tela de toque fica só leitura: tocar para rolar abriria o teclado.
    if (!window.matchMedia("(pointer: coarse)").matches) {
      d.designMode = "on"
      d.execCommand("styleWithCSS", false, "true")
    }
    // Seleção no azul do XP, cursor de texto na folha.
    const style = d.createElement("style")
    style.textContent = "::selection{background:#316ac5;color:#fff} body{cursor:text}"
    d.head.append(style)
    d.addEventListener("selectionchange", read)
    // Clique dentro do iframe não chega à janela: traz ela para a frente daqui.
    d.addEventListener("pointerdown", () => dispatch({ type: "focus", id: win.id }))
    d.addEventListener("keydown", (event) => {
      if (!(event.ctrlKey || event.metaKey)) return
      const key = event.key.toLowerCase()
      if (key === "s") {
        event.preventDefault()
        save()
      } else if (key === "p") {
        event.preventDefault()
        print()
      }
    })
    read()
  }

  const exec = (command: string, value?: string) => {
    const d = doc()
    if (!d) return
    frame.current?.contentWindow?.focus()
    d.execCommand(command, false, value)
    read()
  }

  const save = () => {
    const a = document.createElement("a")
    a.href = pdf
    a.download = pdf.split("/").pop() ?? "cv.pdf"
    a.click()
  }
  const print = () => frame.current?.contentWindow?.print()
  const preview = () => window.open(pdf, "_blank", "noopener,noreferrer")
  const open = () => setReload((n) => n + 1)
  const blank = () => {
    const d = doc()
    if (!d) return
    d.body.innerHTML = "<p><br></p>"
    frame.current?.contentWindow?.focus()
    read()
  }
  const paste = async () => {
    try {
      const text = await navigator.clipboard.readText()
      exec("insertText", text)
    } catch {
      // Sem permissão de leitura: Ctrl+V dentro do documento continua valendo.
    }
  }
  const date = () => exec("insertText", new Date().toLocaleDateString(locale === "pt" ? "pt-BR" : "en-US"))

  /** Tamanho em pontos: o `fontSize` do execCommand só vai de 1 a 7, então marca com 7 e troca. */
  const size = (pt: number) => {
    const d = doc()
    if (!d) return
    exec("fontSize", "7")
    d.querySelectorAll<HTMLElement>('[style*="xxx-large"]').forEach((el) => (el.style.fontSize = `${pt}pt`))
    d.querySelectorAll<HTMLElement>('font[size="7"]').forEach((el) => {
      el.removeAttribute("size")
      el.style.fontSize = `${pt}pt`
    })
    read()
  }

  // Fecha a paleta de cores com um clique fora.
  useEffect(() => {
    if (!palette) return
    const close = (event: PointerEvent) => {
      if (!(event.target as Element).closest(".xp-wp-palette, .xp-wp-color")) setPalette(false)
    }
    document.addEventListener("pointerdown", close)
    return () => document.removeEventListener("pointerdown", close)
  }, [palette])

  const fonts = FONTS.includes(format.font) ? FONTS : [format.font, ...FONTS]
  const sizes = SIZES.includes(format.size) ? SIZES : [...SIZES, format.size].sort((a, b) => a - b)

  return (
    <div className="xp-wp">
      <AppMenuBar
        menus={[
          {
            label: t.menu[0],
            items: [
              { label: t.new, hint: "Ctrl+N", onSelect: blank },
              { label: t.open, hint: "Ctrl+O", onSelect: open },
              { label: t.save, hint: "Ctrl+S", onSelect: save },
              "-",
              { label: t.print, hint: "Ctrl+P", onSelect: print },
              { label: t.preview, onSelect: preview },
              "-",
              { label: t.exit, onSelect: () => dispatch({ type: "close", id: win.id }) },
            ],
          },
          {
            label: t.menu[1],
            items: [
              { label: t.undo, hint: "Ctrl+Z", onSelect: () => exec("undo") },
              "-",
              { label: t.cut, hint: "Ctrl+X", onSelect: () => exec("cut") },
              { label: t.copy, hint: "Ctrl+C", onSelect: () => exec("copy") },
              { label: t.paste, hint: "Ctrl+V", onSelect: paste },
              "-",
              { label: t.selectAll, hint: "Ctrl+A", onSelect: () => exec("selectAll") },
            ],
          },
        ]}
        rest={t.menu.slice(2)}
        onFocusBack={() => frame.current?.contentWindow?.focus()}
      />

      <div className="xp-wp-bar" role="toolbar" aria-label={t.name}>
        <Tool label={t.new} onClick={blank}>
          <Glyph.New />
        </Tool>
        <Tool label={t.open} onClick={open}>
          <Glyph.Open />
        </Tool>
        <Tool label={t.save} onClick={save}>
          <Glyph.Save />
        </Tool>
        <i className="xp-wp-sep" />
        <Tool label={t.print} onClick={print}>
          <Glyph.Print />
        </Tool>
        <Tool label={t.preview} onClick={preview}>
          <Glyph.Preview />
        </Tool>
        <i className="xp-wp-sep" />
        <Tool label={t.cut} onClick={() => exec("cut")}>
          <Glyph.Cut />
        </Tool>
        <Tool label={t.copy} onClick={() => exec("copy")}>
          <Glyph.Copy />
        </Tool>
        <Tool label={t.paste} onClick={paste}>
          <Glyph.Paste />
        </Tool>
        <Tool label={t.undo} onClick={() => exec("undo")}>
          <Glyph.Undo />
        </Tool>
        <i className="xp-wp-sep" />
        <Tool label={t.date} onClick={date}>
          <Glyph.Date />
        </Tool>
      </div>

      <div className="xp-wp-bar xp-wp-format" role="toolbar" aria-label={t.font}>
        <select
          className="xp-wp-combo xp-wp-font"
          aria-label={t.font}
          value={format.font}
          onChange={(event) => exec("fontName", event.target.value)}
        >
          {fonts.map((f) => (
            <option key={f}>{f}</option>
          ))}
        </select>
        <select
          className="xp-wp-combo xp-wp-size"
          aria-label={t.size}
          value={format.size}
          onChange={(event) => size(Number(event.target.value))}
        >
          {sizes.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <select className="xp-wp-combo xp-wp-script" aria-label={t.script} defaultValue="w">
          <option value="w">{t.script}</option>
        </select>
        <i className="xp-wp-sep" />
        <Tool label={t.bold} onClick={() => exec("bold")} pressed={format.bold}>
          <b className="xp-wp-letter">{t.letters[0]}</b>
        </Tool>
        <Tool label={t.italic} onClick={() => exec("italic")} pressed={format.italic}>
          <i className="xp-wp-letter is-italic">{t.letters[1]}</i>
        </Tool>
        <Tool label={t.underline} onClick={() => exec("underline")} pressed={format.underline}>
          <u className="xp-wp-letter">{t.letters[2]}</u>
        </Tool>
        <span className="xp-wp-colorwrap">
          <Tool label={t.color} onClick={() => setPalette((p) => !p)} pressed={palette} className="xp-wp-color">
          <Glyph.Color />
        </Tool>
          {palette && (
            <span className="xp-wp-palette" role="group" aria-label={t.color}>
              {COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-label={c}
                  style={{ background: c }}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => {
                    exec("foreColor", c)
                    setPalette(false)
                  }}
                />
              ))}
            </span>
          )}
        </span>
        <i className="xp-wp-sep" />
        <Tool label={t.left} onClick={() => exec("justifyLeft")} pressed={format.align === "left"}>
          <Glyph.Align side="left" />
        </Tool>
        <Tool label={t.center} onClick={() => exec("justifyCenter")} pressed={format.align === "center"}>
          <Glyph.Align side="center" />
        </Tool>
        <Tool label={t.right} onClick={() => exec("justifyRight")} pressed={format.align === "right"}>
          <Glyph.Align side="right" />
        </Tool>
        <Tool label={t.bullets} onClick={() => exec("insertUnorderedList")} pressed={format.bullets}>
          <Glyph.Bullets />
        </Tool>
      </div>

      <div className="xp-wp-ruler" aria-hidden="true">
        <div className="xp-wp-scale">
          {Array.from({ length: 18 }, (_, i) => (
            <span key={i} style={{ left: `${(i + 1) * 37.8}px` }}>
              {i + 1}
            </span>
          ))}
        </div>
      </div>

      <div className="xp-wp-page">
        <iframe key={reload} ref={frame} src={`/cv/${file}.html`} title={t.document} onLoad={onLoad} />
      </div>

      <div className="xp-statusbar">
        <span>{t.help}</span>
        <span>NUM</span>
      </div>
    </div>
  )
}

/** Botão de barra de ferramentas: não rouba o foco do documento (a seleção continua lá). */
function Tool({
  label,
  onClick,
  pressed,
  className,
  children,
}: {
  label: string
  onClick: () => void
  pressed?: boolean
  className?: string
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      className={className ? `xp-wp-tool ${className}` : "xp-wp-tool"}
      title={label}
      aria-label={label}
      aria-pressed={pressed}
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
    >
      {children}
    </button>
  )
}

/* Os ícones da barra, 16 × 16, desenhados aqui no traço dos da época. */
const S = { width: 16, height: 16, viewBox: "0 0 16 16", "aria-hidden": true, focusable: false } as const
const Glyph = {
  New: () => (
    <svg {...S}>
      <path d="M3.5 1.5H10L12.5 4V14.5H3.5Z" fill="#fff" stroke="#55606e" />
      <path d="M9.5 1.5V4.5H12.5" fill="#dfe6ef" stroke="#55606e" />
    </svg>
  ),
  Open: () => (
    <svg {...S}>
      <path d="M1.5 3.5H5.5L6.5 4.5H12.5V6.5H1.5Z" fill="#f6d77a" stroke="#9a7414" />
      <path d="M1.5 13.5L3.5 6.5H15L13 13.5Z" fill="#fbe7a6" stroke="#9a7414" strokeLinejoin="round" />
    </svg>
  ),
  Save: () => (
    <svg {...S}>
      <path d="M1.5 1.5H13L14.5 3V14.5H1.5Z" fill="#3a63b8" stroke="#1d2f66" />
      <rect x={4} y={2} width={8} height={5} fill="#fff" />
      <rect x={4.5} y={10} width={7} height={4.5} fill="#c8ced8" />
      <rect x={9} y={10.8} width={1.6} height={2.8} fill="#1d2f66" />
    </svg>
  ),
  Print: () => (
    <svg {...S}>
      <path d="M4.5 1.5H11.5V6.5H4.5Z" fill="#fff" stroke="#55606e" />
      <path d="M1.5 6.5H14.5V11.5H1.5Z" fill="#c9c7bd" stroke="#55606e" />
      <path d="M4.5 9.5H11.5V14.5H4.5Z" fill="#fff" stroke="#55606e" />
      <circle cx={12.5} cy={8.3} r={0.8} fill="#3fae2f" />
    </svg>
  ),
  Preview: () => (
    <svg {...S}>
      <path d="M2.5 1.5H9L11.5 4V14.5H2.5Z" fill="#fff" stroke="#55606e" />
      <circle cx={9} cy={9} r={3} fill="#d8ecff" stroke="#2b4f8a" />
      <path d="M11.2 11.2L14.5 14.5" stroke="#6b4a1f" strokeWidth={2} strokeLinecap="round" />
    </svg>
  ),
  Cut: () => (
    <svg {...S}>
      <path d="M5 1.5L10 10M11 1.5L6 10" stroke="#55606e" strokeWidth={1.3} />
      <circle cx={4.5} cy={12} r={2.3} fill="none" stroke="#1d3f8f" strokeWidth={1.3} />
      <circle cx={11.5} cy={12} r={2.3} fill="none" stroke="#1d3f8f" strokeWidth={1.3} />
    </svg>
  ),
  Copy: () => (
    <svg {...S}>
      <path d="M1.5 1.5H7L9.5 4V11.5H1.5Z" fill="#fff" stroke="#55606e" />
      <path d="M6.5 4.5H12L14.5 7V14.5H6.5Z" fill="#fff" stroke="#55606e" />
      <path d="M8 8H13M8 10H13M8 12H11" stroke="#7d9bd1" />
    </svg>
  ),
  Paste: () => (
    <svg {...S}>
      <path d="M2.5 2.5H11.5V14.5H2.5Z" fill="#c89b52" stroke="#6b4a1f" />
      <rect x={4.5} y={1} width={5} height={3} rx={0.8} fill="#c9c7bd" stroke="#55606e" />
      <path d="M7.5 6.5H14.5V15.5H7.5Z" fill="#fff" stroke="#55606e" />
      <path d="M9 9H13M9 11H13M9 13H12" stroke="#7d9bd1" />
    </svg>
  ),
  Undo: () => (
    <svg {...S}>
      <path d="M4 7.5C5.5 4.5 11 4 12.5 8C13.3 10.3 12 12.6 10 13.5" fill="none" stroke="#1d3f8f" strokeWidth={1.8} />
      <path d="M1.5 4.5L4.8 9.5L7.6 5.6Z" fill="#1d3f8f" />
    </svg>
  ),
  Date: () => (
    <svg {...S}>
      <rect x={1.5} y={2.5} width={11} height={11} fill="#fff" stroke="#55606e" />
      <rect x={1.5} y={2.5} width={11} height={3} fill="#c4402c" />
      <path d="M4 8H6M7.5 8H9.5M4 10.5H6M7.5 10.5H9.5" stroke="#55606e" />
      <circle cx={12} cy={11.5} r={3.6} fill="#fff" stroke="#2b4f8a" />
      <path d="M12 9.5V11.5H13.6" fill="none" stroke="#2b4f8a" />
    </svg>
  ),
  Color: () => (
    <svg {...S}>
      <circle cx={8} cy={7.5} r={6} fill="#efe9d6" stroke="#6b5a2f" />
      <circle cx={5.5} cy={5.5} r={1.4} fill="#e0322a" />
      <circle cx={9} cy={4.2} r={1.4} fill="#f4c419" />
      <circle cx={11.4} cy={7.2} r={1.4} fill="#2fa33a" />
      <circle cx={9.5} cy={10.5} r={1.4} fill="#2a55d6" />
      <circle cx={5.5} cy={10} r={1.2} fill="#fff" stroke="#6b5a2f" strokeWidth={0.6} />
    </svg>
  ),
  Align: ({ side }: { side: "left" | "center" | "right" }) => {
    const rows = [12, 8, 12, 8, 12]
    return (
      <svg {...S}>
        {rows.map((w, i) => {
          const x = side === "left" ? 2 : side === "right" ? 14 - w : 8 - w / 2
          return <rect key={i} x={x} y={3 + i * 2.4} width={w} height={1.2} fill="#000" />
        })}
      </svg>
    )
  },
  Bullets: () => (
    <svg {...S}>
      {[3.5, 8, 12.5].map((y) => (
        <g key={y}>
          <circle cx={3} cy={y} r={1.3} fill="#000" />
          <rect x={6} y={y - 0.6} width={8} height={1.2} fill="#000" />
        </g>
      ))}
    </svg>
  ),
}
