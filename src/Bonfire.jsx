import { useEffect, useRef } from 'react'

const WIDTH = 320
const HEIGHT = 260

// A small animated bonfire: flickering flames plus embers drifting upward.
// For people who prefer reduced motion, only the warm glow and logs show.
export default function Bonfire() {
  const canvasRef = useRef(null)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const flames = []
    const embers = []
    const baseX = WIDTH / 2
    const baseY = HEIGHT - 48
    let frame = 0

    const draw = () => {
      for (let i = 0; i < 6; i++) {
        flames.push({
          x: baseX + (Math.random() - 0.5) * 70,
          y: baseY,
          vx: (Math.random() - 0.5) * 0.6,
          vy: -(1.4 + Math.random() * 2.2),
          r: 14 + Math.random() * 14,
          life: 1,
          decay: 0.018 + Math.random() * 0.02,
        })
      }
      if (Math.random() < 0.35) {
        embers.push({
          x: baseX + (Math.random() - 0.5) * 50,
          y: baseY - 30,
          vx: (Math.random() - 0.5) * 1.2,
          vy: -(1.5 + Math.random() * 2),
          life: 1,
          decay: 0.006 + Math.random() * 0.008,
        })
      }

      ctx.clearRect(0, 0, WIDTH, HEIGHT)
      ctx.globalCompositeOperation = 'lighter'

      for (let i = flames.length - 1; i >= 0; i--) {
        const f = flames[i]
        f.x += f.vx + (baseX - f.x) * 0.012
        f.y += f.vy
        f.life -= f.decay
        if (f.life <= 0) {
          flames.splice(i, 1)
          continue
        }
        const radius = f.r * f.life
        const green = Math.floor(80 + 150 * f.life)
        const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, radius)
        g.addColorStop(0, `rgba(255, ${green}, 60, ${0.55 * f.life})`)
        g.addColorStop(1, 'rgba(255, 60, 0, 0)')
        ctx.fillStyle = g
        ctx.beginPath()
        ctx.arc(f.x, f.y, radius, 0, Math.PI * 2)
        ctx.fill()
      }

      for (let i = embers.length - 1; i >= 0; i--) {
        const e = embers[i]
        e.x += e.vx + Math.sin(e.y * 0.05) * 0.4
        e.y += e.vy
        e.life -= e.decay
        if (e.life <= 0 || e.y < 0) {
          embers.splice(i, 1)
          continue
        }
        ctx.fillStyle = `rgba(255, ${Math.floor(150 + 80 * e.life)}, 80, ${e.life})`
        ctx.fillRect(e.x, e.y, 2, 2)
      }

      ctx.globalCompositeOperation = 'source-over'
      frame = requestAnimationFrame(draw)
    }
    draw()

    return () => cancelAnimationFrame(frame)
  }, [])

  return (
    <div className="bonfire" aria-hidden="true">
      <div className="bonfire-glow" />
      <canvas ref={canvasRef} width={WIDTH} height={HEIGHT} className="bonfire-canvas" />
      <div className="log log-left" />
      <div className="log log-right" />
    </div>
  )
}
