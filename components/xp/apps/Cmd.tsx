"use client"

import { useEffect, useRef, useState } from "react"
import { copy, profile, projects } from "@/data/site"
import { setTheme, unlockSecret, type Theme } from "@/lib/theme"
import { chime } from "../chimes"
import { useDesktop, type Win } from "../wm"

/** Nomes que o comando `tema` aceita, nas duas línguas. */
const THEME_WORDS: Record<string, Theme> = {
  azul: "blue",
  blue: "blue",
  oliva: "olive",
  olive: "olive",
  prata: "silver",
  silver: "silver",
  classico: "classic",
  clássico: "classic",
  classic: "classic",
}

/**
 * O prompt de comando. Para quem é do ramo: dá para ler o portfólio inteiro
 * daqui, trocar o esquema de cor e — quem tenta `format c:` descobre a tela
 * azul.
 */
export function Cmd({ win }: { win: Win }) {
  const { locale, open, dispatch, setPhase } = useDesktop()
  const t = copy[locale]
  const c = t.cmd
  const [lines, setLines] = useState<string[]>([c.banner, c.help, ""])
  const [value, setValue] = useState("")
  const [history, setHistory] = useState<string[]>([])
  const cursor = useRef(-1)
  const input = useRef<HTMLInputElement>(null)
  const screen = useRef<HTMLDivElement>(null)

  useEffect(() => {
    screen.current?.scrollTo({ top: screen.current.scrollHeight })
  }, [lines])

  const run = (raw: string) => {
    const line = raw.trim()
    const [command = "", ...rest] = line.toLowerCase().split(/\s+/)
    const arg = rest.join(" ")
    const out: string[] = []
    const k = c.commands

    if (!command) {
      // Só o prompt de novo.
    } else if (command === k.help || command === "help" || command === "?") {
      out.push(...c.helpText)
    } else if (command === k.about || command === "whoami") {
      out.push(profile.name, t.about.role, t.about.manifesto)
    } else if (command === k.projects || command === "dir" || command === "ls") {
      for (const p of projects) out.push(`${String(p.year).padEnd(6)}<DIR>   ${p.name.padEnd(16)}${p.kind[locale]}`)
      out.push(`        ${projects.length} ${t.projects.count}`)
      open("projects")
    } else if (command === k.contact || command === "mail") {
      out.push(profile.email)
      open("contact")
    } else if (command === k.theme || command === "color") {
      const theme = THEME_WORDS[arg]
      if (!theme) out.push(c.themeUnknown)
      else {
        if (theme === "classic") unlockSecret()
        setTheme(theme)
        out.push(c.themeSet)
      }
    } else if (command === k.clear || command === "clear") {
      setLines([])
      return
    } else if (command === k.exit || command === "exit") {
      dispatch({ type: "close", id: win.id })
      return
    } else if (command === "format" || (command === "rm" && arg.includes("-rf")) || command === "del") {
      chime("crash")
      setPhase("bsod")
      return
    } else if (command === "sudo") {
      out.push(locale === "pt" ? "Boa tentativa." : "Nice try.")
    } else {
      out.push(`'${line.split(/\s+/)[0]}' ${c.unknown}`)
    }
    setLines((prev) => [...prev, `C:\\>${raw}`, ...out, ""])
  }

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      run(value)
      if (value.trim()) setHistory((h) => [value, ...h].slice(0, 30))
      cursor.current = -1
      setValue("")
    } else if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      event.preventDefault()
      const next = Math.min(Math.max(cursor.current + (event.key === "ArrowUp" ? 1 : -1), -1), history.length - 1)
      cursor.current = next
      setValue(next === -1 ? "" : history[next])
    }
  }

  return (
    <div ref={screen} className="xp-cmd" onClick={() => input.current?.focus()}>
      <div role="log" aria-live="polite">
        {lines.map((line, i) => (
          <div key={i}>{line || "\u00a0"}</div>
        ))}
      </div>
      <label className="xp-cmd-line">
        <span aria-hidden="true">C:\&gt;</span>
        <span className="sr-only">{t.apps.cmd}</span>
        <input
          ref={input}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={onKeyDown}
          spellCheck={false}
          autoCapitalize="off"
          autoComplete="off"
          autoCorrect="off"
          autoFocus
        />
      </label>
    </div>
  )
}
