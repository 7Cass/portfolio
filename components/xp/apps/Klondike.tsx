"use client"

import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { copy } from "@/data/site"
import { cn } from "@/lib/utils"
import { useDesktop, type Win } from "../wm"
import { GameMenuBar } from "./chrome"
import { CARD_H, CARD_W, CardArt } from "./klondike/cards"
import {
  autoStep,
  autoUp,
  canPlace,
  deal,
  drawCards,
  move,
  picked,
  rank,
  suit,
  timeBonus,
  timePenalty,
  won,
  type Card,
  type Draw,
  type From,
  type State,
  type To,
} from "./klondike/engine"

const DRAW_KEY = "xp-klondike-draw"

interface Spot {
  x: number
  y: number
  z: number
  up: boolean
  /** De onde a carta sai se for pega (nula: não dá para pegar). */
  from: From | null
}

interface Drag {
  from: From
  cards: Card[]
  x0: number
  y0: number
  dx: number
  dy: number
  moved: boolean
  pointer: number
}

interface Fly {
  dx: number
  dy: number
  r: number
  delay: number
}

/** A mesa em pixels: tamanho da carta, colunas, leques. */
function layout(w: number, h: number) {
  const gap = Math.max(4, Math.round(w * 0.014))
  const cw = Math.max(36, Math.min(86, Math.floor((w - gap * 8) / 7)))
  const ch = Math.round((cw * CARD_H) / CARD_W)
  const col = (i: number) => gap + i * (cw + gap)
  const top = gap
  const tableauY = top + ch + gap * 2
  return { gap, cw, ch, col, top, tableauY, h }
}

function positions(s: State, L: ReturnType<typeof layout>) {
  const spots = new Map<Card, Spot>()
  s.stock.forEach((c, i) => spots.set(c, { x: L.col(0) + Math.min(i, 2) * 0, y: L.top, z: i, up: false, from: null }))
  const shown = Math.min(s.waste.length, s.draw === 3 ? Math.max(1, s.fan) : 1)
  const step = Math.round(L.cw * 0.24)
  s.waste.forEach((c, i) => {
    const k = i - (s.waste.length - shown)
    spots.set(c, {
      x: L.col(1) + Math.max(0, k) * step,
      y: L.top,
      z: 100 + i,
      up: true,
      from: i === s.waste.length - 1 ? { pile: "waste" } : null,
    })
  })
  s.foundations.forEach((f, index) =>
    f.forEach((c, i) =>
      spots.set(c, { x: L.col(3 + index), y: L.top, z: 200 + i, up: true, from: i === f.length - 1 ? { pile: "foundation", index } : null })
    )
  )
  const room = L.h - L.tableauY - L.gap
  s.tableau.forEach((colm, index) => {
    let down = Math.max(3, Math.round(L.ch * 0.1))
    let up = Math.round(L.ch * 0.27)
    const need = colm.down * down + Math.max(0, colm.cards.length - colm.down - 1) * up + L.ch
    if (need > room && need > L.ch) {
      const k = Math.max(0.25, (room - L.ch) / (need - L.ch))
      down *= k
      up *= k
    }
    let y = L.tableauY
    colm.cards.forEach((c, i) => {
      const faceUp = i >= colm.down
      spots.set(c, { x: L.col(index), y, z: 300 + i, up: faceUp, from: faceUp ? { pile: "tableau", index, at: i } : null })
      y += faceUp ? up : down
    })
  })
  return spots
}

/**
 * Klondike: a paciência clássica, com baralho do JP XP.
 *
 * Arrastar leva a carta (ou a sequência) para onde ela cabe; dois cliques
 * sobem a carta para a fundação; clique direito na mesa sobe tudo o que der;
 * clicar no monte vira 1 ou 3. Desfazer volta uma jogada por vez.
 */
export function Klondike({ win }: { win: Win }) {
  const { locale, dispatch, focused } = useDesktop()
  const t = copy[locale].klondike
  const [draw, setDraw] = useState<Draw>(1)
  const [game, setGame] = useState<State>(() => deal(1, () => 0.5))
  const [history, setHistory] = useState<State[]>([])
  const [started, setStarted] = useState(0)
  const [now, setNow] = useState(0)
  const [size, setSize] = useState({ w: 600, h: 400 })
  const [drag, setDrag] = useState<Drag | null>(null)
  const [fly, setFly] = useState<Fly[] | null>(null)
  const [ready, setReady] = useState(false)
  const board = useRef<HTMLDivElement>(null)
  const auto = useRef(0)
  const active = focused === win.id && !win.min

  // O baralho só é embaralhado no navegador (o servidor não pode sortear: a hidratação discordaria).
  useEffect(() => {
    const saved = (() => {
      try {
        return localStorage.getItem(DRAW_KEY) === "3" ? 3 : 1
      } catch {
        return 1
      }
    })() as Draw
    setDraw(saved)
    setGame(deal(saved))
    setReady(true)
  }, [])

  useLayoutEffect(() => {
    const node = board.current
    if (!node) return
    const fit = () => setSize({ w: node.clientWidth, h: node.clientHeight })
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  const playing = started > 0 && !fly
  useEffect(() => {
    if (!playing) return
    const id = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(id)
  }, [playing])

  useEffect(() => () => window.clearTimeout(auto.current), [])

  const elapsed = started ? Math.max(0, Math.floor((now - started) / 1000)) : 0

  const newDeal = (mode: Draw = draw) => {
    window.clearTimeout(auto.current)
    setDraw(mode)
    setGame(deal(mode))
    setHistory([])
    setStarted(0)
    setNow(0)
    setFly(null)
  }

  const celebrate = () => {
    const at = Date.now()
    setNow(at)
    const out: Fly[] = []
    for (let i = 0; i < 52; i++) {
      const angle = Math.random() * Math.PI * 2
      const dist = 400 + Math.random() * 500
      out.push({ dx: Math.cos(angle) * dist, dy: Math.sin(angle) * dist - 120, r: (Math.random() - 0.5) * 720, delay: (i % 13) * 0.08 + Math.floor(i / 13) * 0.03 })
    }
    setFly(out)
  }

  const apply = (next: State | null, from: State = game) => {
    if (!next) return false
    setHistory((h) => [...h.slice(-199), from])
    setGame(next)
    if (!started) {
      const at = Date.now()
      setStarted(at)
      setNow(at)
    }
    if (won(next)) celebrate()
    return true
  }

  const undo = () => {
    if (!history.length || fly) return
    window.clearTimeout(auto.current)
    setGame(history[history.length - 1])
    setHistory((h) => h.slice(0, -1))
  }

  /** Clique direito: sobe para a fundação o que der, uma carta de cada vez. */
  const autoplay = () => {
    window.clearTimeout(auto.current)
    let current = game
    const stepOnce = () => {
      const next = autoStep(current)
      if (!next) return
      apply(next, current)
      current = next
      if (!won(next)) auto.current = window.setTimeout(stepOnce, 90)
    }
    stepOnce()
  }

  // Teclado com a janela na frente: F2 distribui, Ctrl+Z desfaz.
  useEffect(() => {
    if (!active) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "F2") {
        event.preventDefault()
        newDeal()
      } else if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "z") {
        event.preventDefault()
        undo()
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  })

  const L = layout(size.w, size.h)
  const spots = positions(game, L)
  const dragging = new Set(drag?.moved ? drag.cards : [])

  const onCardDown = (event: React.PointerEvent, card: Card) => {
    if (event.button !== 0 || fly) return
    const spot = spots.get(card)
    if (!spot?.from) return
    const cards = picked(game, spot.from)
    if (!cards.length) return
    board.current?.setPointerCapture(event.pointerId)
    setDrag({ from: spot.from, cards, x0: event.clientX, y0: event.clientY, dx: 0, dy: 0, moved: false, pointer: event.pointerId })
  }

  const onMove = (event: React.PointerEvent) => {
    if (!drag || event.pointerId !== drag.pointer) return
    const dx = event.clientX - drag.x0
    const dy = event.clientY - drag.y0
    setDrag({ ...drag, dx, dy, moved: drag.moved || Math.hypot(dx, dy) > 4 })
  }

  const onUp = (event: React.PointerEvent) => {
    if (!drag || event.pointerId !== drag.pointer) return
    setDrag(null)
    if (!drag.moved) return
    const first = spots.get(drag.cards[0])!
    const x = first.x + drag.dx
    const y = first.y + drag.dy
    const overlap = (rx: number, ry: number, rw: number, rh: number) =>
      Math.max(0, Math.min(x + L.cw, rx + rw) - Math.max(x, rx)) * Math.max(0, Math.min(y + L.ch, ry + rh) - Math.max(y, ry))
    const targets: { to: To; area: number }[] = []
    for (let i = 0; i < 4; i++) targets.push({ to: { pile: "foundation", index: i }, area: overlap(L.col(3 + i), L.top, L.cw, L.ch) })
    game.tableau.forEach((colm, i) => {
      const last = colm.cards[colm.cards.length - 1]
      const at = last !== undefined && !drag.cards.includes(last) ? spots.get(last)! : { x: L.col(i), y: L.tableauY }
      targets.push({ to: { pile: "tableau", index: i }, area: overlap(at.x, at.y, L.cw, L.ch) })
    })
    targets.sort((a, b) => b.area - a.area)
    for (const target of targets) {
      if (target.area <= 0) break
      if (!canPlace(game, drag.cards, target.to)) continue
      if (apply(move(game, drag.from, target.to))) return
    }
  }

  const cardLabel = (c: Card) => `${t.ranks[rank(c) - 1]} ${t.of} ${t.suits[suit(c)]}`
  const penalty = timePenalty(elapsed)
  const score = Math.max(0, game.score - penalty) + (fly ? timeBonus(elapsed) : 0)
  const flying = fly ? game.foundations.flat() : []

  return (
    <div className="xp-kl-wrap">
      <GameMenuBar
        label={t.game}
        onFocusBack={() => board.current?.focus({ preventScroll: true })}
        items={[
          { label: t.deal, hint: "F2", onSelect: () => newDeal() },
          { label: t.undo, hint: "Ctrl+Z", disabled: !history.length || !!fly, onSelect: undo },
          "-",
          { label: t.draw1, checked: draw === 1, onSelect: () => { save(1); newDeal(1) } },
          { label: t.draw3, checked: draw === 3, onSelect: () => { save(3); newDeal(3) } },
          "-",
          { label: t.exit, onSelect: () => dispatch({ type: "close", id: win.id }) },
        ]}
      />
      <div
        ref={board}
        className={cn("xp-kl", drag?.moved && "is-dragging")}
        tabIndex={-1}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={() => setDrag(null)}
        onContextMenu={(event) => {
          event.preventDefault()
          if (!fly) autoplay()
        }}
      >
        {/* As casas vazias, atrás das cartas. */}
        <button
          type="button"
          className="xp-kl-slot is-stock"
          style={{ left: L.col(0), top: L.top, width: L.cw, height: L.ch }}
          aria-label={`${t.stock}: ${game.stock.length ? `${game.stock.length} ${t.cards}` : t.empty}`}
          onClick={() => !fly && apply(drawCards(game))}
        >
          {!game.stock.length && game.waste.length > 0 && (
            <svg viewBox="0 0 24 24" width="45%" height="45%" aria-hidden="true" focusable="false">
              <path d="M18.5 12A6.5 6.5 0 1 1 15.6 6.6" fill="none" stroke="#bfe8c8" strokeWidth={2.6} strokeLinecap="round" />
              <path d="M14.4 2.8L16.4 7L12 8" fill="none" stroke="#bfe8c8" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
        </button>
        {[0, 1, 2, 3].map((i) => (
          <div key={`f${i}`} className="xp-kl-slot is-foundation" style={{ left: L.col(3 + i), top: L.top, width: L.cw, height: L.ch }} aria-hidden="true">
            A
          </div>
        ))}
        {game.tableau.map((_, i) => (
          <div key={`t${i}`} className="xp-kl-slot" style={{ left: L.col(i), top: L.tableauY, width: L.cw, height: L.ch }} aria-hidden="true" />
        ))}

        {ready &&
          [...spots.entries()].map(([card, spot]) => {
            const lifted = dragging.has(card)
            const isStock = !spot.up && game.stock.includes(card)
            const f = fly && flying.includes(card) ? fly[flying.indexOf(card)] : null
            return (
              <button
                key={card}
                type="button"
                tabIndex={spot.from || (isStock && card === game.stock[game.stock.length - 1]) ? 0 : -1}
                className={cn("xp-kl-card", lifted && "is-lifted", f && "is-flying")}
                aria-label={spot.up ? cardLabel(card) : isStock ? t.stock : undefined}
                aria-hidden={!spot.up && !isStock ? true : undefined}
                style={
                  {
                    left: spot.x,
                    top: spot.y,
                    width: L.cw,
                    height: L.ch,
                    zIndex: lifted ? 1000 + spot.z : spot.z,
                    transform: lifted && drag ? `translate(${drag.dx}px, ${drag.dy}px)` : undefined,
                    "--fx": f ? `${f.dx}px` : undefined,
                    "--fy": f ? `${f.dy}px` : undefined,
                    "--fr": f ? `${f.r}deg` : undefined,
                    animationDelay: f ? `${f.delay}s` : undefined,
                  } as React.CSSProperties
                }
                onPointerDown={(event) => onCardDown(event, card)}
                onClick={(event) => {
                  if (fly) return
                  if (isStock) apply(drawCards(game))
                  else if (event.detail === 0 && spot.from) apply(autoUp(game, spot.from))
                }}
                onDoubleClick={() => spot.from && !fly && apply(autoUp(game, spot.from))}
              >
                <CardArt card={card} up={spot.up} />
              </button>
            )
          })}

        {fly && (
          <div className="xp-kl-won" role="status">
            <p>{t.won}</p>
            <button type="button" className="xp-button" onClick={() => newDeal()}>
              {t.again}
            </button>
          </div>
        )}
      </div>
      <div className="xp-statusbar">
        <span />
        <span>
          {t.score}: {score}&nbsp;&nbsp;&nbsp;{t.time}: {elapsed}
        </span>
      </div>
    </div>
  )

  function save(mode: Draw) {
    try {
      localStorage.setItem(DRAW_KEY, String(mode))
    } catch {
      // Vale só para esta visita.
    }
  }
}
