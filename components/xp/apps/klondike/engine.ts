/**
 * Klondike, a paciência clássica de baralho, sem React.
 *
 * Carta = número de 0 a 51: naipe = carta / 13 (espadas, copas, ouros,
 * paus), valor = carta % 13 + 1 (Ás = 1, Rei = 13). O estado é imutável: cada
 * jogada devolve um novo, e o desfazer é só a pilha dos anteriores.
 *
 * Pontuação padrão do Klondike: +10 por carta na fundação, +5 do monte para a
 * mesa, +5 por virar carta da mesa, −15 da fundação de volta para a mesa,
 * −100 (virar 1) ou −20 (virar 3) por reciclar o monte, −2 a cada 10 s.
 */

export type Card = number
export type Draw = 1 | 3

export const suit = (c: Card) => Math.floor(c / 13)
export const rank = (c: Card) => (c % 13) + 1
export const red = (c: Card) => suit(c) === 1 || suit(c) === 2

export interface Column {
  /** De baixo para cima; as `down` primeiras estão viradas para baixo. */
  cards: Card[]
  down: number
}

export interface State {
  stock: Card[]
  waste: Card[]
  /** Quantas cartas do topo do descarte aparecem em leque (virar 3). */
  fan: number
  foundations: Card[][]
  tableau: Column[]
  draw: Draw
  score: number
  moves: number
}

/** De onde sai uma jogada. */
export type From = { pile: "waste" } | { pile: "foundation"; index: number } | { pile: "tableau"; index: number; at: number }
/** Para onde vai. */
export type To = { pile: "foundation"; index: number } | { pile: "tableau"; index: number }

export function deal(draw: Draw, random: () => number = Math.random): State {
  const deck = Array.from({ length: 52 }, (_, i) => i)
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[deck[i], deck[j]] = [deck[j], deck[i]]
  }
  const tableau: Column[] = []
  for (let i = 0; i < 7; i++) tableau.push({ cards: deck.splice(0, i + 1), down: i })
  return { stock: deck, waste: [], fan: 0, foundations: [[], [], [], []], tableau, draw, score: 0, moves: 0 }
}

const top = <T,>(list: T[]) => list[list.length - 1]

/** As cartas que uma jogada levaria (vazio se não dá para pegar dali). */
export function picked(s: State, from: From): Card[] {
  if (from.pile === "waste") return s.waste.length ? [top(s.waste)] : []
  if (from.pile === "foundation") {
    const f = s.foundations[from.index]
    return f.length ? [top(f)] : []
  }
  const col = s.tableau[from.index]
  if (from.at < col.down || from.at >= col.cards.length) return []
  return col.cards.slice(from.at)
}

export function canPlace(s: State, cards: Card[], to: To): boolean {
  if (!cards.length) return false
  const first = cards[0]
  if (to.pile === "foundation") {
    if (cards.length !== 1) return false
    const f = s.foundations[to.index]
    if (!f.length) return rank(first) === 1
    return suit(top(f)) === suit(first) && rank(first) === rank(top(f)) + 1
  }
  const col = s.tableau[to.index]
  if (!col.cards.length) return rank(first) === 13
  const under = top(col.cards)
  return col.down < col.cards.length && red(under) !== red(first) && rank(under) === rank(first) + 1
}

function copyState(s: State): State {
  return {
    ...s,
    stock: [...s.stock],
    waste: [...s.waste],
    foundations: s.foundations.map((f) => [...f]),
    tableau: s.tableau.map((c) => ({ cards: [...c.cards], down: c.down })),
  }
}

/** A carta que ficou exposta numa coluna é virada para cima (+5). */
function flip(s: State, index: number) {
  const col = s.tableau[index]
  if (col.cards.length && col.down >= col.cards.length) {
    col.down = col.cards.length - 1
    s.score += 5
  }
}

/** Faz a jogada, ou devolve `null` se ela não vale. */
export function move(state: State, from: From, to: To): State | null {
  const cards = picked(state, from)
  if (!canPlace(state, cards, to)) return null
  if (from.pile === to.pile && from.index === (to as { index: number }).index) return null
  const s = copyState(state)
  if (from.pile === "waste") {
    s.waste.pop()
    s.fan = Math.max(s.waste.length ? 1 : 0, s.fan - 1)
  } else if (from.pile === "foundation") s.foundations[from.index].pop()
  else s.tableau[from.index].cards.splice(from.at)
  if (to.pile === "foundation") s.foundations[to.index].push(...cards)
  else s.tableau[to.index].cards.push(...cards)

  if (to.pile === "foundation" && from.pile !== "foundation") s.score += 10
  if (from.pile === "waste" && to.pile === "tableau") s.score += 5
  if (from.pile === "foundation" && to.pile === "tableau") s.score -= 15
  if (from.pile === "tableau") flip(s, from.index)
  s.score = Math.max(0, s.score)
  s.moves++
  return s
}

/** Clique no monte: vira 1 ou 3 para o descarte; vazio, recicla o descarte. */
export function drawCards(state: State): State | null {
  if (!state.stock.length && !state.waste.length) return null
  const s = copyState(state)
  if (!s.stock.length) {
    s.stock = s.waste.reverse()
    s.waste = []
    s.fan = 0
    s.score = Math.max(0, s.score - (s.draw === 1 ? 100 : 20))
  } else {
    const n = Math.min(s.draw, s.stock.length)
    for (let i = 0; i < n; i++) s.waste.push(s.stock.pop()!)
    s.fan = n
  }
  s.moves++
  return s
}

/** A fundação para onde a carta pode subir, se houver. */
export function foundationFor(s: State, card: Card): number {
  for (let i = 0; i < 4; i++) if (canPlace(s, [card], { pile: "foundation", index: i })) return i
  return -1
}

/** Dois cliques numa carta: ela sobe para a fundação, se puder. */
export function autoUp(state: State, from: From): State | null {
  const cards = picked(state, from)
  if (cards.length !== 1) return null
  const index = foundationFor(state, cards[0])
  return index < 0 ? null : move(state, from, { pile: "foundation", index })
}

/** Uma subida automática qualquer (para o clique direito, repetido até parar). */
export function autoStep(state: State): State | null {
  const tries: From[] = [{ pile: "waste" }, ...state.tableau.map((c, index) => ({ pile: "tableau" as const, index, at: c.cards.length - 1 }))]
  for (const from of tries) {
    const next = autoUp(state, from)
    if (next) return next
  }
  return null
}

export const won = (s: State) => s.foundations.every((f) => f.length === 13)

/** Desconto do tempo: −2 a cada 10 s de jogo. */
export const timePenalty = (seconds: number) => Math.floor(seconds / 10) * 2

/** Bônus de vitória por velocidade (só depois de 30 s, como manda a regra). */
export const timeBonus = (seconds: number) => (seconds > 30 ? Math.floor(700000 / seconds) : 0)
