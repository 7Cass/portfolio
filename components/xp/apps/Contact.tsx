"use client"

import { useId, useState } from "react"
import { copy, profile } from "@/data/site"
import { Icon } from "../icons"
import { useDesktop, type Win } from "../wm"
import { MenuBar } from "./chrome"

/**
 * Contato como "Nova mensagem" de um cliente de e-mail de época. O "Para"
 * já vem preenchido; "Enviar" monta um `mailto:` com o assunto e o texto —
 * o e-mail sai do programa da própria pessoa, nada passa por servidor.
 */
export function Contact({ win }: { win: Win }) {
  void win
  const { locale } = useDesktop()
  const t = copy[locale].contact
  const [subject, setSubject] = useState(t.subjectDefault)
  const [body, setBody] = useState("")
  const [copied, setCopied] = useState(false)
  const ids = { to: useId(), subject: useId(), body: useId() }

  const href = `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      // Sem permissão de área de transferência: o endereço está à vista no campo.
    }
  }

  return (
    <div className="xp-explorer xp-mail">
      <MenuBar />
      <div className="xp-toolbar">
        <a className="xp-toolbutton" href={href}>
          <Icon name="send" size={24} />
          <span>{t.send}</span>
        </a>
        <button type="button" className="xp-toolbutton" onClick={copyEmail}>
          <Icon name="copy" size={24} />
          <span aria-live="polite">{copied ? t.copied : t.copy}</span>
        </button>
      </div>
      <div className="xp-mail-fields">
        <label htmlFor={ids.to}>{t.to}</label>
        <input id={ids.to} className="xp-input" value={profile.email} readOnly />
        <label htmlFor={ids.subject}>{t.subject}</label>
        <input
          id={ids.subject}
          className="xp-input"
          value={subject}
          onChange={(event) => setSubject(event.target.value)}
        />
      </div>
      <label htmlFor={ids.body} className="sr-only">
        {t.placeholder}
      </label>
      <textarea
        id={ids.body}
        className="xp-mail-body"
        placeholder={t.placeholder}
        value={body}
        onChange={(event) => setBody(event.target.value)}
      />
      <div className="xp-statusbar">
        <span>{t.reply}</span>
      </div>
    </div>
  )
}
