import type { Metadata, Viewport } from "next"
import { Space_Grotesk, JetBrains_Mono } from "next/font/google"
import "./globals.css"
import { MotionProvider } from "@/components/MotionProvider"
import { SmoothScroll } from "@/components/SmoothScroll"
import { ThemeProvider } from "@/components/ThemeProvider"
import { ThemeScript } from "@/components/ThemeScript"

const display = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  display: "swap",
})

const mono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
})

const description =
  "Desenho, construo e coloco no ar o produto que sua operação ainda faz na mão — com IA só onde ela paga o próprio custo."

export const metadata: Metadata = {
  metadataBase: new URL("https://joaopedroarruda.dev"),
  title: {
    default: "João Pedro Arruda — Produto sob medida, web e IA",
    template: "%s — João Pedro Arruda",
  },
  description,
  keywords: [
    "desenvolvimento de produto sob medida",
    "IA aplicada",
    "agentes de IA",
    "automação com IA",
    "RAG",
    "desenvolvedor fullstack",
  ],
  authors: [{ name: "João Pedro Arruda" }],
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: "/",
    siteName: "João Pedro Arruda",
    title: "João Pedro Arruda — Produto sob medida, web e IA",
    description,
  },
  twitter: {
    card: "summary_large_image",
    title: "João Pedro Arruda — Produto sob medida, web e IA",
    description,
  },
  robots: { index: true, follow: true },
}

export const viewport: Viewport = {
  // Os dois precisam ser --color-bg de cada tema, letra por letra: e a cor
  // que o browser pinta na barra antes da pagina existir. O claro estava em
  // #f4f4f1 contra um papel #f1f0ea — a barra abria numa temperatura e o
  // site em outra.
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#05060f" },
    { media: "(prefers-color-scheme: light)", color: "#f1f0ea" },
  ],
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body className={`${display.variable} ${mono.variable} antialiased`}>
        <ThemeProvider>
          <MotionProvider>
            <SmoothScroll>{children}</SmoothScroll>
          </MotionProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
