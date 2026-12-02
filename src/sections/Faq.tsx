import { AnimatePresence, motion } from 'motion/react'
import { Plus } from 'lucide-react'
import { useState } from 'react'

import { Container } from '../components/Container'
import { Reveal } from '../components/Reveal'
import { SectionHeading } from '../components/SectionHeading'
import { faq } from '../content'
import { cx } from '../lib/cx'

export function Faq() {
  const [open, setOpen] = useState<number | null>(0)

  return (
    <section className="border-b border-line py-24 sm:py-32">
      <Container className="max-w-[820px]">
        <SectionHeading
          title={
            <>
              Questions, <span className="serif-accent">answered.</span>
            </>
          }
          description={faq.title}
        />

        <Reveal className="mt-12">
          <ul className="divide-y divide-line overflow-hidden rounded-card border border-line bg-surface">
            {faq.items.map((item, index) => {
              const isOpen = open === index
              return (
                <li key={item.q}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpen(isOpen ? null : index)}
                    className="group flex w-full items-center justify-between gap-6 px-5 py-5 text-left transition-colors hover:bg-white/[0.025] sm:px-6"
                  >
                    <span className="text-[15px] font-medium sm:text-[16px]">{item.q}</span>
                    <span
                      className={cx(
                        'grid size-7 shrink-0 place-items-center rounded-full border border-line text-muted transition-all duration-300',
                        isOpen && 'rotate-45 border-white/40 bg-white text-black',
                      )}
                    >
                      <Plus className="size-3.5" />
                    </span>
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        key="body"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <p className="px-5 pb-6 text-[14px] leading-relaxed text-muted sm:px-6 sm:pr-16">
                          {item.a}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </li>
              )
            })}
          </ul>
        </Reveal>
      </Container>
    </section>
  )
}
