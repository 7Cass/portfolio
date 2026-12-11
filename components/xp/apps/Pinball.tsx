"use client"

import { useEffect, useRef, useState } from "react"
import { copy } from "@/data/site"
import { Menu } from "../Menu"
import { isMuted } from "../sound"
import { useDesktop, type Win } from "../wm"
import { DMD_H, H, Pinball as Game, TW, TH, type Sound } from "./pinball/engine"
import { stamp, textWidth } from "./pinball/font"

const BEST = "xp-pinball-best"

/** O painel de pontos: uma matriz de 180 × 24 lâmpadas laranja. */
const COLS = 180
const ROWS = 24
const PITCH = TW / COLS

function paintDmd(lines: [string, string], scale: number) {
  const grid = new Uint8Array(COLS * ROWS)
  stamp(grid, COLS, lines[0], COLS / 2, 1)
  // A linha de baixo vai em dobro quando cabe.
  const big = textWidth(lines[1].toUpperCase(), 2) <= COLS - 4
  stamp(grid, COLS, lines[1], COLS / 2, big ? 9 : 12, big ? 2 : 1)

  const out = document.createElement("canvas")
  out.width = Math.round(TW * scale)
  out.height = Math.round(DMD_H * scale)
  const o = out.getContext("2d")!
  o.scale(scale, scale)
  o.fillStyle = "#140802"
  o.fillRect(0, 0, TW, DMD_H)
  const top = (DMD_H - ROWS * PITCH) / 2
  for (let pass = 0; pass < 2; pass++) {
    o.fillStyle = pass ? "#ff9424" : "rgba(255, 120, 30, 0.1)"
    o.beginPath()
    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) {
        if (grid[y * COLS + x] !== pass) continue
        const cx = x * PITCH + PITCH / 2
        const cy = top + y * PITCH + PITCH / 2
        const r = PITCH * (pass ? 0.48 : 0.34)
        o.moveTo(cx + r, cy)
        o.arc(cx, cy, r, 0, Math.PI * 2)
      }
    }
    o.fill()
  }
  return out
}

/** Sons sintetizados na hora: nada baixado, nada copiado. */
function makeSound() {
  let ctx: AudioContext | null = null
  return (kind: Sound) => {
    if (isMuted()) return
    try {
      ctx ??= new AudioContext()
      if (ctx.state === "suspended") void ctx.resume()
      const t = ctx.currentTime
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.connect(gain).connect(ctx.destination)
      const tone: Record<Sound, [OscillatorType, number, number, number]> = {
        bumper: ["square", 220, 110, 0.08],
        sling: ["square", 330, 160, 0.05],
        flipper: ["triangle", 90, 50, 0.04],
        target: ["triangle", 660, 440, 0.07],
        lane: ["sine", 880, 1320, 0.09],
        launch: ["sawtooth", 120, 480, 0.18],
        drain: ["sawtooth", 300, 60, 0.5],
        bonus: ["square", 523, 1046, 0.35],
      }
      const [type, f0, f1, len] = tone[kind]
      osc.type = type
      osc.frequency.setValueAtTime(f0, t)
      osc.frequency.exponentialRampToValueAtTime(f1, t + len)
      gain.gain.setValueAtTime(0.06, t)
      gain.gain.exponentialRampToValueAtTime(0.0001, t + len)
      osc.start(t)
      osc.stop(t + len + 0.02)
    } catch {
      // Sem áudio, o jogo segue mudo.
    }
  }
}

const LEFT = new Set(["KeyZ", "ArrowLeft", "ShiftLeft"])
const RIGHT = new Set(["KeyM", "Slash", "ArrowRight", "ShiftRight"])
const PLUNGE = new Set(["Space", "ArrowDown", "Enter"])

/** Teclas do jogo: flippers, mola, F2. */
function keyInput(g: Game, down: boolean, event: KeyboardEvent) {
  const code = event.code
  if (down && code === "F2") {
    event.preventDefault()
    g.newGame()
    return
  }
  if (LEFT.has(code)) g.flip(0, down)
  else if (RIGHT.has(code)) g.flip(1, down)
  else if (PLUNGE.has(code)) {
    if (!event.repeat) g.pull(down)
  } else return
  event.preventDefault()
}

/**
 * Deploy Pinball: a mesa própria (o 3D Pinball do XP é o `SpaceCadet.tsx`),
 * num canvas que se ajusta à janela. Funciona sem rede.
 *
 * Z / M (ou as setas, ou os Shifts) batem os flippers; Espaço segura a mola
 * e solta lança. No toque: metade esquerda e metade direita da mesa são os
 * flippers, a raia da direita é a mola. F2 começa outro jogo. Pausa sozinho
 * quando a janela perde o foco, como os jogos da época.
 */
export function Pinball({ win }: { win: Win }) {
  const { locale, focused, dispatch } = useDesktop()
  const t = copy[locale]
  const wrap = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const [g0] = useState(() => new Game(copy[locale].pinball, makeSound()))
  const game = useRef(g0)
  const [menu, setMenu] = useState(false)
  const active = focused === win.id && !win.min

  useEffect(() => {
    if (game.current) game.current.texts = t.pinball
  }, [t.pinball])

  useEffect(() => {
    const g = game.current
    g.paused = !active
    if (active) wrap.current?.focus({ preventScroll: true })
    else {
      g.flip(0, false)
      g.flip(1, false)
    }
  }, [active])

  // O laço: mede a caixa, pinta a mesa uma vez por tamanho, desenha a cada quadro.
  useEffect(() => {
    const g = game.current
    try {
      g.best = Number(localStorage.getItem(BEST)) || 0
    } catch {
      // Sem storage, sem recorde.
    }
    const node = canvas.current!
    const box = wrap.current!
    const ctx = node.getContext("2d")!
    let scale = 1
    let table: HTMLCanvasElement | null = null
    let dmdKey = ""
    let dmd: HTMLCanvasElement | null = null
    let raf = 0
    let last = performance.now()
    let savedBest = g.best

    const fit = () => {
      const w = box.clientWidth
      const h = box.clientHeight
      const css = Math.max(0.2, Math.min(w / TW, h / H))
      const dpr = window.devicePixelRatio || 1
      scale = css * dpr
      node.style.width = `${Math.round(TW * css)}px`
      node.style.height = `${Math.round(H * css)}px`
      node.width = Math.round(TW * scale)
      node.height = Math.round(H * scale)
      table = document.createElement("canvas")
      table.width = Math.round(TW * scale)
      table.height = Math.round(TH * scale)
      const tc = table.getContext("2d")!
      tc.scale(scale, scale)
      Game.paintTable(tc)
      dmdKey = ""
    }
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(box)

    const frame = (now: number) => {
      g.update((now - last) / 1000)
      last = now
      if (g.best > savedBest) {
        savedBest = g.best
        try {
          localStorage.setItem(BEST, String(g.best))
        } catch {
          // Fica só nesta visita.
        }
      }
      const lines = g.dmdLines()
      const key = lines.join("|") + scale
      if (key !== dmdKey) {
        dmdKey = key
        dmd = paintDmd(lines, scale)
      }
      ctx.setTransform(scale, 0, 0, scale, 0, 0)
      ctx.clearRect(0, 0, TW, H)
      g.render(ctx, table!, (c) => dmd && c.drawImage(dmd, 0, 0, TW, DMD_H))
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    return () => {
      cancelAnimationFrame(raf)
      observer.disconnect()
    }
  }, [])

  // O teclado vale para a janela inteira (clicar no título não pode tirar
  // os flippers da mão), menos dentro do menu "Jogo".
  useEffect(() => {
    if (!active) return
    const handle = (down: boolean) => (event: KeyboardEvent) => {
      const target = event.target as HTMLElement
      const mine = wrap.current?.closest(".xp-window")
      if (target !== document.body && !mine?.contains(target)) return
      if (target.closest(".xp-menu, .xp-menubar, .xp-controls")) return
      keyInput(game.current, down, event)
    }
    const onDown = handle(true)
    const onUp = handle(false)
    window.addEventListener("keydown", onDown)
    window.addEventListener("keyup", onUp)
    return () => {
      window.removeEventListener("keydown", onDown)
      window.removeEventListener("keyup", onUp)
    }
  }, [active])

  // Toque e mouse: metade esquerda, metade direita; a raia é a mola.
  const pointers = useRef(new Map<number, "l" | "r" | "p">())
  const onDown = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const g = game.current
    const r = event.currentTarget.getBoundingClientRect()
    const fx = (event.clientX - r.left) / r.width
    event.currentTarget.setPointerCapture(event.pointerId)
    if (g.mode !== "play") {
      g.pull(true)
      return
    }
    const part = fx > 0.88 ? "p" : fx < 0.5 ? "l" : "r"
    pointers.current.set(event.pointerId, part)
    if (part === "p") g.pull(true)
    else g.flip(part === "l" ? 0 : 1, true)
  }
  const onUp = (event: React.PointerEvent) => {
    const g = game.current
    const part = pointers.current.get(event.pointerId)
    pointers.current.delete(event.pointerId)
    if (part === "p") g.pull(false)
    else if (part) g.flip(part === "l" ? 0 : 1, false)
  }

  const p = t.pinball
  return (
    <div className="xp-pinball">
      <div className="xp-menubar xp-menubar-live">
        <button
          type="button"
          className="xp-menubar-item"
          aria-haspopup="menu"
          aria-expanded={menu}
          onClick={() => setMenu((m) => !m)}
        >
          <u>{p.game[0]}</u>
          {p.game.slice(1)}
        </button>
        {menu && (
          <Menu
            items={[
              { label: p.newGame, hint: "F2", onSelect: () => game.current.newGame() },
              "-",
              { label: p.exit, onSelect: () => dispatch({ type: "close", id: win.id }) },
            ]}
            style={{ left: 0, top: "100%" }}
            onClose={(refocus) => {
              setMenu(false)
              if (!refocus) wrap.current?.focus({ preventScroll: true })
            }}
          />
        )}
      </div>
      <div
        ref={wrap}
        className="xp-pinball-stage"
        tabIndex={0}
        role="application"
        aria-label={`${t.apps.deploy}. ${p.keys}`}
        onBlur={() => {
          game.current?.flip(0, false)
          game.current?.flip(1, false)
        }}
      >
        <canvas
          ref={canvas}
          onPointerDown={onDown}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          onContextMenu={(event) => event.preventDefault()}
        />
      </div>
    </div>
  )
}
