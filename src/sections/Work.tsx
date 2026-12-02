import { motion } from 'motion/react'
import { ArrowUpRight } from 'lucide-react'

import { Container } from '../components/Container'
import { Reveal } from '../components/Reveal'
import { SectionHeading } from '../components/SectionHeading'
import { Spotlight, Tilt } from '../components/Interactive'
import { work } from '../content'
import { cx } from '../lib/cx'

function StorePreview() {
  return (
    <div className="grid grid-cols-3 gap-1.5 p-3">
      {[0, 1, 2, 3, 4, 5].map((index) => (
        <div key={index} className="overflow-hidden rounded-[6px] border border-line bg-white/[0.02]">
          <div
            className={cx(
              'h-9 w-full',
              index === 1 ? 'bg-white/20' : index === 4 ? 'bg-white/10' : 'bg-white/[0.05]',
            )}
          />
          <div className="space-y-1 p-1.5">
            <div className="h-1 w-3/4 rounded-full bg-white/25" />
            <div className="h-1 w-1/3 rounded-full bg-white/10" />
          </div>
        </div>
      ))}
    </div>
  )
}

function StudioPreview() {
  return (
    <div className="flex h-full items-center justify-between gap-2 p-4">
      <div className="flex-1 space-y-1.5">
        <p className="font-display text-[26px] italic leading-none text-white/85">Aa</p>
        <div className="h-1 w-16 rounded-full bg-white/25" />
        <div className="h-1 w-10 rounded-full bg-white/15" />
        <div className="mt-3 flex gap-1">
          <span className="h-2.5 w-8 rounded-[3px] bg-white/80" />
          <span className="h-2.5 w-6 rounded-[3px] border border-white/20" />
        </div>
      </div>
      <div className="relative h-full w-[42%] overflow-hidden rounded-[7px] bg-gradient-to-b from-white/20 to-white/[0.03]">
        <div className="absolute inset-x-2 bottom-2 h-8 rounded-[4px] bg-black/50 backdrop-blur-sm" />
        <div className="absolute right-1.5 top-1.5 size-4 rounded-full border border-white/30" />
      </div>
    </div>
  )
}

function DashboardPreview() {
  return (
    <div className="flex h-full gap-2 p-3">
      <div className="flex w-9 flex-col gap-1.5 rounded-[6px] border border-line bg-white/[0.02] p-1.5">
        <div className="size-3 rounded-[3px] bg-white/70" />
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-1.5 rounded-full bg-white/10" />
        ))}
      </div>
      <div className="flex-1 space-y-2">
        <div className="grid grid-cols-3 gap-1.5">
          {[0, 1, 2].map((i) => (
            <div key={i} className="rounded-[5px] border border-line bg-white/[0.03] p-1.5">
              <div className="h-1 w-5 rounded-full bg-white/20" />
              <div className="mt-1.5 h-2 w-7 rounded-full bg-white/70" />
            </div>
          ))}
        </div>
        <div className="flex h-[52px] items-end gap-1 rounded-[5px] border border-line bg-white/[0.02] p-1.5">
          {[38, 55, 30, 72, 48, 88, 60, 76].map((height, i) => (
            <motion.div
              key={i}
              initial={{ height: 4 }}
              whileInView={{ height: `${height}%` }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.05 * i, ease: [0.22, 1, 0.36, 1] }}
              className={cx('flex-1 rounded-[2px]', i === 5 ? 'bg-white' : 'bg-white/20')}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

const previews = {
  store: StorePreview,
  studio: StudioPreview,
  dashboard: DashboardPreview,
}

export function Work() {
  return (
    <section id="work" className="scroll-mt-24 border-b border-line py-24 sm:py-32">
      <Container>
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading
            align="left"
            eyebrow={work.eyebrow}
            title={
              <>
                What we build, <span className="serif-accent">and how it feels.</span>
              </>
            }
            description={work.description}
            className="md:max-w-xl"
          />
          <Reveal delay={0.15}>
            <a
              href="#contact"
              className="group inline-flex items-center gap-2 text-[13px] text-muted transition-colors hover:text-fg"
            >
              Be the first case study
              <span className="grid size-8 place-items-center rounded-full border border-line transition-colors group-hover:border-white/40">
                <ArrowUpRight className="size-3.5" />
              </span>
            </a>
          </Reveal>
        </div>

        <div className="mt-14 grid gap-5 md:grid-cols-3">
          {work.items.map((item, index) => {
            const Preview = previews[item.variant as keyof typeof previews] ?? StorePreview
            return (
              <Reveal key={item.title} delay={index * 0.08} className="h-full">
                <Spotlight as="article" className="group flex h-full flex-col rounded-card border border-line bg-surface p-3 transition-colors duration-300 hover:border-white/20">
                  <Tilt max={4} scale={1.01}>
                    <div className="relative h-[196px] overflow-hidden rounded-[13px] border border-line bg-[#070707]">
                      <Preview />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                    </div>
                  </Tilt>

                  <div className="flex flex-1 flex-col p-4 pb-3">
                    <span className="text-[10.5px] uppercase tracking-[0.22em] text-faint">
                      {item.kicker}
                    </span>
                    <h3 className="mt-2 text-[17px] font-medium leading-snug tracking-[-0.015em]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-[13.5px] leading-relaxed text-muted">{item.description}</p>
                    <ul className="mt-5 flex flex-wrap gap-1.5 pt-1">
                      {item.tags.map((tag) => (
                        <li
                          key={tag}
                          className="rounded-full border border-line px-2.5 py-1 text-[11px] text-faint"
                        >
                          {tag}
                        </li>
                      ))}
                    </ul>
                  </div>
                </Spotlight>
              </Reveal>
            )
          })}
        </div>
      </Container>
    </section>
  )
}
