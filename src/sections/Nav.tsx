import { AnimatePresence, motion } from 'motion/react'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import { useEffect, useState } from 'react'

import { Button } from '../components/Button'
import { Logo } from '../components/Logo'
import { nav } from '../content'
import { cx } from '../lib/cx'

export function Nav() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('')

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const ids = nav.links.map((link) => link.href.slice(1))
    const sections = ids
      .map((id) => document.getElementById(id))
      .filter((node): node is HTMLElement => Boolean(node))

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
        if (visible) setActive(visible.target.id)
      },
      { rootMargin: '-45% 0px -45% 0px', threshold: [0.01, 0.2, 0.5] },
    )
    sections.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  return (
    <header className="fixed inset-x-0 top-0 z-50 flex justify-center px-4 pt-4">
      <motion.nav
        initial={{ y: -18, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className={cx(
          'relative flex h-16 w-full max-w-[1180px] items-center justify-between rounded-[16px] px-3 pl-4 transition-[background-color,box-shadow,border-color] duration-300',
          scrolled || open
            ? 'border border-line bg-bg/75 shadow-[0_16px_50px_-24px_rgb(0_0_0/0.9)] backdrop-blur-xl'
            : 'border border-transparent bg-transparent',
        )}
      >
        <Logo />

        <ul className="hidden items-center gap-1 lg:flex">
          {nav.links.map((link) => {
            const isActive = active === link.href.slice(1)
            return (
              <li key={link.label}>
                <a
                  href={link.href}
                  className={cx(
                    'relative inline-flex h-9 items-center rounded-[10px] px-3 text-[13.5px] transition-colors',
                    isActive ? 'text-fg' : 'text-muted hover:text-fg',
                  )}
                >
                  {link.label}
                  {isActive && (
                    <motion.span
                      layoutId="nav-active"
                      className="absolute inset-x-2 -bottom-px h-px bg-white/70"
                      transition={{ type: 'spring', stiffness: 400, damping: 40 }}
                    />
                  )}
                </a>
              </li>
            )
          })}
        </ul>

        <div className="hidden items-center gap-2 md:flex">
          <Button variant="ghost" href={nav.staff.href} className="h-9 px-3 text-[13px]">
            Staff
          </Button>
          <Button href={nav.cta.href} className="h-9 rounded-[10px] px-4 text-[13px]">
            {nav.cta.label}
            <ArrowUpRight className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Button>
        </div>

        <button
          type="button"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
          className="grid size-10 place-items-center rounded-[10px] text-fg transition-colors hover:bg-white/[0.06] lg:hidden"
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </motion.nav>

      <AnimatePresence>
        {open && (
          <motion.div
            key="sheet"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25 }}
            className="depth absolute inset-x-4 top-[86px] rounded-card bg-surface p-3 shadow-[0_30px_80px_-30px_rgb(0_0_0/0.9)] lg:hidden"
          >
            <ul className="flex flex-col">
              {nav.links.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className="flex h-12 items-center justify-between rounded-control px-3 text-[15px] text-fg transition-colors hover:bg-white/[0.06]"
                  >
                    {link.label}
                    <ArrowUpRight className="size-4 text-faint" />
                  </a>
                </li>
              ))}
              <li>
                <a
                  href={nav.staff.href}
                  className="flex h-12 items-center rounded-control px-3 text-[15px] text-muted transition-colors hover:bg-white/[0.06]"
                >
                  Staff portal
                </a>
              </li>
            </ul>
            <div className="mt-2 border-t border-line pt-3">
              <Button href={nav.cta.href} onClick={() => setOpen(false)} className="w-full">
                {nav.cta.label}
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
