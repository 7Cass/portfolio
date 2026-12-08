"use client"

import { useFrame, useThree } from "@react-three/fiber"
import { useEffect, useMemo, useRef } from "react"
import * as THREE from "three"

/**
 * A superficie: uma malha de ladrilhos parados que so existe de verdade
 * quando alguem mexe nela.
 *
 * O hero anterior era uma CENA — torres girando, nevoa, cometas — e uma cena
 * se assiste. Esta e um INSTRUMENTO: em repouso e um reticulado de pontos
 * que quase nao se ve, e cada movimento do ponteiro escreve uma onda que
 * atravessa a malha inteira. O que o visitante ve na primeira tela nao e uma
 * animacao rodando, e a propria mao dele.
 *
 * E o mesmo motivo do resto do site — o bloco numa grade — na escala grande:
 * a marca (`Mark`) e quatro torres onde a crista levanta o bloco e acende o
 * violeta; aqui sao mil ladrilhos com a mesma regra. Marca e hero sao o
 * mesmo gesto em dois tamanhos.
 *
 * Seis decisoes seguram isso de pe:
 *
 * 1. **A onda e calculada, nao simulada.** Nao ha buffer de alturas nem
 *    ping-pong de textura: cada emissor e (x, y, nascimento, forca) e o
 *    vertex shader avalia o anel a partir da idade. Sem estado, o desenho e
 *    identico em qualquer framerate — e um ladrilho novo que entra por
 *    resize ja nasce na fase certa da onda que esta passando.
 * 2. **Tudo acontece no vertice, nada na CPU.** O quadro so escreve uniforms:
 *    dez `vec4` de emissor, o ponteiro e o tempo. Recompor matriz por
 *    instancia — o que a versao das torres fazia com 56 blocos — nao escala
 *    para os ~700 daqui.
 * 3. **A crista faz as duas coisas.** Ela levanta o ladrilho (escala + z na
 *    direcao da camera) e acende o violeta. Nunca uma sem a outra: e isso
 *    que faz a cor parecer consequencia do movimento, e nao pintura.
 * 4. **O poco do ponteiro e continuo.** Alem dos aneis, o campo levanta sob
 *    a mao parada. Sem ele a malha so responde a velocidade e o ponteiro
 *    parado nao existe — a interface fica "morta entre gestos".
 * 5. **Tres fontes de onda, e so uma e automatica:** o golpe de abertura, o
 *    gesto (rastro e clique) e o pulso de ocioso — que espera o gesto
 *    terminar e existe pelo toque, onde nao ha ponteiro nenhum.
 * 6. **O blending muda com o tema.** Aditivo no escuro, onde a crista e luz
 *    e o que se ve e a soma; normal no papel, onde ela e tinta. Somar luz
 *    sobre papel branco nao produz nada.
 */

interface Reading {
  /** Ponteiro em coordenadas normalizadas da secao, -1..1. */
  x: number
  y: number
  inside: boolean
  pressed: boolean
}

interface FieldProps {
  pointer: React.RefObject<Reading>
  /** Ladrilho em repouso. */
  base: string
  /** Ladrilho na crista. */
  accent: string
  /** No escuro a crista e luz e o material soma; no papel, nao. */
  additive: boolean
  /** Lado da celula em pixels de CSS. Maior no mobile: menos instancias. */
  cell: number
}

/** Emissores vivos ao mesmo tempo. Mais que isto so alarga o loop do shader. */
const RIPPLES = 10

/** Velocidade da frente de onda, em unidades de mundo por segundo. */
const SPEED = 3.1
/** Largura do anel. Em passos de celula, ~2.5 celulas. */
const WIDTH = 0.9
/** Quantas cristas cabem dentro do envelope. */
const RING = 2.3
/** Quanto a onda apaga por segundo de idade. */
const DECAY = 1.45

/** Raio do poco do ponteiro, em unidades de mundo. */
const REACH = 1.15

/** Quanto a crista puxa o ladrilho na direcao da camera. */
const LIFT = 0.62

/** Distancia minima entre dois emissores, em passos de celula. */
const EMIT_EVERY = 1.1
/** Sem ninguem mexendo, a malha pulsa sozinha neste intervalo (s). */
const IDLE_EVERY = 5.2
/** Quanto tempo depois do ultimo gesto a malha volta a pulsar sozinha. */
const IDLE_AFTER = 3.4
/** Instante do golpe de abertura, contado do primeiro quadro. */
const OPENING = 0.5

const vertexShader = /* glsl */ `
  attribute vec2 aCell;
  attribute float aSeed;

  uniform float uTime;
  uniform vec2 uPointer;
  uniform float uHold;
  uniform float uSize;
  uniform float uBreath;
  uniform vec4 uRipples[${RIPPLES}];

  varying float vCrest;
  varying float vSeed;

  void main() {
    // Respiro: duas ondas planas em angulos diferentes. Uma so seria uma
    // listra viajando; a soma das duas e interferencia, que nao se lê como
    // um gradiente animado. A amplitude e baixa de proposito — isto e o
    // rumor de fundo, nao o assunto.
    float h = uBreath * (
      sin(dot(aCell, vec2(0.62, 0.41)) - uTime * 0.45) * 0.6 +
      sin(dot(aCell, vec2(-0.33, 0.57)) + uTime * 0.31) * 0.4
    );

    // O poco: o campo levanta sob a mao, mesmo parada.
    float dp = length(aCell - uPointer);
    h += uHold * exp(-(dp * dp) / (${REACH.toFixed(2)} * ${REACH.toFixed(2)}));

    // Os aneis. Cada emissor e a mesma funcao avaliada na propria idade:
    // uma gaussiana que caminha para fora (a frente) vezes um cosseno (as
    // cristas dentro dela) vezes a queda exponencial (a vida).
    for (int i = 0; i < ${RIPPLES}; i++) {
      vec4 r = uRipples[i];
      if (r.w <= 0.0) continue;

      float age = uTime - r.z;
      if (age < 0.0) continue;

      float d = length(aCell - r.xy);
      float front = age * ${SPEED.toFixed(2)};
      float offset = (d - front) / ${WIDTH.toFixed(2)};
      float envelope = exp(-offset * offset) * exp(-age * ${DECAY.toFixed(2)});
      h += r.w * envelope * cos((d - front) * ${RING.toFixed(2)});
    }

    vCrest = h;
    vSeed = aSeed;

    // A crista cresce o ladrilho e o traz para a camera. O piso de 0.24
    // impede que o vale vire ponto invisivel: no fundo do vale o ladrilho
    // encolhe e apaga, mas continua sendo um ladrilho.
    float scale = uSize * clamp(1.0 + h * 0.8, 0.24, 2.6);
    vec3 world = vec3(aCell + position.xy * scale, h * ${LIFT.toFixed(2)});

    gl_Position = projectionMatrix * modelViewMatrix * vec4(world, 1.0);
  }
`

const fragmentShader = /* glsl */ `
  uniform vec3 uBase;
  uniform vec3 uAccent;
  uniform float uRest;

  varying float vCrest;
  varying float vSeed;

  void main() {
    // A faixa do realce comeca acima de zero: o respiro sozinho nao acende
    // nada. So o gesto acende.
    // A faixa e estreita de proposito: o ladrilho que a onda levanta tem de
    // acender junto. Com o realce so no topo da faixa sobrava um estado
    // intermediario — ladrilho grande e apagado — que na tela le como
    // quadrado sujo, e nao como crista.
    float lit = smoothstep(0.05, 0.58, vCrest);
    // O vale nao inverte a cor, so apaga. Inverter daria um negativo do
    // campo, que le como erro de render.
    float dip = smoothstep(-0.55, 0.0, vCrest);

    vec3 color = mix(uBase, uAccent, lit);
    // O repouso nao e uniforme: cada ladrilho carrega um peso proprio,
    // sorteado uma vez. Uma malha de mil quadrados todos no mesmo alfa le
    // como textura de CSS; com a variacao ela le como material. A crista
    // ignora o sorteio — a onda precisa chegar inteira em todo mundo.
    float rest = uRest * (0.62 + vSeed * 0.76);
    float alpha = clamp(rest * mix(0.3, 1.0, dip) + lit * 0.85, 0.0, 1.0);

    gl_FragColor = vec4(color, alpha);
  }
`

/** Quadrado unitario cru: uma `PlaneGeometry` daria os mesmos 4 vertices e
 *  ainda precisaria ser descartada com cuidado, porque os atributos dela
 *  passariam a ser compartilhados com a geometria instanciada. */
const QUAD = new Float32Array([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0])
const QUAD_INDEX = [0, 1, 2, 0, 2, 3]

export function Field({ pointer, base, accent, additive, cell }: FieldProps) {
  const material = useRef<THREE.ShaderMaterial>(null)
  const { viewport, size } = useThree()

  // Passo em unidades de mundo a partir do passo em pixels: e o que mantem a
  // celula do mesmo tamanho aparente em qualquer tela, em vez de a malha
  // ficar grossa no monitor grande.
  const step = (cell / size.height) * viewport.height
  const cols = Math.ceil(viewport.width / step) + 2
  const rows = Math.ceil(viewport.height / step) + 2

  const geometry = useMemo(() => {
    const count = cols * rows
    const cells = new Float32Array(count * 2)
    const seeds = new Float32Array(count)

    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const i = r * cols + c
        cells[i * 2] = (c - (cols - 1) / 2) * step
        cells[i * 2 + 1] = (r - (rows - 1) / 2) * step
        seeds[i] = Math.random()
      }
    }

    const g = new THREE.InstancedBufferGeometry()
    g.setIndex(QUAD_INDEX)
    g.setAttribute("position", new THREE.Float32BufferAttribute(QUAD, 3))
    g.setAttribute("aCell", new THREE.InstancedBufferAttribute(cells, 2))
    g.setAttribute("aSeed", new THREE.InstancedBufferAttribute(seeds, 1))
    g.instanceCount = count
    return g
  }, [cols, rows, step])

  useEffect(() => () => geometry.dispose(), [geometry])

  // O r3f nao guarda este objeto: ele copia os valores para dentro do
  // material. Quem escreve por frame escreve em `material.current.uniforms`.
  const initial = useMemo(
    () => ({
      uTime: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uHold: { value: 0 },
      uSize: { value: 0.1 },
      uBreath: { value: 0 },
      uRest: { value: 0.19 },
      uBase: { value: new THREE.Color(base) },
      uAccent: { value: new THREE.Color(accent) },
      uRipples: {
        value: Array.from({ length: RIPPLES }, () => new THREE.Vector4()),
      },
    }),
    // Cor entra por efeito; recriar o objeto recompilaria o material.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  )

  useEffect(() => {
    const uniforms = material.current?.uniforms
    if (!uniforms) return
    uniforms.uBase.value.set(base)
    uniforms.uAccent.value.set(accent)
  }, [base, accent])

  /** Estado do emissor: onde caiu o ultimo, qual slot usar, e o instante do
   *  pulso automatico. Vive em ref porque nada disto e desenho de React. */
  const emitter = useRef({
    slot: 0,
    x: 0,
    y: 0,
    seeded: false,
    pressed: false,
    opened: false,
    auto: 0,
    gesture: -99,
  })
  const eased = useRef({ x: 0, y: 0, hold: 0 })

  useFrame((state, delta) => {
    const uniforms = material.current?.uniforms
    if (!uniforms) return

    const time = state.clock.elapsedTime
    const stepTime = Math.min(delta, 0.1)
    const reading = pointer.current
    const ripples = uniforms.uRipples.value as THREE.Vector4[]
    const slots = emitter.current

    // NDC da secao -> unidades de mundo do plano.
    const px = reading.x * (viewport.width / 2)
    const py = reading.y * (viewport.height / 2)

    const push = (x: number, y: number, strength: number) => {
      ripples[slots.slot].set(x, y, time, strength)
      slots.slot = (slots.slot + 1) % RIPPLES
    }

    // O golpe de abertura. A malha nao entra por fade: ela e atingida uma
    // vez, e a onda dessa batida atravessa o campo enquanto o titulo ainda
    // esta se revelando. E a unica animacao do hero que nao veio de um
    // gesto — existe porque a primeira impressao nao pode depender de o
    // visitante ter movido o mouse.
    if (!slots.opened && time > OPENING) {
      slots.opened = true
      slots.auto = time
      push(viewport.width * 0.16, -viewport.height * 0.04, 0.85)
    }

    if (!slots.seeded) {
      slots.x = px
      slots.y = py
      slots.seeded = true
    }

    // Um emissor a cada tanto de distancia percorrida, e nao a cada frame:
    // por tempo, o gesto lento cobriria o campo de aneis e o rapido sairia
    // picotado. Por distancia, o rastro tem a mesma densidade em qualquer
    // velocidade — e a forca vem de quanto se andou entre um e outro, que
    // e o que da peso ao gesto rapido.
    if (reading.inside) {
      const moved = Math.hypot(px - slots.x, py - slots.y)
      if (moved > step * EMIT_EVERY) {
        push(px, py, Math.min(0.26 + moved * 0.2, 0.62))
        slots.x = px
        slots.y = py
        slots.gesture = time
      }
    }

    // O clique e o unico gesto que o campo trata como evento, nao como
    // percurso: um pulso forte no ponto exato.
    if (reading.pressed && !slots.pressed) {
      push(px, py, 1.0)
      slots.gesture = time
    }
    slots.pressed = reading.pressed

    // E sem ninguem por perto a malha ainda respira: um pulso fraco de
    // tempos em tempos, de um ponto qualquer. E o que o toque ve — no
    // celular nao ha ponteiro, e um campo que so responde ao mouse seria
    // um retangulo vazio metade das visitas. So que ele espera o gesto
    // terminar: um pulso sorteado no meio de um movimento da mao nao le
    // como vida, le como ruido em cima do que a pessoa esta fazendo.
    if (
      time - slots.auto > IDLE_EVERY &&
      time - slots.gesture > IDLE_AFTER
    ) {
      slots.auto = time
      push(
        (Math.random() - 0.5) * viewport.width * 0.8,
        (Math.random() - 0.5) * viewport.height * 0.8,
        0.42
      )
    }

    // O poco atrasa como o anel do cursor atrasa: os dois sao a mesma mao na
    // tela, e um seguindo direto enquanto o outro amortece se descola no
    // gesto rapido, que e justamente quando se olha.
    const follow = 1 - Math.exp(-13 * stepTime)
    eased.current.x += (px - eased.current.x) * follow
    eased.current.y += (py - eased.current.y) * follow
    const target = reading.inside ? 1 : 0
    eased.current.hold += (target - eased.current.hold) * (1 - Math.exp(-6 * stepTime))

    uniforms.uPointer.value.set(eased.current.x, eased.current.y)
    uniforms.uHold.value = eased.current.hold * 0.72
    uniforms.uSize.value = step * 0.17
    uniforms.uBreath.value = 0.1
    uniforms.uTime.value = time
  })

  return (
    <mesh geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        ref={material}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={initial}
        transparent
        depthWrite={false}
        blending={additive ? THREE.AdditiveBlending : THREE.NormalBlending}
      />
    </mesh>
  )
}
