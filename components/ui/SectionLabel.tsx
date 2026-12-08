import { cn } from "@/lib/utils"

/**
 * Etiqueta de seção: índice entre parênteses, nome, e uma régua que corre
 * até a margem. É a única forma de título pequeno do site.
 */
export function SectionLabel({
  index,
  children,
  className,
  tone = "paper",
}: {
  index: string
  children: string
  className?: string
  /** Sobre o laranja do contato, a etiqueta é tinta cheia. */
  tone?: "paper" | "signal"
}) {
  return (
    <div
      className={cn(
        "flex items-center gap-4 font-mono text-micro uppercase tracking-[0.16em]",
        tone === "paper" ? "text-ink-faint" : "text-ink",
        className
      )}
    >
      <span className="tabular-nums">({index})</span>
      <span className="text-ink">{children}</span>
      <span className={cn("h-px flex-1", tone === "paper" ? "bg-rule" : "bg-ink/40")} />
    </div>
  )
}
