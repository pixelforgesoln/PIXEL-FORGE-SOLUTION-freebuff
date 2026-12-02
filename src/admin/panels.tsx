import {
  Activity,
  AlertCircle,
  ArrowUpRight,
  Ban,
  Check,
  Copy,
  Inbox,
  KeyRound,
  Loader2,
  Mail,
  Plus,
  RefreshCw,
  Trash2,
  UserPlus,
  Users,
  X,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'

import { ApiError, api, can } from '../lib/api'
import { PERMISSIONS, type ActivityEntry, type Lead, type StaffUser } from '../lib/types'
import { cx } from '../lib/cx'

/* -------------------------------- utilities ------------------------------- */

export function PageHeader({
  title,
  description,
  action,
}: {
  title: string
  description?: string
  action?: ReactNode
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-[24px] font-medium tracking-[-0.025em]">{title}</h1>
        {description && <p className="mt-1 text-[13px] text-muted">{description}</p>}
      </div>
      {action}
    </div>
  )
}

function formatDate(value: number) {
  return new Date(value).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function useExpiry(onSignOut: () => void) {
  return useCallback(
    (error: unknown) => {
      if (error instanceof ApiError && error.status === 401) onSignOut()
    },
    [onSignOut],
  )
}

function Notice({ tone = 'muted', children }: { tone?: 'muted' | 'error'; children: ReactNode }) {
  return (
    <p
      role={tone === 'error' ? 'alert' : undefined}
      className={cx(
        'rounded-control border px-3.5 py-2.5 text-[12.5px] leading-relaxed',
        tone === 'error' ? 'border-white/25 bg-white/[0.06] text-fg' : 'border-line bg-surface text-muted',
      )}
    >
      {children}
    </p>
  )
}

function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx('rounded-card border border-line bg-surface', className)}>{children}</div>
}

function Button({
  children,
  onClick,
  variant = 'primary',
  busy,
  type = 'button',
  disabled,
  className,
}: {
  children: ReactNode
  onClick?: () => void
  variant?: 'primary' | 'secondary' | 'danger'
  busy?: boolean
  type?: 'button' | 'submit'
  disabled?: boolean
  className?: string
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || busy}
      className={cx(
        'inline-flex h-9 items-center justify-center gap-2 rounded-[10px] px-3.5 text-[12.5px] font-medium transition-colors disabled:opacity-50',
        variant === 'primary' && 'bg-fg text-bg hover:bg-white',
        variant === 'secondary' && 'border border-line bg-white/[0.02] text-fg hover:bg-white/[0.06]',
        variant === 'danger' && 'border border-white/25 bg-white/[0.04] text-fg hover:bg-white/[0.09]',
        className,
      )}
    >
      {busy && <Loader2 className="size-3.5 animate-spin" />}
      {children}
    </button>
  )
}

function Modal({ title, onClose, children, wide }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="fixed inset-0 z-[80] grid place-items-center overflow-y-auto bg-black/75 p-4 backdrop-blur-sm">
      <div
        role="dialog"
        aria-modal
        aria-label={title}
        className={cx('my-8 w-full rounded-card border border-white/12 bg-surface shadow-[0_40px_120px_-30px_rgb(0_0_0)]', wide ? 'max-w-lg' : 'max-w-md')}
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="text-[15px] font-medium">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="grid size-8 place-items-center rounded-[8px] text-faint transition-colors hover:bg-white/[0.06] hover:text-fg"
          >
            <X className="size-4" />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  )
}

function Stat({ label, value, hint, icon }: { label: string; value: number | string; hint?: string; icon: ReactNode }) {
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between">
        <p className="text-[11px] uppercase tracking-[0.14em] text-faint">{label}</p>
        <span className="text-faint">{icon}</span>
      </div>
      <p className="mt-3 text-[30px] font-medium leading-none tracking-[-0.03em] tabular-nums">{value}</p>
      {hint && <p className="mt-2 text-[11.5px] text-muted">{hint}</p>}
    </Card>
  )
}

/* --------------------------------- overview ------------------------------- */

type OverviewResponse = {
  overview: { leads: { total: number; new: number; won: number }; team: { total: number; active: number } | null }
  recent: Lead[]
}

export function OverviewPanel({
  user,
  onNavigate,
  onSignOut,
}: {
  user: StaffUser
  onNavigate: (tab: string) => void
  onSignOut: () => void
}) {
  const onExpired = useExpiry(onSignOut)
  const [data, setData] = useState<OverviewResponse | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api<OverviewResponse>('/api/admin/overview')
      .then(setData)
      .catch((err) => {
        onExpired(err)
        setError(err instanceof ApiError ? err.message : 'Could not load the overview.')
      })
  }, [onExpired])

  return (
    <div>
      <PageHeader
        title={`Welcome back, ${user.name.split(' ')[0]}`}
        description="A live read on enquiries and the team."
        action={
          <Button variant="secondary" onClick={() => onNavigate('leads')}>
            <Inbox className="size-3.5" />
            Open inbox
          </Button>
        }
      />

      {error && <Notice tone="error">{error}</Notice>}

      <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="New enquiries" value={data?.overview.leads.new ?? '—'} hint="Waiting for a reply" icon={<Inbox className="size-4" />} />
        <Stat label="Total enquiries" value={data?.overview.leads.total ?? '—'} hint="All time" icon={<Mail className="size-4" />} />
        <Stat label="Won" value={data?.overview.leads.won ?? '—'} hint="Marked as won" icon={<Check className="size-4" />} />
        <Stat
          label="Team"
          value={data?.overview.team ? data.overview.team.active : '—'}
          hint={data?.overview.team ? `${data.overview.team.total} accounts` : 'Owner only'}
          icon={<Users className="size-4" />}
        />
      </div>

      <Card className="mt-4">
        <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
          <p className="text-[13px] font-medium">Latest enquiries</p>
          <button
            type="button"
            onClick={() => onNavigate('leads')}
            className="inline-flex items-center gap-1 text-[11.5px] text-faint transition-colors hover:text-fg"
          >
            View all
            <ArrowUpRight className="size-3" />
          </button>
        </div>

        {!data ? (
          <div className="flex items-center gap-2 px-5 py-8 text-[12.5px] text-faint">
            <Loader2 className="size-3.5 animate-spin" />
            Loading
          </div>
        ) : data.recent.length === 0 ? (
          <p className="px-5 py-10 text-center text-[12.5px] text-faint">No enquiries yet.</p>
        ) : (
          <ul className="divide-y divide-line">
            {data.recent.map((lead) => (
              <li key={lead.id} className="flex flex-wrap items-center justify-between gap-2 px-5 py-3">
                <div className="min-w-0">
                  <p className="truncate text-[13px]">{lead.name}</p>
                  <p className="truncate text-[11.5px] text-faint">
                    {lead.projectType ?? 'General enquiry'} · {lead.email}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="rounded-full border border-line px-2 py-0.5 text-[10px] capitalize text-muted">
                    {lead.status}
                  </span>
                  <span className="text-[11px] text-faint">{formatDate(lead.createdAt)}</span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card className="mt-4 p-5">
        <p className="text-[13px] font-medium">How access works</p>
        <p className="mt-2 max-w-[70ch] text-[12.5px] leading-relaxed text-muted">
          {user.role === 'admin'
            ? 'You are the owner. Staff cannot sign up themselves — you create each account, choose exactly which permissions it has, and can suspend or delete it at any moment. Suspending an account ends its sessions immediately.'
            : 'The owner decides which parts of this portal you can use. If you need more access, ask them to update your permissions. Every action you take here is recorded in the activity log.'}
        </p>
      </Card>
    </div>
  )
}

/* ---------------------------------- leads -------------------------------- */

const statuses = ['new', 'contacted', 'won', 'lost'] as const

export function LeadsPanel({ user, onSignOut }: { user: StaffUser; onSignOut: () => void }) {
  const onExpired = useExpiry(onSignOut)
  const [leads, setLeads] = useState<Lead[] | null>(null)
  const [filter, setFilter] = useState<'all' | (typeof statuses)[number]>('all')
  const [error, setError] = useState('')
  const [busyId, setBusyId] = useState('')
  const [openId, setOpenId] = useState('')
  const [confirm, setConfirm] = useState<Lead | null>(null)

  const load = useCallback(() => {
    api<{ leads: Lead[] }>('/api/admin/leads')
      .then((data) => setLeads(data.leads))
      .catch((err) => {
        onExpired(err)
        setError(err instanceof ApiError ? err.message : 'Could not load enquiries.')
      })
  }, [onExpired])

  useEffect(() => {
    load()
  }, [load])

  const visible = useMemo(
    () => (leads ?? []).filter((lead) => filter === 'all' || lead.status === filter),
    [leads, filter],
  )

  const setStatus = async (lead: Lead, status: Lead['status']) => {
    setBusyId(lead.id)
    try {
      await api(`/api/admin/leads/${lead.id}`, { method: 'PATCH', body: { status } })
      setLeads((current) => current?.map((item) => (item.id === lead.id ? { ...item, status } : item)) ?? null)
    } catch (err) {
      onExpired(err)
      setError(err instanceof ApiError ? err.message : 'Could not update the enquiry.')
    } finally {
      setBusyId('')
    }
  }

  const remove = async (lead: Lead) => {
    setBusyId(lead.id)
    try {
      await api(`/api/admin/leads/${lead.id}`, { method: 'DELETE' })
      setLeads((current) => current?.filter((item) => item.id !== lead.id) ?? null)
      setConfirm(null)
    } catch (err) {
      onExpired(err)
      setError(err instanceof ApiError ? err.message : 'Could not delete the enquiry.')
    } finally {
      setBusyId('')
    }
  }

  return (
    <div>
      <PageHeader
        title="Enquiries"
        description="Every submission from the website contact form."
        action={
          <Button variant="secondary" onClick={load}>
            <RefreshCw className="size-3.5" />
            Refresh
          </Button>
        }
      />

      {error && <Notice tone="error">{error}</Notice>}

      <div className="mt-4 flex flex-wrap gap-1.5">
        {(['all', ...statuses] as const).map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setFilter(status)}
            className={cx(
              'rounded-full border px-3 py-1.5 text-[11.5px] capitalize transition-colors',
              filter === status ? 'border-white/40 bg-white/[0.08] text-fg' : 'border-line text-muted hover:text-fg',
            )}
          >
            {status}
            {status === 'all' && leads ? ` · ${leads.length}` : ''}
          </button>
        ))}
      </div>

      <div className="mt-4 flex flex-col gap-2">
        {!leads ? (
          <Card className="flex items-center gap-2 p-6 text-[12.5px] text-faint">
            <Loader2 className="size-3.5 animate-spin" />
            Loading enquiries
          </Card>
        ) : visible.length === 0 ? (
          <Card className="p-10 text-center">
            <Inbox className="mx-auto size-5 text-faint" />
            <p className="mt-3 text-[13px] text-muted">Nothing here yet.</p>
            <p className="mt-1 text-[11.5px] text-faint">New enquiries from the contact form appear automatically.</p>
          </Card>
        ) : (
          visible.map((lead) => {
            const expanded = openId === lead.id
            return (
              <Card key={lead.id} className="overflow-hidden">
                <div className="flex flex-wrap items-center gap-3 p-4">
                  <button
                    type="button"
                    onClick={() => setOpenId(expanded ? '' : lead.id)}
                    aria-expanded={expanded}
                    className="min-w-0 flex-1 text-left"
                  >
                    <p className="flex flex-wrap items-center gap-2 text-[13.5px] font-medium">
                      {lead.name}
                      <span
                        className={cx(
                          'rounded-full border px-2 py-0.5 text-[9.5px] uppercase tracking-[0.1em]',
                          lead.status === 'new' && 'border-white/40 text-fg',
                          lead.status === 'contacted' && 'border-white/20 text-muted',
                          lead.status === 'won' && 'border-white/60 bg-white/[0.08] text-fg',
                          lead.status === 'lost' && 'border-line text-faint',
                        )}
                      >
                        {lead.status}
                      </span>
                    </p>
                    <p className="mt-0.5 truncate text-[11.5px] text-faint">
                      {lead.projectType ?? 'General'} · {lead.budget ?? 'Budget not set'} ·{' '}
                      {formatDate(lead.createdAt)}
                    </p>
                  </button>

                  <div className="flex items-center gap-2">
                    <a
                      href={`mailto:${lead.email}`}
                      className="grid size-8 place-items-center rounded-[8px] border border-line text-muted transition-colors hover:text-fg"
                      aria-label={`Email ${lead.name}`}
                    >
                      <Mail className="size-3.5" />
                    </a>
                    {can(user, 'leads.manage') && (
                      <select
                        aria-label={`Status for ${lead.name}`}
                        value={lead.status}
                        disabled={busyId === lead.id}
                        onChange={(event) => setStatus(lead, event.target.value as Lead['status'])}
                        className="h-8 rounded-[8px] border border-line bg-bg px-2 text-[11.5px] capitalize text-muted"
                      >
                        {statuses.map((status) => (
                          <option key={status} value={status} className="bg-surface">
                            {status}
                          </option>
                        ))}
                      </select>
                    )}
                    {user.role === 'admin' && (
                      <button
                        type="button"
                        onClick={() => setConfirm(lead)}
                        aria-label={`Delete enquiry from ${lead.name}`}
                        className="grid size-8 place-items-center rounded-[8px] border border-line text-faint transition-colors hover:text-fg"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {expanded && (
                  <div className="border-t border-line bg-white/[0.015] px-4 py-4">
                    <p className="whitespace-pre-wrap text-[13px] leading-relaxed text-muted">{lead.message}</p>
                    <div className="mt-4 grid gap-2 text-[11.5px] text-faint sm:grid-cols-2">
                      <p>
                        Email: <a href={`mailto:${lead.email}`} className="text-fg hover-line">{lead.email}</a>
                      </p>
                      <p>Phone: <span className="text-fg">{lead.phone || 'Not provided'}</span></p>
                    </div>
                  </div>
                )}
              </Card>
            )
          })
        )}
      </div>

      {confirm && (
        <Modal title="Delete enquiry" onClose={() => setConfirm(null)}>
          <p className="text-[13px] leading-relaxed text-muted">
            Permanently delete the enquiry from <span className="text-fg">{confirm.name}</span>? This
            cannot be undone.
          </p>
          <div className="mt-5 flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setConfirm(null)}>
              Cancel
            </Button>
            <Button variant="danger" busy={busyId === confirm.id} onClick={() => remove(confirm)}>
              Delete
            </Button>
          </div>
        </Modal>
      )}
    </div>
  )
}

/* ---------------------------------- team --------------------------------- */

type TeamRow = StaffUser

export function TeamPanel({ onSignOut }: { onSignOut: () => void }) {
  const onExpired = useExpiry(onSignOut)
  const [team, setTeam] = useState<TeamRow[] | null>(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [creating, setCreating] = useState(false)
  const [editing, setEditing] = useState<TeamRow | null>(null)
  const [temp, setTemp] = useState<{ email: string; password: string } | null>(null)
  const [removing, setRemoving] = useState<TeamRow | null>(null)
  const [busyId, setBusyId] = useState('')

  const load = useCallback(() => {
    api<{ team: TeamRow[] }>('/api/admin/team')
      .then((data) => setTeam(data.team))
      .catch((err) => {
        onExpired(err)
        setError(err instanceof ApiError ? err.message : 'Could not load the team.')
      })
  }, [onExpired])

  useEffect(() => {
    load()
  }, [load])

  const toggleStatus = async (member: TeamRow) => {
    const status = member.status === 'active' ? 'suspended' : 'active'
    setBusyId(member.id)
    try {
      await api(`/api/admin/team/${member.id}`, { method: 'PATCH', body: { status } })
      setNotice(`${member.name} ${status === 'suspended' ? 'suspended and signed out' : 'reactivated'}.`)
      load()
    } catch (err) {
      onExpired(err)
      setError(err instanceof ApiError ? err.message : 'Could not update the account.')
    } finally {
      setBusyId('')
    }
  }

  const resetPassword = async (member: TeamRow) => {
    setBusyId(member.id)
    try {
      const data = await api<{ tempPassword: string }>(`/api/admin/team/${member.id}/password`, {
        method: 'POST',
      })
      setTemp({ email: member.email, password: data.tempPassword })
      load()
    } catch (err) {
      onExpired(err)
      setError(err instanceof ApiError ? err.message : 'Could not reset the password.')
    } finally {
      setBusyId('')
    }
  }

  const remove = async (member: TeamRow) => {
    setBusyId(member.id)
    try {
      await api(`/api/admin/team/${member.id}`, { method: 'DELETE' })
      setRemoving(null)
      setNotice(`${member.name} removed.`)
      load()
    } catch (err) {
      onExpired(err)
      setError(err instanceof ApiError ? err.message : 'Could not remove the account.')
    } finally {
      setBusyId('')
    }
  }

  return (
    <div>
      <PageHeader
        title="Team access"
        description="Create staff accounts and decide exactly what each one can do."
        action={
          <Button onClick={() => setCreating(true)}>
            <UserPlus className="size-3.5" />
            Add employee
          </Button>
        }
      />

      {error && <Notice tone="error">{error}</Notice>}
      {notice && (
        <div className="mb-3">
          <Notice>{notice}</Notice>
        </div>
      )}

      <Card className="overflow-hidden">
        <div className="hidden grid-cols-[1.3fr_1fr_1fr_auto] gap-4 border-b border-line px-5 py-3 text-[10.5px] uppercase tracking-[0.14em] text-faint md:grid">
          <span>Person</span>
          <span>Access</span>
          <span>Status</span>
          <span className="text-right">Actions</span>
        </div>

        {!team ? (
          <div className="flex items-center gap-2 px-5 py-8 text-[12.5px] text-faint">
            <Loader2 className="size-3.5 animate-spin" />
            Loading team
          </div>
        ) : (
          <ul className="divide-y divide-line">
            {team.map((member) => {
              const isOwner = member.role === 'admin'
              return (
                <li key={member.id} className="grid gap-3 px-5 py-4 md:grid-cols-[1.3fr_1fr_1fr_auto] md:items-center md:gap-4">
                  <div className="min-w-0">
                    <p className="flex items-center gap-2 text-[13px] font-medium">
                      {member.name}
                      {isOwner && (
                        <span className="rounded-full bg-white px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.1em] text-black">
                          Owner
                        </span>
                      )}
                    </p>
                    <p className="truncate text-[11.5px] text-faint">{member.email}</p>
                  </div>

                  <div className="flex flex-wrap gap-1">
                    {isOwner ? (
                      <span className="text-[11.5px] text-muted">Full access</span>
                    ) : member.permissions.length === 0 ? (
                      <span className="text-[11.5px] text-faint">No permissions</span>
                    ) : (
                      member.permissions.map((permission) => (
                        <span key={permission} className="rounded-full border border-line px-2 py-0.5 text-[10px] text-muted">
                          {PERMISSIONS.find((item) => item.key === permission)?.label ?? permission}
                        </span>
                      ))
                    )}
                  </div>

                  <div>
                    <span
                      className={cx(
                        'inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] uppercase tracking-[0.1em]',
                        member.status === 'active' ? 'border-white/25 text-fg' : 'border-line text-faint',
                      )}
                    >
                      <span className={cx('size-1.5 rounded-full', member.status === 'active' ? 'bg-white' : 'bg-white/30')} />
                      {member.status}
                    </span>
                    {member.mustChangePassword && (
                      <p className="mt-1 text-[10px] text-faint">Temp password</p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 md:justify-end">
                    {!isOwner && (
                      <>
                        <button
                          type="button"
                          onClick={() => setEditing(member)}
                          className="rounded-[8px] border border-line px-2.5 py-1.5 text-[11px] text-muted transition-colors hover:text-fg"
                        >
                          Edit access
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleStatus(member)}
                          disabled={busyId === member.id}
                          className="grid size-8 place-items-center rounded-[8px] border border-line text-faint transition-colors hover:text-fg disabled:opacity-50"
                          aria-label={member.status === 'active' ? `Suspend ${member.name}` : `Activate ${member.name}`}
                        >
                          {member.status === 'active' ? <Ban className="size-3.5" /> : <Check className="size-3.5" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => resetPassword(member)}
                          disabled={busyId === member.id}
                          className="grid size-8 place-items-center rounded-[8px] border border-line text-faint transition-colors hover:text-fg disabled:opacity-50"
                          aria-label={`Reset password for ${member.name}`}
                        >
                          <KeyRound className="size-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setRemoving(member)}
                          className="grid size-8 place-items-center rounded-[8px] border border-line text-faint transition-colors hover:text-fg"
                          aria-label={`Remove ${member.name}`}
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      </>
                    )}
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </Card>

      <div className="mt-4 flex items-start gap-2.5 rounded-control border border-line bg-surface p-4">
        <AlertCircle className="mt-0.5 size-4 shrink-0 text-faint" />
        <p className="text-[11.5px] leading-relaxed text-muted">
          New employees get a temporary password and must choose their own at first sign-in. Suspending
          an account signs it out everywhere and blocks all portal routes immediately. The owner account
          can never be edited, suspended or deleted from this screen.
        </p>
      </div>

      {creating && (
        <CreateEmployee
          onClose={() => setCreating(false)}
          onCreated={(email, password) => {
            setCreating(false)
            setTemp({ email, password })
            load()
          }}
          onError={(message) => setError(message)}
        />
      )}

      {editing && (
        <EditEmployee
          member={editing}
          onClose={() => setEditing(null)}
          onSaved={(message) => {
            setEditing(null)
            setNotice(message)
            load()
          }}
          onError={(message) => setError(message)}
        />
      )}

      {removing && (
        <Modal title="Remove employee" onClose={() => setRemoving(null)}>
          <p className="text-[13px] leading-relaxed text-muted">
            Remove <span className="text-fg">{removing.name}</span> and end all of their sessions? The
            account is deleted permanently.
          </p>
          <div className="mt-5 flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setRemoving(null)}>
              Cancel
            </Button>
            <Button variant="danger" busy={busyId === removing.id} onClick={() => remove(removing)}>
              Remove
            </Button>
          </div>
        </Modal>
      )}

      {temp && (
        <Modal title="Temporary password" onClose={() => setTemp(null)}>
          <p className="text-[12.5px] leading-relaxed text-muted">
            Share this with <span className="text-fg">{temp.email}</span> securely. It works once —
            they will be asked to set their own password.
          </p>
          <TempPassword password={temp.password} />
          <div className="mt-5 flex justify-end">
            <Button onClick={() => setTemp(null)}>Done</Button>
          </div>
        </Modal>
      )}
    </div>
  )
}

function TempPassword({ password }: { password: string }) {
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(password)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="mt-4 flex items-center gap-2 rounded-control border border-line bg-bg p-3">
      <code className="min-w-0 flex-1 break-all font-mono text-[13px] text-fg">{password}</code>
      <button
        type="button"
        onClick={copy}
        aria-label="Copy password"
        className="grid size-8 shrink-0 place-items-center rounded-[8px] border border-line text-faint transition-colors hover:text-fg"
      >
        {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
      </button>
    </div>
  )
}

function PermissionPicker({
  selected,
  onToggle,
}: {
  selected: string[]
  onToggle: (key: string) => void
}) {
  return (
    <div className="flex flex-col gap-2">
      {PERMISSIONS.map((permission) => {
        const checked = selected.includes(permission.key)
        return (
          <label
            key={permission.key}
            className={cx(
              'flex cursor-pointer items-start gap-3 rounded-control border p-3 transition-colors',
              checked ? 'border-white/25 bg-white/[0.04]' : 'border-line hover:bg-white/[0.02]',
            )}
          >
            <span
              className={cx(
                'mt-0.5 grid size-4 shrink-0 place-items-center rounded-[5px] border transition-colors',
                checked ? 'border-white bg-white text-black' : 'border-white/20 text-transparent',
              )}
            >
              <Check className="size-2.5" />
            </span>
            <input
              type="checkbox"
              className="sr-only"
              checked={checked}
              onChange={() => onToggle(permission.key)}
            />
            <span>
              <span className="block text-[12.5px] text-fg">{permission.label}</span>
              <span className="mt-0.5 block text-[11px] text-faint">{permission.hint}</span>
            </span>
          </label>
        )
      })}
    </div>
  )
}

function CreateEmployee({
  onClose,
  onCreated,
  onError,
}: {
  onClose: () => void
  onCreated: (email: string, password: string) => void
  onError: (message: string) => void
}) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [permissions, setPermissions] = useState<string[]>(['leads.view'])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (busy) return
    setBusy(true)
    setError('')
    try {
      const data = await api<{ tempPassword: string }>('/api/admin/team', {
        method: 'POST',
        body: { name, email, permissions },
      })
      onCreated(email, data.tempPassword)
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Could not create the account.'
      setError(message)
      onError(message)
      setBusy(false)
    }
  }

  return (
    <Modal title="Add employee" onClose={onClose} wide>
      <form onSubmit={submit} className="flex flex-col gap-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="emp-name" className="text-[11px] uppercase tracking-[0.12em] text-faint">
              Name
            </label>
            <input id="emp-name" required maxLength={60} value={name} onChange={(event) => setName(event.target.value)} className="field" placeholder="Riya Menon" />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="emp-email" className="text-[11px] uppercase tracking-[0.12em] text-faint">
              Work email
            </label>
            <input id="emp-email" type="email" required maxLength={160} value={email} onChange={(event) => setEmail(event.target.value)} className="field" placeholder="riya@pixelforgesolutions.com" />
          </div>
        </div>

        <div>
          <p className="mb-2 text-[11px] uppercase tracking-[0.12em] text-faint">Permissions</p>
          <PermissionPicker
            selected={permissions}
            onToggle={(key) =>
              setPermissions((current) =>
                current.includes(key) ? current.filter((item) => item !== key) : [...current, key],
              )
            }
          />
        </div>

        {error && <Notice tone="error">{error}</Notice>}

        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" busy={busy}>
            <Plus className="size-3.5" />
            Create account
          </Button>
        </div>
      </form>
    </Modal>
  )
}

function EditEmployee({
  member,
  onClose,
  onSaved,
  onError,
}: {
  member: TeamRow
  onClose: () => void
  onSaved: (message: string) => void
  onError: (message: string) => void
}) {
  const [name, setName] = useState(member.name)
  const [permissions, setPermissions] = useState<string[]>(member.permissions)
  const [status, setStatus] = useState(member.status)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (busy) return
    setBusy(true)
    setError('')
    try {
      await api(`/api/admin/team/${member.id}`, {
        method: 'PATCH',
        body: { name, permissions, status },
      })
      onSaved(`Access updated for ${name}.`)
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Could not save the changes.'
      setError(message)
      onError(message)
      setBusy(false)
    }
  }

  return (
    <Modal title={`Edit ${member.name}`} onClose={onClose} wide>
      <form onSubmit={submit} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="edit-name" className="text-[11px] uppercase tracking-[0.12em] text-faint">
            Name
          </label>
          <input id="edit-name" required maxLength={60} value={name} onChange={(event) => setName(event.target.value)} className="field" />
        </div>

        <div>
          <p className="mb-2 text-[11px] uppercase tracking-[0.12em] text-faint">Permissions</p>
          <PermissionPicker
            selected={permissions}
            onToggle={(key) =>
              setPermissions((current) =>
                current.includes(key) ? current.filter((item) => item !== key) : [...current, key],
              )
            }
          />
        </div>

        <div>
          <p className="mb-2 text-[11px] uppercase tracking-[0.12em] text-faint">Account status</p>
          <div className="grid grid-cols-2 gap-2">
            {(['active', 'suspended'] as const).map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setStatus(option)}
                className={cx(
                  'rounded-control border px-3 py-2 text-[12px] capitalize transition-colors',
                  status === option ? 'border-white/40 bg-white/[0.07] text-fg' : 'border-line text-muted hover:text-fg',
                )}
              >
                {option}
              </button>
            ))}
          </div>
          {status === 'suspended' && (
            <p className="mt-2 text-[11px] text-faint">
              Suspending signs the employee out everywhere and blocks portal access.
            </p>
          )}
        </div>

        {error && <Notice tone="error">{error}</Notice>}

        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" busy={busy}>
            Save changes
          </Button>
        </div>
      </form>
    </Modal>
  )
}

/* -------------------------------- activity ------------------------------- */

export function ActivityPanel({ onSignOut }: { onSignOut: () => void }) {
  const onExpired = useExpiry(onSignOut)
  const [entries, setEntries] = useState<ActivityEntry[] | null>(null)
  const [error, setError] = useState('')

  const load = useCallback(() => {
    api<{ activity: ActivityEntry[] }>('/api/admin/activity')
      .then((data) => setEntries(data.activity))
      .catch((err) => {
        onExpired(err)
        setError(err instanceof ApiError ? err.message : 'Could not load the activity log.')
      })
  }, [onExpired])

  useEffect(() => {
    load()
  }, [load])

  return (
    <div>
      <PageHeader
        title="Activity log"
        description="Every sign-in and access change, newest first."
        action={
          <Button variant="secondary" onClick={load}>
            <RefreshCw className="size-3.5" />
            Refresh
          </Button>
        }
      />

      {error && <Notice tone="error">{error}</Notice>}

      <Card className="mt-4 overflow-hidden">
        {!entries ? (
          <div className="flex items-center gap-2 px-5 py-8 text-[12.5px] text-faint">
            <Loader2 className="size-3.5 animate-spin" />
            Loading activity
          </div>
        ) : entries.length === 0 ? (
          <div className="px-5 py-10 text-center">
            <Activity className="mx-auto size-5 text-faint" />
            <p className="mt-3 text-[13px] text-muted">No activity recorded yet.</p>
          </div>
        ) : (
          <ul className="divide-y divide-line">
            {entries.map((entry) => (
              <li key={entry.id} className="flex flex-wrap items-start justify-between gap-2 px-5 py-3">
                <div className="min-w-0">
                  <p className="text-[12.5px] text-fg">{entry.action}</p>
                  {entry.detail && <p className="mt-0.5 break-words text-[11.5px] text-faint">{entry.detail}</p>}
                </div>
                <div className="text-right">
                  <p className="text-[11px] text-muted">{entry.actorEmail}</p>
                  <p className="text-[10.5px] text-faint">{formatDate(entry.createdAt)}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  )
}

/* -------------------------------- account -------------------------------- */

export function AccountPanel({
  user,
  onUser,
  onSignOut,
}: {
  user: StaffUser
  onUser: (user: StaffUser) => void
  onSignOut: () => void
}) {
  const onExpired = useExpiry(onSignOut)
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [confirm, setConfirm] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (busy) return
    setError('')
    setDone(false)
    if (next !== confirm) {
      setError('The two new passwords do not match.')
      return
    }
    setBusy(true)
    try {
      const data = await api<{ user: StaffUser }>('/api/auth/password', {
        method: 'POST',
        body: { currentPassword: current, newPassword: next },
      })
      onUser(data.user)
      setCurrent('')
      setNext('')
      setConfirm('')
      setDone(true)
    } catch (err) {
      onExpired(err)
      setError(err instanceof ApiError ? err.message : 'Could not change the password.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      <PageHeader title="Account" description="Your details and password." />

      <div className="grid gap-4 lg:grid-cols-[1fr_1fr]">
        <Card className="p-5">
          <p className="text-[11px] uppercase tracking-[0.14em] text-faint">Signed in as</p>
          <p className="mt-3 text-[16px] font-medium">{user.name}</p>
          <p className="text-[12.5px] text-muted">{user.email}</p>

          <dl className="mt-5 flex flex-col gap-2.5 border-t border-line pt-5 text-[12px]">
            <div className="flex justify-between gap-3">
              <dt className="text-faint">Role</dt>
              <dd className="capitalize text-fg">{user.role}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-faint">Status</dt>
              <dd className="capitalize text-fg">{user.status}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-faint">Permissions</dt>
              <dd className="text-right text-fg">
                {user.role === 'admin' ? 'Full access' : user.permissions.length || 'None'}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-faint">Last sign-in</dt>
              <dd className="text-fg">{user.lastLoginAt ? formatDate(user.lastLoginAt) : '—'}</dd>
            </div>
          </dl>

          <Button variant="secondary" className="mt-5 w-full" onClick={onSignOut}>
            Sign out of this device
          </Button>
        </Card>

        <Card className="p-5">
          <p className="text-[11px] uppercase tracking-[0.14em] text-faint">Change password</p>
          <form onSubmit={submit} className="mt-4 flex flex-col gap-3">
            <input
              type="password"
              required
              autoComplete="current-password"
              value={current}
              onChange={(event) => setCurrent(event.target.value)}
              className="field"
              placeholder="Current password"
              aria-label="Current password"
            />
            <input
              type="password"
              required
              autoComplete="new-password"
              value={next}
              onChange={(event) => setNext(event.target.value)}
              className="field"
              placeholder="New password"
              aria-label="New password"
            />
            <input
              type="password"
              required
              autoComplete="new-password"
              value={confirm}
              onChange={(event) => setConfirm(event.target.value)}
              className="field"
              placeholder="Confirm new password"
              aria-label="Confirm new password"
            />

            {error && <Notice tone="error">{error}</Notice>}
            {done && <Notice>Password updated. Other sessions were signed out.</Notice>}

            <Button type="submit" busy={busy} className="mt-1">
              Update password
            </Button>
            <p className="text-[11px] leading-relaxed text-faint">
              At least 10 characters with a letter and a number. Changing it signs out every other
              device.
            </p>
          </form>
        </Card>
      </div>
    </div>
  )
}
