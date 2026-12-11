"use client"

import { useId, type ReactNode } from "react"

/**
 * Os emoticons do MSN: o texto `:)` vira carinha. Desenho próprio, 19 × 19
 * como os da época, a carinha amarela com verniz.
 *
 * Gradiente com id por instância, como em `icons.tsx` (o Chrome para de
 * pintar gradiente cujo <svg> de origem está escondido).
 */

type Face = "smile" | "sad" | "grin" | "wink" | "tongue" | "wow" | "cool" | "heart" | "thumbs"

/** Código → carinha. Os mais longos primeiro, para `:-)` não virar `:-` + `)`. */
const CODES: [string, Face][] = [
  [":-)", "smile"],
  [":-(", "sad"],
  [":-D", "grin"],
  [";-)", "wink"],
  [":-P", "tongue"],
  [":-O", "wow"],
  ["8-)", "cool"],
  ["(H)", "cool"],
  ["(L)", "heart"],
  ["(Y)", "thumbs"],
  ["<3", "heart"],
  [":)", "smile"],
  [":(", "sad"],
  [":D", "grin"],
  [";)", "wink"],
  [":P", "tongue"],
  [":O", "wow"],
]

/** O que o botão de emoticons oferece, na ordem da grade. */
export const PICKER: { code: string; face: Face }[] = [
  { code: ":)", face: "smile" },
  { code: ":D", face: "grin" },
  { code: ";)", face: "wink" },
  { code: ":P", face: "tongue" },
  { code: ":O", face: "wow" },
  { code: ":(", face: "sad" },
  { code: "8-)", face: "cool" },
  { code: "(L)", face: "heart" },
  { code: "(Y)", face: "thumbs" },
]

const EYE = "#3a2200"

function features(face: Face): ReactNode {
  switch (face) {
    case "smile":
      return (
        <>
          <ellipse cx={7} cy={7.6} rx={1.1} ry={1.7} fill={EYE} />
          <ellipse cx={12} cy={7.6} rx={1.1} ry={1.7} fill={EYE} />
          <path d="M5.2 11.2Q9.5 15.6 13.8 11.2" fill="none" stroke={EYE} strokeWidth={1.3} strokeLinecap="round" />
        </>
      )
    case "sad":
      return (
        <>
          <ellipse cx={7} cy={7.8} rx={1.1} ry={1.6} fill={EYE} />
          <ellipse cx={12} cy={7.8} rx={1.1} ry={1.6} fill={EYE} />
          <path d="M5.8 14Q9.5 10.6 13.2 14" fill="none" stroke={EYE} strokeWidth={1.3} strokeLinecap="round" />
        </>
      )
    case "grin":
      return (
        <>
          <ellipse cx={7} cy={6.8} rx={1.1} ry={1.6} fill={EYE} />
          <ellipse cx={12} cy={6.8} rx={1.1} ry={1.6} fill={EYE} />
          <path d="M4.6 10H14.4Q13.8 15.6 9.5 15.6Q5.2 15.6 4.6 10Z" fill="#7a1a00" stroke={EYE} strokeWidth={0.9} strokeLinejoin="round" />
          <path d="M5.3 10.4H13.7L13.4 11.9H5.6Z" fill="#fff" />
        </>
      )
    case "wink":
      return (
        <>
          <path d="M5.6 8Q7 6.6 8.4 8" fill="none" stroke={EYE} strokeWidth={1.2} strokeLinecap="round" />
          <ellipse cx={12} cy={7.6} rx={1.1} ry={1.7} fill={EYE} />
          <path d="M5.2 11.2Q9.5 15.6 13.8 11.2" fill="none" stroke={EYE} strokeWidth={1.3} strokeLinecap="round" />
        </>
      )
    case "tongue":
      return (
        <>
          <ellipse cx={7} cy={7.4} rx={1.1} ry={1.6} fill={EYE} />
          <ellipse cx={12} cy={7.4} rx={1.1} ry={1.6} fill={EYE} />
          <path d="M8.4 12.4H12.4V14.2Q12.4 16.2 10.4 16.2Q8.4 16.2 8.4 14.2Z" fill="#ff5a6e" stroke="#9a1424" strokeWidth={0.8} />
          <path d="M5.4 11.6Q9.5 13.6 13.6 11.6" fill="none" stroke={EYE} strokeWidth={1.3} strokeLinecap="round" />
        </>
      )
    case "wow":
      return (
        <>
          <circle cx={7} cy={7.2} r={1.7} fill="#fff" stroke={EYE} strokeWidth={0.8} />
          <circle cx={12} cy={7.2} r={1.7} fill="#fff" stroke={EYE} strokeWidth={0.8} />
          <circle cx={7} cy={7.4} r={0.8} fill={EYE} />
          <circle cx={12} cy={7.4} r={0.8} fill={EYE} />
          <ellipse cx={9.5} cy={13.2} rx={2} ry={2.4} fill="#7a1a00" stroke={EYE} strokeWidth={0.8} />
        </>
      )
    case "cool":
      return (
        <>
          <path d="M3.4 6.4H15.6L15 9.6Q13.4 10.6 11.6 9.6L10.4 7.8H8.6L7.4 9.6Q5.6 10.6 4 9.6Z" fill="#141414" />
          <path d="M4.6 7H7.4M11.8 7H14.4" stroke="#fff" strokeOpacity={0.55} strokeWidth={0.8} strokeLinecap="round" />
          <path d="M5.6 12.2Q9.5 15.4 13.4 12.2" fill="none" stroke={EYE} strokeWidth={1.3} strokeLinecap="round" />
        </>
      )
    default:
      return null
  }
}

export function Emoticon({ face, label }: { face: Face; label: string }) {
  const raw = "em" + useId().replace(/[^a-zA-Z0-9_-]/g, "")
  const id = (k: string) => `${raw}-${k}`
  const u = (k: string) => `url(#${raw}-${k})`
  let art: ReactNode
  if (face === "heart") {
    art = (
      <>
        <defs>
          <radialGradient id={id("h")} cx={0.35} cy={0.3} r={0.8}>
            <stop offset={0} stopColor="#ffb3b3" />
            <stop offset={0.45} stopColor="#f0242c" />
            <stop offset={1} stopColor="#8a0008" />
          </radialGradient>
        </defs>
        <path
          d="M9.5 17C4 12.8 1.4 10 1.4 6.6C1.4 3.9 3.4 2 5.8 2C7.4 2 8.7 2.9 9.5 4.2C10.3 2.9 11.6 2 13.2 2C15.6 2 17.6 3.9 17.6 6.6C17.6 10 15 12.8 9.5 17Z"
          fill={u("h")}
          stroke="#6a0006"
          strokeWidth={1}
          strokeLinejoin="round"
        />
        <ellipse cx={5.6} cy={5.4} rx={2} ry={1.3} fill="#fff" opacity={0.7} />
      </>
    )
  } else if (face === "thumbs") {
    art = (
      <>
        <defs>
          <linearGradient id={id("t")} x1={0} y1={0} x2={1} y2={1}>
            <stop offset={0} stopColor="#fff3a0" />
            <stop offset={0.5} stopColor="#ffcc1a" />
            <stop offset={1} stopColor="#d98a00" />
          </linearGradient>
        </defs>
        <path
          d="M2 8.6H5.2V17H2Z M5.2 8.6L8.6 2.6C9.8 1.8 11.4 2.6 11 4.4L10.2 7.4H15.4C16.8 7.4 17.6 8.8 17 10L14.8 15.8C14.4 16.6 13.8 17 12.8 17H5.2Z"
          fill={u("t")}
          stroke="#8a5200"
          strokeWidth={1}
          strokeLinejoin="round"
        />
        <path d="M11 10.2H16M10.8 12.8H15.2" stroke="#8a5200" strokeOpacity={0.6} strokeWidth={0.8} strokeLinecap="round" />
      </>
    )
  } else {
    art = (
      <>
        <defs>
          <radialGradient id={id("f")} cx={0.36} cy={0.3} r={0.75}>
            <stop offset={0} stopColor="#fffbc4" />
            <stop offset={0.45} stopColor="#ffd817" />
            <stop offset={1} stopColor="#e48c00" />
          </radialGradient>
        </defs>
        <circle cx={9.5} cy={9.5} r={8.4} fill={u("f")} stroke="#a05a00" strokeWidth={1} />
        <ellipse cx={7} cy={4.2} rx={3.4} ry={1.6} fill="#fff" opacity={0.6} />
        {features(face)}
      </>
    )
  }
  return (
    <svg className="xp-emoticon" viewBox="0 0 19 19" width={19} height={19} role="img" aria-label={label}>
      {art}
    </svg>
  )
}

/** O texto de uma mensagem, com os códigos trocados pelas carinhas. */
export function withEmoticons(text: string): ReactNode[] {
  const out: ReactNode[] = []
  let plain = ""
  let i = 0
  while (i < text.length) {
    const hit = CODES.find(([code]) => text.slice(i, i + code.length).toUpperCase() === code)
    if (hit) {
      if (plain) out.push(plain)
      plain = ""
      const raw = text.slice(i, i + hit[0].length)
      out.push(<Emoticon key={i} face={hit[1]} label={raw} />)
      i += hit[0].length
    } else {
      plain += text[i]
      i++
    }
  }
  if (plain) out.push(plain)
  return out
}
