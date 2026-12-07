import { useEffect, useRef } from 'react'
import { labs } from '../data/labs'
import type { Progress } from '../progress'

export function Radar({ progress, activeId }: { progress: Progress; activeId?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    function draw() {
      if (!canvas || !ctx) return
      const { width, height } = canvas.getBoundingClientRect()
      const dpr = window.devicePixelRatio || 1
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.scale(dpr, dpr)
      const x = width * .56
      const y = height * .50
      const radius = Math.min(width * .37, height * .43)
      const canvasColor = '#0d1d1b'

      ctx.fillStyle = canvasColor
      ctx.fillRect(0, 0, width, height)
      ctx.strokeStyle = '#182c29'
      ctx.lineWidth = 1
      ctx.beginPath()
      for (let gx = x % 24; gx < width; gx += 24) {
        ctx.moveTo(gx, 0)
        ctx.lineTo(gx, height)
      }
      for (let gy = y % 24; gy < height; gy += 24) {
        ctx.moveTo(0, gy)
        ctx.lineTo(width, gy)
      }
      ctx.stroke()

      const sweep = -Math.PI * .21
      ctx.fillStyle = '#153a30'
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.arc(x, y, radius, sweep - Math.PI / 3.8, sweep)
      ctx.closePath()
      ctx.fill()

      ctx.strokeStyle = '#28554a'
      for (const fraction of [.25, .5, .75, 1]) {
        ctx.beginPath()
        ctx.arc(x, y, radius * fraction, 0, Math.PI * 2)
        ctx.stroke()
      }
      ctx.beginPath()
      for (let line = 0; line < 4; line++) {
        const a = Math.PI * line / 4
        const dx = Math.cos(a) * radius
        const dy = Math.sin(a) * radius
        ctx.moveTo(x - dx, y - dy)
        ctx.lineTo(x + dx, y + dy)
      }
      ctx.stroke()

      ctx.strokeStyle = '#4bba96'
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.lineTo(x + Math.cos(sweep) * radius, y + Math.sin(sweep) * radius)
      ctx.stroke()
      ctx.fillStyle = '#a7f3d0'
      ctx.fillRect(x - 2, y - 2, 4, 4)

      labs.forEach((lab, index) => {
        const a = (index * 2.39996) - 0.74
        const distance = radius * (.29 + (index * 3 % 11) * .052)
        const px = x + Math.cos(a) * distance
        const py = y + Math.sin(a) * distance
        const active = lab.id === activeId
        const complete = progress[lab.id]?.completed
        if (active) {
          ctx.strokeStyle = '#60e4b9'
          ctx.strokeRect(px - 7, py - 7, 14, 14)
        }
        ctx.fillStyle = active || complete ? '#62ecbb' : '#537b70'
        ctx.beginPath()
        ctx.arc(px, py, active ? 3 : 2.5, 0, Math.PI * 2)
        ctx.fill()
      })
    }

    const observer = new ResizeObserver(draw)
    observer.observe(canvas)
    draw()
    return () => observer.disconnect()
  }, [progress, activeId])

  return <canvas ref={ref} className="radar-canvas" aria-hidden="true" />
}
