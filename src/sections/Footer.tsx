import { ArrowUpRight } from 'lucide-react'

import { Container } from '../components/Container'
import { LogoLockup } from '../components/Logo'
import { brand, contact, footer, nav, pricing } from '../content'

export function Footer() {
  return (
    <footer className="relative overflow-hidden pt-20">
      <Container>
        <div className="grid gap-12 pb-16 md:grid-cols-[1.3fr_0.8fr_0.8fr_1fr]">
          <div>
            <LogoLockup className="opacity-85" />
            <p className="mt-5 max-w-[34ch] text-[13px] leading-relaxed text-muted">{footer.blurb}</p>
          </div>

          {footer.columns.map((column) => (
            <div key={column.title}>
              <p className="text-[11px] uppercase tracking-[0.2em] text-faint">{column.title}</p>
              <ul className="mt-4 flex flex-col gap-2.5">
                {column.links.map((link) => {
                  const priceItem = pricing.items.find((item) => item.name === link)
                  const href = priceItem
                    ? '#pricing'
                    : link === 'Contact'
                      ? '#contact'
                      : link === 'Process'
                        ? '#process'
                        : link === 'Selected builds'
                          ? '#work'
                          : '#services'
                  return (
                    <li key={link}>
                      <a
                        href={href}
                        className="text-[13px] text-muted transition-colors hover:text-fg"
                      >
                        {link}
                      </a>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}

          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-faint">Talk to us</p>
            <a
              href={`mailto:${contact.email}`}
              className="mt-4 inline-flex items-center gap-1.5 text-[13px] text-fg hover-line"
            >
              {contact.email}
              <ArrowUpRight className="size-3.5 text-faint" />
            </a>
            <p className="mt-3 max-w-[28ch] text-[12.5px] leading-relaxed text-muted">
              Replies within one business day. Written quotes, no obligation.
            </p>
            <a
              href={nav.staff.href}
              className="mt-6 inline-flex items-center gap-2 rounded-full border border-line px-3 py-1.5 text-[11px] text-muted transition-colors hover:border-white/30 hover:text-fg"
            >
              <span className="size-1.5 rounded-full bg-white/60" />
              Staff portal
            </a>
          </div>
        </div>

        <div className="flex flex-col-reverse items-start justify-between gap-4 border-t border-line py-7 sm:flex-row sm:items-center">
          <p className="text-[11.5px] text-faint">{footer.legal}</p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[11.5px] text-faint">
            <span>{brand.tagline}</span>
            <span aria-hidden className="hidden size-1 rounded-full bg-white/20 sm:block" />
            <span>Made in India</span>
          </div>
        </div>
      </Container>

      <div aria-hidden className="pointer-events-none select-none overflow-hidden">
        <p className="mx-auto -mb-6 w-full max-w-[1200px] text-center font-display text-[15vw] leading-none tracking-[-0.04em] text-white/[0.03]">
          Pixel Forge
        </p>
      </div>
    </footer>
  )
}
