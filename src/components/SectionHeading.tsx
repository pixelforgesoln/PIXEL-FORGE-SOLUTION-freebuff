import type { ReactNode } from 'react'

import { cx } from '../lib/cx'
import { Reveal } from './Reveal'
import { SectionLabel } from './Interactive'

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'center',
  className,
  children,
}: {
  eyebrow?: string
  title: ReactNode
  description?: string
  align?: 'center' | 'left'
  className?: string
  children?: ReactNode
}) {
  return (
    <Reveal
      className={cx(
        'max-w-2xl',
        align === 'center' && 'mx-auto flex flex-col items-center text-center',
        className,
      )}
    >
      {eyebrow && <SectionLabel className="mb-5">{eyebrow}</SectionLabel>}
      <h2 className="text-balance text-[30px] font-semibold leading-[1.08] tracking-[-0.03em] sm:text-[42px]">
        {title}
      </h2>
      {description && (
        <p className="mt-4 text-pretty text-[15px] leading-relaxed text-muted sm:text-[16px]">
          {description}
        </p>
      )}
      {children}
    </Reveal>
  )
}
