import { ImageResponse } from "next/og"
import { flagSvg } from "@/lib/flag"

export const alt = "João Pedro Arruda — Desenvolvedor Fullstack"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

/*
 * O card social: uma janela do JP XP sobre o céu e o morro. next/og não lê
 * variável de CSS nem fonte do sistema (e buscar fonte pela rede no build
 * quebraria o build offline), então as cores do Azul vêm repetidas de
 * `app/xp.css` aqui, à mão, e o texto sai na fonte padrão.
 */
const SKY = "linear-gradient(to bottom, #1150c4 0%, #2f7ff8 40%, #8dbbf6 70%, #bfddfb 76%)"
const TITLE = "linear-gradient(to bottom, #0058eb 0%, #3f97ff 4%, #0054e3 20%, #0051e5 50%, #026afe 80%, #0043cf 100%)"
const TASKBAR = "linear-gradient(to bottom, #3888e9 0%, #2257d5 18%, #2663e0 90%, #1941a5 100%)"
const START = "linear-gradient(to bottom, #388537 0%, #6fb06e 8%, #3c983b 26%, #47ac47 62%, #327446 100%)"

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: SKY }}>
        {/* O morro. */}
        <div
          style={{
            position: "absolute",
            left: -300,
            top: 400,
            width: 1300,
            height: 700,
            borderRadius: "50%",
            background: "linear-gradient(to bottom, #a6d62c 0%, #6c9717 18%, #3e600d 45%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 640,
            top: 430,
            width: 1000,
            height: 600,
            borderRadius: "50%",
            background: "linear-gradient(to bottom, #86b026 0%, #578014 25%, #2c4c01 55%)",
          }}
        />

        {/* A janela. */}
        <div
          style={{
            position: "absolute",
            left: 170,
            top: 70,
            width: 860,
            display: "flex",
            flexDirection: "column",
            borderRadius: "12px 12px 0 0",
            background: "#0855dd",
            padding: "0 5px 5px",
            boxShadow: "6px 10px 30px rgba(0,0,0,0.35)",
          }}
        >
          <div
            style={{
              height: 50,
              margin: "0 -5px",
              borderRadius: "12px 12px 0 0",
              background: TITLE,
              display: "flex",
              alignItems: "center",
              padding: "0 18px",
              color: "#fff",
              fontSize: 24,
              fontWeight: 700,
            }}
          >
            JP XP — Sobre mim
          </div>
          <div
            style={{
              background: "#ece9d8",
              display: "flex",
              flexDirection: "column",
              padding: "40px 48px 44px",
              color: "#000",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
              <img src={flagSvg(112)} width={112} height={112} alt="" />
              <div style={{ display: "flex", flexDirection: "column" }}>
                <div style={{ fontSize: 68, fontWeight: 800, letterSpacing: -2, color: "#0a246a" }}>João Pedro Arruda</div>
                <div style={{ fontSize: 30, color: "#4d4b43" }}>Desenvolvedor fullstack</div>
              </div>
            </div>
            <div style={{ marginTop: 30, fontSize: 28, lineHeight: 1.4, color: "#111" }}>
              Construo o software que sua operação ainda faz na mão.
            </div>
          </div>
        </div>

        {/* A barra de tarefas. */}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            height: 48,
            display: "flex",
            background: TASKBAR,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              padding: "0 34px 0 18px",
              borderRadius: "0 18px 18px 0",
              background: START,
              color: "#fff",
              fontSize: 28,
              fontStyle: "italic",
            }}
          >
            iniciar
          </div>
        </div>
      </div>
    ),
    size
  )
}
