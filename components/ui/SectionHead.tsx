import { cn } from "@/lib/utils"
import { Scramble } from "./Scramble"

interface SectionHeadProps {
  index: string
  label: string
  className?: string
}

/**
 * Etiqueta numerada da secao. O quadrado violeta — nao um circulo — repete a
 * celula do reticulado que aparece na marca e no campo 3D.
 */
export function SectionHead({ index, label, className }: SectionHeadProps) {
  return (
    <div
      className={cn(
        "flex items-center gap-3 font-mono text-micro uppercase tracking-[0.24em] text-fg-muted",
        className
      )}
    >
      <span className="h-1.5 w-1.5 bg-accent-line" />
      <span className="tnum text-accent-text">{index}</span>
      <span className="h-px w-8 bg-line-strong" />
      <Scramble>{label}</Scramble>
    </div>
  )
}
