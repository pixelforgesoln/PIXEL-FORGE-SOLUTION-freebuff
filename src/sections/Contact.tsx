import { AnimatePresence, motion } from 'motion/react'
import { ArrowUpRight, Check, Mail, Loader2, Send } from 'lucide-react'
import { useEffect, useState, type FormEvent, type ReactNode } from 'react'

import { Button } from '../components/Button'
import { Container } from '../components/Container'
import { Reveal } from '../components/Reveal'
import { SectionHeading } from '../components/SectionHeading'
import { contact } from '../content'
import { onProjectPick } from '../lib/bus'
import { cx } from '../lib/cx'

type Status = 'idle' | 'sending' | 'sent' | 'error'

const emptyForm = {
  name: '',
  email: '',
  phone: '',
  projectType: contact.projectTypes[0],
  budget: contact.budgets[0],
  message: '',
  website: '',
}

export function Contact() {
  const [form, setForm] = useState(emptyForm)
  const [status, setStatus] = useState<Status>('idle')
  const [error, setError] = useState('')

  useEffect(
    () =>
      onProjectPick((projectType) => {
        setForm((current) => ({ ...current, projectType }))
      }),
    [],
  )

  const update = (key: keyof typeof emptyForm) => (value: string) =>
    setForm((current) => ({ ...current, [key]: value }))

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (status === 'sending') return
    setStatus('sending')
    setError('')
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = (await response.json().catch(() => ({}))) as { error?: string }
      if (!response.ok) throw new Error(data.error ?? 'Could not send your message. Please email us instead.')
      setStatus('sent')
    } catch (err) {
      setStatus('error')
      setError(err instanceof Error ? err.message : 'Could not send your message.')
    }
  }

  return (
    <section id="contact" className="relative scroll-mt-24 overflow-hidden border-b border-line py-24 sm:py-32">
      <div aria-hidden className="grid-lines absolute inset-0 opacity-60" />
      <div aria-hidden className="noise pointer-events-none absolute inset-0" />
      <Container className="relative">
        <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <SectionHeading
              align="left"
              eyebrow={contact.eyebrow}
              title={
                <>
                  Tell us what
                  <br />
                  you are <span className="serif-accent">building.</span>
                </>
              }
              description={contact.description}
            />

            <Reveal delay={0.1} className="mt-9">
              <a
                href={`mailto:${contact.email}`}
                className="group inline-flex items-center gap-3 rounded-control border border-line bg-surface px-4 py-3 transition-colors hover:border-white/30"
              >
                <span className="grid size-9 place-items-center rounded-[9px] bg-white/[0.06] text-fg transition-colors group-hover:bg-white group-hover:text-black">
                  <Mail className="size-4" />
                </span>
                <span>
                  <span className="block text-[10.5px] uppercase tracking-[0.2em] text-faint">
                    Email us
                  </span>
                  <span className="mt-0.5 block text-[14px] text-fg">{contact.email}</span>
                </span>
                <ArrowUpRight className="ml-2 size-4 text-faint transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-fg" />
              </a>
            </Reveal>

            <Reveal delay={0.18} className="mt-6">
              <p className="max-w-[34ch] text-[12.5px] leading-relaxed text-faint">{contact.note}</p>
            </Reveal>

            <Reveal delay={0.24} className="mt-8">
              <ul className="flex flex-col gap-2.5 text-[12.5px] text-muted">
                {[
                  'A reply within one business day',
                  'A written scope and fixed price',
                  'No obligation, no sales calls',
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2.5">
                    <span className="grid size-4 place-items-center rounded-full border border-white/20">
                      <Check className="size-2.5" />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>

          <Reveal delay={0.12}>
            <div className="relative overflow-hidden rounded-card border border-line bg-surface p-6 shadow-[0_40px_120px_-50px_rgb(0_0_0/0.9)] sm:p-8">
              <AnimatePresence mode="wait">
                {status === 'sent' ? (
                  <motion.div
                    key="sent"
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex min-h-[420px] flex-col items-center justify-center text-center"
                  >
                    <motion.span
                      initial={{ scale: 0.5, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ type: 'spring', stiffness: 260, damping: 18 }}
                      className="grid size-14 place-items-center rounded-full bg-white text-black"
                    >
                      <Check className="size-7" strokeWidth={2.4} />
                    </motion.span>
                    <h3 className="mt-6 text-[22px] font-medium tracking-[-0.02em]">
                      Enquiry received.
                    </h3>
                    <p className="mt-2 max-w-[36ch] text-[14px] leading-relaxed text-muted">
                      Thanks, {form.name.split(' ')[0] || 'there'}. We will reply to{' '}
                      <span className="text-fg">{form.email}</span> within one business day.
                    </p>
                    <Button
                      variant="secondary"
                      className="mt-7"
                      onClick={() => {
                        setForm(emptyForm)
                        setStatus('idle')
                      }}
                    >
                      Send another enquiry
                    </Button>
                  </motion.div>
                ) : (
                  <motion.form
                    key="form"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    onSubmit={submit}
                    className="flex flex-col gap-4"
                    noValidate
                  >
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Field label="Your name" id="name">
                        <input
                          id="name"
                          name="name"
                          required
                          autoComplete="name"
                          maxLength={80}
                          value={form.name}
                          onChange={(event) => update('name')(event.target.value)}
                          className="field"
                          placeholder="Aditi Sharma"
                        />
                      </Field>
                      <Field label="Email" id="email">
                        <input
                          id="email"
                          name="email"
                          type="email"
                          required
                          autoComplete="email"
                          maxLength={160}
                          value={form.email}
                          onChange={(event) => update('email')(event.target.value)}
                          className="field"
                          placeholder="you@business.com"
                        />
                      </Field>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <Field label="Phone (optional)" id="phone">
                        <input
                          id="phone"
                          name="phone"
                          type="tel"
                          autoComplete="tel"
                          maxLength={30}
                          value={form.phone}
                          onChange={(event) => update('phone')(event.target.value)}
                          className="field"
                          placeholder="+91 98765 43210"
                        />
                      </Field>
                      <Field label="Project type" id="projectType">
                        <div className="relative">
                          <select
                            id="projectType"
                            name="projectType"
                            value={form.projectType}
                            onChange={(event) => update('projectType')(event.target.value)}
                            className="field appearance-none pr-9"
                          >
                            {contact.projectTypes.map((type) => (
                              <option key={type} value={type} className="bg-surface">
                                {type}
                              </option>
                            ))}
                          </select>
                          <Chevron />
                        </div>
                      </Field>
                    </div>

                    <Field label="Budget" id="budget">
                      <div className="relative">
                        <select
                          id="budget"
                          name="budget"
                          value={form.budget}
                          onChange={(event) => update('budget')(event.target.value)}
                          className="field appearance-none pr-9"
                        >
                          {contact.budgets.map((budget) => (
                            <option key={budget} value={budget} className="bg-surface">
                              {budget}
                            </option>
                          ))}
                        </select>
                        <Chevron />
                      </div>
                    </Field>

                    <Field label="What are you building?" id="message">
                      <textarea
                        id="message"
                        name="message"
                        required
                        rows={5}
                        maxLength={2000}
                        value={form.message}
                        onChange={(event) => update('message')(event.target.value)}
                        className="field"
                        placeholder="A few lines about the business, the goal and anything you already have."
                      />
                    </Field>

                    {/* Honeypot: real people never see or fill this. */}
                    <div aria-hidden className="absolute left-[-9999px] top-[-9999px] h-0 w-0 overflow-hidden">
                      <label htmlFor="website">Website</label>
                      <input
                        id="website"
                        name="website"
                        tabIndex={-1}
                        autoComplete="off"
                        value={form.website}
                        onChange={(event) => update('website')(event.target.value)}
                      />
                    </div>

                    {status === 'error' && (
                      <p className="rounded-control border border-white/15 bg-white/[0.04] px-3.5 py-2.5 text-[12.5px] text-fg">
                        {error}
                      </p>
                    )}

                    <Button type="submit" size="lg" disabled={status === 'sending'} className="mt-1 w-full">
                      {status === 'sending' ? (
                        <>
                          <Loader2 className="animate-spin" />
                          Sending
                        </>
                      ) : (
                        <>
                          Send enquiry
                          <Send />
                        </>
                      )}
                    </Button>

                    <p className="text-center text-[11px] leading-relaxed text-faint">
                      Your details are stored securely and used only to reply to this enquiry.
                    </p>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </Reveal>
        </div>
      </Container>
    </section>
  )
}

function Field({ label, id, children }: { label: string; id: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-[11.5px] font-medium uppercase tracking-[0.12em] text-faint">
        {label}
      </label>
      {children}
    </div>
  )
}

function Chevron() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 16 16"
      className={cx('pointer-events-none absolute right-3 top-1/2 size-3.5 -translate-y-1/2 text-faint')}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
    >
      <path d="m4 6 4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
