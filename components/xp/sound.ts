/**
 * O volume do sistema: um interruptor, guardado no navegador. O alto-falante
 * da bandeja muda, o Pinball obedece.
 */
const KEY = "xp-muted"
const listeners = new Set<() => void>()
let cached: boolean | null = null

export function isMuted() {
  if (cached === null) {
    try {
      cached = localStorage.getItem(KEY) === "1"
    } catch {
      cached = false
    }
  }
  return cached
}

export function toggleMuted() {
  cached = !isMuted()
  try {
    localStorage.setItem(KEY, cached ? "1" : "0")
  } catch {
    // Vale só para esta visita.
  }
  listeners.forEach((fn) => fn())
}

export function subscribeMuted(fn: () => void) {
  listeners.add(fn)
  return () => {
    listeners.delete(fn)
  }
}
