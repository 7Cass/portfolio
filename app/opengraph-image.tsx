import { ImageResponse } from "next/og"
import { site } from "@/data/site"

export const alt = "João Pedro Arruda — Produto sob medida, web e IA"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

/* next/og nao le variavel de CSS: a paleta vem repetida na mao aqui. Se
   globals.css mudar, estes valores tem de vir junto. */
const BG = "#05060f"
const FG = "#f2f3f5"
const MUTED = "#91969f"
const LINE = "#454951"
const ACCENT = "#968fff"
const TILE_BASE = "#4c46c8"
const TILE_CREST = "#cfd0ff"

/** Marca: as quatro torres, com o bloco solto no ar em violeta. */
const TOWERS = [
  [0],
  [0, 1],
  [0, 1, 2],
  [0, 1, 3],
]

function lerpHex(from: string, to: string, t: number) {
  const parse = (hex: string) =>
    [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
  const [r1, g1, b1] = parse(from)
  const [r2, g2, b2] = parse(to)
  const mix = (a: number, b: number) =>
    Math.round(a + (b - a) * t)
      .toString(16)
      .padStart(2, "0")
  return `#${mix(r1, r2)}${mix(g1, g2)}${mix(b1, b2)}`
}

/**
 * A cena do card: a superficie do hero congelada um instante depois da
 * batida. A onda e a MESMA funcao do shader (`components/three/Field.tsx`)
 * avaliada numa idade fixa — um anel que caminhou ate `FRONT` e as cristas
 * dentro do envelope. Nao e um desenho parecido com o hero: e o hero em um
 * quadro.
 *
 * Deterministica de ponta a ponta, sem `Math.random()`: o card precisa sair
 * identico em todo build, senao cada deploy publica uma imagem diferente
 * para o mesmo link.
 */
const CELL = 40
const COLS = Math.ceil(size.width / CELL)
const ROWS = Math.ceil(size.height / CELL)

/** Onde a superficie foi atingida, e ate onde a frente ja andou. Fica na
 *  metade direita: a esquerda e do texto. */
const HIT = { x: 900, y: 250 }
const FRONT = 172
const WIDTH = 118

function crestAt(x: number, y: number) {
  const d = Math.hypot(x - HIT.x, y - HIT.y)
  const offset = (d - FRONT) / WIDTH
  return Math.exp(-offset * offset) * Math.cos((d - FRONT) * 0.013)
}

const TILES = Array.from({ length: COLS * ROWS }, (_, i) => {
  const col = i % COLS
  const row = Math.floor(i / COLS)
  const x = col * CELL + CELL / 2
  const y = row * CELL + CELL / 2
  const crest = crestAt(x, y)
  // A mesma faixa do fragment shader: o ladrilho que levanta acende junto.
  const lit = Math.max(0, Math.min(1, (crest - 0.05) / 0.53))
  const side = Math.round(CELL * 0.17 * Math.max(0.3, 1 + crest * 0.8))
  return {
    x: Math.round(x - side / 2),
    y: Math.round(y - side / 2),
    side,
    color: lerpHex(TILE_BASE, TILE_CREST, lit),
    // A copy ocupa a metade esquerda: la a malha fica no sussurro.
    opacity:
      (0.16 + lit * 0.72) * (x < 700 ? 0.28 + (x / 700) * 0.72 : 1),
  }
})

/**
 * Cartao de compartilhamento. Nao usa a Space Grotesk: carregar a fonte aqui
 * exigiria buscar o arquivo na rede durante o build, e um card bonito nao vale
 * um build que quebra sem internet. A identidade fica por conta da composicao
 * — a malha, o violeta e a mesma frase do hero.
 */
export default function OpengraphImage() {
  const mark = TOWERS.flatMap((levels, col) =>
    levels.map((level) => ({
      col,
      level,
      floating: level > 0 && !levels.includes(level - 1),
    }))
  )

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: BG,
          color: FG,
          padding: 64,
          fontFamily: "sans-serif",
        }}
      >
        {/* A cena fica atras de tudo: primeira no documento e absoluta. */}
        <div style={{ position: "absolute", inset: 0, display: "flex" }}>
          {TILES.map((tile, index) => (
            <div
              key={index}
              style={{
                position: "absolute",
                left: tile.x,
                top: tile.y,
                width: tile.side,
                height: tile.side,
                background: tile.color,
                opacity: tile.opacity,
              }}
            />
          ))}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div style={{ position: "relative", width: 30, height: 30, display: "flex" }}>
            {mark.map(({ col, level, floating }) => (
              <div
                key={`${col}-${level}`}
                style={{
                  position: "absolute",
                  left: col * 8,
                  top: (3 - level) * 8,
                  width: 6,
                  height: 6,
                  background: floating ? ACCENT : MUTED,
                }}
              />
            ))}
          </div>
          <div
            style={{
              fontSize: 20,
              letterSpacing: 6,
              textTransform: "uppercase",
              color: MUTED,
            }}
          >
            {site.name}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            fontSize: 92,
            fontWeight: 600,
            letterSpacing: -3,
            lineHeight: 1.02,
          }}
        >
          <div style={{ display: "flex" }}>Eu construo o que</div>
          <div style={{ display: "flex" }}>sua operação</div>
          <div style={{ display: "flex", color: ACCENT }}>ainda faz na mão.</div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: `1px solid ${LINE}`,
            paddingTop: 26,
            fontSize: 21,
            letterSpacing: 3,
            textTransform: "uppercase",
            color: MUTED,
          }}
        >
          <div style={{ display: "flex" }}>
            Produto sob medida · Web · IA aplicada
          </div>
          <div style={{ display: "flex" }}>Disponível para projetos</div>
        </div>
      </div>
    ),
    size
  )
}
