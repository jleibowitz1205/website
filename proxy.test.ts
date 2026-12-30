// Staging sign-in gate checks. Run: npm test
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { SignJWT, exportJWK, generateKeyPair } from 'jose'

process.env.GOOGLE_CLIENT_ID = 'client-id'
process.env.GOOGLE_CLIENT_SECRET = 'client-secret'
const { default: proxy } = await import('./proxy.ts')

const SITE = 'https://website.convergenceauto.ai'
const google = await generateKeyPair('RS256')
const jwk = { ...(await exportJWK(google.publicKey)), kid: 'k1', alg: 'RS256', use: 'sig' }

// Stand in for Google: hands out an ID token with whatever claims the test wants.
let idClaims: Record<string, unknown> = {}
globalThis.fetch = (async (input: string | URL | Request) => {
  const url = String(input instanceof Request ? input.url : input)
  if (url.includes('/certs')) return Response.json({ keys: [jwk] })
  const id_token = await new SignJWT(idClaims)
    .setProtectedHeader({ alg: 'RS256', kid: 'k1' })
    .setIssuer('https://accounts.google.com')
    .setAudience((idClaims.testAudience as string) ?? 'client-id')
    .setIssuedAt()
    .setExpirationTime('5m')
    .sign(google.privateKey)
  return Response.json({ id_token })
}) as typeof fetch

const visit = (path: string, headers: Record<string, string> = {}, method = 'GET') =>
  proxy(new Request(SITE + path, { method, headers: { host: 'website.convergenceauto.ai', ...headers } }))
const cookieFrom = (response: Response, name: string) =>
  response.headers.getSetCookie().find((c) => c.startsWith(name))?.split(';')[0] ?? ''

/** Visits a page signed out, comes back from Google with these claims, returns the callback's response. */
async function signIn(claims: Record<string, unknown>, path = '/about?x=1') {
  const start = (await visit(path)) as Response
  const to = new URL(start.headers.get('location')!)
  idClaims = { nonce: to.searchParams.get('nonce'), ...claims }
  return (await visit(`/api/auth/callback?code=abc&state=${to.searchParams.get('state')}`, {
    cookie: cookieFrom(start, '__Host-staging_oauth'),
  })) as Response
}
const staff = { email: 'Someone@convergenceauto.com', email_verified: true, hd: 'convergenceauto.com' }

test('a signed-out page visit goes to Google, limited to the company domain', async () => {
  const response = (await visit('/')) as Response
  const to = new URL(response.headers.get('location')!)
  assert.equal(response.status, 302)
  assert.equal(to.host, 'accounts.google.com')
  assert.equal(to.searchParams.get('hd'), 'convergenceauto.com')
  assert.equal(to.searchParams.get('redirect_uri'), `${SITE}/api/auth/callback`)
})

test('signed-out files and form posts are refused', async () => {
  assert.equal((await visit('/logo.svg', { 'sec-fetch-dest': 'image' }))?.status, 401)
  assert.equal((await visit('/', {}, 'POST'))?.status, 401)
})

test('company accounts get in and return to the page they asked for', async () => {
  const response = await signIn(staff)
  assert.equal(response.status, 302)
  assert.equal(response.headers.get('location'), '/about?x=1')
  const session = cookieFrom(response, '__Host-staging_session')
  assert.equal(await visit('/about', { cookie: session }), undefined)
  assert.equal((await visit('/', { cookie: session.slice(0, -4) + 'AAAA' }))?.status, 302)
})

test('everyone else is turned away', async () => {
  for (const claims of [
    { ...staff, email: 'someone@gmail.com', hd: undefined },
    { ...staff, hd: undefined },
    { ...staff, hd: 'evil.com' },
    { ...staff, email: 'someone@evilconvergenceauto.com' },
    { ...staff, email_verified: false },
  ]) {
    const response = await signIn(claims)
    assert.equal(response.status, 403)
    assert.equal(cookieFrom(response, '__Host-staging_session'), '')
  }
})

test('forged or replayed Google answers are refused', async () => {
  assert.equal((await signIn({ ...staff, nonce: 'other' })).status, 502)
  assert.equal((await signIn({ ...staff, testAudience: 'another-app' })).status, 502)
  assert.equal((await visit('/api/auth/callback?code=abc&state=x'))?.status, 400)
})

test('the sign-in cookie can’t stand in for a session', async () => {
  const pending = cookieFrom((await visit('/')) as Response, '__Host-staging_oauth')
  assert.equal((await visit('/', { cookie: pending.replace('oauth', 'session') }))?.status, 302)
})

test('sign-in never sends people to another site', async () => {
  assert.equal((await signIn(staff, '//evil.com/x')).headers.get('location'), '/')
})

test('vercel.app previews are left to Vercel’s own login', async () => {
  assert.equal(await visit('/', { host: 'website-git-x-convergence10.vercel.app' }), undefined)
})

test('missing Google settings keep the site closed', async () => {
  delete process.env.GOOGLE_CLIENT_SECRET
  assert.equal((await visit('/'))?.status, 503)
  process.env.GOOGLE_CLIENT_SECRET = 'client-secret'
})
