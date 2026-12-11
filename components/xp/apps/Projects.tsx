"use client"

import { useRef, useState } from "react"
import { copy, profile, projects } from "@/data/site"
import { Icon } from "../icons"
import { useDesktop, type Win } from "../wm"
import { MenuBar } from "./chrome"

/**
 * "Meus Projetos" como uma pasta do Explorer: barra de menu, barra de
 * endereço, o painel azul de tarefas à esquerda e os projetos em ícones.
 *
 * Como no XP, selecionar um item mostra os detalhes dele no painel da
 * esquerda (o resumo de uma frase e a stack) — dá para ler o portfólio
 * inteiro sem abrir nada. Abrir (duplo clique, Enter ou toque) leva à
 * página do projeto.
 */
export function Projects({ win }: { win: Win }) {
  void win
  const { locale, open } = useDesktop()
  const t = copy[locale]
  const p = t.projects
  const [selected, setSelected] = useState<string | null>(null)
  const current = projects.find((x) => x.slug === selected)
  const touch = useRef(false)

  return (
    <div className="xp-explorer">
      <MenuBar />
      <div className="xp-addressbar">
        <span className="xp-addressbar-label">{p.address}</span>
        <div className="xp-address">
          <Icon name="folderOpen" size={16} />
          <span>C:\{t.apps.projects}</span>
        </div>
      </div>
      <div className="xp-explorer-main">
        <aside className="xp-taskpane">
          <section className="xp-taskpane-box">
            <h3 className="xp-taskpane-head">{p.tasks}</h3>
            <ul role="list" className="xp-taskpane-list">
              {current ? (
                <>
                  <li>
                    <button type="button" onClick={() => open("project", current.slug)}>
                      <Icon name="globe" size={16} />
                      {p.open}
                    </button>
                  </li>
                  <li>
                    <a href={current.repo} target="_blank" rel="noreferrer">
                      <Icon name="document" size={16} />
                      {p.repo}
                    </a>
                  </li>
                  {current.live && (
                    <li>
                      <a href={current.live} target="_blank" rel="noreferrer">
                        <Icon name="globe" size={16} />
                        {p.live}
                      </a>
                    </li>
                  )}
                </>
              ) : (
                <li className="xp-taskpane-note">{p.hintSelect}</li>
              )}
            </ul>
          </section>
          <section className="xp-taskpane-box">
            <h3 className="xp-taskpane-head">{p.places}</h3>
            <ul role="list" className="xp-taskpane-list">
              <li>
                <a href={profile.github} target="_blank" rel="noreferrer">
                  <Icon name="globe" size={16} />
                  {t.apps.github}
                </a>
              </li>
              <li>
                <button type="button" onClick={() => open("recycle")}>
                  <Icon name="recycleFull" size={16} />
                  {t.apps.recycle}
                </button>
              </li>
            </ul>
          </section>
          {current && (
            <section className="xp-taskpane-box" aria-live="polite">
              <h3 className="xp-taskpane-head">{p.details}</h3>
              <div className="xp-taskpane-details">
                <strong>{current.name}</strong>
                <span>
                  {current.kind[locale]} · {current.year}
                </span>
                <p>{current.summary[locale]}</p>
                <span>
                  {p.stack}: {current.stack.join(", ")}
                </span>
              </div>
            </section>
          )}
        </aside>
        <ul
          role="list"
          className="xp-iconview"
          onClick={(event) => event.target === event.currentTarget && setSelected(null)}
        >
          {projects.map((project) => (
            <li key={project.slug}>
              <button
                type="button"
                className="xp-file"
                aria-pressed={selected === project.slug}
                onPointerDown={(event) => {
                  touch.current = event.pointerType === "touch"
                }}
                onClick={(event) => {
                  setSelected(project.slug)
                  // Teclado (detail 0) e toque abrem num toque; mouse abre no duplo.
                  if (event.detail === 0 || touch.current) open("project", project.slug)
                }}
                onDoubleClick={() => open("project", project.slug)}
              >
                <Icon name="project" size={48} />
                <span className="xp-file-name">{project.name}</span>
                <span className="xp-file-meta">{project.kind[locale]}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className="xp-statusbar">
        <span>
          {projects.length} {p.count}
        </span>
      </div>
    </div>
  )
}
