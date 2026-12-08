import { cn } from "@/lib/utils"

/**
 * Rótulo que rola letra a letra no hover do `group` em volta.
 *
 * Duas cópias empilhadas: a de cima sai por cima, a de baixo entra por baixo,
 * com um atraso por letra — o rótulo vira como um painel de aeroporto. A
 * cópia de baixo é `aria-hidden`: o leitor de tela anuncia uma vez.
 *
 * Só transform na transição. Nada de opacidade: o Framer pode estar
 * animando a opacidade de um ancestral, e duas fontes na mesma propriedade
 * se atropelam.
 */
export function Roll({ children, className }: { children: string; className?: string }) {
  const chars = Array.from(children)
  return (
    <span className={cn("relative inline-flex overflow-hidden", className)}>
      <span className="sr-only">{children}</span>
      {chars.map((char, index) => (
        <span
          key={index}
          aria-hidden="true"
          className="relative inline-block"
        >
          <span
            className="inline-block transition-transform duration-500 ease-out-expo group-hover:-translate-y-full group-focus-visible:-translate-y-full"
            style={{ transitionDelay: `${index * 18}ms` }}
          >
            {char === " " ? " " : char}
          </span>
          <span
            className="absolute top-full left-0 inline-block transition-transform duration-500 ease-out-expo group-hover:-translate-y-full group-focus-visible:-translate-y-full"
            style={{ transitionDelay: `${index * 18}ms` }}
          >
            {char === " " ? " " : char}
          </span>
        </span>
      ))}
    </span>
  )
}
