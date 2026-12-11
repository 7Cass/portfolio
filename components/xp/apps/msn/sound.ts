import { isMuted } from "../../sound"

/**
 * Os sons do MSN, sintetizados na hora (nada de arquivo de som de ninguém):
 * mensagem nova, alguém entrou, chamar a atenção. Obedecem ao volume da
 * bandeja.
 */
type Kind = "message" | "signin" | "nudge"

let ctx: AudioContext | null = null

function audio() {
  if (isMuted() || typeof window === "undefined") return null
  try {
    ctx ??= new AudioContext()
    if (ctx.state === "suspended") void ctx.resume()
    return ctx
  } catch {
    return null
  }
}

function note(a: AudioContext, freq: number, at: number, length: number, type: OscillatorType = "sine", gain = 0.14) {
  const osc = a.createOscillator()
  const amp = a.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, at)
  amp.gain.setValueAtTime(0, at)
  amp.gain.linearRampToValueAtTime(gain, at + 0.012)
  amp.gain.exponentialRampToValueAtTime(0.0001, at + length)
  osc.connect(amp).connect(a.destination)
  osc.start(at)
  osc.stop(at + length + 0.02)
}

export function play(kind: Kind) {
  const a = audio()
  if (!a) return
  const t = a.currentTime + 0.01
  if (kind === "message") {
    note(a, 1046.5, t, 0.22)
    note(a, 1568, t + 0.09, 0.32)
  } else if (kind === "signin") {
    note(a, 659.3, t, 0.25, "triangle", 0.12)
    note(a, 880, t + 0.11, 0.25, "triangle", 0.12)
    note(a, 1318.5, t + 0.22, 0.4, "triangle", 0.1)
  } else {
    for (let i = 0; i < 6; i++) note(a, i % 2 ? 150 : 120, t + i * 0.07, 0.09, "square", 0.05)
  }
}
