import { ImageResponse } from "next/og"

export const alt = "João Pedro Arruda — Desenvolvedor Fullstack"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

/*
 * O card social. next/og não lê variável de CSS nem a Anybody do next/font
 * (e buscar a fonte pela rede no build quebraria o build offline), então
 * as cores vêm repetidas aqui e o nome sai na fonte padrão, em peso cheio.
 * Se o globals.css mudar de cor, estes valores mudam junto.
 */
const PAPER = "#eeebe3"
const INK = "#121211"
const FAINT = "#615e56"
const SIGNAL = "#ff4a14"

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: PAPER }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "48px 64px 0",
            fontSize: 20,
            letterSpacing: 3,
            color: FAINT,
            textTransform: "uppercase",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div style={{ width: 18, height: 18, background: SIGNAL }} />
            Portfólio — São Paulo
          </div>
          <div>23°33′S — 46°38′W</div>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            flex: 1,
            justifyContent: "center",
            padding: "0 56px",
            color: INK,
            fontWeight: 800,
            letterSpacing: -6,
            lineHeight: 0.86,
          }}
        >
          <div style={{ fontSize: 150 }}>JOÃO PEDRO</div>
          <div style={{ fontSize: 236 }}>ARRUDA</div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            background: SIGNAL,
            color: INK,
            padding: "26px 64px",
            fontSize: 26,
          }}
        >
          <div>Desenvolvedor fullstack — produto, sistemas e IA aplicada</div>
          <div style={{ display: "flex", width: 22, height: 22, background: INK, transform: "rotate(45deg)" }} />
        </div>
      </div>
    ),
    size
  )
}
