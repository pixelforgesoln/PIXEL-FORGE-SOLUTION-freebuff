import {
  Activity,
  ArrowLeft,
  Check,
  Eye,
  EyeOff,
  Inbox,
  LayoutDashboard,
  Loader2,
  Lock,
  LogOut,
  ShieldCheck,
  Users,
} from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'

import { Logo, LogoMark } from '../components/Logo'
import { brand } from '../content'
import { ApiError, api, can } from '../lib/api'
import type { StaffUser } from '../lib/types'
import { cx } from '../lib/cx'
import { ActivityPanel, LeadsPanel, OverviewPanel, TeamPanel, AccountPanel } from './panels'

type TabKey = 'overview' | 'leads' | 'team' | 'activity' | 'account'

export function AdminApp() {
  const [user, setUser] = useState<StaffUser | null | undefined>(undefined)

  useEffect(() => {
    api<{ user: StaffUser }>('/api/auth/me')
      .then((data) => setUser(data.user))
      .catch(() => setUser(null))
  }, [])

  const signOut = async () => {
    await api('/api/auth/logout', { method: 'POST' }).catch(() => null)
    setUser(null)
  }

  if (user === undefined) {
    return (
      <div className="grid min-h-screen place-items-center bg-bg">
        <div className="flex items-center gap-3 text-[13px] text-faint">
          <Loader2 className="size-4 animate-spin" />
          Checking your session
        </div>
      </div>
    )
  }

  if (!user) return <LoginScreen onSignedIn={setUser} />
  if (user.mustChangePassword) return <SetPasswordScreen user={user} onDone={setUser} onSignOut={signOut} />

  return <Portal user={user} onUser={setUser} onSignOut={signOut} />
}

/* ---------------------------------- login --------------------------------- */

function LoginScreen({ onSignedIn }: { onSignedIn: (user: StaffUser) => void }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [reveal, setReveal] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (busy) return
    setBusy(true)
    setError('')
    try {
      const data = await api<{ user: StaffUser }>('/api/auth/login', {
        method: 'POST',
        body: { email, password },
      })
      onSignedIn(data.user)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not sign in. Try again.')
      setBusy(false)
    }
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-bg">
      <div aria-hidden className="grid-lines absolute inset-0 opacity-70" />
      <div aria-hidden className="noise pointer-events-none absolute inset-0" />

      <div className="relative mx-auto grid min-h-screen w-full max-w-[1180px] items-center gap-12 px-5 py-12 lg:grid-cols-2 lg:gap-20 lg:px-8">
        <div className="hidden lg:block">
          <Logo />
          <h1 className="mt-12 text-[46px] font-semibold leading-[1.03] tracking-[-0.04em]">
            Staff portal,
            <br />
            <span className="serif-accent">locked down.</span>
          </h1>
          <p className="mt-5 max-w-[38ch] text-[15px] leading-relaxed text-muted">
            Enquiries, access and activity for {brand.name}. Every action is logged, and access is
            granted by the owner — one permission at a time.
          </p>

          <ul className="mt-10 flex flex-col gap-3">
            {[
              'PBKDF2-hashed passwords, never stored in plain text',
              'HttpOnly, SameSite session cookies that expire',
              'Per-employee permissions, revocable instantly',
              'Cross-site requests blocked and rate limited',
            ].map((item) => (
              <li key={item} className="flex items-start gap-3 text-[13px] text-muted">
                <span className="mt-[2px] grid size-4 shrink-0 place-items-center rounded-full border border-white/20">
                  <Check className="size-2.5" />
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="mx-auto w-full max-w-[400px]">
          <div className="mb-8 flex items-center justify-between lg:hidden">
            <Logo />
          </div>

          <div className="depth relative rounded-card bg-surface p-7 shadow-[0_40px_120px_-50px_rgb(0_0_0/0.9)] sm:p-8">
            <span className="grid size-10 place-items-center rounded-[11px] border border-line bg-white/[0.04]">
              <Lock className="size-[18px]" strokeWidth={1.6} />
            </span>
            <h2 className="mt-5 text-[22px] font-medium tracking-[-0.02em]">Sign in</h2>
            <p className="mt-1 text-[13px] text-muted">Restricted to Pixel Forge staff.</p>

            <form onSubmit={submit} className="mt-7 flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="staff-email" className="text-[11.5px] uppercase tracking-[0.12em] text-faint">
                  Email
                </label>
                <input
                  id="staff-email"
                  type="email"
                  autoComplete="username"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="field"
                  placeholder="you@pixelforgesolutions.com"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="staff-password" className="text-[11.5px] uppercase tracking-[0.12em] text-faint">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="staff-password"
                    type={reveal ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    className="field pr-10"
                    placeholder="••••••••••"
                  />
                  <button
                    type="button"
                    aria-label={reveal ? 'Hide password' : 'Show password'}
                    onClick={() => setReveal((value) => !value)}
                    className="absolute right-2 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-[7px] text-faint transition-colors hover:text-fg"
                  >
                    {reveal ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
                  </button>
                </div>
              </div>

              {error && (
                <p
                  role="alert"
                  className="rounded-control border border-white/15 bg-white/[0.04] px-3 py-2 text-[12.5px] text-fg"
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={busy}
                className="mt-1 inline-flex h-11 items-center justify-center gap-2 rounded-control bg-fg text-[14px] font-medium text-bg transition-colors hover:bg-white disabled:opacity-60"
              >
                {busy ? <Loader2 className="size-4 animate-spin" /> : <ShieldCheck className="size-4" />}
                {busy ? 'Signing in' : 'Sign in'}
              </button>
            </form>

            <p className="mt-5 text-center text-[11px] leading-relaxed text-faint">
              Access is monitored. Accounts are created by the owner only.
            </p>
          </div>

          <a
            href="/"
            className="mt-6 inline-flex items-center gap-2 text-[12px] text-faint transition-colors hover:text-fg"
          >
            <ArrowLeft className="size-3.5" />
            Back to {brand.name}
          </a>
        </div>
      </div>
    </div>
  )
}

/* --------------------------- forced password set -------------------------- */

function SetPasswordScreen({
  user,
  onDone,
  onSignOut,
}: {
  user: StaffUser
  onDone: (user: StaffUser) => void
  onSignOut: () => void
}) {
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (busy) return
    if (next !== confirm) {
      setError('The two new passwords do not match.')
      return
    }
    setBusy(true)
    setError('')
    try {
      const data = await api<{ user: StaffUser }>('/api/auth/password', {
        method: 'POST',
        body: { currentPassword: current, newPassword: next },
      })
      onDone(data.user)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not update the password.')
      setBusy(false)
    }
  }

  return (
    <div className="relative grid min-h-screen place-items-center overflow-hidden bg-bg px-5 py-12">
      <div aria-hidden className="grid-lines absolute inset-0 opacity-60" />
      <div className="relative w-full max-w-[430px]">
        <div className="depth rounded-card bg-surface p-7 shadow-[0_40px_120px_-50px_rgb(0_0_0/0.9)]">
          <LogoMark className="size-10" />
          <h1 className="mt-5 text-[22px] font-medium tracking-[-0.02em]">Set a new password</h1>
          <p className="mt-1 text-[13px] leading-relaxed text-muted">
            This account still uses a temporary password. Choose your own before continuing.
          </p>

          <form onSubmit={submit} className="mt-6 flex flex-col gap-4">
            <PasswordField label="Temporary password" value={current} onChange={setCurrent} autoComplete="current-password" />
            <PasswordField label="New password" value={next} onChange={setNext} autoComplete="new-password" />
            <PasswordField label="Confirm new password" value={confirm} onChange={setConfirm} autoComplete="new-password" />

            {error && (
              <p role="alert" className="rounded-control border border-white/15 bg-white/[0.04] px-3 py-2 text-[12.5px]">
                {error}
              </p>
            )}

            <p className="text-[11px] leading-relaxed text-faint">
              At least 10 characters, with one letter and one number. Other sessions are signed out.
            </p>

            <button
              type="submit"
              disabled={busy}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-control bg-fg text-[14px] font-medium text-bg transition-colors hover:bg-white disabled:opacity-60"
            >
              {busy ? <Loader2 className="size-4 animate-spin" /> : <Check className="size-4" />}
              Save and continue
            </button>
          </form>
        </div>

        <button
          type="button"
          onClick={onSignOut}
          className="mt-5 inline-flex items-center gap-2 text-[12px] text-faint transition-colors hover:text-fg"
        >
          <LogOut className="size-3.5" />
          Sign out of {user.email}
        </button>
      </div>
    </div>
  )
}

function PasswordField({
  label,
  value,
  onChange,
  autoComplete,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  autoComplete: string
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-[11.5px] uppercase tracking-[0.12em] text-faint">{label}</label>
      <input
        type="password"
        required
        value={value}
        autoComplete={autoComplete}
        onChange={(event) => onChange(event.target.value)}
        className="field"
        placeholder="••••••••••"
      />
    </div>
  )
}

/* --------------------------------- portal -------------------------------- */

const tabConfig: Array<{ key: TabKey; label: string; icon: typeof Inbox; show: (user: StaffUser) => boolean }> = [
  { key: 'overview', label: 'Overview', icon: LayoutDashboard, show: (user) => can(user, 'leads.view') },
  { key: 'leads', label: 'Enquiries', icon: Inbox, show: (user) => can(user, 'leads.view') },
  { key: 'team', label: 'Team', icon: Users, show: (user) => user.role === 'admin' || can(user, 'team.view') },
  { key: 'activity', label: 'Activity', icon: Activity, show: (user) => user.role === 'admin' || can(user, 'activity.view') },
  { key: 'account', label: 'Account', icon: Lock, show: () => true },
]

function Portal({
  user,
  onUser,
  onSignOut,
}: {
  user: StaffUser
  onUser: (user: StaffUser) => void
  onSignOut: () => void
}) {
  const tabs = tabConfig.filter((tab) => tab.show(user))
  const [tab, setTab] = useState<TabKey>(tabs[0]?.key ?? 'account')
  const active = tabs.some((item) => item.key === tab) ? tab : (tabs[0]?.key ?? 'account')

  return (
    <div className="min-h-screen bg-bg">
      <header className="sticky top-0 z-40 border-b border-line bg-bg/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 w-full max-w-[1320px] items-center justify-between gap-4 px-5 lg:px-8">
          <div className="flex items-center gap-4">
            <a href="/admin" aria-label={brand.name}>
              <Logo />
            </a>
            <span className="hidden rounded-full border border-line px-2.5 py-1 text-[10px] uppercase tracking-[0.16em] text-faint sm:inline">
              {user.role === 'admin' ? 'Owner' : 'Staff'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden text-right sm:block">
              <p className="text-[12.5px] text-fg">{user.name}</p>
              <p className="text-[10.5px] text-faint">{user.email}</p>
            </div>
            <span className="grid size-9 place-items-center rounded-full border border-line bg-white/[0.04] text-[11px] uppercase text-muted">
              {user.name.slice(0, 2)}
            </span>
            <button
              type="button"
              onClick={onSignOut}
              aria-label="Sign out"
              className="ml-1 grid size-9 place-items-center rounded-[10px] text-faint transition-colors hover:bg-white/[0.06] hover:text-fg"
            >
              <LogOut className="size-4" />
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-[1320px] flex-col gap-6 px-5 py-6 lg:flex-row lg:gap-10 lg:px-8 lg:py-10">
        <aside className="lg:w-[196px] lg:shrink-0">
          <nav className="flex gap-1 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
            {tabs.map((item) => {
              const Icon = item.icon
              const isActive = item.key === active
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setTab(item.key)}
                  className={cx(
                    'flex shrink-0 items-center gap-2.5 rounded-control px-3 py-2.5 text-left text-[13px] transition-colors',
                    isActive
                      ? 'bg-white/[0.07] text-fg'
                      : 'text-muted hover:bg-white/[0.04] hover:text-fg',
                  )}
                >
                  <Icon className="size-4" strokeWidth={1.7} />
                  {item.label}
                </button>
              )
            })}
          </nav>

          <div className="mt-6 hidden rounded-control border border-line bg-surface p-3.5 lg:block">
            <p className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.14em] text-faint">
              <ShieldCheck className="size-3.5" />
              Access
            </p>
            <p className="mt-2 text-[11.5px] leading-relaxed text-muted">
              {user.role === 'admin'
                ? 'Full owner access. You can create and revoke staff at any time.'
                : `${user.permissions.length} permission${user.permissions.length === 1 ? '' : 's'} granted by the owner.`}
            </p>
          </div>
        </aside>

        <main className="min-w-0 flex-1">
          {active === 'overview' && <OverviewPanel user={user} onNavigate={(key) => setTab(key as TabKey)} onSignOut={onSignOut} />}
          {active === 'leads' && <LeadsPanel user={user} onSignOut={onSignOut} />}
          {active === 'team' && <TeamPanel onSignOut={onSignOut} />}
          {active === 'activity' && <ActivityPanel onSignOut={onSignOut} />}
          {active === 'account' && <AccountPanel user={user} onUser={onUser} onSignOut={onSignOut} />}
        </main>
      </div>
    </div>
  )
}

