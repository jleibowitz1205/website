// Sign-in gate for the staging site (website.convergenceauto.ai): only verified
// @convergenceauto.com Google accounts get in, no Vercel account needed.
//
// vercel.ts turns this on for every build except production, so the live site never runs it.
// It runs before any file is served. Same Google sign-in as Convergence Base and Internal Tools.
//
// Environment variables (team-shared in Vercel, linked to this project for Preview):
//   GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET
// Redirect address registered on that Google OAuth client:
//   https://website.convergenceauto.ai/api/auth/callback
import { SignJWT, createRemoteJWKSet, jwtVerify } from 'jose'

const ALLOWED_DOMAIN = 'convergenceauto.com'
const START_PATH = '/api/auth/google'
const CALLBACK_PATH = '/api/auth/callback'

const SESSION_COOKIE = '__Host-staging_session'
const PENDING_COOKIE = '__Host-staging_oauth'
const SESSION_SECONDS = 12 * 60 * 60
const PENDING_SECONDS = 10 * 60

const GOOGLE_JWKS = createRemoteJWKSet(new URL('https://www.googleapis.com/oauth2/v3/certs'))

type Keys = { clientId: string; clientSecret: string; signing: Uint8Array }

/** Returns nothing to let the request through to the site, or the response to send instead. */
export default async function proxy(request: Request): Promise<Response | undefined> {
  const url = new URL(request.url)
  const host = (request.headers.get('host') ?? url.host).toLowerCase()
  // *.vercel.app previews are already behind Vercel's own login, and Google can't return to them.
  if (host.endsWith('.vercel.app')) return undefined

  const keys = await readKeys()
  if (!keys) return page(503, 'Sign-in isn’t set up yet', 'The staging site’s Google sign-in settings are missing in Vercel.')

  const callback = `https://${host}${CALLBACK_PATH}`
  if (url.pathname === CALLBACK_PATH) return finishSignIn(request, url, callback, keys)
  if (url.pathname === START_PATH) return startSignIn('/', callback, keys, true)
  if (await hasSession(request, keys)) return undefined

  // Only a page visit can go to Google; scripts, images and form posts are just refused.
  const dest = request.headers.get('sec-fetch-dest')
  if (request.method !== 'GET' || (dest && dest !== 'document')) {
    return new Response('Sign in required', { status: 401, headers: baseHeaders() })
  }
  return startSignIn(url.pathname + url.search, callback, keys, false)
}

async function readKeys(): Promise<Keys | null> {
  const clientId = process.env.GOOGLE_CLIENT_ID
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET
  if (!clientId || !clientSecret) return null
  // Cookies are signed with a key derived from the client secret, so there is no extra secret to manage.
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`website-staging-cookie:${clientSecret}`))
  return { clientId, clientSecret, signing: new Uint8Array(digest) }
}

async function hasSession(request: Request, keys: Keys): Promise<boolean> {
  const session = await readToken(request, SESSION_COOKIE, 'session', keys)
  return typeof session?.email === 'string' && session.email.endsWith(`@${ALLOWED_DOMAIN}`)
}

async function startSignIn(next: string, callback: string, keys: Keys, chooseAccount: boolean): Promise<Response> {
  const state = randomString()
  const nonce = randomString()
  const verifier = randomString()
  const challenge = base64url(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier)))

  const google = new URL('https://accounts.google.com/o/oauth2/v2/auth')
  google.search = new URLSearchParams({
    client_id: keys.clientId,
    redirect_uri: callback,
    response_type: 'code',
    scope: 'openid email',
    state,
    nonce,
    code_challenge: challenge,
    code_challenge_method: 'S256',
    hd: ALLOWED_DOMAIN, // Google offers company accounts only; checked again in finishSignIn
    ...(chooseAccount ? { prompt: 'select_account' } : {}),
  }).toString()

  // Very long addresses would overflow the cookie; those people land on the homepage.
  const pending = await sign({ state, nonce, verifier, next: next.length > 1500 ? '/' : next }, 'oauth', PENDING_SECONDS, keys)
  return redirect(google.toString(), [setCookie(PENDING_COOKIE, pending, PENDING_SECONDS)])
}

async function finishSignIn(request: Request, url: URL, callback: string, keys: Keys): Promise<Response> {
  const pending = await readToken(request, PENDING_COOKIE, 'oauth', keys)
  const code = url.searchParams.get('code')
  if (!pending || !code || url.searchParams.get('state') !== pending.state) {
    return page(400, 'Sign-in didn’t finish', 'It was cancelled or took too long. Please try again.')
  }

  let claims
  try {
    const response = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: keys.clientId,
        client_secret: keys.clientSecret,
        redirect_uri: callback,
        grant_type: 'authorization_code',
        code_verifier: String(pending.verifier),
      }),
    })
    if (!response.ok) throw new Error(`Google token exchange answered ${response.status}`)
    const { id_token } = (await response.json()) as { id_token?: string }
    claims = (
      await jwtVerify(id_token ?? '', GOOGLE_JWKS, {
        issuer: ['https://accounts.google.com', 'accounts.google.com'],
        audience: keys.clientId,
      })
    ).payload
    if (claims.nonce !== pending.nonce) throw new Error('Nonce mismatch')
  } catch (error) {
    console.error('[staging sign-in]', error instanceof Error ? error.message : error)
    return page(502, 'Sign-in didn’t work', 'Google couldn’t confirm your account. Please try again.')
  }

  const email = typeof claims.email === 'string' ? claims.email.toLowerCase() : ''
  if (claims.email_verified !== true || claims.hd !== ALLOWED_DOMAIN || !email.endsWith(`@${ALLOWED_DOMAIN}`)) {
    return page(403, 'Company accounts only', `Please sign in with your @${ALLOWED_DOMAIN} Google account.`)
  }

  const session = await sign({ email }, 'session', SESSION_SECONDS, keys)
  // Resolving against our own origin and keeping only the path means this can't send anyone to another site.
  const next = new URL(String(pending.next), url.origin)
  const path = next.origin === url.origin ? next.pathname.replace(/^\/{2,}/, '/') + next.search : '/'
  return redirect(path, [setCookie(SESSION_COOKIE, session, SESSION_SECONDS), setCookie(PENDING_COOKIE, '', 0)])
}

// ---------- signed cookies ----------

function sign(claims: Record<string, unknown>, use: string, seconds: number, keys: Keys): Promise<string> {
  return new SignJWT(claims)
    .setProtectedHeader({ alg: 'HS256' })
    .setAudience(use)
    .setExpirationTime(`${seconds}s`)
    .sign(keys.signing)
}

async function readToken(request: Request, name: string, use: string, keys: Keys): Promise<Record<string, unknown> | null> {
  const prefix = `${name}=`
  const part = (request.headers.get('cookie') ?? '').split(';').map((c) => c.trim()).find((c) => c.startsWith(prefix))
  if (!part) return null
  try {
    return (await jwtVerify(part.slice(prefix.length), keys.signing, { algorithms: ['HS256'], audience: use })).payload
  } catch {
    return null
  }
}

function setCookie(name: string, value: string, maxAge: number): string {
  return `${name}=${value}; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=${maxAge}`
}

// ---------- small helpers ----------

function base64url(bytes: ArrayBuffer | Uint8Array): string {
  return Buffer.from(bytes as Uint8Array).toString('base64url')
}

function randomString(): string {
  return base64url(crypto.getRandomValues(new Uint8Array(32)))
}

function baseHeaders(): Headers {
  return new Headers({ 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' })
}

function redirect(location: string, cookies: string[]): Response {
  const headers = baseHeaders()
  headers.set('Location', location)
  for (const cookie of cookies) headers.append('Set-Cookie', cookie)
  return new Response(null, { status: 302, headers })
}

function page(status: number, title: string, text: string): Response {
  const headers = baseHeaders()
  headers.set('Content-Type', 'text/html; charset=utf-8')
  return new Response(
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title}</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#000;color:#fff;font-family:Inter,system-ui,sans-serif}main{max-width:26rem;padding:2rem;text-align:center}h1{font-size:1.5rem;margin:0 0 .75rem}p{margin:0 0 1.5rem;color:#b3b3b3;line-height:1.5}a{display:inline-block;padding:.75rem 1.25rem;border-radius:999px;background:#fff;color:#000;font-weight:600;text-decoration:none}</style></head>
<body><main><h1>${title}</h1><p>${text}</p><a href="${START_PATH}">Sign in with Google</a></main></body></html>`,
    { status, headers },
  )
}
