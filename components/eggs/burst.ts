/**
 * O estouro do quadrado: um punhado de quadrados sai do ponto, gira, cai com
 * gravidade e some pela borda de baixo. Um canvas 2D temporário, criado na
 * hora e removido no fim — nada fica montado esperando o easter egg.
 *
 * As cores vêm do tema atual: maioria sinal, alguns de tinta, para o estouro
 * ser do site e não confete genérico.
 */
export function burst(originX: number, originY: number) {
  const canvas = document.createElement("canvas")
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  const width = window.innerWidth
  const height = window.innerHeight
  canvas.width = width * dpr
  canvas.height = height * dpr
  canvas.setAttribute("aria-hidden", "true")
  Object.assign(canvas.style, {
    position: "fixed",
    inset: "0",
    width: "100%",
    height: "100%",
    zIndex: "88",
    pointerEvents: "none",
  })
  document.body.appendChild(canvas)

  const ctx = canvas.getContext("2d")
  if (!ctx) {
    canvas.remove()
    return
  }
  ctx.scale(dpr, dpr)

  const styles = getComputedStyle(document.documentElement)
  const signal = styles.getPropertyValue("--color-signal").trim() || "#ff4a14"
  const ink = styles.getPropertyValue("--color-ink").trim() || "#121211"

  const pieces = Array.from({ length: 90 }, (_, index) => {
    const angle = Math.random() * Math.PI * 2
    const speed = 5 + Math.random() * 13
    return {
      x: originX,
      y: originY,
      vx: Math.cos(angle) * speed,
      // Viés para cima: o estouro sobe antes de cair.
      vy: Math.sin(angle) * speed - 7,
      size: 5 + Math.random() * 14,
      rotation: Math.random() * Math.PI,
      spin: (Math.random() - 0.5) * 0.4,
      color: index % 5 === 0 ? ink : signal,
    }
  })

  let last = performance.now()
  const step = (now: number) => {
    // Normalizado para 60 quadros por segundo: o estouro dura o mesmo em 120Hz.
    const dt = Math.min((now - last) / 16.67, 3)
    last = now
    ctx.clearRect(0, 0, width, height)

    let alive = 0
    for (const p of pieces) {
      p.vy += 0.42 * dt
      p.vx *= 0.99
      p.x += p.vx * dt
      p.y += p.vy * dt
      p.rotation += p.spin * dt
      if (p.y - p.size > height) continue
      alive++
      ctx.save()
      ctx.translate(p.x, p.y)
      ctx.rotate(p.rotation)
      ctx.fillStyle = p.color
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size)
      ctx.restore()
    }

    if (alive > 0) requestAnimationFrame(step)
    else canvas.remove()
  }
  requestAnimationFrame(step)
}
