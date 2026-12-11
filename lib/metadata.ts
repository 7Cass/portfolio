import type { Metadata, Viewport } from "next"
import { copy, locales, profile, type Locale } from "@/data/site"

/**
 * O endereço de produção vem da Vercel no build. Fixar um domínio aqui já
 * deu errado uma vez: apontava para um domínio que não estava no ar, e o
 * card de compartilhamento quebrava.
 */
export const base = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000"

export function metadataFor(locale: Locale): Metadata {
  const t = copy[locale].meta
  return {
    metadataBase: new URL(base),
    title: t.title,
    description: t.description,
    authors: [{ name: profile.name, url: profile.github }],
    alternates: {
      canonical: locales[locale].path,
      languages: {
        "pt-BR": locales.pt.path,
        en: locales.en.path,
        "x-default": locales.pt.path,
      },
    },
    openGraph: {
      type: "website",
      locale: locales[locale].ogLocale,
      url: locales[locale].path,
      siteName: profile.name,
      title: t.title,
      description: t.description,
    },
    twitter: { card: "summary_large_image", title: t.title, description: t.description },
    robots: { index: true, follow: true },
  }
}

export const viewport: Viewport = {
  themeColor: "#245edb",
}
