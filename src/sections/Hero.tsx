import { motion } from 'motion/react'
import { ArrowDown, ArrowUpRight } from 'lucide-react'

import { Button } from '../components/Button'
import { Container } from '../components/Container'
import { ForgeConsole } from '../components/ForgeConsole'
import { Counter, Magnetic, Marquee, easeOut } from '../components/Interactive'
import { SparkField } from '../components/SparkField'
import { hero, marquee, stats } from '../content'

const words = hero.line1.split(' ')
const accentWords = hero.line2.split(' ')

export function Hero() {
  return (
    <section id="top" className="relative overflow-hidden pt-32 sm:pt-40">
      <SparkField className="absolute inset-x-0 top-0 h-[760px] w-full [mask-image:linear-gradient(to_bottom,#000_35%,transparent_100%)]" />
      <div aria-hidden className="grid-lines absolute inset-x-0 top-0 h-[720px]" />
      <div aria-hidden className="noise pointer-events-none absolute inset-0" />

      <Container className="relative">
        <div className="grid items-center gap-14 lg:grid-cols-[1.02fr_0.98fr] lg:gap-10">
          <div>
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: easeOut }}
              className="inline-flex items-center gap-2.5 rounded-full border border-line bg-white/[0.02] py-1 pl-2 pr-3.5 text-[11.5px] text-muted backdrop-blur"
            >
              <span className="relative grid size-4 place-items-center">
                <span className="absolute inset-0 rounded-full bg-white/20 animate-pulse-ring" />
                <span className="size-1.5 rounded-full bg-white" />
              </span>
              {hero.badge}
            </motion.div>

            <h1
              aria-label={`${hero.line1} ${hero.line2}`}
              className="mt-7 text-balance text-[42px] font-semibold leading-[0.98] tracking-[-0.045em] sm:text-[62px] lg:text-[66px]"
            >
              {words.map((word, index) => (
                <motion.span
                  key={`${word}-${index}`}
                  initial={{ opacity: 0, y: 24, filter: 'blur(6px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  transition={{ duration: 0.75, delay: 0.08 * index, ease: easeOut }}
                  className="mr-[0.22em] inline-block"
                >
                  {word}
                </motion.span>
              ))}
              <span className="block">
                {accentWords.map((word, index) => (
                  <motion.span
                    key={`${word}-${index}`}
                    initial={{ opacity: 0, y: 24, filter: 'blur(6px)' }}
                    animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                    transition={{ duration: 0.75, delay: 0.1 * index + 0.24, ease: easeOut }}
                    className={
                      index >= accentWords.length - 2
                        ? 'mr-[0.2em] inline-block serif-accent text-white'
                        : 'mr-[0.2em] inline-block text-white/55'
                    }
                  >
                    {word}
                  </motion.span>
                ))}
              </span>
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.28, ease: easeOut }}
              className="mt-6 max-w-[34rem] text-pretty text-[15px] leading-relaxed text-muted sm:text-[16.5px]"
            >
              {hero.description}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.36, ease: easeOut }}
              className="mt-8 flex flex-col items-start gap-3 sm:flex-row sm:items-center"
            >
              <Magnetic className="w-full sm:w-auto">
                <Button size="lg" href={hero.primary.href} className="w-full sm:w-auto">
                  {hero.primary.label}
                  <ArrowUpRight className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </Button>
              </Magnetic>
              <Button
                size="lg"
                variant="secondary"
                href={hero.secondary.href}
                className="w-full sm:w-auto"
              >
                {hero.secondary.label}
                <ArrowDown />
              </Button>
            </motion.div>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.9, delay: 0.55 }}
              className="mt-4 text-[12.5px] text-faint"
            >
              {hero.footnote}
            </motion.p>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 36, rotateX: 9 }}
            animate={{ opacity: 1, y: 0, rotateX: 0 }}
            transition={{ duration: 1.1, delay: 0.3, ease: easeOut }}
            style={{ transformPerspective: 1300 }}
            className="relative pb-6 lg:pb-0"
          >
            <ForgeConsole />
          </motion.div>
        </div>
      </Container>

      <Container className="relative mt-20 sm:mt-28">
        <div className="grid grid-cols-2 border-y border-line md:grid-cols-4">
          {stats.map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: index * 0.08 }}
              className="border-line px-1 py-6 [&:nth-child(n+3)]:border-t md:[&:nth-child(n+3)]:border-t-0 md:[&:nth-child(n+2)]:border-l md:[&:nth-child(n+2)]:pl-6"
            >
              <p className="text-[28px] font-semibold leading-none tracking-[-0.03em] sm:text-[32px]">
                <Counter value={stat.value} prefix={stat.prefix} suffix={stat.suffix} />
              </p>
              <p className="mt-2 text-[12px] text-muted">{stat.label}</p>
            </motion.div>
          ))}
        </div>
      </Container>

      <div className="relative mt-14 border-y border-line py-4">
        <Marquee items={marquee} />
      </div>
    </section>
  )
}
