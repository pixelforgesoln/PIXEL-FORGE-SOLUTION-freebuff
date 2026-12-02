import { cx } from '../lib/cx'
import { brand } from '../content'

/**
 * The supplied logo file is used as-is (no recolouring, no redrawing).
 * The emblem is cropped with CSS only, so the same asset works at any size.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cx('relative block size-9 shrink-0 overflow-hidden rounded-full', className)}
    >
      <img
        src="/logo.webp"
        alt=""
        draggable={false}
        className="pointer-events-none absolute left-1/2 top-0 w-[330%] max-w-none -translate-x-1/2 -translate-y-[26.2%] select-none mix-blend-screen"
      />
    </span>
  )
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cx('flex flex-col leading-none', className)}>
      <span className="font-display text-[17px] font-semibold tracking-[-0.01em] text-fg">
        {brand.wordmark}
      </span>
      <span className="mt-1 text-[9px] uppercase tracking-[0.38em] text-faint">
        {brand.suffix}
      </span>
    </span>
  )
}

export function Logo({ className, href = '/' }: { className?: string; href?: string }) {
  return (
    <a
      href={href}
      aria-label={brand.name}
      className={cx('inline-flex items-center gap-2.5', className)}
    >
      <LogoMark />
      <Wordmark />
    </a>
  )
}

/**
 * Full lockup from the original file. The square artwork has generous black
 * margins, so it is cropped visually (never edited) to the mark and wordmark.
 */
export function LogoLockup({ className }: { className?: string }) {
  return (
    <span className={cx('relative block h-[138px] w-[300px] overflow-hidden', className)}>
      <img
        src="/logo.webp"
        alt={brand.name}
        width={1024}
        height={1024}
        draggable={false}
        className="absolute left-0 top-[-79px] w-[300px] max-w-none select-none mix-blend-screen"
      />
    </span>
  )
}
