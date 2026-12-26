"use client"

import { useEffect, useRef } from "react"

const COLORS = ["#22d3ee", "#a78bfa", "#f472b6"]

/** Constelação e auroras do Tendência Viral. */
export function Background() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext("2d")
    if (!canvas || !ctx) return
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches
    let frame = 0
    let points: { x: number; y: number; vx: number; vy: number; r: number; c: string }[] = []

    const draw = () => {
      const { width: w, height: h } = canvas
      ctx.clearRect(0, 0, w, h)
      points.forEach((p, i) => {
        p.x += p.vx
        p.y += p.vy
        if (p.x < 0 || p.x > w) p.vx *= -1
        if (p.y < 0 || p.y > h) p.vy *= -1
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, 7)
        ctx.fillStyle = p.c
        ctx.fill()
        for (const q of points.slice(i + 1)) {
          const distance = Math.hypot(p.x - q.x, p.y - q.y)
          if (distance > 128) continue
          ctx.beginPath()
          ctx.moveTo(p.x, p.y)
          ctx.lineTo(q.x, q.y)
          ctx.strokeStyle = `rgba(148,163,255,${(1 - distance / 128) * 0.22})`
          ctx.stroke()
        }
      })
      if (!reduced) frame = requestAnimationFrame(draw)
    }
    const resize = () => {
      cancelAnimationFrame(frame)
      canvas.width = innerWidth
      canvas.height = innerHeight
      points = Array.from({ length: Math.min(80, Math.floor((innerWidth * innerHeight) / 20000)) }, (_, i) => ({
        x: Math.random() * innerWidth, y: Math.random() * innerHeight,
        vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35,
        r: Math.random() * 1.8 + 0.6, c: COLORS[i % 3],
      }))
      draw()
    }
    resize()
    addEventListener("resize", resize)
    return () => {
      cancelAnimationFrame(frame)
      removeEventListener("resize", resize)
    }
  }, [])

  return (
    <div aria-hidden="true">
      <div className="aurora -left-[18vw] -top-[22vw] size-[56vw]" style={{ background: "radial-gradient(circle,#164e63,#312e81 60%,transparent 72%)" }} />
      <div className="aurora -right-[14vw] top-[24vh] size-[44vw]" style={{ background: "radial-gradient(circle,#701a4d,#3b0764 62%,transparent 72%)" }} />
      <canvas ref={ref} className="pointer-events-none fixed inset-0 -z-[1] opacity-70" />
    </div>
  )
}
