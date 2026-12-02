import type { ActivityEntry, StaffUser } from '../lib/types'
import { fromHex, hashPassword, parsePbkdf2, sha256, verifyPassword } from './crypto'

export type Env = {
  ASSETS: Fetcher
  DB: D1Database
  /** Optional overrides so the owner can rotate the seeded admin without a code change. */
  ADMIN_EMAIL?: string
  ADMIN_NAME?: string
  ADMIN_HASH?: string
}

export const PERMISSION_KEYS = ['leads.view', 'leads.manage', 'team.view', 'activity.view'] as const
export const SESSION_COOKIE = 'pf_staff'
export const SESSION_TTL_MS = 8 * 60 * 60 * 1000

/**
 * Seeded owner account. The password that produced this hash is written to
 * ADMIN-CREDENTIALS.txt (git-ignored) and must be changed on first sign-in.
 * Set ADMIN_HASH / ADMIN_EMAIL as Worker secrets to override.
 */
export const SEED_ADMIN_EMAIL = 'pixelforgesoln@gmail.com'
export const SEED_ADMIN_HASH =
  'pbkdf2$210000$ec71b6348f72171a1176968be05b1083$ee326e391137dbb24ffc852f319fbda58d1eb7110a678a94574b28d62134f5c6'

type UserRow = {
  id: string
  email: string
  name: string
  role: string
  permissions: string
  status: string
  must_change_password: number
  created_at: number
  last_login_at: number | null
}

type CredentialRow = UserRow & {
  password_hash: string
  password_salt: string
  password_iterations: number
}

function parsePermissions(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (item): item is string =>
        typeof item === 'string' && (PERMISSION_KEYS as readonly string[]).includes(item),
    )
  } catch {
    return []
  }
}

export function toStaffUser(row: UserRow): StaffUser {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    role: row.role === 'admin' ? 'admin' : 'employee',
    permissions: parsePermissions(row.permissions),
    status: row.status === 'suspended' ? 'suspended' : 'active',
    mustChangePassword: Boolean(row.must_change_password),
    createdAt: row.created_at,
    lastLoginAt: row.last_login_at,
  }
}

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'employee',
    permissions TEXT NOT NULL DEFAULT '[]',
    password_hash TEXT NOT NULL,
    password_salt TEXT NOT NULL,
    password_iterations INTEGER NOT NULL,
    status TEXT NOT NULL DEFAULT 'active',
    must_change_password INTEGER NOT NULL DEFAULT 0,
    created_at INTEGER NOT NULL,
    last_login_at INTEGER
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email ON users (lower(email))`,
  `CREATE TABLE IF NOT EXISTS sessions (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    token_hash TEXT NOT NULL UNIQUE,
    created_at INTEGER NOT NULL,
    expires_at INTEGER NOT NULL,
    ip TEXT,
    user_agent TEXT
  )`,
  `CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions (user_id)`,
  `CREATE INDEX IF NOT EXISTS idx_sessions_expiry ON sessions (expires_at)`,
  `CREATE TABLE IF NOT EXISTS leads (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT,
    project_type TEXT,
    budget TEXT,
    message TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'new',
    created_at INTEGER NOT NULL,
    ip TEXT
  )`,
  `CREATE INDEX IF NOT EXISTS idx_leads_created ON leads (created_at)`,
  `CREATE TABLE IF NOT EXISTS activity (
    id TEXT PRIMARY KEY,
    actor_id TEXT,
    actor_email TEXT NOT NULL,
    action TEXT NOT NULL,
    detail TEXT,
    created_at INTEGER NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_activity_created ON activity (created_at)`,
  `CREATE TABLE IF NOT EXISTS rate_limits (
    key TEXT PRIMARY KEY,
    count INTEGER NOT NULL,
    reset_at INTEGER NOT NULL
  )`,
]

let ready: Promise<void> | null = null

/** Creates tables and seeds the owner account once per isolate. */
export async function ensureSchema(db: D1Database, env: Env): Promise<void> {
  if (!ready) {
    ready = (async () => {
      await db.batch(SCHEMA.map((statement) => db.prepare(statement)))
      await seedAdmin(db, env)
    })().catch((error) => {
      ready = null
      throw error
    })
  }
  return ready
}

async function seedAdmin(db: D1Database, env: Env) {
  const existing = await db.prepare('SELECT COUNT(*) AS count FROM users').first<{ count: number }>()
  if (existing && existing.count > 0) return

  const email = (env.ADMIN_EMAIL ?? SEED_ADMIN_EMAIL).trim().toLowerCase()
  const name = env.ADMIN_NAME ?? 'Studio Owner'
  const parts = parsePbkdf2(env.ADMIN_HASH ?? SEED_ADMIN_HASH)
  if (!parts) throw new Error('ADMIN_HASH is not a valid pbkdf2$… value.')

  await db
    .prepare(
      `INSERT OR IGNORE INTO users
        (id, email, name, role, permissions, password_hash, password_salt, password_iterations, status, must_change_password, created_at)
       VALUES (?, ?, ?, 'admin', ?, ?, ?, ?, 'active', 1, ?)`,
    )
    .bind(
      crypto.randomUUID(),
      email,
      name,
      JSON.stringify(PERMISSION_KEYS),
      parts.hash,
      parts.salt,
      parts.iterations,
      Date.now(),
    )
    .run()
}

/* ------------------------------- accounts ------------------------------- */

export async function findUserByEmail(
  db: D1Database,
  email: string,
): Promise<(CredentialRow & { permissions: string }) | null> {
  return db
    .prepare('SELECT * FROM users WHERE lower(email) = lower(?) LIMIT 1')
    .bind(email.trim())
    .first<CredentialRow>()
}

export async function findStaffBySessionToken(
  db: D1Database,
  token: string,
): Promise<StaffUser | null> {
  if (!token || token.length > 128) return null
  const tokenHash = await sha256(token)
  const row = await db
    .prepare(
      `SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = ? AND s.expires_at > ? LIMIT 1`,
    )
    .bind(tokenHash, Date.now())
    .first<CredentialRow>()

  if (!row) return null
  if (row.status !== 'active') {
    await db.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(tokenHash).run()
    return null
  }
  return toStaffUser(row)
}

export async function createSession(
  db: D1Database,
  userId: string,
  tokenHash: string,
  ip: string | null,
  userAgent: string | null,
): Promise<void> {
  const now = Date.now()
  await db.prepare('DELETE FROM sessions WHERE expires_at < ?').bind(now).run()
  await db
    .prepare(
      'INSERT INTO sessions (id, user_id, token_hash, created_at, expires_at, ip, user_agent) VALUES (?, ?, ?, ?, ?, ?, ?)',
    )
    .bind(crypto.randomUUID(), userId, tokenHash, now, now + SESSION_TTL_MS, ip, userAgent)
    .run()
}

export async function logActivity(
  db: D1Database,
  actor: { id: string; email: string },
  action: string,
  detail?: string,
): Promise<void> {
  await db
    .prepare(
      'INSERT INTO activity (id, actor_id, actor_email, action, detail, created_at) VALUES (?, ?, ?, ?, ?, ?)',
    )
    .bind(crypto.randomUUID(), actor.id, actor.email, action, detail ?? null, Date.now())
    .run()
}

export async function readActivity(db: D1Database, limit = 100): Promise<ActivityEntry[]> {
  const rows = await db
    .prepare('SELECT id, actor_email, action, detail, created_at FROM activity ORDER BY created_at DESC LIMIT ?')
    .bind(limit)
    .all<{ id: string; actor_email: string; action: string; detail: string | null; created_at: number }>()
  return (rows.results ?? []).map((row) => ({
    id: row.id,
    actorEmail: row.actor_email,
    action: row.action,
    detail: row.detail,
    createdAt: row.created_at,
  }))
}

/* ------------------------------ rate limits ----------------------------- */

export async function consumeRateLimit(
  db: D1Database,
  key: string,
  limit: number,
  windowMs: number,
): Promise<{ allowed: boolean; retryAfter: number }> {
  const now = Date.now()
  const row = await db
    .prepare('SELECT count, reset_at FROM rate_limits WHERE key = ?')
    .bind(key)
    .first<{ count: number; reset_at: number }>()

  if (!row || row.reset_at <= now) {
    await db
      .prepare(
        `INSERT INTO rate_limits (key, count, reset_at) VALUES (?, 1, ?)
         ON CONFLICT(key) DO UPDATE SET count = 1, reset_at = excluded.reset_at`,
      )
      .bind(key, now + windowMs)
      .run()
    return { allowed: true, retryAfter: 0 }
  }

  if (row.count >= limit) {
    return { allowed: false, retryAfter: Math.ceil((row.reset_at - now) / 1000) }
  }

  await db.prepare('UPDATE rate_limits SET count = count + 1 WHERE key = ?').bind(key).run()
  return { allowed: true, retryAfter: 0 }
}

export async function clearRateLimit(db: D1Database, key: string): Promise<void> {
  await db.prepare('DELETE FROM rate_limits WHERE key = ?').bind(key).run()
}

/* --------------------------------- leads -------------------------------- */

export type LeadRow = {
  id: string
  name: string
  email: string
  phone: string | null
  project_type: string | null
  budget: string | null
  message: string
  status: string
  created_at: number
}

export function toLead(row: LeadRow) {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    projectType: row.project_type,
    budget: row.budget,
    message: row.message,
    status: (['new', 'contacted', 'won', 'lost'] as const).includes(row.status as never)
      ? (row.status as 'new' | 'contacted' | 'won' | 'lost')
      : ('new' as const),
    createdAt: row.created_at,
  }
}

/* ------------------------------ passwords -------------------------------- */

export async function makePasswordRecord(password: string) {
  const parts = await hashPassword(password)
  return { ...parts }
}

export async function passwordMatches(password: string, row: CredentialRow): Promise<boolean> {
  return verifyPassword(password, {
    hash: row.password_hash,
    salt: row.password_salt,
    iterations: row.password_iterations,
  })
}

/** Constant-cost hash used when the email does not exist, to avoid user probing. */
export const DUMMY_PARTS = {
  hash: 'ee326e391137dbb24ffc852f319fbda58d1eb7110a678a94574b28d62134f5c6',
  salt: 'ec71b6348f72171a1176968be05b1083',
  iterations: 210_000,
}

export function bytesFromHex(hex: string) {
  return fromHex(hex)
}
