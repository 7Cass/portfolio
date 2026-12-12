"use client"

import { copy, profile } from "@/data/site"
import { Icon } from "../icons"
import { useDesktop, type Win } from "../wm"

/**
 * "Sobre mim" como as Propriedades do Sistema: a ficha do computador é a
 * ficha da pessoa. O manifesto é a única frase longa; a palavra destacada
 * ("mão") leva o sublinhado de link do XP.
 */
export function About({ win }: { win: Win }) {
  const { locale, dispatch, open } = useDesktop()
  const t = copy[locale]
  const a = t.about

  const words = a.manifesto.split(/(\s+)/)

  return (
    <div className="xp-dialog-body">
      <div className="xp-tabs" role="presentation">
        <span className="xp-tab is-active">{a.tab}</span>
      </div>
      <div className="xp-tabpanel xp-about">
        <div className="xp-about-art">
          <Icon name="logo" size={88} />
        </div>
        <dl className="xp-about-facts">
          <dt>{a.system}</dt>
          <dd>
            <strong>{t.os.name}</strong>
            <br />
            {t.os.edition}
          </dd>
          <dt>{a.user}</dt>
          <dd>
            <strong>{profile.name}</strong>
            <br />
            {a.role}
            <br />
            {a.where}
          </dd>
          <dt>{a.computer}</dt>
          <dd>
            {a.specs.map((spec) => (
              <span key={spec}>
                {spec}
                <br />
              </span>
            ))}
            {a.since} {profile.since}
          </dd>
        </dl>
        <p className="xp-about-manifesto">
          {words.map((word, i) =>
            a.highlight.some((h) => word.toLowerCase().startsWith(h)) ? (
              <mark key={i}>{word}</mark>
            ) : (
              word
            )
          )}
        </p>
        <ul role="list" className="xp-about-skills">
          {a.skills.map((skill) => (
            <li key={skill}>{skill}</li>
          ))}
        </ul>
        <button type="button" className="xp-status-link" onClick={() => open("contact")}>
          <span className="xp-dot" aria-hidden="true" />
          {a.available}
        </button>
      </div>
      <div className="xp-dialog-actions">
        <button type="button" className="xp-button" onClick={() => dispatch({ type: "close", id: win.id })}>
          {a.ok}
        </button>
      </div>
    </div>
  )
}
