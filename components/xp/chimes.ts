import { output } from "./sound"

/**
 * Os sons do sistema, nos mesmos momentos em que o XP tocava os dele — mas
 * compostos aqui e sintetizados na hora (nenhum arquivo, nenhuma melodia
 * de ninguém). Acordes em ré maior com nona, sininhos por cima, um pouco de
 * sala (reverb gerado).
 */
export type Chime =
  | "startup" // entrar (o clique no usuário das boas-vindas)
  | "logoff"
  | "shutdown"
  | "error" // caixa de erro
  | "balloon" // balão da bandeja
  | "ding" // soltar o controle de volume
  | "navigate" // abrir pasta, projeto
  | "crash" // tela azul

const D3 = 146.83
const A3 = 220
const CS4 = 277.18
const E4 = 329.63
const FS4 = 369.99
const A4 = 440
const CS5 = 554.37
const D5 = 587.33
const FS5 = 739.99
const A5 = 880
const B5 = 987.77
const D6 = 1174.66
const E6 = 1318.51

type Out = { ctx: AudioContext; out: AudioNode }

const rooms = new WeakMap<AudioContext, ConvolverNode>()

/** A sala: uma resposta de ruído que decai, gerada uma vez por contexto. */
function room({ ctx, out }: Out) {
  let verb = rooms.get(ctx)
  if (!verb) {
    const seconds = 2.4
    const len = Math.floor(ctx.sampleRate * seconds)
    const ir = ctx.createBuffer(2, len, ctx.sampleRate)
    let seed = 7
    const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1
    for (let ch = 0; ch < 2; ch++) {
      const data = ir.getChannelData(ch)
      for (let i = 0; i < len; i++) data[i] = rand() * Math.pow(1 - i / len, 3.2)
    }
    verb = ctx.createConvolver()
    verb.buffer = ir
    const wet = ctx.createGain()
    wet.gain.value = 0.32
    verb.connect(wet).connect(out)
    rooms.set(ctx, verb)
  }
  return verb
}

/** Liga um nó à saída seca e, se pedir, à sala. */
function send(o: Out, node: AudioNode, wet: boolean) {
  node.connect(o.out)
  if (wet) node.connect(room(o))
}

/** Envelope: sobe em `attack`, segura, cai até `end`. */
function envelope(g: GainNode, t: number, peak: number, attack: number, hold: number, end: number) {
  g.gain.setValueAtTime(0, t)
  g.gain.linearRampToValueAtTime(peak, t + attack)
  g.gain.setValueAtTime(peak, t + attack + hold)
  g.gain.exponentialRampToValueAtTime(0.0001, t + end)
}

/** Sino: senoide com dois parciais, ataque curto, cauda longa. */
function bell(o: Out, freq: number, t: number, length: number, peak = 0.16) {
  const { ctx } = o
  const amp = ctx.createGain()
  envelope(amp, t, peak, 0.006, 0, length)
  send(o, amp, true)
  for (const [ratio, level] of [
    [1, 1],
    [2, 0.28],
    [3.01, 0.08],
  ]) {
    const osc = ctx.createOscillator()
    const g = ctx.createGain()
    osc.frequency.value = freq * ratio
    g.gain.value = level
    osc.connect(g).connect(amp)
    osc.start(t)
    osc.stop(t + length + 0.05)
  }
}

/** Colchão: cada nota em duas serras levemente desafinadas, num filtro que abre e fecha. */
function pad(o: Out, notes: number[], t: number, attack: number, hold: number, release: number, peak = 0.05) {
  const { ctx } = o
  const end = attack + hold + release
  const filter = ctx.createBiquadFilter()
  filter.type = "lowpass"
  filter.Q.value = 0.7
  filter.frequency.setValueAtTime(500, t)
  filter.frequency.linearRampToValueAtTime(2600, t + attack + hold * 0.5)
  filter.frequency.linearRampToValueAtTime(700, t + end)
  const amp = ctx.createGain()
  envelope(amp, t, peak, attack, hold, end)
  filter.connect(amp)
  send(o, amp, true)
  for (const f of notes) {
    for (const cents of [-7, 7]) {
      const osc = ctx.createOscillator()
      osc.type = "sawtooth"
      osc.frequency.value = f
      osc.detune.value = cents
      osc.connect(filter)
      osc.start(t)
      osc.stop(t + end + 0.05)
    }
  }
}

/** Grave: uma senoide que incha por baixo do acorde. */
function swell(o: Out, freq: number, t: number, attack: number, end: number, peak = 0.14) {
  const { ctx } = o
  const osc = ctx.createOscillator()
  const amp = ctx.createGain()
  osc.frequency.value = freq
  envelope(amp, t, peak, attack, 0, end)
  osc.connect(amp)
  send(o, amp, false)
  osc.start(t)
  osc.stop(t + end + 0.05)
}

/** Ruído filtrado curto: o "tec" de navegar, o tranco da tela azul. */
function noise(o: Out, t: number, length: number, freq: number, peak: number, type: BiquadFilterType = "bandpass") {
  const { ctx } = o
  const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * length), ctx.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length)
  const src = ctx.createBufferSource()
  src.buffer = buffer
  const filter = ctx.createBiquadFilter()
  filter.type = type
  filter.frequency.value = freq
  const amp = ctx.createGain()
  amp.gain.value = peak
  src.connect(filter).connect(amp)
  send(o, amp, false)
  src.start(t)
}

/** Tom simples (triângulo, quadrada), sem sala. */
function tone(o: Out, freq: number, t: number, length: number, type: OscillatorType, peak: number, wet = false) {
  const { ctx } = o
  const osc = ctx.createOscillator()
  const amp = ctx.createGain()
  osc.type = type
  osc.frequency.value = freq
  envelope(amp, t, peak, 0.008, 0, length)
  osc.connect(amp)
  send(o, amp, wet)
  osc.start(t)
  osc.stop(t + length + 0.05)
}

/** Mesmo som de novo antes disto (ms) não toca: dois avisos juntos viram um. */
const GAP = 120
const last = new Map<Chime, number>()

export function chime(kind: Chime) {
  const o = output()
  if (!o) return
  const now = performance.now()
  if (now - (last.get(kind) ?? -Infinity) < GAP) return
  last.set(kind, now)
  const t = o.ctx.currentTime + 0.02
  try {
    switch (kind) {
      case "startup":
        // O acorde abre devagar; os sinos sobem por cima e param na nona.
        pad(o, [D3, A3, E4, FS4, CS5], t, 0.7, 1.4, 2.2)
        swell(o, D3 / 2, t, 0.9, 3.6)
        bell(o, A5, t + 0.35, 1.4)
        bell(o, FS5, t + 0.62, 1.4)
        bell(o, D6, t + 0.9, 1.6)
        bell(o, E6, t + 1.35, 2.6, 0.13)
        break
      case "shutdown":
        // O mesmo mundo, descendo e fechando.
        pad(o, [D3, A3, CS4, FS4], t, 0.12, 0.6, 1.8)
        bell(o, E6, t, 1.2, 0.12)
        bell(o, CS5 * 2, t + 0.2, 1.2, 0.12)
        bell(o, A5, t + 0.4, 1.4, 0.13)
        bell(o, D5, t + 0.68, 2, 0.15)
        break
      case "logoff":
        pad(o, [A3, E4, A4], t, 0.06, 0.3, 1.1, 0.04)
        bell(o, E6, t, 0.9, 0.11)
        bell(o, B5, t + 0.16, 1.3, 0.13)
        break
      case "error":
        // Dois golpes curtos e graves, uma quarta abaixo: "não".
        tone(o, A4, t, 0.32, "triangle", 0.26, true)
        tone(o, A4 / 2, t, 0.32, "sine", 0.18)
        tone(o, E4, t + 0.13, 0.45, "triangle", 0.26, true)
        tone(o, E4 / 2, t + 0.13, 0.45, "sine", 0.18)
        break
      case "balloon":
        bell(o, FS5 * 2, t, 0.5, 0.2)
        bell(o, D6 * 2, t + 0.07, 0.8, 0.18)
        break
      case "ding":
        bell(o, D6, t, 0.9, 0.32)
        break
      case "navigate":
        noise(o, t, 0.012, 3200, 1.1)
        break
      case "crash":
        tone(o, 82, t, 0.18, "square", 0.12)
        noise(o, t, 0.2, 900, 0.6, "lowpass")
        break
    }
  } catch {
    // Sem áudio, segue em silêncio.
  }
}
