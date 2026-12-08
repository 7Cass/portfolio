import { ImageResponse } from "next/og"

export const size = { width: 32, height: 32 }
export const contentType = "image/png"

/**
 * Favicon: a marca inteira, nao um recorte dela. Quatro torres de blocos
 * numa grade 4x4 — nove quadrados de 5px, que e o limite do que sobrevive
 * numa aba. O bloco solto no ar e o unico violeta, igual ao SVG do site.
 *
 * Posicao absoluta e nao flex: a marca tem uma falha na grade (a ultima
 * torre pula um nivel), e um layout de fluxo nao sabe desenhar buraco.
 */
const TOWERS = [
  [0],
  [0, 1],
  [0, 1, 2],
  [0, 1, 3],
]

const BLOCK = 5
const PITCH = 6.5
const ORIGIN = 3.5

export default function Icon() {
  const cells = TOWERS.flatMap((levels, col) =>
    levels.map((level) => ({ col, level, floating: level > 0 && !levels.includes(level - 1) }))
  )

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background: "#05060f",
        }}
      >
        {cells.map(({ col, level, floating }) => (
          <div
            key={`${col}-${level}`}
            style={{
              position: "absolute",
              left: ORIGIN + col * PITCH,
              top: ORIGIN + (3 - level) * PITCH,
              width: BLOCK,
              height: BLOCK,
              background: floating ? "#968fff" : "#9aa1ad",
            }}
          />
        ))}
      </div>
    ),
    size
  )
}
