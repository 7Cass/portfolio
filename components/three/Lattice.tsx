"use client"

import { useFrame, useThree } from "@react-three/fiber"
import { useEffect, useMemo, useRef } from "react"
import * as THREE from "three"
import { lensFocus } from "@/lib/lens"
import { pointerPosition } from "@/lib/pointer"

/**
 * Tres planos de reticulado empilhados em profundidade, visiveis apenas dentro
 * da abertura que segue o cursor.
 *
 * E o mesmo motivo da superficie do hero em outra escala, e o mesmo gesto: um
 * reticulado parado que so ganha forma onde o ponteiro passa. La o ponteiro
 * levanta ladrilhos; aqui ele abre um furo no papel e abaula o que aparece
 * dentro dele. Por isso o
 * recorte e a deformacao acontecem no shader e nao em CSS — a mascara precisa
 * ser de graca por frame, e o abaulamento so existe se o vertice souber onde o
 * ponteiro caiu depois da projecao.
 */

interface LatticeProps {
  base: string
  accent: string
  /** Raio da abertura em pixels de CSS. Muda com o estado do cursor. */
  radius: number
  /** Progresso da pagina, 0 a 1. Move as camadas em ritmos diferentes. */
  drift: React.RefObject<number>
  animate: boolean
}

/**
 * Extensao do reticulado em unidades de mundo. Precisa cobrir a camada mais
 * funda numa tela 21:9 e ainda sobrar margem para a deriva da rolagem — se
 * faltar, a borda da malha entra no furo e o efeito vira um retangulo.
 */
const EXT_X = 7.5
const EXT_Y = 4.8

/**
 * z, espacamento e opacidade de cada plano. O passo esta calibrado para umas
 * cinco celulas por raio de abertura: mais esparso vira uma cruz solta, mais
 * denso vira poeira cinza.
 */
const LAYERS = [
  { z: 0, step: 0.18, fade: 1 },
  { z: -1.6, step: 0.26, fade: 0.5 },
  { z: -3.4, step: 0.38, fade: 0.26 },
]

/** Quanto o vertice sob o cursor avanca em direcao a camera. */
const PULL = 1.2

function buildLattice() {
  const positions: number[] = []
  const fades: number[] = []

  for (const layer of LAYERS) {
    const cols = Math.round((EXT_X * 2) / layer.step)
    const rows = Math.round((EXT_Y * 2) / layer.step)
    const sx = (EXT_X * 2) / cols
    const sy = (EXT_Y * 2) / rows

    const push = (x: number, y: number) => {
      positions.push(x, y, layer.z)
      fades.push(layer.fade)
    }

    for (let r = 0; r <= rows; r += 1) {
      for (let c = 0; c <= cols; c += 1) {
        const x = -EXT_X + c * sx
        const y = -EXT_Y + r * sy

        // Cada linha e subdividida celula a celula: um segmento inteiro de
        // ponta a ponta ficaria reto sob o abaulamento, que acontece no
        // vertice. Sao as subdivisoes que fazem o reticulado curvar.
        if (c < cols) {
          push(x, y)
          push(x + sx, y)
        }
        if (r < rows) {
          push(x, y)
          push(x, y + sy)
        }
      }
    }
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3)
  )
  geometry.setAttribute("aFade", new THREE.Float32BufferAttribute(fades, 1))
  return geometry
}

const vertexShader = /* glsl */ `
  attribute float aFade;

  uniform float uTime;
  uniform vec2 uPointer;
  uniform float uAspect;
  uniform float uDrift;
  uniform float uFocus;

  varying float vFade;
  varying float vNear;

  void main() {
    vec3 p = position;

    // Cada camada anda num ritmo proprio conforme a pagina desce: e o que
    // produz paralaxe dentro de um furo de 200px.
    p.y += uDrift * (1.6 - aFade);
    p.z += sin(p.x * 0.7 + uTime * 0.42 + aFade * 3.0) * 0.11
         + cos(p.y * 0.58 - uTime * 0.31) * 0.11;

    vec4 view = modelViewMatrix * vec4(p, 1.0);
    vec4 clip = projectionMatrix * view;

    // Distancia ao ponteiro medida depois da projecao: o abaulamento segue o
    // cursor na tela, nao um ponto fixo no mundo, entao ele fica centrado na
    // abertura em qualquer profundidade.
    vec2 ndc = clip.xy / clip.w;
    float d = length(vec2((ndc.x - uPointer.x) * uAspect, ndc.y - uPointer.y));
    // A largura do abaulamento acompanha o raio da abertura: e a mesma lente
    // que abre o furo e amplia o que esta dentro dele. Com uma largura fixa,
    // crescer a abertura so revelaria mais reticulado reto.
    float bulge = exp(-(d * d) / (uFocus * uFocus) * 2.1);

    vNear = bulge;
    vFade = aFade;

    view.z += bulge * ${PULL.toFixed(2)} * (0.4 + aFade * 0.6);
    gl_Position = projectionMatrix * view;
  }
`

const fragmentShader = /* glsl */ `
  uniform vec2 uAperture;
  uniform float uRadius;
  uniform vec3 uBase;
  uniform vec3 uAccent;

  varying float vFade;
  varying float vNear;

  void main() {
    float d = distance(gl_FragCoord.xy, uAperture);
    float mask = 1.0 - smoothstep(uRadius * 0.78, uRadius, d);
    if (mask <= 0.002) discard;

    // Anel: o reticulado acende de leve na borda do furo, na mesma altura em
    // que o anel do cursor esta desenhado. As duas coisas leem como uma so.
    float rim = smoothstep(uRadius * 0.8, uRadius * 0.91, d)
              * (1.0 - smoothstep(uRadius * 0.91, uRadius, d));

    // O violeta fica so na crista, nao no furo inteiro: a regra do destaque
    // vale aqui tambem. O expoente estreita o realce para as poucas celulas que
    // estao de fato sob o cursor.
    float lit = clamp(pow(vNear, 4.0) * 0.92 + rim * 0.22, 0.0, 1.0);
    vec3 color = mix(uBase, uAccent, lit);
    gl_FragColor = vec4(color, mask * vFade);
  }
`

export function Lattice({ base, accent, radius, drift, animate }: LatticeProps) {
  const group = useRef<THREE.Group>(null)
  const material = useRef<THREE.ShaderMaterial>(null)
  const geometry = useMemo(buildLattice, [])
  // A lente desmonta quando o ponteiro deixa de ser fino (ou o WebGL cai):
  // sem isto o buffer ficava na GPU, como no `Field`.
  useEffect(() => () => geometry.dispose(), [geometry])
  const { size } = useThree()

  // Declaracao inicial. O r3f nao guarda este objeto: ele copia os uniforms
  // para dentro do material. Por isso o loop escreve em
  // `material.current.uniforms` e nao aqui — mutar este objeto nao chega na
  // GPU, e o sintoma e um shader que compila, roda e ignora o cursor.
  const initial = useMemo(
    () => ({
      uTime: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uAspect: { value: 1 },
      uDrift: { value: 0 },
      uFocus: { value: 0.4 },
      uAperture: { value: new THREE.Vector2(-9999, -9999) },
      uRadius: { value: 0 },
      uBase: { value: new THREE.Color(base) },
      uAccent: { value: new THREE.Color(accent) },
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

  // Posicao amortecida do ponteiro, em px de CSS. O anel do cursor tambem
  // atrasa; se a abertura fosse instantanea os dois se descolariam no gesto
  // rapido, que e justamente quando o efeito e visto.
  const eased = useRef({ x: -9999, y: -9999, radius: 0, seeded: false })

  useFrame((state, delta) => {
    const uniforms = material.current?.uniforms
    if (!uniforms) return

    const step = Math.min(delta, 0.1)
    const cursor = eased.current

    if (!cursor.seeded && pointerPosition.x > -9000) {
      cursor.x = pointerPosition.x
      cursor.y = pointerPosition.y
      cursor.seeded = true
    }

    // Salto grande: a lente voltou a ligar depois de um trecho parada, ou o
    // ponteiro reapareceu do outro lado da tela. Amortecer isso desenharia
    // um rastro atravessando a pagina inteira.
    const jump = Math.hypot(
      pointerPosition.x - cursor.x,
      pointerPosition.y - cursor.y
    )
    if (jump > 600) {
      cursor.x = pointerPosition.x
      cursor.y = pointerPosition.y
    }

    // Damp exponencial: mesma sensacao em qualquer framerate.
    const follow = 1 - Math.exp(-15 * step)
    cursor.x += (pointerPosition.x - cursor.x) * follow
    cursor.y += (pointerPosition.y - cursor.y) * follow
    cursor.radius += (radius - cursor.radius) * (1 - Math.exp(-9 * step))

    const dpr = state.gl.getPixelRatio()
    uniforms.uAperture.value.set(
      cursor.x * dpr,
      // gl_FragCoord conta de baixo para cima.
      (size.height - cursor.y) * dpr
    )
    uniforms.uRadius.value = cursor.radius * dpr
    uniforms.uAspect.value = size.width / size.height
    uniforms.uPointer.value.set(
      (cursor.x / size.width) * 2 - 1,
      -(cursor.y / size.height) * 2 + 1
    )
    uniforms.uDrift.value = (drift.current ?? 0) * -1.1

    // Publica onde a lente parou neste frame: a laje da Trajetoria abre o
    // furo por aqui, e recalcular o amortecimento la daria outro valor.
    lensFocus.x = cursor.x
    lensFocus.y = cursor.y
    lensFocus.radius = cursor.radius
    // Raio da abertura em unidades de NDC vertical, que e a medida em que o
    // vertex shader calcula distancia.
    uniforms.uFocus.value = Math.max(0.02, cursor.radius / (size.height / 2))
    if (animate) uniforms.uTime.value = state.clock.elapsedTime

    // Paralaxe do conjunto: um giro pequeno, o bastante para as tres camadas
    // deslizarem uma sobre a outra dentro de um furo de 200px.
    if (group.current) {
      const tiltY = -uniforms.uPointer.value.x * 0.13
      const tiltX = uniforms.uPointer.value.y * 0.09
      group.current.rotation.y += (tiltY - group.current.rotation.y) * follow
      group.current.rotation.x += (tiltX - group.current.rotation.x) * follow
    }
  })

  return (
    <group ref={group}>
      <lineSegments geometry={geometry} frustumCulled={false}>
        <shaderMaterial
          ref={material}
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
          uniforms={initial}
          transparent
          depthWrite={false}
        />
      </lineSegments>
    </group>
  )
}
