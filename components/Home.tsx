import { copy, type Locale } from "@/data/site"
import { Header } from "./Header"
import { VelocityMarquee } from "./kinetic/VelocityMarquee"
import { About } from "./sections/About"
import { Contact } from "./sections/Contact"
import { Hero } from "./sections/Hero"
import { Journey } from "./sections/Journey"
import { Services } from "./sections/Services"
import { Work } from "./sections/Work"

export function Home({ locale }: { locale: Locale }) {
  return (
    <>
      <Header locale={locale} />
      <main id="conteudo">
        <Hero locale={locale} />
        <VelocityMarquee items={copy[locale].marquee} className="text-[clamp(2.4rem,1rem+5vw,6.5rem)] leading-none" />
        <About locale={locale} />
        <Work locale={locale} />
        <Services locale={locale} />
        <Journey locale={locale} />
        <Contact locale={locale} />
      </main>
    </>
  )
}
