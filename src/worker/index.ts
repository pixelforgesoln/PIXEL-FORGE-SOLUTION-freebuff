import { Hono } from 'hono'
import { bodyLimit } from 'hono/body-limit'
import { deleteCookie, getCookie, setCookie } from 'hono/cookie'
import type { Context } from 'hono'

import type { StaffUser } from '../lib/types'
import { randomToken, sha256, temporaryPassword, verifyPassword } from './crypto'
import {
  DUMMY_PARTS,
  PERMISSION_KEYS,
  SESSION_COOKIE,
  SESSION_TTL_MS,
  clearRateLimit,
  consumeRateLimit,
  createSession,
  ensureSchema,
  findStaffBySessionToken,
  findUserByEmail,
  logActivity,
  makePasswordRecord,
  passwordMatches,
  readActivity,
  toLead,
  toStaffUser,
  type Env,
  type LeadRow,
} from './db'

type AppEnv = { Bindings: Env; Variables: { staff: StaffUser; sessionToken: string } }

const app = new Hono<AppEnv>()

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const LEAD_STATUSES = ['new', 'contacted', 'won', 'lost'] as const
const LEAD_COLUMNS = 'id, name, email, phone, project_type, budget, message, status, created_at'

/* ------------------------------ middleware ------------------------------- */

app.use('*', async (c, next) => {
  await next()
  const headers = new Headers(c.res.headers)
  headers.set('X-Content-Type-Options', 'nosniff')
  headers.set('X-Frame-Options', 'DENY')
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')
  headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()')
  headers.set('Cross-Origin-Opener-Policy', 'same-origin')

  const host = new URL(c.req.url).hostname
  const isLocal = host === 'localhost' || host === '127.0.0.1' || host === '[::1]'
  if (!isLocal) {
    headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains')
    headers.set(
      'Content-Security-Policy',
      [
        "default-src 'self'",
        "img-src 'self' data: blob:",
        "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
        "font-src 'self' data: https://fonts.gstatic.com",
        "script-src 'self'",
        "connect-src 'self'",
        "frame-ancestors 'none'",
        "base-uri 'none'",
        "form-action 'self'",
        "object-src 'none'",
        'upgrade-insecure-requests',
      ].join('; '),
    )
  }
  if (c.req.path.startsWith('/api/')) headers.set('Cache-Control', 'no-store')
  c.res = new Response(c.res.body, { status: c.res.status, headers })
})

// Hard cap on every API payload before anything else runs.
app.use(
  '/api/*',
  bodyLimit({ maxSize: 32 * 1024, onError: (c) => c.json({ error: 'Request is too large.' }, 413) }),
)

// Reject cross-site state changes. SameSite=Strict cookies already help; this
// is the second lock on the door.
app.use('/api/*', async (c, next) => {
  if (['POST', 'PATCH', 'DELETE', 'PUT'].includes(c.req.method)) {
    const origin = c.req.header('origin')
    if (origin && origin !== new URL(c.req.url).origin) {
      return c.json({ error: 'Cross-origin request blocked.' }, 403)
    }
    if (c.req.header('sec-fetch-site') === 'cross-site') {
      return c.json({ error: 'Cross-origin request blocked.' }, 403)
    }
  }
  await next()
})

// Tables and the seeded owner account exist before any route touches the DB.
app.use('/api/*', async (c, next) => {
  if (c.env?.DB) await ensureSchema(c.env.DB, c.env)
  await next()
})

// Everything under /api/admin requires a live, active session.
app.use('/api/admin/*', async (c, next) => {
  const staff = await authenticate(c)
  if (!staff) return c.json({ error: 'Sign in to continue.' }, 401)
  if (staff.mustChangePassword) {
    return c.json({ error: 'Set a new password before using the portal.' }, 403)
  }
  c.set('staff', staff)
  await next()
})

/* -------------------------------- helpers -------------------------------- */

function clientIp(c: Context<AppEnv>): string {
  return (
    c.req.header('cf-connecting-ip') ??
    c.req.header('x-forwarded-for')?.split(',')[0]?.trim() ??
    'unknown'
  )
}

async function readBody(c: Context<AppEnv>): Promise<Record<string, unknown> | null> {
  const body = await c.req.json<unknown>().catch(() => null)
  if (!body || typeof body !== 'object' || Array.isArray(body)) return null
  return body as Record<string, unknown>
}

function text(value: unknown, max: number): string {
  return typeof value === 'string' ? value.trim().slice(0, max) : ''
}

function isAdmin(staff: StaffUser) {
  return staff.role === 'admin'
}

function allowed(staff: StaffUser, permission: string) {
  return isAdmin(staff) || staff.permissions.includes(permission)
}

function sessionCookieOptions(c: Context<AppEnv>, maxAge: number) {
  return {
    httpOnly: true,
    secure: new URL(c.req.url).protocol === 'https:',
    sameSite: 'Strict' as const,
    path: '/',
    maxAge,
  }
}

async function authenticate(c: Context<AppEnv>): Promise<StaffUser | null> {
  const token = getCookie(c, SESSION_COOKIE)
  if (!token) return null
  const staff = await findStaffBySessionToken(c.env.DB, token)
  if (staff) c.set('sessionToken', token)
  return staff
}

async function startSession(c: Context<AppEnv>, userId: string) {
  const token = randomToken(32)
  await createSession(
    c.env.DB,
    userId,
    await sha256(token),
    clientIp(c),
    c.req.header('user-agent') ?? null,
  )
  setCookie(c, SESSION_COOKIE, token, sessionCookieOptions(c, Math.floor(SESSION_TTL_MS / 1000)))
}

function passwordProblem(password: string): string | null {
  if (password.length < 10) return 'Use at least 10 characters.'
  if (password.length > 200) return 'That password is too long.'
  if (!/[a-zA-Z]/.test(password) || !/[0-9]/.test(password)) {
    return 'Include at least one letter and one number.'
  }
  return null
}

/* --------------------------------- public -------------------------------- */

app.get('/api/health', (c) => c.json({ ok: true }))

/** Public enquiry form. */
app.post('/api/contact', async (c) => {
  const body = await readBody(c)
  if (!body) return c.json({ error: 'Send your enquiry as JSON.' }, 400)

  // Bot trap: answer 200 so the sender learns nothing.
  if (text(body.website, 200)) return c.json({ ok: true })

  const name = text(body.name, 80)
  const email = text(body.email, 160)
  const phone = text(body.phone, 30)
  const projectType = text(body.projectType, 80)
  const budget = text(body.budget, 60)
  const message = text(body.message, 2000)

  if (name.length < 2) return c.json({ error: 'Please tell us your name.' }, 400)
  if (!EMAIL_PATTERN.test(email)) return c.json({ error: 'Enter a valid email address.' }, 400)
  if (message.length < 10) return c.json({ error: 'Add a sentence or two about the project.' }, 400)
  if (phone && !/^[0-9+()\-\s.]{5,30}$/.test(phone)) {
    return c.json({ error: 'That phone number does not look right.' }, 400)
  }

  const gate = await consumeRateLimit(c.env.DB, `contact:${clientIp(c)}`, 5, 10 * 60 * 1000)
  if (!gate.allowed) {
    return c.json({ error: 'Too many enquiries from this connection. Please email us directly.' }, 429)
  }

  await c.env.DB.prepare(
    `INSERT INTO leads (id, name, email, phone, project_type, budget, message, status, created_at, ip)
     VALUES (?, ?, ?, ?, ?, ?, ?, 'new', ?, ?)`,
  )
    .bind(
      crypto.randomUUID(),
      name,
      email,
      phone || null,
      projectType || null,
      budget || null,
      message,
      Date.now(),
      clientIp(c),
    )
    .run()

  return c.json({ ok: true })
})

/* ---------------------------------- auth --------------------------------- */

app.post('/api/auth/login', async (c) => {
  const body = await readBody(c)
  if (!body) return c.json({ error: 'Enter your email and password.' }, 400)

  const email = text(body.email, 160)
  const password = typeof body.password === 'string' ? body.password.slice(0, 200) : ''
  if (!EMAIL_PATTERN.test(email) || password.length < 1) {
    return c.json({ error: 'Enter your email and password.' }, 400)
  }

  const ip = clientIp(c)
  const perEmail = await consumeRateLimit(
    c.env.DB,
    `login:${ip}:${email.toLowerCase()}`,
    6,
    15 * 60 * 1000,
  )
  const perIp = await consumeRateLimit(c.env.DB, `login-ip:${ip}`, 25, 15 * 60 * 1000)
  if (!perEmail.allowed || !perIp.allowed) {
    return c.json({ error: 'Too many attempts. Try again in a few minutes.' }, 429)
  }

  const user = await findUserByEmail(c.env.DB, email)

  if (!user) {
    // Same PBKDF2 cost as a real account, so response time does not reveal it.
    await verifyPassword(password, DUMMY_PARTS)
    return c.json({ error: 'Email or password is incorrect.' }, 401)
  }

  const matches = await passwordMatches(password, user)
  if (!matches || user.status !== 'active') {
    return c.json({ error: 'Email or password is incorrect.' }, 401)
  }

  await clearRateLimit(c.env.DB, `login:${ip}:${email.toLowerCase()}`)
  await startSession(c, user.id)
  await c.env.DB.prepare('UPDATE users SET last_login_at = ? WHERE id = ?')
    .bind(Date.now(), user.id)
    .run()
  await logActivity(c.env.DB, { id: user.id, email: user.email }, 'Signed in')

  return c.json({ user: toStaffUser(user) })
})

app.post('/api/auth/logout', async (c) => {
  const token = getCookie(c, SESSION_COOKIE)
  if (token) {
    await c.env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?')
      .bind(await sha256(token))
      .run()
  }
  deleteCookie(c, SESSION_COOKIE, { path: '/' })
  return c.json({ ok: true })
})

app.get('/api/auth/me', async (c) => {
  const staff = await authenticate(c)
  if (!staff) return c.json({ error: 'Sign in to continue.' }, 401)
  return c.json({ user: staff })
})

/** Change your own password; every other session is revoked. */
app.post('/api/auth/password', async (c) => {
  const staff = await authenticate(c)
  if (!staff) return c.json({ error: 'Sign in to continue.' }, 401)

  const body = await readBody(c)
  if (!body) return c.json({ error: 'Fill in both password fields.' }, 400)
  const currentPassword = typeof body.currentPassword === 'string' ? body.currentPassword : ''
  const newPassword = typeof body.newPassword === 'string' ? body.newPassword : ''

  const problem = passwordProblem(newPassword)
  if (problem) return c.json({ error: problem }, 400)
  if (newPassword === currentPassword) {
    return c.json({ error: 'Choose a password you have not used before.' }, 400)
  }

  const row = await findUserByEmail(c.env.DB, staff.email)
  if (!row || !(await passwordMatches(currentPassword, row))) {
    return c.json({ error: 'Your current password is incorrect.' }, 400)
  }

  const record = await makePasswordRecord(newPassword)
  await c.env.DB.prepare(
    'UPDATE users SET password_hash = ?, password_salt = ?, password_iterations = ?, must_change_password = 0 WHERE id = ?',
  )
    .bind(record.hash, record.salt, record.iterations, staff.id)
    .run()

  const token = c.get('sessionToken') ?? ''
  const keepHash = token ? await sha256(token) : ''
  await c.env.DB.prepare('DELETE FROM sessions WHERE user_id = ? AND token_hash != ?')
    .bind(staff.id, keepHash)
    .run()

  await logActivity(c.env.DB, staff, 'Changed password')
  return c.json({ ok: true, user: { ...staff, mustChangePassword: false } })
})

/* ------------------------------ staff portal ----------------------------- */

app.get('/api/admin/overview', async (c) => {
  const staff = c.get('staff')

  const leadCounts = await c.env.DB.prepare(
    `SELECT COUNT(*) AS total,
            SUM(CASE WHEN status = 'new' THEN 1 ELSE 0 END) AS fresh,
            SUM(CASE WHEN status = 'won' THEN 1 ELSE 0 END) AS won
     FROM leads`,
  ).first<{ total: number; fresh: number | null; won: number | null }>()

  let team: { total: number; active: number } | null = null
  if (isAdmin(staff) || allowed(staff, 'team.view')) {
    const members = await c.env.DB.prepare(
      `SELECT COUNT(*) AS total, SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) AS active FROM users`,
    ).first<{ total: number; active: number | null }>()
    team = { total: members?.total ?? 0, active: members?.active ?? 0 }
  }

  let recent: ReturnType<typeof toLead>[] = []
  if (allowed(staff, 'leads.view')) {
    const rows = await c.env.DB.prepare(
      `SELECT ${LEAD_COLUMNS} FROM leads ORDER BY created_at DESC LIMIT 4`,
    ).all<LeadRow>()
    recent = (rows.results ?? []).map(toLead)
  }

  return c.json({
    overview: {
      leads: {
        total: leadCounts?.total ?? 0,
        new: leadCounts?.fresh ?? 0,
        won: leadCounts?.won ?? 0,
      },
      team,
    },
    recent,
  })
})

app.get('/api/admin/leads', async (c) => {
  const staff = c.get('staff')
  if (!allowed(staff, 'leads.view')) return c.json({ error: 'You do not have access to enquiries.' }, 403)

  const rows = await c.env.DB.prepare(
    `SELECT ${LEAD_COLUMNS} FROM leads ORDER BY created_at DESC LIMIT 200`,
  ).all<LeadRow>()
  return c.json({ leads: (rows.results ?? []).map(toLead) })
})

app.patch('/api/admin/leads/:id', async (c) => {
  const staff = c.get('staff')
  if (!allowed(staff, 'leads.manage')) return c.json({ error: 'You cannot change enquiries.' }, 403)

  const body = await readBody(c)
  const status = text(body?.status, 20)
  if (!(LEAD_STATUSES as readonly string[]).includes(status)) {
    return c.json({ error: 'Unknown status.' }, 400)
  }

  const result = await c.env.DB.prepare('UPDATE leads SET status = ? WHERE id = ?')
    .bind(status, c.req.param('id'))
    .run()
  if (!result.meta.changes) return c.json({ error: 'Enquiry not found.' }, 404)

  await logActivity(c.env.DB, staff, 'Updated enquiry', `Marked as ${status}`)
  return c.json({ ok: true })
})

app.delete('/api/admin/leads/:id', async (c) => {
  const staff = c.get('staff')
  if (!isAdmin(staff)) return c.json({ error: 'Only the owner can delete enquiries.' }, 403)

  const result = await c.env.DB.prepare('DELETE FROM leads WHERE id = ?')
    .bind(c.req.param('id'))
    .run()
  if (!result.meta.changes) return c.json({ error: 'Enquiry not found.' }, 404)

  await logActivity(c.env.DB, staff, 'Deleted enquiry')
  return c.json({ ok: true })
})

app.get('/api/admin/team', async (c) => {
  const staff = c.get('staff')
  if (!isAdmin(staff) && !allowed(staff, 'team.view')) {
    return c.json({ error: 'You do not have access to the team directory.' }, 403)
  }

  const rows = await c.env.DB.prepare(
    `SELECT id, email, name, role, permissions, status, must_change_password, created_at, last_login_at
     FROM users ORDER BY role = 'admin' DESC, created_at ASC`,
  ).all()
  return c.json({ team: (rows.results ?? []).map((row) => toStaffUser(row as never)) })
})

app.post('/api/admin/team', async (c) => {
  const staff = c.get('staff')
  if (!isAdmin(staff)) return c.json({ error: 'Only the owner can create staff accounts.' }, 403)

  const body = await readBody(c)
  if (!body) return c.json({ error: 'Send the new account details.' }, 400)

  const name = text(body.name, 60)
  const email = text(body.email, 160).toLowerCase()
  const requested = Array.isArray(body.permissions) ? body.permissions : []
  const permissions = PERMISSION_KEYS.filter((key) => requested.includes(key))

  if (name.length < 2) return c.json({ error: 'Enter the employee name.' }, 400)
  if (!EMAIL_PATTERN.test(email)) return c.json({ error: 'Enter a valid staff email address.' }, 400)

  if (await findUserByEmail(c.env.DB, email)) {
    return c.json({ error: 'An account with that email already exists.' }, 409)
  }

  const temp = temporaryPassword()
  const record = await makePasswordRecord(temp)

  await c.env.DB.prepare(
    `INSERT INTO users
      (id, email, name, role, permissions, password_hash, password_salt, password_iterations, status, must_change_password, created_at)
     VALUES (?, ?, ?, 'employee', ?, ?, ?, ?, 'active', 1, ?)`,
  )
    .bind(
      crypto.randomUUID(),
      email,
      name,
      JSON.stringify(permissions),
      record.hash,
      record.salt,
      record.iterations,
      Date.now(),
    )
    .run()

  await logActivity(c.env.DB, staff, 'Created staff account', `${name} <${email}>`)
  return c.json({ ok: true, tempPassword: temp })
})

app.patch('/api/admin/team/:id', async (c) => {
  const staff = c.get('staff')
  if (!isAdmin(staff)) return c.json({ error: 'Only the owner can change staff access.' }, 403)

  const id = c.req.param('id')
  if (id === staff.id) return c.json({ error: 'Change your own account from the Account tab.' }, 409)

  const target = await c.env.DB.prepare('SELECT id, role FROM users WHERE id = ?')
    .bind(id)
    .first<{ id: string; role: string }>()
  if (!target) return c.json({ error: 'Employee not found.' }, 404)
  if (target.role === 'admin') return c.json({ error: 'The owner account cannot be edited here.' }, 403)

  const body = await readBody(c)
  if (!body) return c.json({ error: 'Send the changes.' }, 400)

  const updates: string[] = []
  const values: unknown[] = []
  const summary: string[] = []

  if (typeof body.name === 'string') {
    const name = text(body.name, 60)
    if (name.length < 2) return c.json({ error: 'Enter a valid name.' }, 400)
    updates.push('name = ?')
    values.push(name)
    summary.push(`name → ${name}`)
  }

  if (Array.isArray(body.permissions)) {
    const permissions = PERMISSION_KEYS.filter((key) => (body.permissions as unknown[]).includes(key))
    updates.push('permissions = ?')
    values.push(JSON.stringify(permissions))
    summary.push(permissions.length ? `access → ${permissions.join(', ')}` : 'access → none')
  }

  if (typeof body.status === 'string') {
    if (!['active', 'suspended'].includes(body.status)) {
      return c.json({ error: 'Unknown account status.' }, 400)
    }
    updates.push('status = ?')
    values.push(body.status)
    summary.push(`status → ${body.status}`)
    if (body.status === 'suspended') {
      await c.env.DB.prepare('DELETE FROM sessions WHERE user_id = ?').bind(id).run()
    }
  }

  if (!updates.length) return c.json({ error: 'Nothing to update.' }, 400)

  await c.env.DB.prepare(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`)
    .bind(...values, id)
    .run()

  await logActivity(c.env.DB, staff, 'Updated staff access', summary.join(' · '))
  return c.json({ ok: true })
})

app.post('/api/admin/team/:id/password', async (c) => {
  const staff = c.get('staff')
  if (!isAdmin(staff)) return c.json({ error: 'Only the owner can reset passwords.' }, 403)

  const id = c.req.param('id')
  if (id === staff.id) return c.json({ error: 'Use the Account tab to change your own password.' }, 409)

  const target = await c.env.DB.prepare('SELECT id, role, email FROM users WHERE id = ?')
    .bind(id)
    .first<{ id: string; role: string; email: string }>()
  if (!target) return c.json({ error: 'Employee not found.' }, 404)
  if (target.role === 'admin') return c.json({ error: 'The owner password cannot be reset here.' }, 403)

  const temp = temporaryPassword()
  const record = await makePasswordRecord(temp)
  await c.env.DB.prepare(
    'UPDATE users SET password_hash = ?, password_salt = ?, password_iterations = ?, must_change_password = 1 WHERE id = ?',
  )
    .bind(record.hash, record.salt, record.iterations, id)
    .run()
  await c.env.DB.prepare('DELETE FROM sessions WHERE user_id = ?').bind(id).run()

  await logActivity(c.env.DB, staff, 'Reset staff password', target.email)
  return c.json({ ok: true, tempPassword: temp })
})

app.delete('/api/admin/team/:id', async (c) => {
  const staff = c.get('staff')
  if (!isAdmin(staff)) return c.json({ error: 'Only the owner can remove staff accounts.' }, 403)

  const id = c.req.param('id')
  if (id === staff.id) return c.json({ error: 'You cannot remove your own account.' }, 409)

  const target = await c.env.DB.prepare('SELECT id, role, email FROM users WHERE id = ?')
    .bind(id)
    .first<{ id: string; role: string; email: string }>()
  if (!target) return c.json({ error: 'Employee not found.' }, 404)
  if (target.role === 'admin') return c.json({ error: 'The owner account cannot be removed.' }, 403)

  await c.env.DB.prepare('DELETE FROM sessions WHERE user_id = ?').bind(id).run()
  await c.env.DB.prepare('DELETE FROM users WHERE id = ?').bind(id).run()
  await logActivity(c.env.DB, staff, 'Removed staff account', target.email)

  return c.json({ ok: true })
})

app.get('/api/admin/activity', async (c) => {
  const staff = c.get('staff')
  if (!isAdmin(staff) && !allowed(staff, 'activity.view')) {
    return c.json({ error: 'You do not have access to the activity log.' }, 403)
  }
  return c.json({ activity: await readActivity(c.env.DB) })
})

/* -------------------------------- fallback -------------------------------- */

app.all('/api/*', (c) => c.json({ error: 'Not found.' }, 404))

app.all('*', (c) => c.env.ASSETS.fetch(c.req.raw))

export default app
