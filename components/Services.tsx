"use client"

import { ScrollReveal } from "./animations/ScrollReveal"
import { Badge } from "./Badge"
import { allServices } from "@/data/bentoServices"
import type { BentoAccent, BentoService, BentoVariant } from "@/types/bento"
import { cn } from "@/lib/utils"

interface ServiceCardProps {
  service: BentoService
  index: number
}

const sectionHighlights = [
  "IA aplicada",
  "Arquitetura escalável",
  "Entrega clara",
]

const aiOutcomes = [
  { number: "01", label: "Contexto rico" },
  { number: "02", label: "Ações conectadas" },
  { number: "03", label: "Entrega contínua" },
]

const variantClasses: Record<
  BentoVariant,
  {
    wrapper: string
    card: string
    icon: string
    title: string
    description: string
  }
> = {
  hero: {
    wrapper: "md:col-span-2 lg:col-span-3 lg:row-span-2",
    card: "min-h-[400px] p-6 md:p-8",
    icon: "h-12 w-12 text-xl",
    title: "text-3xl md:text-4xl",
    description: "text-base md:text-lg",
  },
  wide: {
    wrapper: "md:col-span-1 lg:col-span-3",
    card: "min-h-[220px] p-6",
    icon: "h-11 w-11 text-lg",
    title: "text-2xl",
    description: "text-base",
  },
  compact: {
    wrapper: "md:col-span-1 lg:col-span-3",
    card: "min-h-[200px] p-5 md:p-6",
    icon: "h-10 w-10 text-base",
    title: "text-xl",
    description: "text-sm",
  },
}

const accentClasses: Record<
  BentoAccent,
  {
    surface: string
    icon: string
    label: string
    tag: string
    marker: string
    line: string
  }
> = {
  primary: {
    surface:
      "border-primary/30 from-primary/15 via-card to-card hover:border-primary/50 hover:shadow-primary/10",
    icon: "border-primary/25 bg-primary/10 text-primary",
    label: "border-primary/20 bg-primary/10 text-primary",
    tag: "border-primary/20 bg-primary/10 text-primary",
    marker: "bg-primary",
    line: "from-transparent via-primary/70 to-transparent",
  },
  blue: {
    surface:
      "border-blue-500/25 from-blue-500/10 via-card to-card hover:border-blue-500/45 hover:shadow-blue-500/10",
    icon: "border-blue-500/25 bg-blue-500/10 text-blue-600 dark:text-blue-300",
    label: "border-blue-500/20 bg-blue-500/10 text-blue-600 dark:text-blue-300",
    tag: "border-blue-500/20 bg-blue-500/10 text-blue-600 dark:text-blue-300",
    marker: "bg-blue-500",
    line: "from-transparent via-blue-500/70 to-transparent",
  },
  emerald: {
    surface:
      "border-emerald-500/25 from-emerald-500/10 via-card to-card hover:border-emerald-500/45 hover:shadow-emerald-500/10",
    icon: "border-emerald-500/25 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300",
    label: "border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300",
    tag: "border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300",
    marker: "bg-emerald-500",
    line: "from-transparent via-emerald-500/70 to-transparent",
  },
  sky: {
    surface:
      "border-sky-500/25 from-sky-500/10 via-card to-card hover:border-sky-500/45 hover:shadow-sky-500/10",
    icon: "border-sky-500/25 bg-sky-500/10 text-sky-600 dark:text-sky-300",
    label: "border-sky-500/20 bg-sky-500/10 text-sky-600 dark:text-sky-300",
    tag: "border-sky-500/20 bg-sky-500/10 text-sky-600 dark:text-sky-300",
    marker: "bg-sky-500",
    line: "from-transparent via-sky-500/70 to-transparent",
  },
  amber: {
    surface:
      "border-amber-500/25 from-amber-500/10 via-card to-card hover:border-amber-500/45 hover:shadow-amber-500/10",
    icon: "border-amber-500/25 bg-amber-500/10 text-amber-600 dark:text-amber-300",
    label: "border-amber-500/20 bg-amber-500/10 text-amber-600 dark:text-amber-300",
    tag: "border-amber-500/20 bg-amber-500/10 text-amber-600 dark:text-amber-300",
    marker: "bg-amber-500",
    line: "from-transparent via-amber-500/70 to-transparent",
  },
  violet: {
    surface:
      "border-violet-500/25 from-violet-500/10 via-card to-card hover:border-violet-500/45 hover:shadow-violet-500/10",
    icon: "border-violet-500/25 bg-violet-500/10 text-violet-600 dark:text-violet-300",
    label: "border-violet-500/20 bg-violet-500/10 text-violet-600 dark:text-violet-300",
    tag: "border-violet-500/20 bg-violet-500/10 text-violet-600 dark:text-violet-300",
    marker: "bg-violet-500",
    line: "from-transparent via-violet-500/70 to-transparent",
  },
  slate: {
    surface:
      "border-border from-muted/50 via-card to-card hover:border-secondary/40 hover:shadow-foreground/5",
    icon: "border-border bg-muted/70 text-foreground",
    label: "border-border bg-muted/70 text-secondary",
    tag: "border-border bg-muted/60 text-secondary",
    marker: "bg-secondary",
    line: "from-transparent via-border to-transparent",
  },
}

function ServiceCard({ service, index }: ServiceCardProps) {
  const variant = variantClasses[service.variant]
  const accent = accentClasses[service.accent]
  const hasHighlights = !!service.highlights?.length

  return (
    <ScrollReveal className={variant.wrapper} delay={index * 0.06}>
      <article
        className={cn(
          "group relative isolate h-full overflow-hidden rounded-lg border bg-gradient-to-br shadow-sm backdrop-blur transition-all duration-300 hover:-translate-y-1 hover:shadow-xl",
          variant.card,
          accent.surface
        )}
      >
        <div
          className={cn(
            "pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r opacity-80",
            accent.line
          )}
        />

        <div className="relative flex h-full flex-col">
          <div className="flex items-start justify-between gap-4">
            <span
              className={cn(
                "grid shrink-0 place-items-center rounded-lg border font-mono font-semibold shadow-sm transition-transform duration-300 group-hover:scale-105",
                variant.icon,
                accent.icon
              )}
            >
              {service.icon}
            </span>

            <span
              className={cn(
                "rounded-full border px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em]",
                accent.label
              )}
            >
              {service.label}
            </span>
          </div>

          <div className={cn("mt-6", service.variant === "hero" && "mt-10")}>
            <h3
              className={cn(
                "max-w-xl font-semibold leading-tight tracking-tight text-foreground",
                variant.title
              )}
            >
              {service.title}
            </h3>
            <p
              className={cn(
                "mt-4 max-w-2xl leading-relaxed text-secondary",
                variant.description
              )}
            >
              {service.description}
            </p>
          </div>

          {hasHighlights && (
            <ul className="mt-6 space-y-3 border-t border-border/60 pt-5">
              {service.highlights?.map((highlight) => (
                <li
                  key={highlight}
                  className="flex items-start gap-3 text-sm leading-relaxed text-secondary"
                >
                  <span
                    className={cn(
                      "mt-2 h-1.5 w-1.5 shrink-0 rounded-full",
                      accent.marker
                    )}
                  />
                  <span>{highlight}</span>
                </li>
              ))}
            </ul>
          )}

          <div
            className={cn(
              "flex flex-wrap gap-2 pt-6",
              service.variant === "hero" ? "mt-1" : "mt-auto"
            )}
          >
            {service.tags.map((tag) => (
              <Badge key={tag} variant="outline" size="sm" color={accent.tag}>
                {tag}
              </Badge>
            ))}
          </div>

          {service.variant === "hero" && (
            <div className="mt-auto grid grid-cols-3 gap-3 border-t border-border/60 pt-5">
              {aiOutcomes.map((outcome) => (
                <div key={outcome.number}>
                  <p className="font-mono text-xs text-primary">
                    {outcome.number}
                  </p>
                  <p className="mt-1 text-xs font-medium leading-snug text-secondary">
                    {outcome.label}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </article>
    </ScrollReveal>
  )
}

export function Services() {
  return (
    <section
      id="services"
      className="relative overflow-hidden bg-muted/20 px-6 py-28 md:px-12 lg:px-24"
    >
      <div
        className="absolute inset-0 opacity-[0.035]"
        style={{
          backgroundImage:
            "radial-gradient(circle, currentColor 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-border to-transparent" />

      <div className="relative z-10 mx-auto max-w-6xl">
        <ScrollReveal>
          <div className="mb-12 grid gap-6 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:items-end">
            <div>
              <p className="mb-4 text-sm uppercase tracking-[0.3em] text-muted-foreground">
                Especialidades
              </p>
              <h2 className="max-w-3xl text-4xl font-semibold leading-tight tracking-tight text-foreground md:text-5xl">
                Soluções para construir, integrar e escalar.
              </h2>
            </div>

            <div className="lg:justify-self-end">
              <p className="max-w-xl text-base leading-relaxed text-secondary md:text-lg">
                Combino produto, arquitetura e IA aplicada para transformar
                escopo técnico em sistemas claros, úteis e prontos para crescer.
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                {sectionHighlights.map((highlight) => (
                  <span
                    key={highlight}
                    className="rounded-full border border-border bg-card/70 px-3 py-1.5 text-xs font-medium text-secondary"
                  >
                    {highlight}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:auto-rows-[minmax(200px,auto)] lg:grid-cols-6">
          {allServices.map((service, index) => (
            <ServiceCard key={service.title} service={service} index={index} />
          ))}
        </div>

        <ScrollReveal delay={0.5}>
          <div className="mt-6 grid gap-4 rounded-lg border border-border bg-card/70 p-5 shadow-sm backdrop-blur md:grid-cols-[1fr_auto] md:items-center md:p-6">
            <div>
              <p className="text-sm font-semibold text-foreground">
                Precisa tirar uma ideia do papel?
              </p>
              <p className="mt-1 text-sm leading-relaxed text-secondary">
                Vamos transformar requisitos, integrações e automações em um
                plano técnico executável.
              </p>
            </div>

            <a
              href="#contact"
              className="inline-flex items-center justify-center rounded-full bg-primary px-5 py-3 text-sm font-medium text-primary-foreground shadow-lg shadow-primary/20 transition-all hover:-translate-y-0.5 hover:shadow-xl hover:shadow-primary/25"
            >
              Vamos conversar
            </a>
          </div>
        </ScrollReveal>
      </div>
    </section>
  )
}
