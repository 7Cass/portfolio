"use client"

import { AnimatePresence, motion } from "framer-motion"
import { useState } from "react"
import { copy, profile, projects, type Locale, type Project } from "@/data/site"
import { EASE, fadeUp, stagger, viewport } from "@/lib/motion"
import { cn } from "@/lib/utils"
import { Roll } from "@/components/ui/Roll"
import { SectionLabel } from "@/components/ui/SectionLabel"

/**
 * Trabalhos: um índice, não uma grade de cards.
 *
 * Não há screenshot para mostrar — e uma grade de cards sem imagem é uma
 * planilha. O índice transforma a ausência em partido: o nome é a peça. No
 * hover a linha enche de laranja de baixo para cima e o nome estica no eixo
 * de largura; as outras linhas recuam. O clique abre a ficha no lugar.
 *
 * Duas regras de implementação:
 * - quem anima a ENTRADA é o <li>; quem recua no hover das vizinhas é o
 *   <div> de dentro. Duas opacidades no mesmo nó se atropelam.
 * - o preenchimento é `scale-y`, não altura nem cor: transform não reflui.
 */
function Row({
  project,
  index,
  locale,
  open,
  onToggle,
}: {
  project: Project
  index: number
  locale: Locale
  open: boolean
  onToggle: () => void
}) {
  const t = copy[locale].work
  const cursor = copy[locale].cursor
  const panel = `work-${project.slug}`

  return (
    <motion.li variants={fadeUp} className="border-b border-ink">
      <div className="transition-opacity duration-500 group-hover/list:not-hover:opacity-35">
        <h3>
          <button
            type="button"
            aria-expanded={open}
            aria-controls={panel}
            onClick={onToggle}
            data-cursor={open ? cursor.close : cursor.open}
            className="group relative grid w-full grid-cols-12 items-center gap-x-4 overflow-hidden px-5 py-4 text-left md:gap-x-6 md:px-10 md:py-5"
          >
            <span
              aria-hidden="true"
              className="absolute inset-0 origin-bottom scale-y-0 bg-signal transition-transform duration-700 ease-out-expo group-hover:scale-y-100 group-focus-visible:scale-y-100 group-aria-expanded:scale-y-100"
            />
            <span className="relative col-span-2 font-mono text-micro tabular-nums md:col-span-1">
              {String(index + 1).padStart(2, "0")}
            </span>
            <span className="vf relative col-span-8 overflow-hidden font-display text-row whitespace-nowrap tracking-[-0.02em] wdth-72 wght-520 group-hover:wdth-118 group-hover:wght-800 group-aria-expanded:wdth-118 group-aria-expanded:wght-800 md:col-span-7">
              {project.name}
            </span>
            <span className="relative hidden font-mono text-micro uppercase tracking-[0.14em] md:col-span-2 md:block">
              {project.kind[locale]}
            </span>
            <span className="relative col-span-2 flex items-center justify-end gap-4 font-mono text-micro tabular-nums">
              <span className="hidden sm:inline">{project.year}</span>
              {/* Mais que vira xis: o mesmo traço, girado. */}
              <span aria-hidden="true" className="relative block h-3 w-3">
                <span className="absolute top-1/2 left-0 h-px w-full -translate-y-1/2 bg-ink" />
                <span
                  className={cn(
                    "absolute top-0 left-1/2 h-full w-px -translate-x-1/2 bg-ink transition-transform duration-500 ease-out-expo",
                    open && "rotate-90"
                  )}
                />
              </span>
            </span>
          </button>
        </h3>

        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              id={panel}
              key="panel"
              initial={{ height: 0 }}
              animate={{ height: "auto" }}
              exit={{ height: 0 }}
              transition={{ duration: 0.7, ease: EASE }}
              className="overflow-hidden bg-paper-deep"
            >
              <div className="grid grid-cols-12 gap-x-6 gap-y-10 px-5 pt-10 pb-12 md:px-10 md:pt-14 md:pb-16">
                <div className="col-span-12 md:col-span-6 md:col-start-2">
                  <p className="font-mono text-micro uppercase tracking-[0.14em] text-ink-faint md:hidden">
                    {project.kind[locale]}
                  </p>
                  <p className="mt-3 text-lead text-pretty md:mt-0">{project.summary[locale]}</p>
                  <ul role="list" className="mt-8 space-y-4">
                    {project.highlights[locale].map((item) => (
                      <li key={item} className="flex gap-4 text-ink-soft">
                        <span aria-hidden="true" className="mt-[0.6em] block h-1.5 w-1.5 shrink-0 bg-signal" />
                        <span className="text-pretty">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="col-span-12 flex flex-col justify-between gap-10 md:col-span-4 md:col-start-9">
                  <div>
                    <p className="font-mono text-micro uppercase tracking-[0.14em] text-ink-faint">{t.stack}</p>
                    <ul role="list" className="mt-4 flex flex-wrap gap-2">
                      {project.stack.map((tech) => (
                        <li
                          key={tech}
                          className="border border-rule-strong px-2.5 py-1 font-mono text-micro uppercase tracking-[0.08em]"
                        >
                          {tech}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <ProjectLink href={project.repo} label={t.repo} cursor={cursor.visit} />
                    {project.live && <ProjectLink href={project.live} label={t.live} cursor={cursor.visit} solid />}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.li>
  )
}

function ProjectLink({
  href,
  label,
  cursor,
  solid,
}: {
  href: string
  label: string
  cursor: string
  solid?: boolean
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      data-cursor={cursor}
      className={cn(
        "group inline-flex items-center gap-3 border px-4 py-3 font-mono text-micro uppercase tracking-[0.14em] transition-colors duration-300",
        solid
          ? "border-ink bg-ink text-paper hover:border-signal hover:bg-signal hover:text-signal-ink"
          : "border-ink hover:bg-ink hover:text-paper"
      )}
    >
      <Roll>{label}</Roll>
      <span
        aria-hidden="true"
        className="transition-transform duration-500 ease-out-expo group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
      >
        ↗
      </span>
    </a>
  )
}

export function Work({ locale }: { locale: Locale }) {
  const t = copy[locale].work
  const [open, setOpen] = useState<string | null>(null)

  return (
    <section id="trabalhos" className="scroll-mt-16 py-28 md:py-44">
      <div className="px-5 md:px-10">
        <SectionLabel index="02">{t.label}</SectionLabel>

        <div className="mt-14 grid grid-cols-12 items-end gap-x-6 gap-y-8 md:mt-24">
          <h2 className="vf col-span-12 font-display text-section tracking-[-0.03em] wdth-88 wght-560 md:col-span-8">
            {t.title}
            <sup className="ml-2 align-super font-mono text-micro tracking-normal text-signal-text tabular-nums">
              ({String(projects.length).padStart(2, "0")})
            </sup>
          </h2>
          <p className="col-span-12 max-w-[36ch] text-ink-soft md:col-span-4">{t.lead}</p>
        </div>
      </div>

      <motion.ul
        role="list"
        variants={stagger(0.06)}
        initial="hidden"
        whileInView="visible"
        viewport={viewport}
        className="group/list mt-14 border-t border-ink md:mt-20"
      >
        {projects.map((project, index) => (
          <Row
            key={project.slug}
            project={project}
            index={index}
            locale={locale}
            open={open === project.slug}
            onToggle={() => setOpen((current) => (current === project.slug ? null : project.slug))}
          />
        ))}
      </motion.ul>

      <div className="mt-10 flex justify-end px-5 md:px-10">
        <a
          href={profile.github}
          target="_blank"
          rel="noopener noreferrer"
          data-cursor={copy[locale].cursor.visit}
          className="group inline-flex items-center gap-3 font-mono text-micro uppercase tracking-[0.14em]"
        >
          <Roll>{t.more}</Roll>
          <span aria-hidden="true" className="transition-transform duration-500 ease-out-expo group-hover:translate-x-1">
            →
          </span>
        </a>
      </div>
    </section>
  )
}
