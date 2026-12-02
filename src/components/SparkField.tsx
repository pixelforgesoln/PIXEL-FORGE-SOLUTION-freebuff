import { useEffect, useRef } from 'react'

type Particle = { x: number; y: number; vx: number; vy: number; r: number; life: number }

/**
 * Interactive ember field behind the hero: slow-rising particles that lean
 * towards the pointer and connect to it, with a burst on click.
 * Canvas is capped at 2x DPR and pauses when the tab is hidden.
 */
export function SparkField({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const pointer = { x: -9999, y: -9999, active: false }
    let width = 0
    let height = 0
    let dpr = 1
    let particles: Particle[] = []
    let frame = 0
    let running = true
    let burst: { x: number; y: number; t: number } | null = null

    const seed = () => {
      const count = Math.round(Math.min(90, Math.max(34, (width * height) / 24000)))
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.16,
        vy: -0.08 - Math.random() * 0.28,
        r: Math.random() * 1.5 + 0.5,
        life: Math.random(),
      }))
    }

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = rect.width
      height = rect.height
      canvas.width = Math.max(1, Math.floor(width * dpr))
      canvas.height = Math.max(1, Math.floor(height * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      seed()
    }

    const draw = () => {
      if (!running) return
      ctx.clearRect(0, 0, width, height)

      for (const p of particles) {
        if (!reduce) {
          p.x += p.vx
          p.y += p.vy
        }
        if (p.y < -20) {
          p.y = height + 10
          p.x = Math.random() * width
        }
        if (p.y > height + 20) p.y = -10
        if (p.x < -20) p.x = width + 10
        if (p.x > width + 20) p.x = -10

        const dx = pointer.x - p.x
        const dy = pointer.y - p.y
        const dist = Math.hypot(dx, dy)

        if (pointer.active && dist < 190) {
          const pull = (1 - dist / 190) * 0.5
          if (!reduce) {
            p.vx += (dx / (dist || 1)) * pull * 0.06
            p.vy += (dy / (dist || 1)) * pull * 0.06
          }
          ctx.strokeStyle = `rgba(255,255,255,${(1 - dist / 190) * 0.16})`
          ctx.lineWidth = 0.6
          ctx.beginPath()
          ctx.moveTo(p.x, p.y)
          ctx.lineTo(pointer.x, pointer.y)
          ctx.stroke()
        }

        p.vx *= 0.985
        p.vy = Math.max(-0.55, Math.min(0.55, p.vy * 0.99))

        const alpha = 0.16 + (p.r / 2) * 0.34
        ctx.fillStyle = `rgba(255,255,255,${alpha})`
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fill()
      }

      if (burst) {
        const age = (performance.now() - burst.t) / 620
        if (age > 1) {
          burst = null
        } else {
          ctx.strokeStyle = `rgba(255,255,255,${(1 - age) * 0.35})`
          ctx.lineWidth = 1
          ctx.beginPath()
          ctx.arc(burst.x, burst.y, 8 + age * 110, 0, Math.PI * 2)
          ctx.stroke()
        }
      }

      frame = requestAnimationFrame(draw)
    }

    const onMove = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      pointer.x = event.clientX - rect.left
      pointer.y = event.clientY - rect.top
      pointer.active = true
    }
    const onLeave = () => {
      pointer.active = false
      pointer.x = -9999
      pointer.y = -9999
    }
    const onDown = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      burst = { x: event.clientX - rect.left, y: event.clientY - rect.top, t: performance.now() }
    }
    const onVisibility = () => {
      running = document.visibilityState === 'visible'
      cancelAnimationFrame(frame)
      if (running) frame = requestAnimationFrame(draw)
    }

    resize()
    frame = requestAnimationFrame(draw)

    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    canvas.addEventListener('pointermove', onMove)
    canvas.addEventListener('pointerleave', onLeave)
    canvas.addEventListener('pointerdown', onDown)
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      running = false
      cancelAnimationFrame(frame)
      observer.disconnect()
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerleave', onLeave)
      canvas.removeEventListener('pointerdown', onDown)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  return <canvas ref={ref} aria-hidden className={className} />
}
