import { ImageResponse } from "next/og"
import { flagSvg } from "@/lib/flag"

export const size = { width: 32, height: 32 }
export const contentType = "image/png"

/**
 * Favicon: a bandeira do JP XP (`lib/flag.ts`), a mesma do Iniciar. next/og
 * não lê componente nem variável de CSS: vai como SVG pronto.
 */
export default function Icon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex" }}>
        <img src={flagSvg(32)} width={32} height={32} alt="" />
      </div>
    ),
    size
  )
}
