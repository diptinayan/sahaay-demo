import { useEffect, useRef } from 'react'

// Gentle falling snow drawn on a full-screen canvas behind the page.
// Turns itself off for people who ask their system to reduce motion.
export default function Snow() {
  const canvasRef = useRef(null)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    let width = 0
    let height = 0
    let frame = 0

    const resize = () => {
      width = canvas.width = window.innerWidth
      height = canvas.height = window.innerHeight
    }
    resize()
    window.addEventListener('resize', resize)

    const flakes = Array.from({ length: 90 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 1 + Math.random() * 3,
      speed: 0.4 + Math.random() * 1.2,
      drift: Math.random() * Math.PI * 2,
    }))

    const draw = () => {
      ctx.clearRect(0, 0, width, height)
      ctx.fillStyle = 'rgba(150, 185, 230, 0.85)'
      ctx.shadowColor = 'rgba(150, 180, 220, 0.8)'
      ctx.shadowBlur = 4
      for (const f of flakes) {
        f.y += f.speed
        f.drift += 0.01
        f.x += Math.sin(f.drift) * 0.5
        if (f.y > height + 5) {
          f.y = -5
          f.x = Math.random() * width
        }
        ctx.beginPath()
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2)
        ctx.fill()
      }
      frame = requestAnimationFrame(draw)
    }
    draw()

    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return <canvas ref={canvasRef} className="snow-canvas" aria-hidden="true" />
}
