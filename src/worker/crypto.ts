// Password and session primitives. PBKDF2-SHA256 with a per-user salt; session
// tokens are random and stored only as SHA-256 digests.
const encoder = new TextEncoder()

export const PASSWORD_ITERATIONS = 210_000

export function toHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('')
}

export function fromHex(hex: string): Uint8Array {
  const clean = hex.trim()
  const out = new Uint8Array(clean.length / 2)
  for (let i = 0; i < out.length; i += 1) {
    out[i] = Number.parseInt(clean.slice(i * 2, i * 2 + 2), 16)
  }
  return out
}

export type PasswordParts = { hash: string; salt: string; iterations: number }

export function parsePbkdf2(value: string): PasswordParts | null {
  const [scheme, iterations, salt, hash] = value.split('$')
  if (scheme !== 'pbkdf2' || !iterations || !salt || !hash) return null
  const rounds = Number.parseInt(iterations, 10)
  if (!Number.isFinite(rounds) || rounds < 10_000) return null
  return { hash, salt, iterations: rounds }
}

export async function hashPassword(
  password: string,
  saltHex?: string,
  iterations = PASSWORD_ITERATIONS,
): Promise<PasswordParts> {
  const salt = saltHex ? fromHex(saltHex) : crypto.getRandomValues(new Uint8Array(16))
  const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, [
    'deriveBits',
  ])
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: salt as unknown as BufferSource, iterations },
    key,
    256,
  )
  return { hash: toHex(new Uint8Array(bits)), salt: toHex(salt), iterations }
}

/** Compares two equal-length hex strings without leaking match position. */
export function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  }
  return diff === 0
}

export async function verifyPassword(password: string, stored: PasswordParts): Promise<boolean> {
  const derived = await hashPassword(password, stored.salt, stored.iterations)
  return timingSafeEqual(derived.hash, stored.hash)
}

export async function sha256(value: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', encoder.encode(value))
  return toHex(new Uint8Array(digest))
}

export function randomToken(bytes = 32): string {
  return toHex(crypto.getRandomValues(new Uint8Array(bytes)))
}

const TEMP_ALPHABET = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789'

/** Readable, high-entropy temporary password for a new or reset employee account. */
export function temporaryPassword(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(12))
  const body = Array.from(bytes, (byte) => TEMP_ALPHABET[byte % TEMP_ALPHABET.length]).join('')
  const digits = crypto.getRandomValues(new Uint8Array(2))
  const suffix = Array.from(digits, (byte) => String(byte % 10)).join('')
  return `${body.slice(0, 6)}-${body.slice(6)}-${suffix}`
}
