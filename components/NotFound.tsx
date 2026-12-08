import Link from "next/link"
import { HeroSurface } from "@/components/field/HeroSurface"
import { TypeField } from "@/components/kinetic/TypeField"
import { Roll } from "@/components/ui/Roll"

/**
 * A 404 é o hero sem o nome: o número ocupa a largura inteira e incha na
 * direção da mão, com a malha ondulando atrás. Quem caiu aqui por engano
 * ganha pelo menos um brinquedo — e duas saídas, uma por língua.
 */
export function NotFound() {
  return (
    <main
      id="conteudo"
      className="relative isolate flex min-h-[100svh] flex-col overflow-hidden px-5 pt-8 pb-8 md:px-10"
    >
      <HeroSurface className="-z-10" />

      <p className="flex items-center gap-3 font-mono text-micro uppercase tracking-[0.14em] text-ink-faint">
        <span aria-hidden="true" className="block h-3 w-3 rotate-45 bg-signal" />
        <span lang="pt-BR">Página não encontrada</span>
        <span aria-hidden="true">/</span>
        <span lang="en">Page not found</span>
      </p>

      <TypeField as="h1" lines={["404"]} label="404" immediate delay={0.1} intensity={0.45} className="my-auto py-8" />

      <nav className="flex flex-wrap items-center justify-between gap-4 font-mono text-micro uppercase tracking-[0.14em]">
        <Link href="/" lang="pt-BR" className="group inline-flex items-center gap-2">
          <span aria-hidden="true" className="transition-transform duration-500 ease-out-expo group-hover:-translate-x-1">
            ←
          </span>
          <Roll>Voltar ao início</Roll>
        </Link>
        <Link href="/en" lang="en" className="group inline-flex items-center gap-2">
          <Roll>Back home</Roll>
          <span aria-hidden="true" className="transition-transform duration-500 ease-out-expo group-hover:translate-x-1">
            →
          </span>
        </Link>
      </nav>
    </main>
  )
}
