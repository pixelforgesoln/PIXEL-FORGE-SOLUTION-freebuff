# Pixel Forge Solutions

The studio's site: a black-and-white, motion-led marketing page with a private
staff portal for enquiries and employee access.

- React + Vite front end, Hono Worker on Cloudflare, D1 for data.
- All public copy and prices: `src/content.ts`.
- Design tokens: `src/styles.css`.

## Run it

```sh
bun install
bun run dev        # http://127.0.0.1:5173 — Vite plus the Worker in workerd
bun run build      # dist/client (assets) + dist/pixel_forge_solutions/index.js (Worker)
bun run typecheck
bun test tests
```

The local D1 database lives in `.wrangler/` and is created automatically on the
first API request.

## Owner account

`ADMIN-CREDENTIALS.txt` holds the seeded owner email and temporary password.
`/admin` forces a new password on first sign-in; the password is then stored as
a PBKDF2-SHA256 hash. Delete that file after you have signed in.

To replace the seed entirely, generate a hash and set Worker secrets:

```sh
bun scripts/admin-seed.mjs     # prints password + pbkdf2$… hash
# then set ADMIN_EMAIL and ADMIN_HASH as secrets (Sites → Secrets)
```

Worker secrets are only used when the `users` table is empty.

## Access model

| Capability | Owner | Employee |
| --- | --- | --- |
| View enquiries | yes | `leads.view` |
| Update enquiry status | yes | `leads.manage` |
| View team directory | yes | `team.view` |
| Read activity log | yes | `activity.view` |
| Create / suspend / delete staff | yes | no |
| Change staff permissions | yes | no |

Every `/api/admin/*` route re-checks the session and the permission server-side;
hiding a button in the UI is never the only guard. The owner account cannot be
edited, suspended or deleted through the staff endpoints.

## Security notes

- Passwords: PBKDF2-SHA256, 210,000 iterations, 16-byte random salt per user.
- Sessions: 32-byte random tokens, stored only as SHA-256 digests, HttpOnly +
  SameSite=Strict cookies, 8-hour expiry, revoked on suspend/password reset.
- Login: rate limited per IP and per account, generic errors, constant-cost
  verification for unknown emails.
- Public form: honeypot, field limits, per-IP rate limit.
- Mutations: Origin and `Sec-Fetch-Site` checks.
- Headers: CSP, HSTS, nosniff, DENY framing (skipped on localhost so HMR works).

## Deploy

`deploy.json` points at the build output. Build, then deploy with the Sites
tooling. Add the D1 binding (`DB`) to the target environment before the first
deploy so enquiries and staff accounts persist.
