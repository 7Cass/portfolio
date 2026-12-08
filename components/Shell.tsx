import { Anybody, Geist, Martian_Mono } from "next/font/google"
import { copy, locales, type Locale } from "@/data/site"
import { headScript } from "@/lib/themes"
import { Cursor } from "./Cursor"
import { Eggs } from "./eggs/Eggs"
import { Motion } from "./Motion"
import { Wipe } from "./LangSwitch"
import { SmoothScroll } from "./SmoothScroll"
import "@/app/globals.css"

/**
 * Anybody nos títulos: é a fonte variável com a maior faixa de largura do
 * Google Fonts (wdth 50–150) e peso de 100 a 900. É ela que se mexe.
 * Geist no corpo: limpa, para o texto longo não competir com o título.
 * Martian Mono nas etiquetas: mono com eixo de largura, do mesmo
 * temperamento técnico da Anybody.
 */
const display = Anybody({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--ff-display",
  display: "swap",
})

const sans = Geist({
  subsets: ["latin"],
  variable: "--ff-sans",
  display: "swap",
})

const mono = Martian_Mono({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--ff-mono",
  display: "swap",
})

/**
 * A casca das duas raízes. Cada língua tem o próprio root layout (o `lang`
 * do <html> tem de ser o certo no HTML servido, não corrigido por JS), e os
 * dois montam esta casca.
 */
export function Shell({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  return (
    <html
      lang={locales[locale].htmlLang}
      className={`${display.variable} ${sans.variable} ${mono.variable}`}
      suppressHydrationWarning
    >
      {/* A regra abaixo é do Pages Router; no App Router um <head> no root
          layout é o jeito certo de pôr um script antes da primeira pintura.
          Ela dispara porque o layout mora em components/. */}
      {/* eslint-disable-next-line @next/next/no-head-element */}
      <head>
        {/* O tema e a placa da troca de língua, antes da primeira pintura
            (ver `lib/themes.ts`). */}
        <script suppressHydrationWarning dangerouslySetInnerHTML={{ __html: headScript }} />
      </head>
      <body className="grain">
        <a
          href="#conteudo"
          className="fixed top-3 left-3 z-[100] -translate-y-24 bg-ink px-4 py-3 font-mono text-micro uppercase tracking-[0.14em] text-paper focus:translate-y-0"
        >
          {copy[locale].skip}
        </a>
        <Motion>
          {children}
          <Cursor />
          <Eggs locale={locale} />
        </Motion>
        <SmoothScroll />
        <Wipe locale={locale} />
      </body>
    </html>
  )
}
