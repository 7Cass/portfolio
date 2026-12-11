import type { Locale } from "@/data/site"
import { Desktop } from "./xp/Desktop"

export function Home({ locale }: { locale: Locale }) {
  return <Desktop locale={locale} />
}
