import { motion, useScroll, useSpring, useTransform } from 'motion/react'
import { useRef } from 'react'

import { Container } from '../components/Container'
import { Reveal } from '../components/Reveal'
import { SectionHeading } from '../components/SectionHeading'
import { process } from '../content'

export function Process() {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 65%', 'end 60%'],
  })
  const progress = useSpring(scrollYProgress, { stiffness: 90, damping: 24, restDelta: 0.001 })
  const height = useTransform(progress, [0, 1], ['0%', '100%'])

  return (
    <section id="process" className="scroll-mt-24 border-b border-line py-24 sm:py-32">
      <Container>
        <div className="grid gap-14 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <SectionHeading
              align="left"
              eyebrow={process.eyebrow}
              title={
                <>
                  Four steps. <span className="serif-accent">No mystery.</span>
                </>
              }
              description={process.description}
            />
            <Reveal delay={0.15} className="mt-8">
              <div className="flex items-center gap-3 rounded-control border border-line bg-surface p-3">
                <span className="grid size-9 place-items-center rounded-[9px] bg-white text-[13px] font-semibold text-black">
                  ₹
                </span>
                <p className="text-[12.5px] leading-snug text-muted">
                  Written scope and fixed quote
                  <br />
                  before any work begins.
                </p>
              </div>
            </Reveal>
          </div>

          <div ref={ref} className="relative pl-14 sm:pl-16">
            <div aria-hidden className="absolute left-[22px] top-2 h-full w-px bg-white/10 sm:left-[26px]" />
            <motion.div
              aria-hidden
              style={{ height }}
              className="absolute left-[22px] top-2 w-px bg-gradient-to-b from-white via-white/70 to-white/10 sm:left-[26px]"
            />

            <ol className="flex flex-col gap-10">
              {process.steps.map((step, index) => (
                <li key={step.number} className="relative">
                  <Reveal delay={index * 0.05}>
                    <span className="absolute -left-14 top-0 grid size-11 place-items-center rounded-full border border-line bg-bg font-mono text-[11px] text-muted sm:-left-[60px] sm:size-[52px] sm:text-[12px]">
                      {step.number}
                    </span>
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="text-[19px] font-medium tracking-[-0.02em]">{step.title}</h3>
                      <span className="rounded-full border border-line px-2.5 py-1 text-[10.5px] uppercase tracking-[0.14em] text-faint">
                        {step.meta}
                      </span>
                    </div>
                    <p className="mt-2.5 max-w-[46ch] text-[14px] leading-relaxed text-muted">
                      {step.description}
                    </p>
                  </Reveal>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </Container>
    </section>
  )
}
