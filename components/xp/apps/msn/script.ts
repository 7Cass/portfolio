import type { MsnReply } from "@/data/site"

/** Minúsculas, sem acento, só letras, números e espaço. */
export function normalize(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9@\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
}

function hits(key: string, words: string[], padded: string) {
  if (key.includes(" ")) return padded.includes(` ${key} `)
  if (key.endsWith("*")) {
    const stem = key.slice(0, -1)
    return words.some((w) => w.startsWith(stem))
  }
  return words.includes(key)
}

/**
 * A resposta do João a uma mensagem: a primeira da lista cuja palavra
 * aparece. A ordem da lista é a prioridade ("preciso de um projeto novo"
 * é freela, não portfólio). Sem nenhuma, `null`: quem chama usa o reserva.
 */
export function answer(message: string, replies: readonly MsnReply[]): MsnReply | null {
  const text = normalize(message)
  if (!text) return null
  const words = text.split(" ")
  const padded = ` ${text} `
  return replies.find((r) => r.keys.some((k) => hits(k, words, padded))) ?? null
}
