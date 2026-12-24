import { useEffect, useRef } from 'react'

const COLORS = ['#ff4d4d', '#ffd166', '#06d6a0', '#4cc9f0', '#f72585', '#ffffff', '#ff9f1c']
const DURATION_MS = 6000

// Fireworks and crackers on a full-screen canvas, plus a greeting.
// Shown for a few seconds each time it is triggered; click to close early.
export default function Celebration({ runId, onDone }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    if (!runId) return
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const timer = setTimeout(onDone, DURATION_MS)
    if (reduceMotion) return () => clearTimeout(timer)

    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const width = (canvas.width = window.innerWidth)
    const height = (canvas.height = window.innerHeight)
    const rockets = []
    const sparks = []
    let frame = 0
    let tick = 0

    const launch = () => {
      rockets.push({
        x: width * (0.15 + Math.random() * 0.7),
        y: height,
        vy: -(9 + Math.random() * 4),
        targetY: height * (0.15 + Math.random() * 0.3),
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
      })
    }

    const burst = (x, y, color, count, power) => {
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count
        const speed = power * (0.5 + Math.random() * 0.7)
        sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 60 + Math.random() * 30,
          color: Math.random() < 0.2 ? '#ffffff' : color,
          size: 2 + Math.random() * 1.5,
        })
      }
    }

    // Crackers: small, quick, crackling pops near the bottom of the screen.
    const cracker = () => {
      const x = Math.random() * width
      const y = height * (0.7 + Math.random() * 0.25)
      burst(x, y, '#ffd166', 14, 3)
    }

    const draw = () => {
      tick++
      if (tick % 25 === 0) launch()
      if (tick % 9 === 0) cracker()

      ctx.globalCompositeOperation = 'destination-out'
      ctx.fillStyle = 'rgba(0, 0, 0, 0.25)'
      ctx.fillRect(0, 0, width, height)
      ctx.globalCompositeOperation = 'lighter'

      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i]
        r.y += r.vy
        ctx.fillStyle = r.color
        ctx.fillRect(r.x - 1.5, r.y, 3, 10)
        if (r.y <= r.targetY) {
          burst(r.x, r.y, r.color, 70, 6)
          rockets.splice(i, 1)
        }
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i]
        s.x += s.vx
        s.y += s.vy
        s.vy += 0.07
        s.vx *= 0.985
        s.life -= 1
        if (s.life <= 0) {
          sparks.splice(i, 1)
          continue
        }
        ctx.globalAlpha = Math.min(1, s.life / 40)
        ctx.fillStyle = s.color
        ctx.beginPath()
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalAlpha = 1
      frame = requestAnimationFrame(draw)
    }

    for (let i = 0; i < 3; i++) launch()
    draw()

    return () => {
      clearTimeout(timer)
      cancelAnimationFrame(frame)
    }
  }, [runId, onDone])

  if (!runId) return null

  return (
    <div className="celebration" role="dialog" aria-label="Happy New Year" onClick={onDone}>
      <canvas ref={canvasRef} className="fireworks-canvas" aria-hidden="true" />
      <div className="greeting">
        <span className="greeting-sparkle" aria-hidden="true">🎆 🎇 🧨</span>
        <h2>Very Happy New Year 2027</h2>
        <p>from Dipti</p>
        <small>Click anywhere to close</small>
      </div>
    </div>
  )
}
