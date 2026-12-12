"use client"

import { useEffect, useId, useRef, useState } from "react"
import { copy, profile, projects } from "@/data/site"
import { chime } from "../chimes"
import { Icon } from "../icons"
import { useDesktop, type AppId, type Win } from "../wm"

const LAST = "xp-run-last"

/** O que o "Executar" entende: os nomes de programa da época e os daqui. */
const PROGRAMS: Record<string, AppId> = {
  cmd: "cmd",
  "cmd.exe": "cmd",
  command: "cmd",
  pinball: "pinball",
  "pinball.exe": "pinball",
  deploy: "deploy",
  winmine: "mines",
  "winmine.exe": "mines",
  sol: "solitaire",
  "sol.exe": "solitaire",
  bughunt: "bughunt",
  klondike: "klondike",
  msn: "msn",
  msnmsgr: "msn",
  "msnmsgr.exe": "msn",
  taskmgr: "journey",
  "taskmgr.exe": "journey",
  control: "display",
  "desk.cpl": "display",
  explorer: "projects",
  "explorer.exe": "projects",
  projetos: "projects",
  projects: "projects",
  msimn: "contact",
  outlook: "contact",
  mail: "contact",
  winver: "about",
  wordpad: "cv",
  "wordpad.exe": "cv",
  write: "cv",
  curriculo: "cv",
  "currículo": "cv",
  cv: "cv",
  resume: "cv",
  "sysdm.cpl": "about",
}

const SITES: Record<string, string> = {
  github: profile.github,
  linkedin: profile.linkedin,
}

/**
 * Iniciar → Executar. Digita-se um nome e ele abre: `cmd`, `pinball`,
 * `taskmgr`, `control`, `winver`, o nome de um projeto, um endereço da web.
 * O que não existe dá a caixa de erro da época. Lembra o último comando.
 */
export function Run({ win }: { win: Win }) {
  const { locale, open, dispatch } = useDesktop()
  const t = copy[locale].run
  const field = useRef<HTMLInputElement>(null)
  const [value, setValue] = useState("")
  const [loaded, setLoaded] = useState(false)
  const id = useId()

  useEffect(() => {
    try {
      const last = localStorage.getItem(LAST)
      // eslint-disable-next-line react-hooks/set-state-in-effect -- o localStorage não existe no servidor
      if (last) setValue(last)
    } catch {
      // Sem storage, começa vazio.
    }
    setLoaded(true)
  }, [])

  // Só depois que o último comando já está na caixa: selecionado, digitar o substitui.
  useEffect(() => {
    if (!loaded) return
    field.current?.focus()
    field.current?.select()
  }, [loaded])

  const close = () => dispatch({ type: "close", id: win.id })

  const run = () => {
    const raw = value.trim()
    if (!raw) return
    try {
      localStorage.setItem(LAST, raw)
    } catch {
      // Tudo bem não lembrar.
    }
    const name = raw.toLowerCase()
    const project = projects.find((p) => p.slug === name || p.name.toLowerCase() === name)
    close()
    if (PROGRAMS[name]) open(PROGRAMS[name])
    else if (project) open("project", project.slug)
    else if (SITES[name]) window.open(SITES[name], "_blank", "noopener,noreferrer")
    else if (/^mailto:/i.test(raw)) open("contact")
    else if (/^(https?:\/\/|www\.)\S+\.\S+/i.test(raw)) {
      window.open(raw.startsWith("www.") ? `https://${raw}` : raw, "_blank", "noopener,noreferrer")
    } else {
      chime("error")
      open("msg", raw)
    }
  }

  return (
    <form
      className="xp-dialog-body xp-run"
      onSubmit={(event) => {
        event.preventDefault()
        run()
      }}
    >
      <div className="xp-run-top">
        <Icon name="run" size={32} className="shrink-0" />
        <p>{t.prompt}</p>
      </div>
      <div className="xp-run-field">
        <label htmlFor={id}>
          <u>{t.open[0]}</u>
          {t.open.slice(1)}
        </label>
        <input
          ref={field}
          id={id}
          className="xp-input"
          value={value}
          autoComplete="off"
          spellCheck={false}
          onChange={(event) => setValue(event.target.value)}
        />
      </div>
      <div className="xp-dialog-actions">
        <button type="submit" className="xp-button" disabled={!value.trim()}>
          {t.ok}
        </button>
        <button type="button" className="xp-button" onClick={close}>
          {t.cancel}
        </button>
      </div>
    </form>
  )
}

/** A caixa de erro: "o JP XP não pode encontrar 'x'". O título é o nome digitado. */
export function Msg({ win }: { win: Win }) {
  const { locale, dispatch } = useDesktop()
  const t = copy[locale].run
  const ok = useRef<HTMLButtonElement>(null)
  useEffect(() => ok.current?.focus(), [])
  return (
    <div className="xp-dialog-body xp-msg">
      <div className="xp-msg-row">
        <Icon name="error" size={32} className="shrink-0" />
        <p>{t.notFound(win.arg ?? "")}</p>
      </div>
      <div className="xp-dialog-actions xp-msg-actions">
        <button ref={ok} type="button" className="xp-button" onClick={() => dispatch({ type: "close", id: win.id })}>
          {t.ok}
        </button>
      </div>
    </div>
  )
}
