import { copy, type Locale } from "@/data/site"
import { UnfoldText } from "@/components/kinetic/UnfoldText"
import { SectionLabel } from "@/components/ui/SectionLabel"

/**
 * Uma frase, e ela é o gesto: o manifesto se desdobra palavra a palavra com
 * a rolagem (ver `UnfoldText`). Ficha, biografia e cidade saíram — o que
 * elas diziam ou está na trajetória ou não precisava ser dito.
 */
export function About({ locale }: { locale: Locale }) {
  const t = copy[locale].about

  return (
    <section id="sobre" className="scroll-mt-16 px-5 py-28 md:px-10 md:py-44">
      <SectionLabel index="01">{t.label}</SectionLabel>

      <UnfoldText
        highlight={t.highlight}
        className="mt-14 max-w-[22ch] text-statement tracking-[-0.025em] md:mt-24"
      >
        {t.manifesto}
      </UnfoldText>
    </section>
  )
}
