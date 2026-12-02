import { AnimatePresence, motion } from 'motion/react'
import { ArrowUpRight, Check, Clock } from 'lucide-react'
import { useState } from 'react'

import { Button } from '../components/Button'
import { Container } from '../components/Container'
import { Reveal } from '../components/Reveal'
import { SectionHeading } from '../components/SectionHeading'
import { pricing } from '../content'
import { pickProject } from '../lib/bus'
import { cx } from '../lib/cx'

const inr = (value: number) => `₹${value.toLocaleString('en-IN')}`

export function Pricing() {
  const [selected, setSelected] = useState(pricing.items[3].key)
  const active = pricing.items.find((item) => item.key === selected) ?? pricing.items[0]

  return (
    <section id="pricing" className="scroll-mt-24 border-b border-line py-24 sm:py-32">
      <Container>
        <SectionHeading
          eyebrow={pricing.eyebrow}
          title={
            <>
              Clear prices, <span className="serif-accent">before we start.</span>
            </>
          }
          description={pricing.description}
        />

        <div className="mt-14 grid gap-6 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
          <Reveal>
            <div className="overflow-hidden rounded-card border border-line">
              {pricing.items.map((item) => {
                const isActive = item.key === selected
                return (
                  <button
                    key={item.key}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setSelected(item.key)}
                    className={cx(
                      'group relative flex w-full items-center gap-4 border-b border-line px-5 py-4 text-left transition-colors duration-300 last:border-b-0',
                      isActive ? 'bg-white/[0.05]' : 'hover:bg-white/[0.025]',
                    )}
                  >
                    <span
                      className={cx(
                        'grid size-4 shrink-0 place-items-center rounded-full border transition-colors',
                        isActive ? 'border-white bg-white' : 'border-white/20',
                      )}
                    >
                      {isActive && <span className="size-1.5 rounded-full bg-black" />}
                    </span>

                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-2">
                        <span className="text-[14.5px] font-medium">{item.name}</span>
                        {item.popular && (
                          <span className="rounded-full bg-white px-2 py-0.5 text-[9.5px] font-semibold uppercase tracking-[0.12em] text-black">
                            Popular
                          </span>
                        )}
                      </span>
                      <span className="mt-0.5 block truncate text-[12px] text-faint">{item.ideal}</span>
                    </span>

                    <span className="shrink-0 text-right">
                      <span className="block text-[14px] font-medium tabular-nums">
                        {inr(item.min)} – {inr(item.max)}
                      </span>
                      <span className="mt-0.5 hidden text-[11px] text-faint sm:block">
                        {item.timeline}
                      </span>
                    </span>
                  </button>
                )
              })}
            </div>
            <p className="mt-3 px-1 text-[11.5px] text-faint">{pricing.note}</p>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="relative overflow-hidden rounded-card border border-white/15 bg-surface p-7">
              <div
                aria-hidden
                className="pointer-events-none absolute -right-20 -top-24 size-64 rounded-full bg-[radial-gradient(closest-side,rgb(255_255_255/0.10),transparent)] blur-2xl"
              />
              <AnimatePresence mode="wait">
                <motion.div
                  key={active.key}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                >
                  <p className="text-[10.5px] uppercase tracking-[0.24em] text-faint">Estimated range</p>
                  <p className="mt-3 text-[34px] font-semibold leading-none tracking-[-0.035em] tabular-nums">
                    {inr(active.min)}
                    <span className="text-white/30"> – </span>
                    {inr(active.max)}
                  </p>
                  <p className="mt-3 text-[15px] font-medium">{active.name}</p>

                  <div className="mt-4 flex items-center gap-2 text-[12px] text-muted">
                    <Clock className="size-3.5" />
                    {active.timeline} · fixed scope
                  </div>

                  <ul className="mt-6 flex flex-col gap-2.5 border-t border-line pt-6">
                    {active.includes.map((feature) => (
                      <li key={feature} className="flex items-start gap-2.5 text-[13px] text-fg/85">
                        <span className="mt-[3px] grid size-4 shrink-0 place-items-center rounded-full bg-white/10">
                          <Check className="size-2.5" />
                        </span>
                        {feature}
                      </li>
                    ))}
                  </ul>

                  <Button
                    className="mt-7 w-full"
                    href="#contact"
                    onClick={() => pickProject(active.name)}
                  >
                    Start this project
                    <ArrowUpRight />
                  </Button>
                  <p className="mt-3 text-center text-[11px] text-faint">
                    Final quote after a 30-minute call.
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>
          </Reveal>
        </div>
      </Container>
    </section>
  )
}
