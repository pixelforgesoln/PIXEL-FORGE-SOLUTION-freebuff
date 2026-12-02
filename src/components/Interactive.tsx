import { motion, useInView, useMotionValue, useScroll, useSpring, useTransform } from 'motion/react'
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react'

import { cx } from '../lib/cx'

/* ------------------------------------------------------------------ */
/* Pointer spotlight: writes --mx/--my for the .spotlight-card overlay */
/* ------------------------------------------------------------------ */
export function Spotlight({
  children,
  className,
  as: Tag = 'div',
}: {
  children: ReactNode
  className?: string
  as?: 'div' | 'article' | 'li'
}) {
  const onMove = useCallback((event: ReactPointerEvent<HTMLElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    event.currentTarget.style.setProperty('--mx', `${event.clientX - rect.left}px`)
    event.currentTarget.style.setProperty('--my', `${event.clientY - rect.top}px`)
  }, [])

  return (
    <Tag onPointerMove={onMove} className={cx('spotlight-card', className)}>
      {children}
    </Tag>
  )
}

/* ------------------------------------------------------------------ */
/* 3D tilt that follows the pointer                                    */
/* ------------------------------------------------------------------ */
export function Tilt({
  children,
  className,
  max = 7,
  scale = 1,
}: {
  children: ReactNode
  className?: string
  max?: number
  scale?: number
}) {
  const ref = useRef<HTMLDivElement>(null)
  const rotateX = useSpring(0, { stiffness: 180, damping: 20 })
  const rotateY = useSpring(0, { stiffness: 180, damping: 20 })
  const active = useMotionValue(0)
  const scaleValue = useTransform(active, [0, 1], [1, scale])

  return (
    <motion.div
      ref={ref}
      className={className}
      onPointerMove={(event) => {
        const rect = ref.current?.getBoundingClientRect()
        if (!rect) return
        const px = (event.clientX - rect.left) / rect.width - 0.5
        const py = (event.clientY - rect.top) / rect.height - 0.5
        rotateY.set(px * max * 2)
        rotateX.set(-py * max * 2)
        active.set(1)
      }}
      onPointerLeave={() => {
        rotateX.set(0)
        rotateY.set(0)
        active.set(0)
      }}
      style={{ rotateX, rotateY, scale: scaleValue, transformPerspective: 1200 }}
    >
      {children}
    </motion.div>
  )
}

/* ------------------------------------------------------------------ */
/* Magnetic wrapper: element leans towards the cursor                   */
/* ------------------------------------------------------------------ */
export function Magnetic({
  children,
  className,
  strength = 0.22,
}: {
  children: ReactNode
  className?: string
  strength?: number
}) {
  const ref = useRef<HTMLSpanElement>(null)
  const [offset, setOffset] = useState({ x: 0, y: 0 })

  return (
    <motion.span
      ref={ref}
      className={cx('inline-flex', className)}
      animate={offset}
      transition={{ type: 'spring', stiffness: 260, damping: 18, mass: 0.35 }}
      onPointerMove={(event) => {
        const rect = ref.current?.getBoundingClientRect()
        if (!rect) return
        setOffset({
          x: (event.clientX - (rect.left + rect.width / 2)) * strength,
          y: (event.clientY - (rect.top + rect.height / 2)) * strength,
        })
      }}
      onPointerLeave={() => setOffset({ x: 0, y: 0 })}
    >
      {children}
    </motion.span>
  )
}

/* ------------------------------------------------------------------ */
/* Count-up number, triggered the first time it enters the viewport    */
/* ------------------------------------------------------------------ */
export function Counter({
  value,
  prefix = '',
  suffix = '',
  duration = 1400,
  className,
}: {
  value: number
  prefix?: string
  suffix?: string
  duration?: number
  className?: string
}) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, margin: '0px 0px -15% 0px' })
  const [display, setDisplay] = useState(0)

  useEffect(() => {
    if (!inView) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) {
      setDisplay(value)
      return
    }
    let frame = 0
    const start = performance.now()
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration)
      const eased = 1 - Math.pow(1 - progress, 3)
      setDisplay(Math.round(value * eased))
      if (progress < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [inView, value, duration])

  return (
    <span ref={ref} className={cx('tabular-nums', className)}>
      {prefix}
      {display.toLocaleString('en-IN')}
      {suffix}
    </span>
  )
}

/* ------------------------------------------------------------------ */
/* Page scroll progress                                                */
/* ------------------------------------------------------------------ */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll()
  const width = useSpring(scrollYProgress, { stiffness: 140, damping: 26, restDelta: 0.001 })
  return (
    <motion.div
      aria-hidden
      style={{ scaleX: width }}
      className="fixed inset-x-0 top-0 z-[60] h-px origin-left bg-white/70"
    />
  )
}

/* ------------------------------------------------------------------ */
/* Infinite marquee                                                    */
/* ------------------------------------------------------------------ */
export function Marquee({ items, className }: { items: string[]; className?: string }) {
  const row = [...items, ...items]
  return (
    <div className={cx('marquee-mask overflow-hidden', className)}>
      <div className="flex w-max animate-marquee items-center gap-10 whitespace-nowrap will-change-transform">
        {row.map((item, index) => (
          <span key={`${item}-${index}`} className="flex items-center gap-10">
            <span className="text-[13px] uppercase tracking-[0.22em] text-faint">{item}</span>
            <span aria-hidden className="size-1 rounded-full bg-white/25" />
          </span>
        ))}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Section shell with an eyebrow rule                                  */
/* ------------------------------------------------------------------ */
export function SectionLabel({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cx(
        'flex items-center gap-3 text-[11px] uppercase tracking-[0.28em] text-faint',
        className,
      )}
    >
      <span aria-hidden className="h-px w-8 bg-white/25" />
      {children}
    </span>
  )
}

/* ------------------------------------------------------------------ */
/* Cursor-following glow for the page background                       */
/* ------------------------------------------------------------------ */
export function CursorGlow() {
  const x = useMotionValue(-500)
  const y = useMotionValue(-500)
  const sx = useSpring(x, { stiffness: 60, damping: 20, mass: 0.6 })
  const sy = useSpring(y, { stiffness: 60, damping: 20, mass: 0.6 })

  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      x.set(event.clientX)
      y.set(event.clientY)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [x, y])

  return (
    <motion.div
      aria-hidden
      className="pointer-events-none fixed z-0 hidden size-[520px] rounded-full opacity-40 blur-[90px] md:block"
      style={{
        left: sx,
        top: sy,
        translateX: '-50%',
        translateY: '-50%',
        background: 'radial-gradient(closest-side, rgba(255,255,255,0.10), transparent)',
      }}
    />
  )
}

/* ------------------------------------------------------------------ */
/* Small helpers                                                       */
/* ------------------------------------------------------------------ */
export const easeOut = [0.22, 1, 0.36, 1] as const

export function Divider({ className }: { className?: string }) {
  return <div aria-hidden className={cx('h-px w-full bg-line', className)} />
}

export function styleVars(vars: Record<string, string | number>): CSSProperties {
  return vars as CSSProperties
}
