import { pointer, trackPointer } from "@/lib/pointer"

/**
 * A superfície do hero, em WebGL2 cru.
 *
 * Uma malha de ladrilhos parados que só existe de verdade quando alguém mexe
 * nela. Em repouso é um reticulado de pontos que quase não se vê; cada
 * movimento da mão escreve uma onda que atravessa a malha inteira. O que o
 * visitante vê atrás do nome não é uma animação rodando, é a própria mão.
 *
 * A versão anterior era react-three-fiber + three (~250KB gz, sempre
 * ligada). O desenho é o mesmo; o que mudou foi o custo: um programa, um
 * VAO, um punhado de uniforms e uma matriz feita à mão. Nada aqui precisa de
 * cena, câmera ou material — precisa de um `drawArraysInstanced`.
 *
 * As decisões que seguram isso de pé (vêm da versão antiga, não desfaça sem
 * ler):
 *
 * 1. **A onda é calculada, não simulada.** Não há buffer de alturas nem
 *    ping-pong de textura: cada emissor é (x, y, nascimento, força) e o
 *    vertex shader avalia o anel a partir da idade. Sem estado, o desenho é
 *    idêntico em qualquer framerate — e um ladrilho novo que entra por resize
 *    já nasce na fase certa da onda que está passando.
 * 2. **Tudo acontece no vértice, nada na CPU.** O quadro só escreve
 *    uniforms: dez `vec4` de emissor, o ponteiro, o tempo e a matriz.
 * 3. **A crista faz as duas coisas.** Levanta o ladrilho (escala + z na
 *    direção da câmera) e acende o laranja. Nunca uma sem a outra: é isso
 *    que faz a cor parecer consequência do movimento, e não pintura.
 * 4. **O poço do ponteiro é contínuo.** Além dos anéis, o campo levanta sob
 *    a mão parada. Sem ele a malha só responde à velocidade, e a interface
 *    fica "morta entre gestos".
 * 5. **Três fontes de onda, e só uma é automática:** o golpe de abertura, o
 *    gesto (rastro e toque) e o pulso de ocioso — que espera o gesto
 *    terminar.
 * 6. **Tudo em unidades de célula.** A grade, os anéis, o poço e o
 *    levantamento são medidos em células, e a célula em pixels de CSS. É o
 *    que mantém a onda com a mesma cara num monitor grande e num celular —
 *    na versão antiga as constantes eram em unidades de mundo, que dependiam
 *    da altura da tela.
 *
 * E duas que são novas:
 *
 * 7. **Blending normal, em alfa pré-multiplicado.** O aditivo era para o
 *    tema escuro; somar luz sobre papel não produz nada. Normal funciona nos
 *    dois, e o tema só troca as cores.
 * 8. **A superfície fica atrás do nome.** O hero é do nome cinético; isto é
 *    textura. O repouso é baixo de propósito e o laranja só existe onde a mão
 *    passa.
 */

/** Emissores vivos ao mesmo tempo. Mais que isto só alarga o loop do shader. */
const RIPPLES = 10

/** Velocidade da frente de onda, em células por segundo. */
const SPEED = 8.9
/** Largura do anel, em células. */
const WIDTH = 2.6
/** Frequência das cristas dentro do envelope, em radianos por célula
 *  (comprimento de onda de ~8 células). */
const RING = 0.8
/** Quanto a onda apaga por segundo de idade. */
const DECAY = 1.45

/** Raio do poço do ponteiro, em células. */
const REACH = 3.3
/** Altura do poço com a mão parada em cima. Era 0.72 na versão antiga, o
 *  que passava da faixa do realce: a mão parada deixava uma mancha laranja
 *  fixa atrás do nome. Aqui o poço levanta e esquenta, mas só acende de vez
 *  quando um anel passa por cima — o laranja é do gesto, não da presença. */
const HOLD = 0.34
/** Amplitude do respiro de fundo. Baixa: é rumor, não assunto. */
const BREATH = 0.1

/** Quanto a crista puxa o ladrilho na direção da câmera, em células. */
const LIFT = 1.8
/** Lado do ladrilho em repouso, em frações da célula. */
const TILE = 0.12
/** Alfa médio do ladrilho em repouso. Perto dos 18% da grade estática, para
 *  a troca de uma pela outra não se notar. */
const REST = 0.16

/** Inclinação máxima do plano na direção da mão, em radianos (~4° e ~3°). */
const TILT_Y = 0.07
const TILT_X = 0.05

/** Distância mínima entre dois emissores do rastro, em células. */
const EMIT_EVERY = 1.1
/** Sem ninguém mexendo, a malha pulsa sozinha neste intervalo (s). */
const IDLE_EVERY = 5.2
/** Quanto tempo depois do último gesto a malha volta a pulsar sozinha. */
const IDLE_AFTER = 3.4
/** Instante do golpe de abertura, contado do primeiro quadro. */
const OPENING = 0.5

/** Campo de visão vertical. Só decide quanto o levantamento vira paralaxe. */
const FOV = (46 * Math.PI) / 180

/** Teto de densidade de pixels. A malha é feita de quadrados pequenos e
 *  foscos: acima disto a diferença não se vê, e o custo é de preenchimento. */
const DPR_FINE = 1.5
const DPR_COARSE = 1

/** Medição de qualidade: descarta o aquecimento (compilação de shader,
 *  primeira subida de textura do browser), mede um tanto de quadros e
 *  compara a média com o orçamento. 22ms deixa passar 60Hz com folga e
 *  pega o aparelho que não segura nem 45. */
const WARMUP = 10
const SAMPLE = 45
const BUDGET = 22
/** Quanto a célula cresce no rebaixamento: metade das instâncias. */
const DOWNGRADE_CELL = 1.4

/** Célula padrão, se o host não declarar `--cell`. */
const CELL_FALLBACK = 44

const vertexSource = /* glsl */ `#version 300 es
layout(location = 0) in vec2 aCorner;
layout(location = 1) in vec2 aCell;
layout(location = 2) in float aSeed;

uniform mat4 uMatrix;
uniform float uTime;
uniform float uStep;
uniform vec2 uPointer;
uniform float uHold;
uniform vec4 uRipples[${RIPPLES}];

out float vCrest;
out float vSeed;
out vec2 vCorner;

void main() {
  // Respiro: duas ondas planas em ângulos diferentes. Uma só seria uma
  // listra viajando; a soma das duas é interferência, que não se lê como um
  // gradiente animado.
  float h = ${BREATH.toFixed(2)} * (
    sin(dot(aCell, vec2(0.215, 0.142)) - uTime * 0.45) * 0.6 +
    sin(dot(aCell, vec2(-0.115, 0.198)) + uTime * 0.31) * 0.4
  );

  // O poço: o campo levanta sob a mão, mesmo parada.
  vec2 toPointer = aCell - uPointer;
  h += uHold * exp(-dot(toPointer, toPointer) / ${(REACH * REACH).toFixed(3)});

  // Os anéis. Cada emissor é a mesma função avaliada na própria idade: uma
  // gaussiana que caminha para fora (a frente) vezes um cosseno (as cristas
  // dentro dela) vezes a queda exponencial (a vida).
  for (int i = 0; i < ${RIPPLES}; i++) {
    vec4 r = uRipples[i];
    if (r.w <= 0.0) continue;

    float age = uTime - r.z;
    if (age < 0.0) continue;

    float d = length(aCell - r.xy) - age * ${SPEED.toFixed(2)};
    float offset = d / ${WIDTH.toFixed(2)};
    float envelope = exp(-offset * offset) * exp(-age * ${DECAY.toFixed(2)});
    h += r.w * envelope * cos(d * ${RING.toFixed(2)});
  }

  vCrest = h;
  vSeed = aSeed;
  vCorner = aCorner;

  // A crista cresce o ladrilho e o traz para a câmera. O piso de 0.24 impede
  // que o vale vire ponto invisível: no fundo do vale o ladrilho encolhe e
  // apaga, mas continua sendo um ladrilho.
  float size = uStep * ${TILE.toFixed(3)} * clamp(1.0 + h * 0.8, 0.24, 2.6);
  vec3 world = vec3(aCell * uStep + aCorner * size, h * ${LIFT.toFixed(2)} * uStep);

  gl_Position = uMatrix * vec4(world, 1.0);
}
`

const fragmentSource = /* glsl */ `#version 300 es
precision mediump float;

uniform vec3 uBase;
uniform vec3 uAccent;

in float vCrest;
in float vSeed;
in vec2 vCorner;

out vec4 outColor;

void main() {
  // A faixa do realce começa acima de zero: o respiro sozinho não acende
  // nada. E é estreita de propósito: o ladrilho que a onda levanta tem de
  // acender junto. Com o realce só no topo sobrava um estado intermediário —
  // ladrilho grande e apagado — que na tela lê como quadrado sujo.
  float lit = smoothstep(0.05, 0.58, vCrest);
  // O vale não inverte a cor, só apaga. Inverter daria um negativo do campo,
  // que lê como erro de render.
  float dip = smoothstep(-0.55, 0.0, vCrest);

  vec3 color = mix(uBase, uAccent, lit);
  // O repouso não é uniforme: cada ladrilho carrega um peso próprio,
  // sorteado uma vez. Mil quadrados no mesmo alfa leem como textura de CSS;
  // com a variação, como material. A crista ignora o sorteio — a onda
  // precisa chegar inteira em todo mundo.
  float rest = ${REST.toFixed(3)} * (0.62 + vSeed * 0.76);
  float alpha = clamp(rest * mix(0.3, 1.0, dip) + lit * 0.85, 0.0, 1.0);

  // Antisserrilhado da borda pelo próprio quadrado, em vez de MSAA no
  // contexto: com a inclinação as bordas saem do eixo e cintilariam, e
  // multisample custaria a tela inteira para salvar uns pixels por ladrilho.
  float edge = 0.5 - max(abs(vCorner.x), abs(vCorner.y));
  alpha *= clamp(edge / max(fwidth(edge), 1e-4) + 0.5, 0.0, 1.0);

  // Pré-multiplicado: é o que o compositor da página espera do canvas.
  outColor = vec4(color * alpha, alpha);
}
`

export interface SurfaceOptions {
  /** O primeiro quadro foi desenhado: hora de mostrar o canvas. */
  onReady?: () => void
  /** O motor desistiu (contexto perdido, aparelho lento demais). Ele já se
   *  desmontou sozinho; quem chamou só precisa voltar para a grade parada. */
  onFail?: () => void
}

export interface Surface {
  destroy(): void
}

type RGB = [number, number, number]

function parseColor(value: string): RGB | null {
  const text = value.trim()
  const hex = text.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i)
  if (hex) {
    let digits = hex[1]
    if (digits.length === 3) digits = digits.replace(/./g, "$&$&")
    const n = parseInt(digits, 16)
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
  }
  const rgb = text.match(/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i)
  if (rgb) return [+rgb[1] / 255, +rgb[2] / 255, +rgb[3] / 255]
  return null
}

function compile(gl: WebGL2RenderingContext, type: number, source: string) {
  const shader = gl.createShader(type)
  if (!shader) return null
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.warn("[HeroSurface] shader:", gl.getShaderInfoLog(shader))
    gl.deleteShader(shader)
    return null
  }
  return shader
}

/** Multiplicação 4×4 em coluna-maior, escrita em `out`. */
function multiply(out: Float32Array, a: Float32Array, b: Float32Array) {
  for (let col = 0; col < 4; col += 1) {
    for (let row = 0; row < 4; row += 1) {
      let sum = 0
      for (let k = 0; k < 4; k += 1) sum += a[k * 4 + row] * b[col * 4 + k]
      out[col * 4 + row] = sum
    }
  }
  return out
}

/**
 * Liga a superfície no canvas. O `host` é a referência de tudo: o tamanho, a
 * célula (`--cell` no estilo dele) e o retângulo contra o qual o ponteiro é
 * convertido. Devolve `null` se não houver WebGL2 ou o shader não compilar.
 */
export function createSurface(
  canvas: HTMLCanvasElement,
  host: HTMLElement,
  options: SurfaceOptions = {}
): Surface | null {
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    // Textura de fundo não justifica acordar a GPU dedicada de um notebook.
    powerPreference: "low-power",
  })
  if (!gl) return null

  const vertex = compile(gl, gl.VERTEX_SHADER, vertexSource)
  const fragment = compile(gl, gl.FRAGMENT_SHADER, fragmentSource)
  const program = gl.createProgram()
  if (!vertex || !fragment || !program) {
    gl.getExtension("WEBGL_lose_context")?.loseContext()
    return null
  }
  gl.attachShader(program, vertex)
  gl.attachShader(program, fragment)
  gl.linkProgram(program)
  gl.deleteShader(vertex)
  gl.deleteShader(fragment)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.warn("[HeroSurface] program:", gl.getProgramInfoLog(program))
    gl.deleteProgram(program)
    gl.getExtension("WEBGL_lose_context")?.loseContext()
    return null
  }
  gl.useProgram(program)

  const u = {
    matrix: gl.getUniformLocation(program, "uMatrix"),
    time: gl.getUniformLocation(program, "uTime"),
    step: gl.getUniformLocation(program, "uStep"),
    pointer: gl.getUniformLocation(program, "uPointer"),
    hold: gl.getUniformLocation(program, "uHold"),
    ripples: gl.getUniformLocation(program, "uRipples"),
    base: gl.getUniformLocation(program, "uBase"),
    accent: gl.getUniformLocation(program, "uAccent"),
  }

  // Um quadrado unitário em strip, compartilhado por todas as instâncias; e
  // um buffer intercalado por instância: centro da célula (em células) e o
  // sorteio do alfa de repouso.
  const vao = gl.createVertexArray()
  const corners = gl.createBuffer()
  const cells = gl.createBuffer()
  gl.bindVertexArray(vao)

  gl.bindBuffer(gl.ARRAY_BUFFER, corners)
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-0.5, -0.5, 0.5, -0.5, -0.5, 0.5, 0.5, 0.5]),
    gl.STATIC_DRAW
  )
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)

  gl.bindBuffer(gl.ARRAY_BUFFER, cells)
  gl.enableVertexAttribArray(1)
  gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 12, 0)
  gl.vertexAttribDivisor(1, 1)
  gl.enableVertexAttribArray(2)
  gl.vertexAttribPointer(2, 1, gl.FLOAT, false, 12, 8)
  gl.vertexAttribDivisor(2, 1)

  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
  gl.clearColor(0, 0, 0, 0)

  const coarse = window.matchMedia("(pointer: coarse)").matches

  // ——— Estado ———

  let dead = false
  let ready = false
  let frame = 0
  let resizeFrame = 0

  /** Relógio próprio: só anda com o loop rodando. Os emissores nascem nele,
   *  então uma pausa (aba escondida, hero fora da tela) congela a onda no
   *  meio em vez de deixá-la ter passado inteira sem ninguém ver. */
  let time = 0
  let last = 0

  let onScreen = false
  let pageVisible = document.visibilityState === "visible"

  let width = 0
  let height = 0
  let step = CELL_FALLBACK
  let count = 0
  let cols = 0
  let rows = 0
  let dprCap = coarse ? DPR_COARSE : DPR_FINE
  let cellScale = 1

  const ripples = new Float32Array(RIPPLES * 4)
  const emitter = {
    slot: 0,
    x: 0,
    y: 0,
    /** O rastro tem âncora: falso quando a mão está fora do host. */
    anchored: false,
    /** Onde a mão estava no quadro anterior, em células. */
    prevX: 0,
    prevY: 0,
    movedAt: 0,
    opened: false,
    auto: 0,
    gesture: -99,
  }
  const eased = { x: 0, y: 0, hold: 0, tiltX: 0, tiltY: 0 }

  const quality = { warm: 0, samples: 0, total: 0, stage: 0, measuring: true }

  const projection = new Float32Array(16)
  const view = new Float32Array(16)
  const rotation = new Float32Array(16)
  const scratch = new Float32Array(16)
  const matrix = new Float32Array(16)

  // ——— Cor ———

  /** O tema vive em variáveis de CSS no <html>; o shader só sabe de
   *  floats. Uma cor que não se deixa ler mantém a anterior. */
  const readColors = () => {
    const style = getComputedStyle(document.documentElement)
    const base = parseColor(style.getPropertyValue("--color-ink"))
    const accent = parseColor(style.getPropertyValue("--color-signal"))
    if (base) gl.uniform3fv(u.base, base)
    if (accent) gl.uniform3fv(u.accent, accent)
  }
  gl.uniform3fv(u.base, [0.07, 0.07, 0.067])
  gl.uniform3fv(u.accent, [1, 0.29, 0.078])
  readColors()

  // ——— Grade ———

  const build = () => {
    // Duas células a mais nas bordas de cada lado: com a inclinação e a
    // paralaxe da crista, a borda do plano entraria na tela.
    const halfCols = Math.ceil(width / 2 / step) + 2
    const halfRows = Math.ceil(height / 2 / step) + 2
    if (halfCols * 2 + 1 === cols && halfRows * 2 + 1 === rows) return
    cols = halfCols * 2 + 1
    rows = halfRows * 2 + 1
    count = cols * rows

    // A grade é centrada numa célula, não entre duas: é o que a grade
    // estática do CSS faz com `background-position: center`, e a troca de
    // uma pela outra cai no mesmo lugar.
    const data = new Float32Array(count * 3)
    let i = 0
    for (let r = -halfRows; r <= halfRows; r += 1) {
      for (let c = -halfCols; c <= halfCols; c += 1) {
        data[i] = c
        data[i + 1] = r
        data[i + 2] = Math.random()
        i += 3
      }
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, cells)
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW)
  }

  const resize = () => {
    if (dead) return
    width = host.clientWidth
    height = host.clientHeight

    // A célula vem do CSS do host — a mesma variável que desenha a grade
    // estática. Uma fonte só, e a media query fica onde o resto delas está.
    const declared = parseFloat(getComputedStyle(host).getPropertyValue("--cell"))
    const nextStep = (declared > 0 ? declared : CELL_FALLBACK) * cellScale
    if (nextStep !== step) {
      step = nextStep
      cols = 0
    }

    const dpr = Math.min(window.devicePixelRatio || 1, dprCap)
    const w = Math.max(1, Math.round(width * dpr))
    const h = Math.max(1, Math.round(height * dpr))
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
    }
    gl.viewport(0, 0, w, h)
    build()

    // Câmera a uma distância em que, no plano z = 0, uma unidade é um pixel
    // de CSS. Assim a grade em células vira pixels sem conta nenhuma, e o
    // levantamento vira paralaxe de verdade.
    const distance = height / 2 / Math.tan(FOV / 2)
    const f = 1 / Math.tan(FOV / 2)
    const near = distance * 0.1
    const far = distance * 3
    projection.fill(0)
    projection[0] = f / Math.max(width / Math.max(height, 1), 1e-3)
    projection[5] = f
    projection[10] = (far + near) / (near - far)
    projection[11] = -1
    projection[14] = (2 * far * near) / (near - far)

    view.fill(0)
    view[0] = view[5] = view[10] = view[15] = 1
    view[14] = -distance
  }

  // ——— Ondas ———

  const push = (x: number, y: number, strength: number) => {
    const o = emitter.slot * 4
    ripples[o] = x
    ripples[o + 1] = y
    ripples[o + 2] = time
    ripples[o + 3] = strength
    emitter.slot = (emitter.slot + 1) % RIPPLES
  }

  /** Ponto de tela -> células do plano, contra o retângulo do host lido
   *  agora: o hero sobe com a rolagem. */
  const toCells = (clientX: number, clientY: number, box: DOMRect) => ({
    x: (clientX - box.left - box.width / 2) / step,
    y: -(clientY - box.top - box.height / 2) / step,
    inside:
      clientX >= box.left &&
      clientX <= box.right &&
      clientY >= box.top &&
      clientY <= box.bottom,
  })

  // O toque não passa pelo ponteiro compartilhado (de propósito: o dedo rola
  // a página). Então o toque entra como evento: um pulso forte onde caiu. No
  // mouse ele vale no `pointerdown`; no dedo só no `pointerup` que não foi
  // cancelado — quando o browser assume o gesto para rolar, ele manda
  // `pointercancel`, e a rolagem não deve bater na malha.
  const taps = new Set<number>()
  const strike = (event: PointerEvent) => {
    if (!running()) return
    const hit = toCells(event.clientX, event.clientY, host.getBoundingClientRect())
    if (!hit.inside) return
    push(hit.x, hit.y, 1)
    emitter.gesture = time
  }
  const onDown = (event: PointerEvent) => {
    if (event.pointerType === "touch") taps.add(event.pointerId)
    else strike(event)
  }
  const onUp = (event: PointerEvent) => {
    if (taps.delete(event.pointerId)) strike(event)
  }
  const onCancel = (event: PointerEvent) => {
    taps.delete(event.pointerId)
  }

  // ——— Quadro ———

  const running = () => !dead && onScreen && pageVisible

  const measure = (interval: number) => {
    if (!quality.measuring) return
    if (quality.warm < WARMUP) {
      quality.warm += 1
      return
    }
    // Um intervalo enorme é pausa (aba, depurador), não lentidão.
    if (interval > 250) return
    quality.total += interval
    quality.samples += 1
    if (quality.samples < SAMPLE) return

    const average = quality.total / quality.samples
    quality.warm = quality.samples = quality.total = 0
    if (average <= BUDGET) {
      quality.measuring = false
      return
    }
    // Primeiro degrau: menos pixel e menos ladrilho. O segundo é desistir —
    // a grade parada é melhor que uma superfície engasgando atrás do nome.
    if (quality.stage === 0) {
      quality.stage = 1
      dprCap = 1
      cellScale = DOWNGRADE_CELL
      resize()
      return
    }
    quality.measuring = false
    fail()
  }

  const tick = (now: number) => {
    frame = 0
    if (!running()) return

    const interval = last ? now - last : 0
    last = now
    if (interval) measure(interval)
    if (dead) return

    const delta = Math.min(interval / 1000, 0.1)
    time += delta

    if (width > 0 && height > 0) {
      const box = host.getBoundingClientRect()
      const hand = toCells(pointer.x, pointer.y, box)
      const inside = pointer.inside && hand.inside

      // O golpe de abertura. A malha não entra só por fade: ela é atingida
      // uma vez, e a onda atravessa o campo enquanto o nome se revela. A
      // primeira impressão não pode depender de o visitante mexer o mouse.
      if (!emitter.opened && time > OPENING) {
        emitter.opened = true
        emitter.auto = time
        push((width * 0.16) / step, (-height * 0.04) / step, 0.85)
      }

      // Um emissor a cada tanto de distância percorrida, e não a cada
      // quadro: por tempo, o gesto lento cobriria o campo de anéis e o rápido
      // sairia picotado. A força vem de quanto se andou, que é o que dá peso
      // ao gesto rápido. E só conta movimento da mão: com o mouse parado e a
      // página rolando, o ponto relativo anda, mas ninguém fez gesto.
      if (!inside) {
        emitter.anchored = false
      } else if (!emitter.anchored) {
        emitter.anchored = true
        emitter.x = hand.x
        emitter.y = hand.y
      } else if (pointer.movedAt === emitter.movedAt) {
        // Quadro sem movimento da mão: se o ponto relativo andou, foi a
        // página. A âncora anda junto, e a distância já acumulada do gesto
        // (o mouse lento cruza vários quadros sem evento) fica.
        emitter.x += hand.x - emitter.prevX
        emitter.y += hand.y - emitter.prevY
      } else {
        const moved = Math.hypot(hand.x - emitter.x, hand.y - emitter.y)
        if (moved > EMIT_EVERY) {
          push(hand.x, hand.y, Math.min(0.26 + moved * 0.07, 0.62))
          emitter.x = hand.x
          emitter.y = hand.y
          emitter.gesture = time
        }
      }
      emitter.movedAt = pointer.movedAt
      emitter.prevX = hand.x
      emitter.prevY = hand.y

      // Sem ninguém por perto a malha ainda respira: um pulso fraco de tempos
      // em tempos. É o que o celular vê sem tocar. Só que ele espera o gesto
      // terminar: um pulso sorteado no meio de um movimento lê como ruído em
      // cima do que a pessoa está fazendo.
      if (time - emitter.auto > IDLE_EVERY && time - emitter.gesture > IDLE_AFTER) {
        emitter.auto = time
        push(
          ((Math.random() - 0.5) * width * 0.8) / step,
          ((Math.random() - 0.5) * height * 0.8) / step,
          0.42
        )
      }

      // O poço atrasa como o anel do cursor atrasa: os dois são a mesma mão.
      const follow = 1 - Math.exp(-13 * delta)
      if (inside) {
        eased.x += (hand.x - eased.x) * follow
        eased.y += (hand.y - eased.y) * follow
      }
      eased.hold += ((inside ? 1 : 0) - eased.hold) * (1 - Math.exp(-6 * delta))

      // A inclinação: o lado onde está a mão vem um pouco na direção da
      // câmera, como o poço. Lenta de propósito — é o plano inteiro, e ele
      // tem peso. Sem mão, um balanço mínimo: no celular é o que diz que
      // isto é uma superfície no espaço, e não um efeito chapado.
      const nx = inside ? (hand.x * step) / (width / 2) : Math.sin(time * 0.21) * 0.35
      const ny = inside ? (hand.y * step) / (height / 2) : Math.cos(time * 0.17) * 0.35
      const lean = 1 - Math.exp(-2.4 * delta)
      eased.tiltY += (-nx * TILT_Y - eased.tiltY) * lean
      eased.tiltX += (ny * TILT_X - eased.tiltX) * lean

      // Rx · Ry, em coluna-maior.
      const sy = Math.sin(eased.tiltY)
      const cy = Math.cos(eased.tiltY)
      const sx = Math.sin(eased.tiltX)
      const cx = Math.cos(eased.tiltX)
      rotation[0] = cy
      rotation[1] = sx * sy
      rotation[2] = -cx * sy
      rotation[3] = 0
      rotation[4] = 0
      rotation[5] = cx
      rotation[6] = sx
      rotation[7] = 0
      rotation[8] = sy
      rotation[9] = -sx * cy
      rotation[10] = cx * cy
      rotation[11] = 0
      rotation[12] = rotation[13] = rotation[14] = 0
      rotation[15] = 1
      multiply(scratch, view, rotation)
      multiply(matrix, projection, scratch)

      gl.uniformMatrix4fv(u.matrix, false, matrix)
      gl.uniform1f(u.time, time)
      gl.uniform1f(u.step, step)
      gl.uniform2f(u.pointer, eased.x, eased.y)
      gl.uniform1f(u.hold, eased.hold * HOLD)
      gl.uniform4fv(u.ripples, ripples)

      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.bindVertexArray(vao)
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count)

      if (!ready) {
        ready = true
        options.onReady?.()
      }
    }

    frame = requestAnimationFrame(tick)
  }

  const sync = () => {
    if (running()) {
      if (!frame) {
        last = 0
        frame = requestAnimationFrame(tick)
      }
    } else if (frame) {
      cancelAnimationFrame(frame)
      frame = 0
    }
  }

  // ——— Observadores ———

  const intersection = new IntersectionObserver(
    ([entry]) => {
      onScreen = entry.isIntersecting
      sync()
    },
    { rootMargin: "10% 0px" }
  )
  intersection.observe(host)

  // Redimensionar zera o canvas; agrupar no próximo quadro evita refazer a
  // grade a cada pixel de um arraste de janela.
  const resizer = new ResizeObserver(() => {
    if (resizeFrame || dead) return
    resizeFrame = requestAnimationFrame(() => {
      resizeFrame = 0
      resize()
    })
  })
  resizer.observe(host)

  const theme = new MutationObserver(readColors)
  theme.observe(document.documentElement, {
    attributes: true,
    // Só o tema: o Lenis liga e desliga classes no <html> a cada rolagem,
    // e cada uma custaria um getComputedStyle.
    attributeFilter: ["data-theme"],
  })

  const onVisibility = () => {
    pageVisible = document.visibilityState === "visible"
    sync()
  }

  // Sem `preventDefault`: não há restauração. Contexto perdido é a GPU
  // dizendo que não dá, e a grade parada é a resposta.
  const onLost = () => fail()

  const releasePointer = trackPointer()
  document.addEventListener("visibilitychange", onVisibility)
  canvas.addEventListener("webglcontextlost", onLost)
  window.addEventListener("pointerdown", onDown, { passive: true })
  window.addEventListener("pointerup", onUp, { passive: true })
  window.addEventListener("pointercancel", onCancel, { passive: true })

  resize()

  // ——— Desmontagem ———

  const destroy = () => {
    if (dead) return
    dead = true
    if (frame) cancelAnimationFrame(frame)
    if (resizeFrame) cancelAnimationFrame(resizeFrame)
    frame = resizeFrame = 0

    intersection.disconnect()
    resizer.disconnect()
    theme.disconnect()
    releasePointer()
    document.removeEventListener("visibilitychange", onVisibility)
    // Antes de perder o contexto: perder dispara `webglcontextlost`, e isso
    // não pode virar `onFail` de quem já está desmontando.
    canvas.removeEventListener("webglcontextlost", onLost)
    window.removeEventListener("pointerdown", onDown)
    window.removeEventListener("pointerup", onUp)
    window.removeEventListener("pointercancel", onCancel)

    if (!gl.isContextLost()) {
      gl.deleteBuffer(corners)
      gl.deleteBuffer(cells)
      gl.deleteVertexArray(vao)
      gl.deleteProgram(program)
      // O browser tem um teto de contextos vivos; soltar este agora, e não
      // quando o GC achar o canvas, é o que deixa uma navegação de ida e
      // volta não estourar o teto.
      gl.getExtension("WEBGL_lose_context")?.loseContext()
    }
  }

  function fail() {
    if (dead) return
    destroy()
    options.onFail?.()
  }

  return { destroy }
}
