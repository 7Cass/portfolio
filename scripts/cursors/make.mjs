/**
 * Os cursores do JP XP, desenhados aqui em pixel (B = contorno, W = branco,
 * Y = areia, G = vidro) e gravados como PNG em data URL (1x e 2x). Rode
 *   node scripts/cursors/make.mjs
 * e cole a saída no bloco "Cursores" de app/xp.css.
 */
const ARROW = [
  "B",
  "BB",
  "BWB",
  "BWWB",
  "BWWWB",
  "BWWWWB",
  "BWWWWWB",
  "BWWWWWWB",
  "BWWWWWWWB",
  "BWWWWWWWWB",
  "BWWWWWWWWWB",
  "BWWWWWWBBBBB",
  "BWWWBWWB",
  "BWWBBWWB",
  "BWB  BWWB",
  "BB   BWWB",
  "B     BWWB",
  "      BWWB",
  "       BB",
]

const HAND = [
  "     BB",
  "    BWWB",
  "    BWWB",
  "    BWWB",
  "    BWWB",
  "    BWWBBB",
  "    BWWBWWBBB",
  "    BWWBWWBWWBB",
  " BB BWWBWWBWWBWB",
  "BWWBBWWWWWWWWBWWB",
  "BWWWBWWWWWWWWWWWB",
  " BWWBWWWWWWWWWWWB",
  "  BWWWWWWWWWWWWWB",
  "  BWWWWWWWWWWWWB",
  "   BWWWWWWWWWWWB",
  "   BWWWWWWWWWWB",
  "    BWWWWWWWWWB",
  "    BWWWWWWWWWB",
  "    BBBBBBBBBBB",
]

const GLASS = [
  "BBBBBBBBB",
  " BGGGGGB",
  " BYYYYYB",
  "  BYYYB",
  "   BYB",
  "   BGB",
  "  BGYGB",
  " BGGYGGB",
  " BGYYYGB",
  "BBBBBBBBB",
]

/** A seta dupla de redimensionar (diagonal), gerada: pontas e haste pretas, contorno branco. */
function resizeArrow() {
  const N = 15
  const black = (x, y) =>
    (x >= 1 && y >= 1 && x + y <= 7) || (x <= 13 && y <= 13 && x + y >= 21) || (Math.abs(x - y) <= 1 && x >= 1 && x <= 13)
  const rows = []
  for (let y = 0; y < N; y++) {
    let row = ""
    for (let x = 0; x < N; x++) {
      if (black(x, y)) row += "B"
      else {
        let edge = false
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (black(x + dx, y + dy)) edge = true
        row += edge ? "W" : " "
      }
    }
    rows.push(row.replace(/ +$/, ""))
  }
  return rows
}


import { deflateSync } from "node:zlib"

const RGB = { B: [0, 0, 0], W: [255, 255, 255], Y: [232, 184, 48], G: [207, 226, 246] }

/** Pinta as camadas numa grade RGBA na escala pedida (cada pixel vira s×s). */
function raster(layers, s) {
  let w = 0
  let h = 0
  for (const [rows, ox, oy] of layers) {
    h = Math.max(h, oy + rows.length + 1)
    for (const row of rows) w = Math.max(w, ox + row.length + 1)
  }
  const px = new Uint8Array(w * s * h * s * 4)
  const put = (x, y, [r, g, b], a) => {
    for (let dy = 0; dy < s; dy++)
      for (let dx = 0; dx < s; dx++) {
        const i = ((y * s + dy) * w * s + x * s + dx) * 4
        px.set([r, g, b, a], i)
      }
  }
  // A sombra do XP: o desenho deslocado um pixel, preto translúcido.
  for (const [rows, ox, oy] of layers)
    rows.forEach((row, y) => [...row].forEach((ch, x) => ch !== " " && put(x + ox + 1, y + oy + 1, [0, 0, 0], 72)))
  for (const [rows, ox, oy] of layers)
    rows.forEach((row, y) => [...row].forEach((ch, x) => ch !== " " && put(x + ox, y + oy, RGB[ch], 255)))
  return { w: w * s, h: h * s, px }
}

const CRC = new Int32Array(256).map((_, n) => {
  let c = n
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
  return c
})
const crc32 = (buf) => {
  let c = -1
  for (const byte of buf) c = CRC[(c ^ byte) & 0xff] ^ (c >>> 8)
  return (c ^ -1) >>> 0
}

function png({ w, h, px }) {
  const chunk = (type, data) => {
    const out = Buffer.alloc(12 + data.length)
    out.writeUInt32BE(data.length, 0)
    out.write(type, 4, "ascii")
    data.copy(out, 8)
    out.writeUInt32BE(crc32(out.subarray(4, 8 + data.length)), 8 + data.length)
    return out
  }
  const head = Buffer.alloc(13)
  head.writeUInt32BE(w, 0)
  head.writeUInt32BE(h, 4)
  head.set([8, 6, 0, 0, 0], 8)
  const raw = Buffer.alloc(h * (w * 4 + 1))
  for (let y = 0; y < h; y++) Buffer.from(px.buffer, y * w * 4, w * 4).copy(raw, y * (w * 4 + 1) + 1)
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", head),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ])
}

/**
 * PNG em 1x e 2x num image-set: o navegador mede o cursor em pixels de CSS.
 * Um SVG numa tela Retina vira o dobro, passa de 32 px, e o Chrome troca
 * cursor grande pelo do sistema perto da borda da janela (a barra de tarefas).
 */
const cursor = (layers, x, y, fallback) => {
  const uri = (s) => `url("data:image/png;base64,${png(raster(layers, s)).toString("base64")}")`
  return `image-set(${uri(1)} 1x, ${uri(2)} 2x) ${x} ${y}, ${fallback}`
}

const CURSORS = {
  arrow: [[[ARROW, 0, 0]], 0, 0, "default"],
  hand: [[[HAND, 0, 0]], 5, 0, "pointer"],
  busy: [
    [
      [ARROW, 0, 0],
      [GLASS, 11, 12],
    ],
    0,
    0,
    "progress",
  ],
  nwse: [[[resizeArrow(), 0, 0]], 7, 7, "nwse-resize"],
}

if (process.argv[2] === "--png") {
  // Para olhar: grava os 2x em disco.
  const { writeFileSync } = await import("node:fs")
  for (const [name, [layers]] of Object.entries(CURSORS)) writeFileSync(`${process.argv[3]}/${name}.png`, png(raster(layers, 2)))
} else {
  for (const [name, [layers, x, y, fallback]] of Object.entries(CURSORS)) console.log(`  --cursor-${name}: ${cursor(layers, x, y, fallback)};`)
}
