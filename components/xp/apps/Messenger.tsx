"use client"

import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from "react"
import { copy, locales, profile, type MsnReply } from "@/data/site"
import { cn } from "@/lib/utils"
import { Icon } from "../icons"
import { useDesktop, type Win } from "../wm"
import { Emoticon, PICKER, withEmoticons } from "./msn/emoticons"
import { answer } from "./msn/script"
import { play } from "./msn/sound"

/**
 * O MSN Messenger: a lista de contatos e a janela de conversa.
 *
 * O João é o único contato, sempre Online. A conversa é roteiro: cada
 * mensagem do visitante é casada com as respostas prontas de
 * `copy.msn.replies` (as palavras de cada uma; a primeira que casa vence) e,
 * sem nenhuma, vem uma das reservas, que mandam para o e-mail. O botão
 * E-mail monta um `mailto:` com a conversa inteira: nada passa por servidor.
 */

/** A barra de menu do MSN: cenário, como a do Explorer (ver `chrome.tsx`). */
function MsnMenuBar({ items }: { items: readonly string[] }) {
  return (
    <div className="xp-menubar" aria-hidden="true">
      {items.map((item) => (
        <span key={item}>
          <u>{item[0]}</u>
          {item.slice(1)}
        </span>
      ))}
    </div>
  )
}

/* ------------------------------------------------------------------------ */
/* Lista de contatos                                                        */
/* ------------------------------------------------------------------------ */

export function Contacts({ win }: { win: Win }) {
  void win
  const { locale, open } = useDesktop()
  const t = copy[locale].msn
  const [selected, setSelected] = useState(false)
  const [personal, setPersonal] = useState("")
  const touch = useRef(false)

  return (
    <div className="xp-msn xp-msn-list">
      <MsnMenuBar items={t.menu} />
      <div className="xp-msn-me">
        <span className="xp-msn-frame">
          <Icon name="avatarGuest" size={44} />
        </span>
        <div className="xp-msn-me-text">
          <p className="xp-msn-me-name">
            <strong>{t.me}</strong> {t.status}
            <span className="xp-msn-caret" aria-hidden="true" />
          </p>
          <input
            className="xp-msn-personal"
            placeholder={t.personalHint}
            aria-label={t.personalHint}
            value={personal}
            maxLength={60}
            onChange={(event) => setPersonal(event.target.value)}
          />
        </div>
      </div>
      <div className="xp-msn-groups" onPointerDown={(event) => event.target === event.currentTarget && setSelected(false)}>
        <p className="xp-msn-group">
          <span className="xp-msn-twisty" aria-hidden="true" />
          {t.online} (1)
        </p>
        <ul role="list">
          <li>
            <button
              type="button"
              className="xp-msn-contact"
              aria-pressed={selected}
              onPointerDown={(event) => {
                touch.current = event.pointerType === "touch"
              }}
              onClick={(event) => {
                // Teclado (detail 0) e toque abrem direto; o mouse seleciona e abre com dois cliques.
                if (event.detail === 0 || touch.current) open("chat")
                else setSelected(true)
              }}
              onDoubleClick={() => open("chat")}
            >
              <Icon name="buddy" size={16} />
              <span className="xp-msn-contact-name">{t.contact}</span>
              <span className="xp-msn-contact-pm">- {withEmoticons(t.personal)}</span>
            </button>
          </li>
        </ul>
        <p className="xp-msn-group">
          <span className="xp-msn-twisty" aria-hidden="true" />
          {t.offline} (0)
        </p>
      </div>
      <div className="xp-msn-brand" aria-hidden="true">
        <Icon name="msn" size={30} />
        <span>
          <b>msn</b> Messenger
        </span>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------------ */
/* Conversa                                                                 */
/* ------------------------------------------------------------------------ */

type Line =
  | { id: number; kind: "msg"; from: "me" | "him"; text: string; link?: MsnReply["link"] }
  | { id: number; kind: "note"; text: string; nudge?: boolean }

type NewLine = Line extends infer L ? (L extends Line ? Omit<L, "id"> : never) : never

/** Entre um "chamar a atenção" e outro, como o MSN exigia. */
const NUDGE_GAP = 6000

export function Chat({ win }: { win: Win }) {
  const { locale, focused, open, toast, flash, dispatch } = useDesktop()
  const t = copy[locale].msn
  const lang = locales[locale].htmlLang
  const [lines, setLines] = useState<Line[]>([])
  const [draft, setDraft] = useState("")
  const [typing, setTyping] = useState(0)
  const [lastAt, setLastAt] = useState<string | null>(null)
  const [picker, setPicker] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const history = useRef<HTMLDivElement>(null)
  const field = useRef<HTMLTextAreaElement>(null)
  const pickerRef = useRef<HTMLDivElement>(null)
  const timers = useRef(new Set<number>())
  const seq = useRef(0)
  const misses = useRef(0)
  const lastNudge = useRef(-Infinity)
  const nudgedBack = useRef(false)
  const active = focused === win.id && !win.min

  // O que os temporizadores precisam ler na hora em que disparam, não na hora em que foram armados.
  const live = useRef({ active, win })
  useLayoutEffect(() => {
    live.current = { active, win }
  })

  const later = (fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timers.current.delete(id)
      fn()
    }, ms)
    timers.current.add(id)
  }

  const push = (line: NewLine) => {
    const id = ++seq.current
    setLines((all) => [...all, { ...line, id } as Line])
  }

  const shake = () => {
    const node = root.current?.closest<HTMLElement>(".xp-window")
    if (!node) return
    node.classList.remove("is-nudged")
    void node.offsetWidth
    node.classList.add("is-nudged")
    later(() => node.classList.remove("is-nudged"), 700)
  }

  /** O João "digita" e, depois de um tempo proporcional à fala, manda. */
  const say = (text: string, link: MsnReply["link"] | undefined, delay: number) => {
    later(() => setTyping((n) => n + 1), delay)
    later(() => {
      setTyping((n) => Math.max(0, n - 1))
      push({ kind: "msg", from: "him", text, link })
      setLastAt(new Date().toLocaleTimeString(lang, { hour: "2-digit", minute: "2-digit" }))
      const now = live.current
      if (now.active) {
        play("message")
      } else {
        flash(now.win)
        toast({
          title: `${t.contact} ${t.says}`,
          body: text,
          sound: "message",
          onClick: () => dispatch({ type: "focus", id: now.win.id }),
        })
      }
    }, delay + 700 + Math.min(text.length * 28, 2600))
  }

  const greet = useEffectEvent(() => say(t.hello, undefined, 700))

  useEffect(() => {
    const pending = timers.current
    greet()
    return () => {
      pending.forEach((id) => window.clearTimeout(id))
      pending.clear()
    }
  }, [])

  // Mensagem nova: o histórico desce até ela.
  useEffect(() => {
    const node = history.current
    if (node) node.scrollTop = node.scrollHeight
  }, [lines, typing])

  // Janela na frente: o cursor vai para a caixa de texto.
  useEffect(() => {
    if (active) field.current?.focus({ preventScroll: true })
  }, [active])

  // O quadro de emoticons fecha no clique fora e no Esc.
  useEffect(() => {
    if (!picker) return
    const onDown = (event: PointerEvent) => {
      if (!pickerRef.current?.contains(event.target as Node)) setPicker(false)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setPicker(false)
        field.current?.focus()
      }
    }
    document.addEventListener("pointerdown", onDown, true)
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("pointerdown", onDown, true)
      document.removeEventListener("keydown", onKey)
    }
  }, [picker])

  const send = () => {
    const text = draft.trim()
    if (!text) return
    push({ kind: "msg", from: "me", text })
    setDraft("")
    const reply = answer(text, t.replies)
    const fallback = t.fallback[misses.current % t.fallback.length]
    if (!reply) misses.current++
    say(reply?.text ?? fallback, reply?.link, 600)
  }

  const nudge = (event: React.MouseEvent) => {
    if (event.timeStamp - lastNudge.current < NUDGE_GAP) {
      push({ kind: "note", text: t.tooSoon })
      return
    }
    lastNudge.current = event.timeStamp
    push({ kind: "note", text: t.youNudged, nudge: true })
    shake()
    play("nudge")
    say(t.nudgeReply, undefined, 900)
    if (nudgedBack.current) return
    nudgedBack.current = true
    later(() => {
      push({ kind: "note", text: t.nudged, nudge: true })
      shake()
      play("nudge")
      if (!live.current.active) flash(live.current.win)
    }, 4200)
  }

  const insert = (code: string) => {
    const node = field.current
    const at = node?.selectionStart ?? draft.length
    const end = node?.selectionEnd ?? draft.length
    setDraft(draft.slice(0, at) + code + draft.slice(end))
    setPicker(false)
    requestAnimationFrame(() => {
      node?.focus()
      node?.setSelectionRange(at + code.length, at + code.length)
    })
  }

  // A conversa inteira vai no corpo do e-mail (o mailto tem limite: corta no fim).
  const transcript = lines
    .map((line) =>
      line.kind === "note" ? line.text : `${line.from === "me" ? t.me : t.contact} ${t.says}\n  ${line.text}`
    )
    .join("\n\n")
  const mail = `mailto:${profile.email}?subject=${encodeURIComponent(t.mailSubject)}&body=${encodeURIComponent(transcript.slice(-1800))}`

  return (
    <div ref={root} className="xp-msn xp-msn-chat">
      <MsnMenuBar items={t.chatMenu} />
      <div className="xp-msn-tools">
        <span className="xp-msn-tool is-scenery" aria-hidden="true">
          <Icon name="people" size={32} />
          <span>{t.tools.invite}</span>
        </span>
        <span className="xp-msn-tool is-scenery" aria-hidden="true">
          <Icon name="folder" size={32} />
          <span>{t.tools.files}</span>
        </span>
        <span className="xp-msn-tool is-scenery" aria-hidden="true">
          <Icon name="webcam" size={32} />
          <span>{t.tools.webcam}</span>
        </span>
        <span className="xp-msn-tool is-scenery" aria-hidden="true">
          <Icon name="mic" size={32} />
          <span>{t.tools.audio}</span>
        </span>
        <button type="button" className="xp-msn-tool" onClick={() => open("pinball")}>
          <Icon name="pinball" size={32} />
          <span>{t.tools.games}</span>
        </button>
        <a className="xp-msn-tool" href={mail}>
          <Icon name="mail" size={32} />
          <span>{t.tools.email}</span>
        </a>
      </div>
      <p className="xp-msn-to">
        {t.to} <strong>{t.contact}</strong> &lt;{profile.email}&gt;
      </p>
      <div className="xp-msn-main">
        <div className="xp-msn-left">
          <div ref={history} className="xp-msn-history" role="log" aria-live="polite" tabIndex={0}>
            {lines.map((line) =>
              line.kind === "note" ? (
                <p key={line.id} className={cn("xp-msn-note", line.nudge && "is-nudge")}>
                  {line.text}
                </p>
              ) : (
                <div key={line.id} className={cn("xp-msn-line", line.from === "me" && "is-me")}>
                  <p className="xp-msn-from">
                    {line.from === "me" ? t.me : t.contact} {t.says}
                  </p>
                  <p className="xp-msn-text">
                    {withEmoticons(line.text)}
                    {line.link && " "}
                    {line.link?.app && (
                      <button type="button" className="xp-msn-link" onClick={() => open(line.link!.app!)}>
                        {line.link.label}
                      </button>
                    )}
                    {line.link?.href && (
                      <a className="xp-msn-link" href={line.link.href} target="_blank" rel="noreferrer">
                        {line.link.label}
                      </a>
                    )}
                  </p>
                </div>
              )
            )}
          </div>
          <div className="xp-msn-format">
            <span className="xp-msn-fmt is-scenery" aria-hidden="true" title={t.font}>
              <span className="xp-msn-fmt-font">A</span>
            </span>
            <div ref={pickerRef} className="xp-msn-picker-slot">
              <button
                type="button"
                className="xp-msn-fmt"
                aria-label={t.emoticons}
                title={t.emoticons}
                aria-expanded={picker}
                onClick={() => setPicker((p) => !p)}
              >
                <Emoticon face="smile" label="" />
                <span className="xp-msn-caret" aria-hidden="true" />
              </button>
              {picker && (
                <div className="xp-msn-picker" role="group" aria-label={t.emoticons}>
                  {PICKER.map((e) => (
                    <button key={e.code} type="button" title={e.code} onClick={() => insert(e.code)}>
                      <Emoticon face={e.face} label={e.code} />
                    </button>
                  ))}
                </div>
              )}
            </div>
            <button type="button" className="xp-msn-fmt" aria-label={t.nudge} title={t.nudge} onClick={nudge}>
              <svg viewBox="0 0 20 16" width={20} height={16} aria-hidden="true" focusable="false">
                <rect x={5} y={2.5} width={10} height={11} rx={1.2} fill="#fff" stroke="#2d5aa8" strokeWidth={1.1} />
                <rect x={5.6} y={3.1} width={8.8} height={2.4} fill="#3a78e0" />
                <path d="M1.5 4.5L3.2 8L1.5 11.5M18.5 4.5L16.8 8L18.5 11.5" fill="none" stroke="#e8731d" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
          <div className="xp-msn-compose">
            <textarea
              ref={field}
              className="xp-msn-input"
              aria-label={t.input}
              value={draft}
              maxLength={400}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                  event.preventDefault()
                  send()
                }
              }}
            />
            <button type="button" className="xp-button xp-msn-send" disabled={!draft.trim()} onClick={send}>
              {t.send}
            </button>
          </div>
        </div>
        <div className="xp-msn-pics" aria-hidden="true">
          <span className="xp-msn-frame is-big">
            <Icon name="avatarOwner" size={96} />
          </span>
          <span className="xp-msn-frame is-big">
            <Icon name="avatarGuest" size={96} />
          </span>
        </div>
      </div>
      <div className="xp-statusbar">
        <span aria-live="polite">{typing > 0 ? t.typing : lastAt ? t.lastAt(lastAt) : " "}</span>
      </div>
    </div>
  )
}
