import { Analytics } from "@vercel/analytics/next"
import { copy, locales, type Locale } from "@/data/site"
import { headScript } from "@/lib/themes"
import "@/app/globals.css"

/**
 * A casca das duas raízes. Cada língua tem o próprio root layout (o `lang`
 * do <html> tem de ser o certo no HTML servido, não corrigido por JS), e os
 * dois montam esta casca.
 *
 * Sem next/font: o XP é Tahoma e Trebuchet MS, que já moram no sistema de
 * quase todo mundo (as pilhas de fallback estão no xp.css). Nenhuma fonte
 * para baixar.
 */
export function Shell({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  return (
    <html lang={locales[locale].htmlLang} suppressHydrationWarning>
      {/* A regra abaixo é do Pages Router; no App Router um <head> no root
          layout é o jeito certo de pôr um script antes da primeira pintura.
          Ela dispara porque o layout mora em components/. */}
      {/* eslint-disable-next-line @next/next/no-head-element */}
      <head>
        {/* Esquema de cor, boot já visto e janelas a restaurar, antes da
            primeira pintura (ver `lib/themes.ts`). */}
        <script suppressHydrationWarning dangerouslySetInnerHTML={{ __html: headScript }} />
      </head>
      <body>
        <a href="#area-de-trabalho" className="xp-skip">
          {copy[locale].skip}
        </a>
        {children}
        <Analytics />
      </body>
    </html>
  )
}
