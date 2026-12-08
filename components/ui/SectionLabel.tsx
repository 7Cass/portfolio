import { cn } from "@/lib/utils"

/**
 * Etiqueta de seção: índice entre parênteses, nome, e uma régua que corre
 * até a margem. É a única forma de título pequeno do site — e é o `<h2>` da
 * seção: um título grande repetindo o mesmo nome logo abaixo era texto a
 * mais. O índice é decoração e fica fora do leitor de tela.
 */
export function SectionLabel({
  index,
  children,
  count,
  className,
  tone = "paper",
}: {
  index: string
  children: string
  /** Quantos itens a seção tem, em sobrescrito laranja. */
  count?: number
  className?: string
  /** Sobre o sinal do contato, a etiqueta é a tinta do sinal. */
  tone?: "paper" | "signal"
}) {
  return (
    <h2
      className={cn(
        "flex items-center gap-4 font-mono text-micro font-normal uppercase tracking-[0.16em]",
        tone === "paper" ? "text-ink-faint" : "text-signal-ink",
        className
      )}
    >
      <span className="tabular-nums" aria-hidden="true">
        ({index})
      </span>
      <span className={tone === "paper" ? "text-ink" : undefined}>
        {children}
        {count !== undefined && (
          <sup className={cn("ml-1.5 tabular-nums", tone === "paper" && "text-signal-text")}>
            {String(count).padStart(2, "0")}
          </sup>
        )}
      </span>
      <span aria-hidden="true" className={cn("h-px flex-1", tone === "paper" ? "bg-rule" : "bg-signal-ink/40")} />
    </h2>
  )
}
