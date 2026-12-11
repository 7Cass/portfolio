"use client"

import { copy, projects } from "@/data/site"
import { Icon } from "../icons"
import { useDesktop, type Win } from "../wm"
import { MenuBar } from "./chrome"

/**
 * Um projeto aberto, num navegador de época: barra de endereço com o
 * repositório, e a "página" com o nome, o tipo, a frase e a stack. Os links
 * de verdade (código, ao vivo) abrem numa aba nova — um iframe do GitHub não
 * carrega (X-Frame-Options), e fingir que carrega seria pior.
 */
export function ProjectPage({ win }: { win: Win }) {
  const { locale, open } = useDesktop()
  const t = copy[locale]
  const p = t.projects
  const project = projects.find((x) => x.slug === win.arg)
  if (!project) return null

  return (
    <div className="xp-explorer">
      <MenuBar />
      <div className="xp-toolbar">
        <button type="button" className="xp-toolbutton" onClick={() => open("projects")}>
          <Icon name="back" size={24} />
          <span>{p.back}</span>
        </button>
      </div>
      <div className="xp-addressbar">
        <span className="xp-addressbar-label">{p.address}</span>
        <div className="xp-address">
          <Icon name="globe" size={16} />
          <span className="truncate">{project.repo.replace("https://", "")}</span>
        </div>
        <a className="xp-go" href={project.repo} target="_blank" rel="noreferrer">
          <Icon name="go" size={16} />
          {p.go}
        </a>
      </div>
      <article className="xp-page">
        <header className="xp-page-head">
          <span className="xp-page-kicker">
            {project.kind[locale]} · {project.year}
          </span>
          <h3 className="xp-page-title">{project.name}</h3>
        </header>
        <p className="xp-page-summary">{project.summary[locale]}</p>
        <ul role="list" className="xp-page-stack" aria-label={p.stack}>
          {project.stack.map((tech) => (
            <li key={tech}>{tech}</li>
          ))}
        </ul>
        <div className="xp-page-links">
          <a className="xp-button" href={project.repo} target="_blank" rel="noreferrer">
            {p.repo}
          </a>
          {project.live && (
            <a className="xp-button" href={project.live} target="_blank" rel="noreferrer">
              {p.live}
            </a>
          )}
        </div>
      </article>
    </div>
  )
}
