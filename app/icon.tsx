import { ImageResponse } from "next/og"

export const size = { width: 32, height: 32 }
export const contentType = "image/png"

/**
 * Favicon: o quadrado laranja do header, com o quadrado de tinta do cursor
 * girado no meio — o gesto de "apertar" que o cursor faz no clique.
 */
export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#ff4a14",
        }}
      >
        <div style={{ width: 11, height: 11, background: "#121211", transform: "rotate(45deg)" }} />
      </div>
    ),
    size
  )
}
