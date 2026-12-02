import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'

import { cx } from '../lib/cx'

const tasks = [
  'Composing layout',
  'Wiring the contact form',
  'Compressing every asset',
  'Auditing accessibility',
]

/**
 * The hero visual: a build console that types through a project, then reveals
 * the finished page with a perfect score. Purely decorative, keyboard-safe.
 */
export function ForgeConsole() {
  const [step, setStep] = useState(0)
  const [showPreview, setShowPreview] = useState(false)

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) {
      setStep(tasks.length)
      setShowPreview(true)
      return
    }
    let cancelled = false
    let index = 0
    let timer: ReturnType<typeof setTimeout>

    const advance = () => {
      if (cancelled) return
      index += 1
      setStep(index)
      if (index <= tasks.length) {
        timer = setTimeout(advance, index === tasks.length ? 620 : 780)
      } else {
        setShowPreview(true)
        timer = setTimeout(() => {
          if (cancelled) return
          setShowPreview(false)
          index = 0
          setStep(0)
          timer = setTimeout(advance, 700)
        }, 5200)
      }
    }

    timer = setTimeout(advance, 600)
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [])

  const progress = Math.min(100, Math.round((step / tasks.length) * 100))

  return (
    <div className="relative">
      <div
        aria-hidden
        className="absolute -inset-8 -z-10 rounded-[40px] bg-[radial-gradient(55%_50%_at_50%_20%,rgb(255_255_255/0.10),transparent)] blur-2xl"
      />
      <div className="depth relative overflow-hidden rounded-window bg-surface shadow-[0_40px_120px_-40px_rgb(0_0_0/0.9)]">
        <div className="flex h-11 items-center gap-2 border-b border-line px-4">
          <span className="size-2 rounded-full bg-white/20" />
          <span className="size-2 rounded-full bg-white/20" />
          <span className="size-2 rounded-full bg-white/20" />
          <span className="ml-3 font-mono text-[11px] tracking-wide text-faint">
            pixel-forge / build
          </span>
          <span className="ml-auto flex items-center gap-1.5 rounded-full border border-line px-2 py-0.5 text-[10px] text-muted">
            <span className="size-1.5 rounded-full bg-white/80 animate-pulse" />
            live
          </span>
        </div>

        <div className="grid gap-4 p-4 sm:grid-cols-[1.05fr_0.95fr] sm:p-5">
          <div className="flex flex-col gap-2.5 font-mono text-[11.5px] leading-relaxed">
            <p className="text-faint">
              <span className="text-fg">$</span> forge new site --handcrafted
            </p>
            {tasks.map((task, index) => {
              const done = step > index
              const active = step === index
              return (
                <div key={task} className="flex items-center gap-2">
                  <span
                    className={cx(
                      'grid size-3.5 shrink-0 place-items-center rounded-[4px] border text-[8px] transition-colors duration-300',
                      done ? 'border-white/70 bg-white text-black' : 'border-white/15 text-transparent',
                    )}
                  >
                    ✓
                  </span>
                  <span
                    className={cx(
                      'transition-colors duration-300',
                      done ? 'text-fg' : active ? 'text-muted' : 'text-faint/60',
                    )}
                  >
                    {task}
                  </span>
                  {active && <span className="animate-blink text-white">_</span>}
                </div>
              )
            })}

            <div className="mt-2 h-[3px] w-full overflow-hidden rounded-full bg-white/10">
              <motion.div
                className="h-full rounded-full bg-white"
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>

            <div className="mt-1 flex items-baseline justify-between text-[10px] uppercase tracking-[0.18em] text-faint">
              <span>build</span>
              <span className="tabular-nums">{progress}%</span>
            </div>

            <AnimatePresence>
              {step >= tasks.length && (
                <motion.p
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="mt-1 text-[11px] text-fg"
                >
                  Deployed to production · 1.2s
                </motion.p>
              )}
            </AnimatePresence>
          </div>

          <div className="relative min-h-[188px] overflow-hidden rounded-card-sm border border-line bg-[#070707]">
            <div className="flex h-7 items-center gap-1.5 border-b border-line px-2.5">
              <span className="size-1.5 rounded-full bg-white/25" />
              <span className="size-1.5 rounded-full bg-white/15" />
              <span className="size-1.5 rounded-full bg-white/10" />
              <span className="ml-1 truncate rounded-sm bg-white/[0.06] px-2 py-0.5 font-mono text-[8px] text-faint">
                yourbusiness.com
              </span>
            </div>

            <AnimatePresence mode="wait">
              {showPreview ? (
                <motion.div
                  key="preview"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.5 }}
                  className="p-3"
                >
                  <div className="flex items-center justify-between">
                    <div className="h-1.5 w-10 rounded-full bg-white/70" />
                    <div className="flex gap-1">
                      <div className="h-1 w-4 rounded-full bg-white/20" />
                      <div className="h-1 w-4 rounded-full bg-white/20" />
                    </div>
                  </div>
                  <div className="mt-4 space-y-1.5">
                    <div className="h-2.5 w-[85%] rounded-sm bg-white/85" />
                    <div className="h-2.5 w-[62%] rounded-sm bg-white/45" />
                    <div className="h-1 w-[70%] rounded-sm bg-white/15" />
                  </div>
                  <div className="mt-3 flex gap-1.5">
                    <div className="h-4 w-14 rounded-[5px] bg-white" />
                    <div className="h-4 w-12 rounded-[5px] border border-white/20" />
                  </div>
                  <div className="mt-4 grid grid-cols-3 gap-1.5">
                    <div className="h-8 rounded-[5px] bg-white/[0.07]" />
                    <div className="h-8 rounded-[5px] bg-white/[0.07]" />
                    <div className="h-8 rounded-[5px] bg-white/[0.07]" />
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="skeleton"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="p-3"
                >
                  <div className="flex animate-pulse flex-col gap-2.5">
                    <div className="h-1.5 w-10 rounded-full bg-white/25" />
                    <div className="mt-4 h-2.5 w-[85%] rounded-sm bg-white/15" />
                    <div className="h-2.5 w-[62%] rounded-sm bg-white/10" />
                    <div className="h-1 w-[70%] rounded-sm bg-white/[0.08]" />
                    <div className="mt-3 flex gap-1.5">
                      <div className="h-4 w-14 rounded-[5px] bg-white/20" />
                      <div className="h-4 w-12 rounded-[5px] bg-white/[0.08]" />
                    </div>
                    <div className="mt-3 grid grid-cols-3 gap-1.5">
                      <div className="h-8 rounded-[5px] bg-white/[0.05]" />
                      <div className="h-8 rounded-[5px] bg-white/[0.05]" />
                      <div className="h-8 rounded-[5px] bg-white/[0.05]" />
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <div className="grid grid-cols-3 divide-x divide-line border-t border-line text-center">
          {[
            { value: '100', label: 'Performance' },
            { value: '0', label: 'Templates' },
            { value: '7d', label: 'Avg. build' },
          ].map((item) => (
            <div key={item.label} className="px-2 py-2.5">
              <p className="text-[13px] font-medium tabular-nums">{item.value}</p>
              <p className="text-[9px] uppercase tracking-[0.16em] text-faint">{item.label}</p>
            </div>
          ))}
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.1, duration: 0.6 }}
        className="depth absolute -bottom-5 -left-3 hidden items-center gap-2 rounded-full bg-[#0c0c0c] px-3 py-1.5 text-[11px] text-muted shadow-lg sm:flex"
      >
        <span className="grid size-4 place-items-center rounded-full bg-white text-[8px] text-black">✓</span>
        Shipped in 7 days
      </motion.div>
    </div>
  )
}
