"use client"

import { useState } from "react"
import { copy, journey } from "@/data/site"
import { Icon } from "../icons"
import { useDesktop, type Win } from "../wm"

/**
 * A trajetória como Gerenciador de Tarefas: cada cargo é uma tarefa, o atual
 * está "Em execução" e os outros, concluídos. "Finalizar tarefa" no cargo
 * atual nega o acesso; "Nova tarefa..." abre o e-mail — a próxima tarefa é
 * a sua.
 */
export function Journey({ win }: { win: Win }) {
  void win
  const { locale, open, notify } = useDesktop()
  const t = copy[locale].journey
  const [selected, setSelected] = useState(0)

  return (
    <div className="xp-dialog-body">
      <div className="xp-tabs" role="presentation">
        {t.tabs.map((tab, i) => (
          <span key={tab} className={i === 0 ? "xp-tab is-active" : "xp-tab"}>
            {tab}
          </span>
        ))}
      </div>
      <div className="xp-tabpanel xp-taskman">
        <table className="xp-listview">
          <thead>
            <tr>
              <th scope="col">{t.task}</th>
              <th scope="col">{t.status}</th>
            </tr>
          </thead>
          <tbody>
            {journey.map((job, i) => (
              <tr
                key={`${job.company}-${job.period}`}
                aria-selected={selected === i}
                onClick={() => setSelected(i)}
              >
                <td>
                  <button type="button" className="xp-row-button" onClick={() => setSelected(i)}>
                    <Icon name={i === 0 ? "taskmgr" : "document"} size={16} />
                    <span>
                      <strong>{job.role[locale]}</strong>
                      <span className="xp-listview-sub">
                        {job.company} · {job.period}
                      </span>
                    </span>
                  </button>
                </td>
                <td className={i === 0 ? "xp-running" : undefined}>{i === 0 ? t.running : t.done}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="xp-dialog-actions">
          <button
            type="button"
            className="xp-button"
            onClick={() => selected === 0 && notify(t.title, t.denied)}
            disabled={selected !== 0}
          >
            {t.endTask}
          </button>
          <button type="button" className="xp-button" onClick={() => open("contact")}>
            {t.newTask}
          </button>
        </div>
      </div>
      <div className="xp-statusbar">
        <span>
          {t.processes}: {journey.length}
        </span>
        <span className="xp-cpu" aria-hidden="true">
          CPU: 100%
        </span>
      </div>
    </div>
  )
}
