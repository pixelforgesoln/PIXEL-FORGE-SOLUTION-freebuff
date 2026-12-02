import { motion } from 'motion/react'
import {
  ArrowUpRight,
  Code2,
  Globe,
  Palette,
  ShieldCheck,
  ShoppingBag,
  Zap,
  type LucideIcon,
} from 'lucide-react'

import { Container } from '../components/Container'
import { Reveal } from '../components/Reveal'
import { SectionHeading } from '../components/SectionHeading'
import { Spotlight } from '../components/Interactive'
import { services } from '../content'

const icons: Record<string, LucideIcon> = {
  globe: Globe,
  'shopping-bag': ShoppingBag,
  'code-2': Code2,
  palette: Palette,
  zap: Zap,
  'shield-check': ShieldCheck,
}

export function Services() {
  return (
    <section id="services" className="scroll-mt-24 border-b border-line py-24 sm:py-32">
      <Container>
        <SectionHeading
          eyebrow={services.eyebrow}
          title={
            <>
              Small team. <span className="serif-accent">Serious craft.</span>
            </>
          }
          description={services.description}
        />

        <div className="mt-14 grid gap-px overflow-hidden rounded-card border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
          {services.items.map((item, index) => {
            const Icon = icons[item.icon] ?? Globe
            return (
              <Reveal key={item.title} delay={index * 0.06} className="h-full">
                <Spotlight as="article" className="group relative flex h-full flex-col bg-bg p-7 transition-colors duration-300 hover:bg-surface">
                  <div className="flex items-start justify-between">
                    <span className="grid size-10 place-items-center rounded-[11px] border border-line bg-white/[0.03] text-fg transition-all duration-300 group-hover:border-white/30 group-hover:bg-white group-hover:text-black">
                      <Icon className="size-[18px]" strokeWidth={1.6} />
                    </span>
                    <ArrowUpRight className="size-4 -translate-x-1 translate-y-1 text-faint opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:translate-y-0 group-hover:opacity-100" />
                  </div>

                  <h3 className="mt-6 text-[16.5px] font-medium tracking-[-0.01em]">{item.title}</h3>
                  <p className="mt-2 text-[13.5px] leading-relaxed text-muted">{item.description}</p>

                  <ul className="mt-auto flex flex-wrap gap-1.5 pt-6">
                    {item.points.map((point) => (
                      <li
                        key={point}
                        className="rounded-full border border-line px-2.5 py-1 text-[11px] text-faint transition-colors group-hover:text-muted"
                      >
                        {point}
                      </li>
                    ))}
                  </ul>

                  <motion.span
                    aria-hidden
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-white/40 transition-transform duration-500 group-hover:scale-x-100"
                  />
                </Spotlight>
              </Reveal>
            )
          })}
        </div>
      </Container>
    </section>
  )
}
