/**
 * Caça-Bugs: o campo minado do JP XP, sem React.
 *
 * Os bugs só são espalhados no primeiro clique, longe dele (a casa e as
 * vizinhas ficam limpas): o começo nunca perde. Abrir uma casa sem bugs em
 * volta abre a vizinhança em cascata. Clicar num número já aberto, com o
 * mesmo número de marcas em volta, abre as vizinhas que faltam (o "acorde").
 */

export type Level = "easy" | "medium" | "hard"

export const LEVELS: Record<Level, { cols: number; rows: number; bugs: number }> = {
  easy: { cols: 9, rows: 9, bugs: 10 },
  medium: { cols: 16, rows: 16, bugs: 40 },
  hard: { cols: 30, rows: 16, bugs: 99 },
}

/** 0 = sem marca, 1 = breakpoint (certeza), 2 = interrogação. */
export type Mark = 0 | 1 | 2

export interface Cell {
  bug: boolean
  open: boolean
  mark: Mark
  /** Bugs nas 8 vizinhas. */
  near: number
}

export type Status = "ready" | "playing" | "won" | "lost"

export interface Board {
  level: Level
  cols: number
  rows: number
  bugs: number
  cells: Cell[]
  status: Status
  /** A casa que perdeu o jogo (pintada de vermelho). */
  boom: number
  startedAt: number
  endedAt: number
}

export function newBoard(level: Level): Board {
  const { cols, rows, bugs } = LEVELS[level]
  return {
    level,
    cols,
    rows,
    bugs,
    cells: Array.from({ length: cols * rows }, () => ({ bug: false, open: false, mark: 0, near: 0 })),
    status: "ready",
    boom: -1,
    startedAt: 0,
    endedAt: 0,
  }
}

export function neighbors(b: Board, i: number) {
  const x = i % b.cols
  const y = Math.floor(i / b.cols)
  const out: number[] = []
  for (let dy = -1; dy <= 1; dy++)
    for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue
      const nx = x + dx
      const ny = y + dy
      if (nx >= 0 && ny >= 0 && nx < b.cols && ny < b.rows) out.push(ny * b.cols + nx)
    }
  return out
}

function seed(b: Board, safe: number, random: () => number) {
  const keep = new Set([safe, ...neighbors(b, safe)])
  // No nível pequeno pode não haver casas sobrando fora da vizinhança: aí só a casa clicada fica limpa.
  const free = b.cells.map((_, i) => i).filter((i) => !keep.has(i))
  const pool = free.length >= b.bugs ? free : b.cells.map((_, i) => i).filter((i) => i !== safe)
  for (let n = 0; n < b.bugs; n++) {
    const k = n + Math.floor(random() * (pool.length - n))
    ;[pool[n], pool[k]] = [pool[k], pool[n]]
    b.cells[pool[n]].bug = true
  }
  b.cells.forEach((c, i) => {
    c.near = neighbors(b, i).filter((j) => b.cells[j].bug).length
  })
}

const clone = (b: Board): Board => ({ ...b, cells: b.cells.map((c) => ({ ...c })) })

function finish(b: Board, now: number) {
  const left = b.cells.some((c) => !c.bug && !c.open)
  if (left) return
  b.status = "won"
  b.endedAt = now
  // Ganhou: todo bug ganha a marca, como se tivesse sido achado.
  b.cells.forEach((c) => {
    if (c.bug) c.mark = 1
  })
}

function flood(b: Board, start: number) {
  const stack = [start]
  while (stack.length) {
    const i = stack.pop()!
    const c = b.cells[i]
    if (c.open || c.mark === 1) continue
    c.open = true
    c.mark = 0
    if (c.near === 0 && !c.bug) for (const j of neighbors(b, i)) if (!b.cells[j].open) stack.push(j)
  }
}

function lose(b: Board, at: number, now: number) {
  b.status = "lost"
  b.boom = at
  b.endedAt = now
  b.cells.forEach((c) => {
    if (c.bug && c.mark !== 1) c.open = true
  })
}

/** Abre uma casa (ou faz o acorde, se ela já está aberta). Devolve um tabuleiro novo. */
export function reveal(board: Board, i: number, now: number, random: () => number = Math.random): Board {
  if (board.status === "won" || board.status === "lost") return board
  const b = clone(board)
  const c = b.cells[i]
  if (c.mark === 1) return board
  if (b.status === "ready") {
    seed(b, i, random)
    b.status = "playing"
    b.startedAt = now
  }
  if (c.open) {
    // Acorde: só com as marcas batendo com o número.
    const around = neighbors(b, i)
    const marked = around.filter((j) => b.cells[j].mark === 1).length
    if (c.near === 0 || marked !== c.near) return board
    for (const j of around) {
      const n = b.cells[j]
      if (n.open || n.mark === 1) continue
      if (n.bug) {
        lose(b, j, now)
        return b
      }
      flood(b, j)
    }
  } else if (c.bug) {
    lose(b, i, now)
    return b
  } else {
    flood(b, i)
  }
  finish(b, now)
  return b
}

/** Gira a marca: nada → breakpoint → ? → nada (o "?" pode ser desligado). */
export function mark(board: Board, i: number, question: boolean): Board {
  if (board.status === "won" || board.status === "lost") return board
  const c = board.cells[i]
  if (c.open) return board
  const next: Mark = c.mark === 0 ? 1 : c.mark === 1 && question ? 2 : 0
  const b = clone(board)
  b.cells[i].mark = next
  return b
}

/** Bugs que faltam marcar (pode ficar negativo, como no original). */
export const remaining = (b: Board) => b.bugs - b.cells.filter((c) => c.mark === 1).length

/** Segundos de jogo, de 0 a 999. */
export function seconds(b: Board, now: number) {
  if (b.status === "ready") return 0
  const end = b.status === "playing" ? now : b.endedAt
  return Math.min(999, Math.floor((end - b.startedAt) / 1000) + 1)
}
