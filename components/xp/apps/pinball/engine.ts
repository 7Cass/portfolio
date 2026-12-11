/**
 * O motor do Pinball: física, regras e desenho, sem React.
 *
 * Mesa própria (não é cópia de nenhuma mesa da época): quatro pistas no alto
 * (S H I P), três bumpers, dois estilingues, um banco de três alvos que caem
 * à esquerda, a raia do lançador à direita e o arco que devolve a bola.
 *
 * Física em passos fixos de 1/480 s. A bola é um círculo; paredes são
 * segmentos (o arco é uma poligonal) e círculos; os flippers são cápsulas
 * que giram e empurram com a velocidade do ponto de contato — é isso que dá
 * o "tapa" que manda a bola para cima.
 *
 * Coordenadas da mesa: 360 × 600, com o painel de pontos (48) em cima.
 */

export const TW = 360
export const TH = 600
export const DMD_H = 48
export const H = TH + DMD_H

export interface Texts {
  start: string
  ball: string
  over: string
  best: string
  paused: string
  drain: string
  saved: string
  lanes: string
  targets: string
  extra: string
  keys: string
}

export type Sound = "bumper" | "sling" | "flipper" | "target" | "lane" | "launch" | "drain" | "bonus"

type Seg = { ax: number; ay: number; bx: number; by: number; e: number; kick?: number; oneWay?: boolean; target?: number; sling?: number }
type Circ = { x: number; y: number; r: number; e: number; bumper?: number }

const R = 7
const GRAVITY = 1080
const STEP = 1 / 480
const MAX_V = 2300
const BALL_SAVE = 8
const LANE_X = 337
const PLUNGER_Y = 566

// --- Mesa -------------------------------------------------------------------

const CX = 182
const CY = 172
const RX = 168
const RY = 150

function arc(a0: number, a1: number, n: number) {
  const pts: [number, number][] = []
  for (let i = 0; i <= n; i++) {
    const a = a0 + ((a1 - a0) * i) / n
    pts.push([CX + RX * Math.cos(a), CY + RY * Math.sin(a)])
  }
  return pts
}

const OUTER: [number, number][] = [[14, 640], [14, CY], ...arc(Math.PI, Math.PI * 2, 40).slice(1), [350, 640]]

const mirror = (x: number) => 338 - x

const WALLS: Seg[] = []
const poly = (pts: [number, number][], e = 0.42, extra: Partial<Seg> = {}) => {
  for (let i = 0; i < pts.length - 1; i++) {
    WALLS.push({ ax: pts[i][0], ay: pts[i][1], bx: pts[i + 1][0], by: pts[i + 1][1], e, ...extra })
  }
}
poly(OUTER, 0.4)
// Raia do lançador e a porteira que só deixa sair.
poly([[324, 640], [324, 208]], 0.3)
WALLS.push({ ax: 324, ay: 208, bx: 350, by: 184, e: 0.3, oneWay: true })
// Postes das pistas do alto.
const LANE_POSTS = [102, 140, 178, 216, 254]
for (const x of LANE_POSTS) poly([[x, 64], [x, 92]], 0.3)
const LANES = [121, 159, 197, 235]
// Guias das pistas de dentro e de fora.
// A ponta da guia continua a linha de cima do flipper em repouso: a bola
// desce da pista para o flipper sem degrau (com degrau, ela empaca).
const GUIDE_L: [number, number][] = [[40, 400], [40, 470], [98, 500]]
poly(GUIDE_L, 0.3)
poly(GUIDE_L.map(([x, y]) => [mirror(x), y] as [number, number]), 0.3)
// Estilingues: o lado comprido chuta.
const SLING_L: [number, number][] = [[66, 414], [66, 460], [96, 481]]
const SLING_R = SLING_L.map(([x, y]) => [mirror(x), y] as [number, number])
for (const [side, s] of [SLING_L, SLING_R].entries()) {
  poly([s[0], s[1]], 0.35)
  poly([s[1], s[2]], 0.35)
  WALLS.push({ ax: s[0][0], ay: s[0][1], bx: s[2][0], by: s[2][1], e: 0.5, kick: 380, sling: side })
}
// Alvos que caem, contra a parede esquerda.
const TARGETS = [
  [258, 284],
  [290, 316],
  [322, 348],
] as const
TARGETS.forEach(([y0, y1], i) => WALLS.push({ ax: 22, ay: y0, bx: 22, by: y1, e: 0.3, target: i }))

const BUMPERS: Circ[] = [
  { x: 132, y: 172, r: 19, e: 0.5, bumper: 0 },
  { x: 214, y: 172, r: 19, e: 0.5, bumper: 1 },
  { x: 173, y: 232, r: 19, e: 0.5, bumper: 2 },
]
const POSTS: Circ[] = [
  ...LANE_POSTS.flatMap((x) => [
    { x, y: 64, r: 3, e: 0.3 },
    { x, y: 92, r: 3, e: 0.3 },
  ]),
]

// --- Flippers ---------------------------------------------------------------

const FLIP_LEN = 54
const FLIP_R0 = 9
const FLIP_R1 = 5
const FLIP_REST = 0.52
const FLIP_UP = -0.5
const FLIP_W_UP = 26
const FLIP_W_DOWN = 14

interface Flipper {
  px: number
  py: number
  side: 1 | -1
  a: number
  w: number
  on: boolean
}

const flipperDir = (f: Flipper) => {
  const a = f.side === 1 ? f.a : Math.PI - f.a
  return [Math.cos(a), Math.sin(a)] as const
}

// --- Jogo -------------------------------------------------------------------

type Mode = "attract" | "play" | "over"

export class Pinball {
  mode: Mode = "attract"
  paused = false
  score = 0
  best = 0
  ball = 1
  balls = 3
  mult = 1
  x = LANE_X
  y = PLUNGER_Y
  vx = 0
  vy = 0
  inPlay = false
  charge = 0
  pulling = false
  lanes = [false, false, false, false]
  targets = [false, false, false]
  targetsReset = 0
  bumperFlash = [0, 0, 0]
  slingFlash = [0, 0]
  saveUntil = 0
  t = 0
  still = 0
  extraAt = 75_000
  message: { text: string; until: number } | null = null
  flippers: Flipper[] = [
    { px: 104, py: 514, side: 1, a: FLIP_REST, w: 0, on: false },
    { px: mirror(104), py: 514, side: -1, a: FLIP_REST, w: 0, on: false },
  ]

  texts: Texts
  private sound: (s: Sound) => void

  constructor(texts: Texts, sound: (s: Sound) => void = () => {}) {
    this.texts = texts
    this.sound = sound
  }

  say(text: string, seconds = 1.6) {
    this.message = { text, until: this.t + seconds }
  }

  newGame() {
    this.mode = "play"
    this.score = 0
    this.ball = 1
    this.balls = 3
    this.mult = 1
    this.extraAt = 75_000
    this.lanes = [false, false, false, false]
    this.targets = [false, false, false]
    this.serve()
    this.say(`${this.texts.ball} 1`)
  }

  serve() {
    this.x = LANE_X
    this.y = PLUNGER_Y
    this.vx = 0
    this.vy = 0
    this.inPlay = false
    this.charge = 0
  }

  add(points: number) {
    if (this.mode !== "play") return
    this.score += points * this.mult
    if (this.score >= this.extraAt) {
      this.extraAt *= 2
      this.balls++
      this.say(this.texts.extra, 2)
      this.sound("bonus")
    }
  }

  flip(side: 0 | 1, on: boolean) {
    const f = this.flippers[side]
    if (f.on === on) return
    f.on = on
    if (on) {
      this.sound("flipper")
      // Como nas mesas de verdade: o flipper gira as luzes das pistas.
      if (this.mode === "play") {
        const l = this.lanes
        this.lanes = side === 0 ? [...l.slice(1), l[0]] : [l[3], ...l.slice(0, 3)]
      }
    }
  }

  pull(on: boolean) {
    if (this.mode !== "play") {
      if (on) this.newGame()
      return
    }
    if (on) {
      this.pulling = true
      return
    }
    if (!this.pulling) return
    this.pulling = false
    if (this.x > 324 && this.y > PLUNGER_Y - 12) {
      this.y = PLUNGER_Y
      this.vy = -(620 + 1180 * this.charge)
      this.sound("launch")
      if (!this.inPlay) this.saveUntil = this.t + BALL_SAVE
    }
    this.charge = 0
  }

  /** Avança `dt` segundos (o quadro), em passos fixos. */
  update(dt: number) {
    if (this.paused) return
    dt = Math.min(dt, 0.05)
    this.t += dt
    for (let i = 0; i < 3; i++) this.bumperFlash[i] = Math.max(0, this.bumperFlash[i] - dt)
    for (let i = 0; i < 2; i++) this.slingFlash[i] = Math.max(0, this.slingFlash[i] - dt)
    if (this.pulling) this.charge = Math.min(1, this.charge + dt * 1.1)
    if (this.targetsReset && this.t > this.targetsReset) {
      this.targetsReset = 0
      this.targets = [false, false, false]
    }
    if (this.message && this.t > this.message.until) this.message = null

    let left = dt
    while (left > 0) {
      const h = Math.min(STEP, left)
      left -= h
      this.stepFlippers(h)
      if (this.mode === "play") this.stepBall(h)
    }
  }

  private stepFlippers(h: number) {
    for (const f of this.flippers) {
      const target = f.on ? FLIP_UP : FLIP_REST
      const speed = f.on ? FLIP_W_UP : FLIP_W_DOWN
      const prev = f.a
      if (f.a > target) f.a = Math.max(target, f.a - speed * h)
      else f.a = Math.min(target, f.a + speed * h)
      // Velocidade angular no sentido da tela (o direito é espelhado).
      f.w = ((f.a - prev) / h) * f.side
    }
  }

  private stepBall(h: number) {
    // Bola parada na mola: só a mola mexe nela.
    if (!this.inPlay && this.x > 324 && this.y >= PLUNGER_Y - 0.5 && this.vy >= 0) {
      this.y = PLUNGER_Y + this.charge * 18
      this.vy = 0
      this.vx = 0
      return
    }
    this.vy += GRAVITY * h
    const sp = Math.hypot(this.vx, this.vy)
    if (sp > MAX_V) {
      this.vx *= MAX_V / sp
      this.vy *= MAX_V / sp
    }
    const py = this.y
    this.x += this.vx * h
    this.y += this.vy * h

    if (!this.inPlay && this.x < 322) this.inPlay = true

    for (const s of WALLS) this.hitSeg(s)
    for (const c of BUMPERS) this.hitCirc(c)
    for (const c of POSTS) this.hitCirc(c)
    for (const f of this.flippers) this.hitFlipper(f)

    // Pistas do alto: passar por dentro acende a letra.
    if (py < 78 && this.y >= 78) {
      LANES.forEach((lx, i) => {
        if (Math.abs(this.x - lx) < 16 && !this.lanes[i]) {
          this.lanes[i] = true
          this.add(500)
          this.sound("lane")
          if (this.lanes.every(Boolean)) {
            this.mult = Math.min(5, this.mult + 1)
            this.add(5000)
            this.say(`${this.texts.lanes} ${this.mult}X`, 2)
            this.sound("bonus")
            this.lanes = [false, false, false, false]
          }
        }
      })
    }

    // A bola na mola, depois de voltar.
    if (this.x > 324 && this.y > PLUNGER_Y && this.vy > 0) {
      this.y = PLUNGER_Y
      this.vy = 0
      this.vx = 0
      this.inPlay = false
    }

    // Presa? Um empurrãozinho (as mesas têm o "nudge").
    if (this.inPlay && Math.hypot(this.vx, this.vy) < 8) {
      this.still += h
      if (this.still > 2.5) {
        this.vy = -380
        this.vx = (Math.random() - 0.5) * 300
        this.still = 0
      }
    } else this.still = 0

    if (this.y > TH + 20) this.drain()
  }

  private drain() {
    if (this.t < this.saveUntil) {
      this.serve()
      this.say(this.texts.saved)
      this.sound("lane")
      return
    }
    this.sound("drain")
    this.balls--
    if (this.balls <= 0) {
      this.mode = "over"
      this.best = Math.max(this.best, this.score)
      this.say(this.texts.over, 4)
      this.serve()
      return
    }
    this.ball++
    this.serve()
    this.say(`${this.texts.ball} ${this.ball}`)
  }

  private bounce(nx: number, ny: number, e: number, rvx = this.vx, rvy = this.vy) {
    const vn = rvx * nx + rvy * ny
    if (vn >= 0) return 0
    this.vx -= (1 + e) * vn * nx
    this.vy -= (1 + e) * vn * ny
    // Um pouco de atrito tangencial.
    const tx = -ny
    const ty = nx
    const vt = this.vx * tx + this.vy * ty
    this.vx -= vt * 0.01 * tx
    this.vy -= vt * 0.01 * ty
    return -vn
  }

  private hitSeg(s: Seg) {
    if (s.target !== undefined && this.targets[s.target]) return
    const dx = s.bx - s.ax
    const dy = s.by - s.ay
    const len2 = dx * dx + dy * dy
    let u = ((this.x - s.ax) * dx + (this.y - s.ay) * dy) / len2
    u = Math.max(0, Math.min(1, u))
    const qx = s.ax + u * dx
    const qy = s.ay + u * dy
    let nx = this.x - qx
    let ny = this.y - qy
    const d = Math.hypot(nx, ny)
    if (d >= R || d === 0) return
    nx /= d
    ny /= d
    if (s.oneWay) {
      // Só bloqueia quem está do lado de cima (o lado do campo).
      const side = (this.x - s.ax) * dy - (this.y - s.ay) * dx
      if (side < 0) return
    }
    this.x = qx + nx * R
    this.y = qy + ny * R
    const hit = this.bounce(nx, ny, s.e)
    if (s.kick && hit > 60) {
      // O estilingue só chuta pelo lado de dentro (o de cima).
      if (ny < 0) {
        this.vx += nx * s.kick
        this.vy += ny * s.kick
        this.slingFlash[s.sling ?? 0] = 0.12
        this.add(10)
        this.sound("sling")
      }
    }
    if (s.target !== undefined && hit > 90) {
      this.targets[s.target] = true
      this.add(750)
      this.sound("target")
      if (this.targets.every(Boolean)) {
        this.add(10_000)
        this.say(`${this.texts.targets} +${(10_000 * this.mult).toLocaleString("en")}`, 2)
        this.sound("bonus")
        this.targetsReset = this.t + 1.2
      }
    }
  }

  private hitCirc(c: Circ) {
    let nx = this.x - c.x
    let ny = this.y - c.y
    const d = Math.hypot(nx, ny)
    const min = R + c.r
    if (d >= min || d === 0) return
    nx /= d
    ny /= d
    this.x = c.x + nx * min
    this.y = c.y + ny * min
    const hit = this.bounce(nx, ny, c.e)
    if (c.bumper !== undefined && hit > 20) {
      this.vx += nx * 330
      this.vy += ny * 330
      this.bumperFlash[c.bumper] = 0.15
      this.add(100)
      this.sound("bumper")
    }
  }

  private hitFlipper(f: Flipper) {
    const [cx, cy] = flipperDir(f)
    const tx = f.px + cx * FLIP_LEN
    const ty = f.py + cy * FLIP_LEN
    const dx = tx - f.px
    const dy = ty - f.py
    let u = ((this.x - f.px) * dx + (this.y - f.py) * dy) / (FLIP_LEN * FLIP_LEN)
    u = Math.max(0, Math.min(1, u))
    const qx = f.px + u * dx
    const qy = f.py + u * dy
    const rr = FLIP_R0 + (FLIP_R1 - FLIP_R0) * u
    let nx = this.x - qx
    let ny = this.y - qy
    const d = Math.hypot(nx, ny)
    if (d >= R + rr || d === 0) return
    nx /= d
    ny /= d
    this.x = qx + nx * (R + rr)
    this.y = qy + ny * (R + rr)
    // Velocidade do ponto de contato: ω × r.
    const rx = qx + nx * rr - f.px
    const ry = qy + ny * rr - f.py
    const vcx = -f.w * ry
    const vcy = f.w * rx
    const rvx = this.vx - vcx
    const rvy = this.vy - vcy
    const vn = rvx * nx + rvy * ny
    if (vn >= 0) return
    const e = 0.32
    this.vx -= (1 + e) * vn * nx
    this.vy -= (1 + e) * vn * ny
  }

  // --- Desenho ----------------------------------------------------------------

  /** A parte que não muda: campo, arte, paredes. Pintada uma vez por tamanho. */
  static paintTable(ctx: CanvasRenderingContext2D) {
    ctx.save()
    // Campo: azul-noite, com trilhas de circuito.
    const bg = ctx.createLinearGradient(0, 0, 0, TH)
    bg.addColorStop(0, "#0e1a52")
    bg.addColorStop(0.55, "#1a1050")
    bg.addColorStop(1, "#08061e")
    ctx.fillStyle = bg
    ctx.beginPath()
    ctx.moveTo(OUTER[0][0], OUTER[0][1])
    for (const [x, y] of OUTER) ctx.lineTo(x, y)
    ctx.closePath()
    ctx.fill()
    ctx.clip()

    // Trilhas: linhas em ângulo reto com bolinhas nas pontas.
    ctx.strokeStyle = "rgba(90, 200, 255, 0.13)"
    ctx.fillStyle = "rgba(90, 200, 255, 0.22)"
    ctx.lineWidth = 2
    let seed = 7
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
    for (let i = 0; i < 26; i++) {
      let x = 30 + rnd() * 280
      let y = 120 + rnd() * 400
      ctx.beginPath()
      ctx.moveTo(x, y)
      for (let k = 0; k < 3; k++) {
        if (k % 2) y += (rnd() - 0.5) * 120
        else x += (rnd() - 0.5) * 120
        ctx.lineTo(x, y)
      }
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(x, y, 3, 0, Math.PI * 2)
      ctx.fill()
    }

    // A arte do meio: chaves e a marca.
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    ctx.font = "bold 96px 'Trebuchet MS', sans-serif"
    ctx.fillStyle = "rgba(255, 140, 40, 0.1)"
    ctx.fillText("{ }", 170, 350)
    ctx.font = "bold 22px 'Trebuchet MS', sans-serif"
    ctx.fillStyle = "rgba(255, 200, 120, 0.55)"
    ctx.fillText("DEPLOY", 170, 338)
    ctx.font = "bold 11px Tahoma, sans-serif"
    ctx.fillStyle = "rgba(160, 220, 255, 0.55)"
    ctx.fillText("FRIDAY 18:00", 170, 360)

    // Setas que apontam para os alvos e as pistas.
    const arrow = (x: number, y: number, a: number, c: string) => {
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(a)
      ctx.fillStyle = c
      ctx.beginPath()
      ctx.moveTo(0, -9)
      ctx.lineTo(7, 5)
      ctx.lineTo(-7, 5)
      ctx.closePath()
      ctx.fill()
      ctx.restore()
    }
    arrow(58, 300, -Math.PI / 2, "rgba(80, 255, 140, 0.35)")
    arrow(170, 290, 0, "rgba(255, 220, 60, 0.3)")
    arrow(170, 274, 0, "rgba(255, 220, 60, 0.2)")

    // A raia do lançador, mais escura.
    ctx.fillStyle = "rgba(0, 0, 0, 0.35)"
    ctx.fillRect(324, 190, 26, TH)

    // Avental: o plástico que cobre o pé da mesa, com o nome.
    const apron = ctx.createLinearGradient(0, 520, 0, TH)
    apron.addColorStop(0, "#d9dde8")
    apron.addColorStop(1, "#8d93a6")
    ctx.fillStyle = apron
    ctx.beginPath()
    ctx.moveTo(14, 560)
    ctx.lineTo(118, 560)
    ctx.quadraticCurveTo(169, 540, mirror(118), 560)
    ctx.lineTo(324, 560)
    ctx.lineTo(324, TH)
    ctx.lineTo(14, TH)
    ctx.closePath()
    ctx.fill()
    // O ralo e as pistas de fora são buracos no avental.
    ctx.fillStyle = "#06040f"
    ctx.fillRect(14, 560, 26, 40)
    ctx.fillRect(mirror(40), 560, 26, 40)
    ctx.beginPath()
    ctx.roundRect(140, 552, 58, 60, 10)
    ctx.fill()
    ctx.fillStyle = "#1c2240"
    ctx.font = "bold 13px 'Trebuchet MS', sans-serif"
    ctx.fillText("JP XP", 90, 583)
    ctx.fillText("PINBALL", mirror(90), 583)

    ctx.restore()

    // Paredes e guias: metal.
    const metal = (pts: [number, number][], w = 4) => {
      ctx.lineCap = "round"
      ctx.lineJoin = "round"
      ctx.strokeStyle = "#3b3f55"
      ctx.lineWidth = w + 2
      ctx.beginPath()
      pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
      ctx.stroke()
      ctx.strokeStyle = "#c7cede"
      ctx.lineWidth = w
      ctx.stroke()
      ctx.strokeStyle = "rgba(255,255,255,0.7)"
      ctx.lineWidth = 1
      ctx.stroke()
    }
    metal(OUTER, 6)
    metal([[324, 640], [324, 208]])
    metal(GUIDE_L)
    metal(GUIDE_L.map(([x, y]) => [mirror(x), y]))
    for (const x of LANE_POSTS) metal([[x, 64], [x, 92]], 5)
    // A parede atrás dos alvos.
    metal([[16, 254], [16, 352]], 3)
  }

  render(ctx: CanvasRenderingContext2D, table: CanvasImageSource, dmd: (ctx: CanvasRenderingContext2D) => void) {
    dmd(ctx)
    ctx.save()
    ctx.translate(0, DMD_H)
    ctx.drawImage(table, 0, 0, TW, TH)

    // Pistas do alto: letras S H I P.
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    ctx.font = "bold 10px Tahoma, sans-serif"
    "SHIP".split("").forEach((ch, i) => {
      const lit = this.lanes[i]
      ctx.fillStyle = lit ? "#ffd23c" : "#3a2f10"
      ctx.beginPath()
      ctx.arc(LANES[i], 112, 8, 0, Math.PI * 2)
      ctx.fill()
      if (lit) {
        ctx.shadowColor = "#ffcc33"
        ctx.shadowBlur = 10
        ctx.fill()
        ctx.shadowBlur = 0
      }
      ctx.fillStyle = lit ? "#4a2a00" : "#8a7a50"
      ctx.fillText(ch, LANES[i], 112.5)
    })

    // Multiplicador: cinco luzinhas em fila.
    for (let i = 0; i < 4; i++) {
      const on = this.mult >= i + 2
      ctx.fillStyle = on ? "#ff6a2a" : "#3a1a10"
      ctx.beginPath()
      ctx.arc(140 + i * 20, 400, 6, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = on ? "#fff" : "#7a5040"
      ctx.font = "bold 7px Tahoma, sans-serif"
      ctx.fillText(`${i + 2}X`, 140 + i * 20, 400.5)
    }

    // Bumpers.
    BUMPERS.forEach((b, i) => {
      const lit = this.bumperFlash[i] > 0
      ctx.fillStyle = "rgba(0,0,0,0.4)"
      ctx.beginPath()
      ctx.arc(b.x + 3, b.y + 4, b.r, 0, Math.PI * 2)
      ctx.fill()
      const g = ctx.createRadialGradient(b.x - 5, b.y - 6, 2, b.x, b.y, b.r)
      g.addColorStop(0, lit ? "#ffffff" : "#ffd0c0")
      g.addColorStop(0.5, lit ? "#ffe066" : ["#ff4a2a", "#ffb820", "#2fd06a"][i])
      g.addColorStop(1, lit ? "#ff9a00" : ["#8a1400", "#8a5200", "#0a5a24"][i])
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = "#fff"
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.arc(b.x, b.y, b.r - 6, 0, Math.PI * 2)
      ctx.stroke()
      ctx.fillStyle = "#1b1030"
      ctx.font = "bold 9px Tahoma, sans-serif"
      ctx.fillText(["API", "UI", "DB"][i], b.x, b.y + 0.5)
    })

    // Estilingues.
    for (const [side, s] of [SLING_L, SLING_R].entries()) {
      ctx.fillStyle = this.slingFlash[side] > 0 ? "#ffe066" : "#c0203a"
      ctx.strokeStyle = "#fff"
      ctx.lineWidth = 3
      ctx.lineJoin = "round"
      ctx.beginPath()
      ctx.moveTo(s[0][0], s[0][1])
      ctx.lineTo(s[1][0], s[1][1])
      ctx.lineTo(s[2][0], s[2][1])
      ctx.closePath()
      ctx.fill()
      ctx.stroke()
    }

    // Alvos que caem.
    TARGETS.forEach(([y0, y1], i) => {
      const down = this.targets[i]
      ctx.fillStyle = down ? "#24304a" : "#2fe07a"
      ctx.fillRect(18, y0 + 1, down ? 3 : 7, y1 - y0 - 2)
      if (!down) {
        ctx.fillStyle = "rgba(255,255,255,0.6)"
        ctx.fillRect(19, y0 + 2, 2, y1 - y0 - 4)
      }
    })

    // Postes.
    ctx.fillStyle = "#e9ecf3"
    for (const p of POSTS) {
      ctx.beginPath()
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
      ctx.fill()
    }

    // Mola.
    const py = PLUNGER_Y + R + this.charge * 18
    ctx.strokeStyle = "#9aa2b4"
    ctx.lineWidth = 2
    ctx.beginPath()
    for (let k = 0; k <= 8; k++) {
      const yy = py + 4 + ((TH - py - 6) * k) / 8
      ctx.lineTo(k % 2 ? 330 : 344, yy)
    }
    ctx.stroke()
    ctx.fillStyle = "#d9dee9"
    ctx.fillRect(327, py, 20, 5)

    // Flippers.
    for (const f of this.flippers) {
      const [cx, cy] = flipperDir(f)
      const tx = f.px + cx * FLIP_LEN
      const ty = f.py + cy * FLIP_LEN
      const nx = -cy
      const ny = cx
      ctx.beginPath()
      ctx.moveTo(f.px + nx * FLIP_R0, f.py + ny * FLIP_R0)
      ctx.lineTo(tx + nx * FLIP_R1, ty + ny * FLIP_R1)
      ctx.arc(tx, ty, FLIP_R1, Math.atan2(ny, nx), Math.atan2(-ny, -nx))
      ctx.lineTo(f.px - nx * FLIP_R0, f.py - ny * FLIP_R0)
      ctx.arc(f.px, f.py, FLIP_R0, Math.atan2(-ny, -nx), Math.atan2(ny, nx))
      ctx.closePath()
      ctx.fillStyle = "#f4f1e6"
      ctx.fill()
      ctx.strokeStyle = "#d22a2a"
      ctx.lineWidth = 3
      ctx.stroke()
      ctx.fillStyle = "#8a1a1a"
      ctx.beginPath()
      ctx.arc(f.px, f.py, 3, 0, Math.PI * 2)
      ctx.fill()
    }

    // A bola: cromada, com sombra.
    if (this.mode !== "attract") {
      ctx.fillStyle = "rgba(0,0,0,0.4)"
      ctx.beginPath()
      ctx.arc(this.x + 3, this.y + 4, R, 0, Math.PI * 2)
      ctx.fill()
      const g = ctx.createRadialGradient(this.x - 2.5, this.y - 3, 0.5, this.x, this.y, R)
      g.addColorStop(0, "#ffffff")
      g.addColorStop(0.35, "#dfe4ec")
      g.addColorStop(0.8, "#7d8596")
      g.addColorStop(1, "#3c4250")
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.arc(this.x, this.y, R, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.restore()
  }

  /** As linhas do painel: em cima (pequena) e embaixo (grande). */
  dmdLines(): [string, string] {
    const tx = this.texts
    const fmt = (n: number) => n.toLocaleString("en").replace(/,/g, ".")
    if (this.paused && this.mode === "play") return [`${tx.ball} ${this.ball}`, tx.paused]
    if (this.message && this.mode === "play") return [`${tx.ball} ${this.ball}  ${this.mult}X`, this.message.text]
    if (this.mode === "play") return [`${tx.ball} ${this.ball}  ${this.mult}X`, fmt(this.score)]
    if (this.mode === "over") {
      const blink = Math.floor(this.t * 1.2) % 2 === 0
      return [blink ? tx.over : `${tx.best} ${fmt(this.best)}`, blink ? fmt(this.score) : tx.start]
    }
    const phase = Math.floor(this.t / 2.4) % 3
    if (phase === 1 && this.best) return [tx.best, fmt(this.best)]
    if (phase === 2) return ["PINBALL", tx.keys]
    return ["PINBALL", tx.start]
  }
}
