"use client"

import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { copy } from "@/data/site"
import { cn } from "@/lib/utils"
import { useDesktop, type Win } from "../wm"
import { LEVELS, mark, newBoard, remaining, reveal, seconds, type Board, type Level } from "./bughunt/engine"
import { GameMenuBar } from "./chrome"

const LEVEL_KEY = "xp-bughunt-level"
const BEST_KEY = "xp-bughunt-best"
const MARKS_KEY = "xp-bughunt-marks"
/** Toque longo: marca em vez de abrir. */
const LONG_PRESS = 420

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function save(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Vale só para esta visita.
  }
}

/** O bug do tabuleiro: um besourinho, cores chapadas (são até 99 na tela). */
function BugArt() {
  return (
    <svg viewBox="0 0 16 16" width={16} height={16} aria-hidden="true" focusable="false">
      <g stroke="#1f2228" strokeWidth={1.1} strokeLinecap="round">
        <path d="M4.5 7L2 5.5M4.3 9.5H1.6M4.6 12L2.4 13.8M11.5 7L14 5.5M11.7 9.5H14.4M11.4 12L13.6 13.8M6.6 3.2L5.2 1.4M9.4 3.2L10.8 1.4" />
      </g>
      <circle cx={8} cy={4.2} r={2.2} fill="#2b2e35" />
      <ellipse cx={8} cy={9.6} rx={4} ry={4.9} fill="#3f9e1c" stroke="#0f3d06" strokeWidth={0.9} />
      <path d="M8 5.2V14.4" stroke="#0f3d06" strokeWidth={0.8} />
      <ellipse cx={6.3} cy={7.6} rx={1.2} ry={0.8} fill="#fff" opacity={0.6} />
    </svg>
  )
}

/** A marca de certeza: o breakpoint de editor, bolinha vermelha. */
function Breakpoint({ wrong }: { wrong?: boolean }) {
  return (
    <svg viewBox="0 0 16 16" width={16} height={16} aria-hidden="true" focusable="false">
      <circle cx={8} cy={8} r={5.6} fill="#d91e18" stroke="#7a0a06" strokeWidth={1} />
      <ellipse cx={6.4} cy={6} rx={2.2} ry={1.4} fill="#fff" opacity={0.55} />
      {wrong && <path d="M2.5 2.5L13.5 13.5M13.5 2.5L2.5 13.5" stroke="#111" strokeWidth={1.6} strokeLinecap="round" />}
    </svg>
  )
}

/** O botão do meio: recomeça; o desenho diz como vai o jogo. */
function StatusGlyph({ status }: { status: Board["status"] }) {
  if (status === "won")
    return <path d="M10 2.5L12.4 7.4L17.8 8.1L13.9 11.8L14.9 17.2L10 14.6L5.1 17.2L6.1 11.8L2.2 8.1L7.6 7.4Z" fill="#fff" />
  if (status === "lost") return <path d="M5.5 5.5L14.5 14.5M14.5 5.5L5.5 14.5" stroke="#fff" strokeWidth={3} strokeLinecap="round" />
  return (
    <g fill="none" stroke="#fff" strokeWidth={2.6} strokeLinecap="round">
      <path d="M15 10A5 5 0 1 1 12.6 5.7" />
      <path d="M12 2.6L13.4 6.2L9.8 7" strokeLinejoin="round" />
    </g>
  )
}

/** O relógio do jogo (fora do componente: só os cliques chamam). */
const clock = () => Date.now()

const pad = (n: number) => String(Math.max(-99, Math.min(999, n))).padStart(3, "0")

/**
 * Caça-Bugs: o campo minado do JP XP, com cara própria. Os bugs se escondem
 * no código; o breakpoint marca onde você tem certeza.
 *
 * Mouse: clique abre, clique direito marca, clique num número já aberto abre
 * a vizinhança (se as marcas batem). Toque: toque abre, toque longo marca.
 * Teclado: setas andam, Enter/Espaço abre, M marca, F2 recomeça.
 */
export function BugHunt({ win }: { win: Win }) {
  const { locale, dispatch, focused } = useDesktop()
  const t = copy[locale].bughunt
  const [level, setLevel] = useState<Level>("easy")
  const [board, setBoard] = useState<Board>(() => newBoard("easy"))
  const [question, setQuestion] = useState(true)
  const [best, setBest] = useState<Partial<Record<Level, number>>>({})
  const [now, setNow] = useState(0)
  const [cursor, setCursor] = useState(0)
  const root = useRef<HTMLDivElement>(null)
  const grid = useRef<HTMLDivElement>(null)
  const press = useRef<{ timer: number; done: boolean } | null>(null)
  const active = focused === win.id && !win.min

  // O que ficou guardado: nível, marcas, recordes. (O localStorage não existe no servidor.)
  useEffect(() => {
    const saved = load<Level>(LEVEL_KEY, "medium")
    const lvl = saved in LEVELS ? saved : "medium"
    // eslint-disable-next-line react-hooks/set-state-in-effect -- só o navegador sabe o que ficou guardado
    setLevel(lvl)
    setBoard(newBoard(lvl))
    setQuestion(load(MARKS_KEY, true))
    setBest(load(BEST_KEY, {}))
  }, [])

  // O relógio anda enquanto o jogo roda.
  useEffect(() => {
    if (board.status !== "playing") return
    const id = window.setInterval(() => setNow(Date.now()), 250)
    return () => window.clearInterval(id)
  }, [board.status])

  // A janela muda de tamanho com o tabuleiro, como no jogo de sempre.
  useLayoutEffect(() => {
    const node = root.current
    const panel = node?.firstElementChild as HTMLElement | null
    const frame = node?.closest<HTMLElement>(".xp-window")
    if (!node || !panel || !frame || win.max || window.innerWidth <= 640) return
    const css = getComputedStyle(node)
    const padX = parseFloat(css.paddingLeft) + parseFloat(css.paddingRight)
    const padY = parseFloat(css.paddingTop) + parseFloat(css.paddingBottom)
    const w = frame.offsetWidth - node.clientWidth + panel.offsetWidth + padX
    const h = frame.offsetHeight - node.clientHeight + panel.offsetHeight + padY
    if (w !== frame.offsetWidth || h !== frame.offsetHeight) dispatch({ type: "resize", id: win.id, w, h })
  }, [board.cols, board.rows, dispatch, win.id, win.max])

  const restart = (lvl: Level = level) => {
    setLevel(lvl)
    setBoard(newBoard(lvl))
    setCursor(0)
    save(LEVEL_KEY, lvl)
  }

  // F2 recomeça, com a janela na frente.
  useEffect(() => {
    if (!active) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "F2") {
        event.preventDefault()
        restart()
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  })

  const open = (i: number) => {
    const at = clock()
    const next = reveal(board, i, at)
    if (next === board) return
    setBoard(next)
    setNow(at)
    if (next.status === "won") {
      const time = seconds(next, at)
      if (!best[next.level] || time < best[next.level]!) {
        const record = { ...best, [next.level]: time }
        setBest(record)
        save(BEST_KEY, record)
      }
    }
  }

  const flag = (i: number) => setBoard((b) => mark(b, i, question))

  const focusCell = (i: number) => {
    setCursor(i)
    grid.current?.querySelector<HTMLElement>(`[data-cell="${i}"]`)?.focus()
  }

  const onKeyDown = (event: React.KeyboardEvent, i: number) => {
    const { cols, rows } = board
    const x = i % cols
    const y = Math.floor(i / cols)
    const go: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }
    if (go[event.key]) {
      event.preventDefault()
      const [dx, dy] = go[event.key]
      const nx = Math.min(cols - 1, Math.max(0, x + dx))
      const ny = Math.min(rows - 1, Math.max(0, y + dy))
      focusCell(ny * cols + nx)
    } else if (event.key === "m" || event.key === "M") {
      event.preventDefault()
      flag(i)
    }
  }

  const time = seconds(board, now || board.startedAt)
  const over = board.status === "won" || board.status === "lost"
  const levels: Level[] = ["easy", "medium", "hard"]

  return (
    <div className="xp-bh-wrap">
      <GameMenuBar
        label={t.game}
        onFocusBack={() => focusCell(cursor)}
        items={[
          { label: t.newGame, hint: "F2", onSelect: () => restart() },
          "-",
          ...levels.map((l) => ({ label: t[l], checked: level === l, onSelect: () => restart(l) })),
          "-",
          {
            label: t.marks,
            checked: question,
            onSelect: () => {
              setQuestion(!question)
              save(MARKS_KEY, !question)
            },
          },
          "-",
          { label: t.exit, onSelect: () => dispatch({ type: "close", id: win.id }) },
        ]}
      />
      <div ref={root} className="xp-bh" style={{ "--bh-cols": board.cols } as React.CSSProperties}>
        <div className="xp-bh-panel">
          <div className="xp-bh-head">
            <span className="xp-bh-count" title={t.left} aria-label={`${t.left}: ${remaining(board)}`}>
              <BugArt />
              {pad(remaining(board))}
            </span>
            <button
              type="button"
              className={cn("xp-bh-reset", `is-${board.status}`)}
              aria-label={t.reset}
              title={t.reset}
              onClick={() => restart()}
            >
              <svg viewBox="0 0 20 20" width={20} height={20} aria-hidden="true" focusable="false">
                <StatusGlyph status={board.status} />
              </svg>
            </button>
            <span className="xp-bh-count" title={t.time} aria-label={`${t.time}: ${time}`}>
              <svg viewBox="0 0 16 16" width={16} height={16} aria-hidden="true" focusable="false">
                <circle cx={8} cy={8} r={6.2} fill="#fff" stroke="#1d3a6c" strokeWidth={1.4} />
                <path d="M8 4.2V8L10.6 9.6" fill="none" stroke="#1d3a6c" strokeWidth={1.4} strokeLinecap="round" />
              </svg>
              {pad(time)}
            </span>
          </div>
          <div
            ref={grid}
            className={cn("xp-bh-grid", over && "is-over")}
            role="grid"
            aria-label={t.board}
            style={{ gridTemplateColumns: `repeat(${board.cols}, var(--bh-cell))` }}
            onContextMenu={(event) => event.preventDefault()}
          >
            {board.cells.map((c, i) => {
              const wrong = board.status === "lost" && c.mark === 1 && !c.bug
              const state = c.open ? (c.bug ? t.bug : c.near ? String(c.near) : t.empty) : c.mark === 1 ? t.marked : c.mark === 2 ? t.question : t.closed
              return (
                <button
                  key={i}
                  type="button"
                  data-cell={i}
                  tabIndex={i === cursor ? 0 : -1}
                  className={cn("xp-bh-cell", c.open && "is-open", i === board.boom && "is-boom", c.open && c.near && !c.bug && `n${c.near}`)}
                  aria-label={t.cell(Math.floor(i / board.cols) + 1, (i % board.cols) + 1, state)}
                  onFocus={() => setCursor(i)}
                  onKeyDown={(event) => onKeyDown(event, i)}
                  onPointerDown={(event) => {
                    if (event.pointerType !== "touch") return
                    const timer = window.setTimeout(() => {
                      if (press.current) press.current.done = true
                      flag(i)
                      navigator.vibrate?.(15)
                    }, LONG_PRESS)
                    press.current = { timer, done: false }
                  }}
                  onPointerUp={() => press.current && window.clearTimeout(press.current.timer)}
                  onPointerCancel={() => press.current && window.clearTimeout(press.current.timer)}
                  onPointerLeave={() => press.current && window.clearTimeout(press.current.timer)}
                  onClick={() => {
                    if (press.current?.done) {
                      press.current = null
                      return
                    }
                    press.current = null
                    open(i)
                  }}
                  onContextMenu={(event) => {
                    event.preventDefault()
                    if (event.nativeEvent instanceof PointerEvent && event.nativeEvent.pointerType === "touch") return
                    flag(i)
                  }}
                >
                  {c.open ? (
                    c.bug ? (
                      <BugArt />
                    ) : c.near ? (
                      c.near
                    ) : null
                  ) : c.mark === 1 ? (
                    <Breakpoint wrong={wrong} />
                  ) : c.mark === 2 ? (
                    "?"
                  ) : null}
                </button>
              )
            })}
          </div>
        </div>
      </div>
      <div className="xp-statusbar">
        <span>{best[level] ? `${t.best}: ${best[level]} s` : " "}</span>
      </div>
    </div>
  )
}
