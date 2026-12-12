/**
 * O volume do sistema: um nível (0 a 1, começa em 60%) e o mudo, guardados no
 * navegador. Todo som do site sai por `output()`, que já passa pelo volume —
 * o controle da bandeja vale para tudo (sistema, MSN, Pinball).
 */
const MUTE_KEY = "xp-muted"
const VOLUME_KEY = "xp-volume"
export const DEFAULT_VOLUME = 0.6

const listeners = new Set<() => void>()
let muted: boolean | null = null
let level: number | null = null

function read(key: string) {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

function write(key: string, value: string) {
  try {
    localStorage.setItem(key, value)
  } catch {
    // Vale só para esta visita.
  }
}

export function isMuted() {
  muted ??= read(MUTE_KEY) === "1"
  return muted
}

export function getVolume() {
  if (level === null) {
    const saved = Number(read(VOLUME_KEY))
    level = read(VOLUME_KEY) !== null && saved >= 0 && saved <= 1 ? saved : DEFAULT_VOLUME
  }
  return level
}

function changed() {
  if (master && ctx) master.gain.setTargetAtTime(gainFor(), ctx.currentTime, 0.015)
  listeners.forEach((fn) => fn())
}

export function setMuted(next: boolean) {
  muted = next
  write(MUTE_KEY, next ? "1" : "0")
  changed()
}

export function setVolume(next: number) {
  level = Math.min(1, Math.max(0, next))
  write(VOLUME_KEY, String(level))
  changed()
}

export function subscribeMuted(fn: () => void) {
  listeners.add(fn)
  return () => {
    listeners.delete(fn)
  }
}

let ctx: AudioContext | null = null
let master: GainNode | null = null

/** Volume percebido: o controle anda em passos que o ouvido sente iguais. */
const gainFor = () => (isMuted() ? 0 : getVolume() ** 2)

/**
 * O contexto de áudio e a saída com o volume. `null` quando não deve tocar:
 * mudo, volume zero, ou a página ainda não recebeu nenhum gesto — o navegador
 * seguraria o som e o soltaria atrasado no primeiro clique.
 */
export function output(): { ctx: AudioContext; out: AudioNode } | null {
  if (typeof window === "undefined" || isMuted() || getVolume() === 0) return null
  if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return null
  try {
    if (!ctx || !master) {
      ctx = new AudioContext()
      // Um compressor no fim: acordes somados não estouram.
      const limit = ctx.createDynamicsCompressor()
      limit.threshold.value = -10
      limit.ratio.value = 6
      master = ctx.createGain()
      master.gain.value = gainFor()
      master.connect(limit).connect(ctx.destination)
    }
    if (ctx.state === "suspended") void ctx.resume()
    return { ctx, out: master }
  } catch {
    return null
  }
}
