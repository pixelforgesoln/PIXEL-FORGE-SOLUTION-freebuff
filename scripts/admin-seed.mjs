// One-off helper: produces the bootstrap admin password and its PBKDF2 hash.
// Run with `bun scripts/admin-seed.mjs`; never commit the printed password.
const ITERATIONS = 210_000

const password = 'PF-' + crypto.randomUUID().replace(/-/g, '').slice(0, 10) + '-forge'
const salt = crypto.getRandomValues(new Uint8Array(16))
const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits'])
const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: ITERATIONS }, key, 256)
const hex = (buffer) =>
  Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')

console.log(JSON.stringify({ password, hash: `pbkdf2$${ITERATIONS}$${hex(salt)}$${hex(bits)}` }, null, 2))
