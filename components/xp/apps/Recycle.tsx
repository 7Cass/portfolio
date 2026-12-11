"use client"

import { copy, oldVersions, repoUrl } from "@/data/site"
import { Icon } from "../icons"
import { useDesktop, type Win } from "../wm"
import { MenuBar } from "./chrome"

/**
 * A Lixeira guarda as versões antigas deste site — cada uma é um branch do
 * repositório. "Restaurar" abre o código daquela época; "Esvaziar" se recusa.
 */
export function Recycle({ win }: { win: Win }) {
  void win
  const { locale, notify } = useDesktop()
  const t = copy[locale]
  const r = t.recycle

  return (
    <div className="xp-explorer">
      <MenuBar />
      <div className="xp-explorer-main">
        <aside className="xp-taskpane">
          <section className="xp-taskpane-box">
            <h3 className="xp-taskpane-head">{t.apps.recycle}</h3>
            <ul role="list" className="xp-taskpane-list">
              <li>
                <button type="button" onClick={() => notify(t.apps.recycle, r.emptyDenied)}>
                  <Icon name="recycleEmpty" size={16} />
                  {r.empty}
                </button>
              </li>
              <li className="xp-taskpane-note">{r.caption}</li>
            </ul>
          </section>
        </aside>
        <ul role="list" className="xp-iconview">
          {oldVersions.map((version) => (
            <li key={version.branch}>
              <a
                className="xp-file"
                href={`${repoUrl}/tree/${version.branch}`}
                target="_blank"
                rel="noreferrer"
                title={r.restore}
              >
                <Icon name="zip" size={48} />
                <span className="xp-file-name">{version.file}</span>
                <span className="xp-file-meta">{version.year}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
      <div className="xp-statusbar">
        <span>
          {oldVersions.length} {t.projects.count}
        </span>
      </div>
    </div>
  )
}
