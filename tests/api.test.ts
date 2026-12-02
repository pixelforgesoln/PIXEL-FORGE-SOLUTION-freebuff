import { expect, test } from 'bun:test'

import app from '../src/worker/index'
import { hashPassword, parsePbkdf2, randomToken, verifyPassword } from '../src/worker/crypto'

const call = (path: string, init?: RequestInit) => app.request(`https://example.test${path}`, init)

test('public form rejects malformed input with JSON, not a crash', async () => {
  for (const body of ['null', '[]', '{}', '{', '{"name":"A","email":"nope","message":"hi"}']) {
    const response = await call('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
    })
    expect(response.status).toBeGreaterThanOrEqual(400)
    expect(response.status).toBeLessThan(500)
    const payload = (await response.json()) as { error?: string }
    expect(payload.error).toBeString()
  }
})

test('oversized payloads and unknown API routes never fall through to HTML', async () => {
  const oversized = await call('/api/contact', { method: 'POST', body: 'x'.repeat(40_000) })
  expect(oversized.status).toBe(413)

  const missing = await call('/api/missing')
  expect(missing.status).toBe(404)
  const payload = (await missing.json()) as { error?: string }
  expect(payload.error).toBeString()
})

test('staff routes refuse anonymous requests', async () => {
  for (const path of ['/api/admin/leads', '/api/admin/team', '/api/admin/activity']) {
    const response = await call(path)
    expect(response.status).toBe(401)
  }
})

test('cross-origin state changes are blocked', async () => {
  const response = await call('/api/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: 'https://evil.example' },
    body: JSON.stringify({ name: 'Mallory', email: 'm@evil.example', message: 'spam spam spam' }),
  })
  expect(response.status).toBe(403)
})

test('security headers are set on responses', async () => {
  const response = await call('/api/health')
  expect(response.status).toBe(200)
  expect(response.headers.get('X-Content-Type-Options')).toBe('nosniff')
  expect(response.headers.get('X-Frame-Options')).toBe('DENY')
  expect(response.headers.get('Cache-Control')).toBe('no-store')
})

test('passwords are salted, hashed and verifiable', async () => {
  const first = await hashPassword('correct horse battery 9')
  const second = await hashPassword('correct horse battery 9')
  expect(first.hash).not.toBe(second.hash)
  expect(parsePbkdf2(`pbkdf2$${first.iterations}$${first.salt}$${first.hash}`)).toEqual(first)

  expect(await verifyPassword('correct horse battery 9', first)).toBe(true)
  expect(await verifyPassword('wrong password 1', first)).toBe(false)
})

test('session secrets are long and random', async () => {
  const tokens = new Set(Array.from({ length: 50 }, () => randomToken(32)))
  expect(tokens.size).toBe(50)
  for (const token of tokens) expect(token).toHaveLength(64)
})
