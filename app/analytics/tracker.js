// Convergence website analytics tracker (browser only).
//
// Records visitors, sessions and events and sends them in batches to Convergence Base
// (POST /api/public/website-events → Supabase public.website_events). Framework-free so
// it can be tested on its own; app/plugins/analytics.client.ts starts it and reports
// Nuxt route changes.
//
// Captured automatically: page_view, click (links and buttons), phone_click (tel:),
// email_click (mailto:), outbound_click, file_download, form_start, form_submit (which
// fields were filled, never their values), scroll_depth (25/50/75/90/100), page_exit
// (engaged time, deepest scroll), video_play / video_complete (videos with player
// controls, i.e. the product videos, not the intro), and anything pushed to
// window.dataLayer with a snake_case `event` (e.g. inquiry_submitted from the
// "Talk to our team" form).
// Custom events: window.cvTrack('name', { ...details }) or useNuxtApp().$track(...).
//
// Visitor id: first-party, in localStorage (no cookies). A session ends after 30 minutes
// without activity, or when someone arrives from a new campaign link.
// Opt out a browser (e.g. the Convergence team's own): visit any page with ?cv_optout=1
// (?cv_optout=0 turns tracking back on).

const VISITOR_KEY = 'cv_visitor'
const SESSION_KEY = 'cv_session'
const OPTOUT_KEY = 'cv_analytics_optout'
const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content']
const CLICK_IDS = ['gclid', 'gbraid', 'wbraid', 'msclkid', 'fbclid', 'li_fat_id', 'ttclid']
const SEARCH_ENGINES = /(^|\.)(google|bing|yahoo|duckduckgo|ecosia|baidu|yandex|brave|startpage)\./i
const SOCIAL_SITES = /(^|\.)(facebook|fb|instagram|linkedin|lnkd|twitter|x|t\.co|youtube|tiktok|pinterest|reddit)\./i
const DOWNLOAD_EXT = /\.(pdf|docx?|xlsx?|pptx?|csv|zip|mp4|mov)(\?|#|$)/i
const SCROLL_MARKS = [25, 50, 75, 90, 100]
const NAME_RE = /^[a-z][a-z0-9_]*$/

// ---------- small helpers ----------

const memory = {}
function load(key, store = 'localStorage') {
  try {
    const raw = window[store].getItem(key)
    return raw ? JSON.parse(raw) : null
  } catch {
    return memory[store + key] ?? null
  }
}
function save(key, value, store = 'localStorage') {
  try {
    window[store].setItem(key, JSON.stringify(value))
  } catch {
    memory[store + key] = value
  }
}

export function uuid() {
  if (window.crypto?.randomUUID) return window.crypto.randomUUID()
  const b = new Uint8Array(16)
  window.crypto.getRandomValues(b)
  b[6] = (b[6] & 0x0f) | 0x40
  b[8] = (b[8] & 0x3f) | 0x80
  const h = [...b].map((x) => x.toString(16).padStart(2, '0')).join('')
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`
}

const clip = (v, n = 120) => (v == null ? null : String(v).replace(/\s+/g, ' ').trim().slice(0, n) || null)

function hostOf(url) {
  try {
    return new URL(url, location.href).hostname.toLowerCase()
  } catch {
    return ''
  }
}

// ---------- device ----------

/** Browser, version, OS and device type from the user agent (plus iPadOS's desktop disguise). */
export function parseUA(ua, touchPoints = 0) {
  const m = (re) => ua.match(re)
  let browser = 'Other', version = null
  const rules = [
    ['Edge', /Edg(?:e|A|iOS)?\/([\d.]+)/],
    ['Opera', /(?:OPR|Opera)\/([\d.]+)/],
    ['Samsung Internet', /SamsungBrowser\/([\d.]+)/],
    ['Firefox', /(?:Firefox|FxiOS)\/([\d.]+)/],
    ['Chrome', /(?:Chrome|CriOS)\/([\d.]+)/],
    ['Safari', /Version\/([\d.]+).*Safari/],
  ]
  for (const [name, re] of rules) {
    const hit = m(re)
    if (hit) { browser = name; version = hit[1].split('.').slice(0, 2).join('.'); break }
  }
  let os = 'Other'
  if (/Windows NT/.test(ua)) os = 'Windows'
  else if (/iPhone|iPad|iPod/.test(ua)) os = 'iOS'
  else if (/Android/.test(ua)) os = 'Android'
  else if (/CrOS/.test(ua)) os = 'ChromeOS'
  else if (/Mac OS X|Macintosh/.test(ua)) os = 'macOS'
  else if (/Linux/.test(ua)) os = 'Linux'
  let device = 'desktop'
  if (/iPad|Tablet|PlayBook|Silk/.test(ua) || (/Android/.test(ua) && !/Mobile/.test(ua))) device = 'tablet'
  else if (/Mobi|iPhone|iPod|Android/.test(ua)) device = 'mobile'
  else if (os === 'macOS' && touchPoints > 1) { device = 'tablet'; os = 'iOS' } // iPadOS
  return { browser, browser_version: version, os, device_type: device }
}

function deviceInfo() {
  const n = navigator
  const ua = n.userAgent || ''
  const parsed = parseUA(ua, n.maxTouchPoints || 0)
  return {
    ...parsed,
    user_agent: ua.slice(0, 500),
    screen: `${screen.width}x${screen.height}`,
    language: n.language || null,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || null,
  }
}

function browserExtras() {
  const n = navigator
  const c = n.connection || {}
  return {
    dpr: window.devicePixelRatio || 1,
    color_scheme: window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light',
    touch_points: n.maxTouchPoints || 0,
    cores: n.hardwareConcurrency || null,
    memory_gb: n.deviceMemory || null,
    connection: c.effectiveType || null,
    platform: n.userAgentData?.platform || null,
  }
}

// ---------- attribution ----------

/** Where this visit came from: campaign tags, ad click ids and the referring site. */
export function readAttribution(url, referrer, ownHost) {
  const params = new URL(url).searchParams
  const a = {}
  for (const k of UTM_KEYS) if (params.get(k)) a[k] = clip(params.get(k), 255)
  for (const k of CLICK_IDS) if (params.get(k)) { a.click_id = `${k}:${clip(params.get(k), 200)}`; break }
  const refHost = referrer ? hostOf(referrer) : ''
  a.referrer = refHost && refHost !== ownHost ? clip(referrer, 2000) : null
  a.channel = channelFor(a, refHost && refHost !== ownHost ? refHost : '')
  return a
}

export function channelFor(a, refHost) {
  const medium = (a.utm_medium || '').toLowerCase()
  const clickType = (a.click_id || '').split(':')[0]
  if (/^(cpc|ppc|paid|paidsearch|paid_search|sem)$/.test(medium) || ['gclid', 'gbraid', 'wbraid', 'msclkid'].includes(clickType)) return 'paid_search'
  if (/paid|cpm|display|retargeting/.test(medium) || ['fbclid', 'li_fat_id', 'ttclid'].includes(clickType) && medium) return 'paid_social'
  if (/e-?mail|newsletter/.test(medium)) return 'email'
  if (/sms|text/.test(medium)) return 'sms'
  if (/social/.test(medium) || SOCIAL_SITES.test(refHost)) return 'social'
  if (SEARCH_ENGINES.test(refHost)) return 'organic_search'
  if (a.utm_source || a.utm_campaign) return 'campaign'
  if (refHost) return 'referral'
  return 'direct'
}

const isCampaign = (a) => !!(a.utm_source || a.utm_medium || a.utm_campaign || a.click_id)
const sameCampaign = (x, y) => UTM_KEYS.every((k) => (x[k] || null) === (y[k] || null)) && (x.click_id || null) === (y.click_id || null)

// ---------- tracker ----------

export function createTracker(options) {
  const cfg = {
    endpoint: options.endpoint,
    sessionMinutes: 30,
    flushMs: 5000,
    batchSize: 10,
    debug: false,
    ...options,
  }

  // Opt-out switch: ?cv_optout=1 / 0
  try {
    const flag = new URL(location.href).searchParams.get('cv_optout')
    if (flag === '1') localStorage.setItem(OPTOUT_KEY, '1')
    if (flag === '0') localStorage.removeItem(OPTOUT_KEY)
  } catch { /* storage blocked */ }
  let optedOut = false
  try { optedOut = localStorage.getItem(OPTOUT_KEY) === '1' } catch { /* storage blocked */ }

  const ownHost = location.hostname.toLowerCase()
  const device = deviceInfo()
  const extras = browserExtras()
  let queue = []
  let timer = null

  // Visitor: first-party id plus first-touch attribution.
  let visitor = load(VISITOR_KEY)
  const arrival = readAttribution(location.href, document.referrer, ownHost)
  if (!visitor?.id) {
    visitor = {
      id: uuid(),
      sessions: 0,
      first_touch: { ...arrival, landing_page: location.pathname, at: new Date().toISOString() },
    }
  }

  // Session: 30 minutes idle, or a new campaign link, starts a new one.
  let session = load(SESSION_KEY)
  const now = Date.now()
  const expired = !session?.id || now - (session.last || 0) > cfg.sessionMinutes * 60_000
  const newCampaign = session?.id && isCampaign(arrival) && !sameCampaign(arrival, session.attribution || {})
  if (expired || newCampaign) {
    visitor.sessions = (visitor.sessions || 0) + 1
    session = { id: uuid(), number: visitor.sessions, started: now, last: now, attribution: arrival }
  }
  save(VISITOR_KEY, visitor)
  save(SESSION_KEY, session)

  function touchSession() {
    const t = Date.now()
    if (t - session.last > cfg.sessionMinutes * 60_000) {
      // Came back after the timeout on the same page: a new, direct session.
      visitor.sessions += 1
      session = { id: uuid(), number: visitor.sessions, started: t, last: t, attribution: { channel: 'direct', referrer: null } }
      save(VISITOR_KEY, visitor)
    }
    session.last = t
    save(SESSION_KEY, session)
  }

  // Current page view state.
  let pv = null

  function shared() {
    const a = session.attribution || {}
    return {
      visitor_id: visitor.id,
      session_id: session.id,
      session_number: session.number,
      host: ownHost,
      referrer: a.referrer || null,
      utm_source: a.utm_source || null,
      utm_medium: a.utm_medium || null,
      utm_campaign: a.utm_campaign || null,
      utm_term: a.utm_term || null,
      utm_content: a.utm_content || null,
      click_id: a.click_id || null,
      channel: a.channel || 'direct',
      ...device,
      context: { ...extras, first_touch: visitor.first_touch, session_landing: session.landing || null },
    }
  }

  function send(events) {
    if (!events.length || optedOut) return
    for (let i = 0; i < events.length; i += 20) {
      const body = JSON.stringify({ shared: shared(), events: events.slice(i, i + 20) })
      if (cfg.debug) console.debug('[analytics]', JSON.parse(body))
      if (!cfg.endpoint) continue
      let sent = false
      try {
        sent = navigator.sendBeacon?.(cfg.endpoint, new Blob([body], { type: 'text/plain' })) || false
      } catch { sent = false }
      if (!sent) {
        fetch(cfg.endpoint, { method: 'POST', body, keepalive: true, mode: 'no-cors', headers: { 'Content-Type': 'text/plain' } }).catch(() => {})
      }
    }
  }

  function flush() {
    clearTimeout(timer)
    timer = null
    const batch = queue
    queue = []
    send(batch)
  }

  function track(name, props = {}, { now: urgent = false, page: at = null } = {}) {
    if (!NAME_RE.test(name)) {
      if (cfg.debug) console.warn('[analytics] event names are snake_case:', name)
      return
    }
    touchSession()
    queue.push({
      event_id: uuid(),
      event_name: name,
      occurred_at: new Date().toISOString(),
      page_view_id: at?.id ?? pv?.id ?? null,
      page_path: at?.path ?? location.pathname,
      page_url: (at?.url ?? location.href).slice(0, 2000),
      page_title: at ? at.title : clip(document.title, 500),
      viewport: `${window.innerWidth}x${window.innerHeight}`,
      props,
    })
    if (urgent || queue.length >= cfg.batchSize) flush()
    else if (!timer) timer = setTimeout(flush, cfg.flushMs)
  }

  // ---------- page views, engagement, scroll ----------

  function visibleMs() {
    if (!pv) return 0
    return pv.engaged + (document.visibilityState === 'visible' && pv.visibleSince ? Date.now() - pv.visibleSince : 0)
  }

  function exitPage(reason) {
    if (!pv || pv.exited) return
    pv.exited = true
    // On a route change the URL has already moved on, so report the page that was left.
    track('page_exit', { reason, engaged_ms: Math.round(visibleMs()), max_scroll: pv.maxScroll, time_on_page_ms: Date.now() - pv.started }, { page: pv })
  }

  function page(previousPath) {
    if (pv) exitPage('navigation')
    const first = !pv
    pv = { id: uuid(), path: location.pathname, url: location.href, title: clip(document.title, 500), started: Date.now(), engaged: 0, visibleSince: document.visibilityState === 'visible' ? Date.now() : null, marks: new Set(), maxScroll: 0, forms: new Set(), exited: false }
    if (!session.landing) { session.landing = location.pathname; save(SESSION_KEY, session) }
    const props = { previous_path: first ? null : previousPath || null, document_referrer: first ? clip(document.referrer, 2000) : null }
    if (first) {
      const nav = performance.getEntriesByType?.('navigation')?.[0]
      if (nav) {
        props.ttfb_ms = Math.round(nav.responseStart)
        props.navigation_type = nav.type
      }
    }
    track('page_view', props)
    // After the router has scrolled the new page to the top (catches pages shorter than the window).
    setTimeout(onScroll, 600)
  }

  function onScroll() {
    if (!pv) return
    const doc = document.documentElement
    const max = Math.max(doc.scrollHeight - window.innerHeight, 1)
    const pct = Math.min(100, Math.round(((window.scrollY || doc.scrollTop) / max) * 100))
    if (pct > pv.maxScroll) pv.maxScroll = pct
    for (const mark of SCROLL_MARKS) {
      if (pct >= mark && !pv.marks.has(mark)) {
        pv.marks.add(mark)
        if (pct > 0 && max > 1) track('scroll_depth', { percent: mark })
      }
    }
  }

  // ---------- clicks ----------

  function describe(el) {
    const section = el.closest('section[id], [data-section], nav, header, footer, [role=dialog]')
    return {
      text: clip(el.getAttribute('aria-label') || el.innerText || el.textContent || el.getAttribute('title') || el.getAttribute('alt')),
      element: el.tagName.toLowerCase(),
      id: el.id || null,
      label: el.getAttribute('data-track') || null,
      section: section ? (section.getAttribute('data-section') || section.id || section.getAttribute('aria-label') || section.tagName.toLowerCase()) : null,
    }
  }

  function onClick(e) {
    const el = e.target instanceof Element ? e.target.closest('a[href], button, [role=button], [data-track], input[type=submit], input[type=button]') : null
    if (!el) return
    const props = describe(el)
    const href = el.tagName === 'A' ? el.getAttribute('href') || '' : ''
    if (href.startsWith('tel:')) return track('phone_click', { ...props, phone: href.slice(4).replace(/[^\d+]/g, '') }, { now: true })
    if (href.startsWith('mailto:')) return track('email_click', { ...props, email: href.slice(7).split('?')[0] }, { now: true })
    if (href && !href.startsWith('#') && !href.startsWith('javascript:')) {
      const url = new URL(href, location.href)
      props.href = clip(url.href, 500)
      if (DOWNLOAD_EXT.test(url.pathname)) return track('file_download', props, { now: true })
      if (/^https?:$/.test(url.protocol) && url.hostname !== location.hostname) return track('outbound_click', { ...props, domain: url.hostname }, { now: true })
    } else if (href) props.href = href
    track('click', props)
  }

  // ---------- forms ----------

  function formName(form) {
    return clip(form.getAttribute('data-track') || form.id || form.getAttribute('name') || form.getAttribute('aria-label') || form.className.split(' ')[0] || 'form', 80)
  }

  function onFocusIn(e) {
    const field = e.target
    if (!pv || !(field instanceof Element) || !field.matches('input, textarea, select')) return
    const form = field.closest('form')
    if (!form || pv.forms.has(form)) return
    pv.forms.add(form)
    form.__cvStarted = Date.now()
    track('form_start', { form: formName(form), first_field: field.getAttribute('name') || null })
  }

  function onSubmit(e) {
    const form = e.target
    if (!(form instanceof HTMLFormElement)) return
    const fields = []
    for (const el of form.elements) {
      if (!el.name || /^(submit|button|reset|hidden|password)$/.test(el.type)) continue
      const filled = el.type === 'checkbox' || el.type === 'radio' ? el.checked : !!String(el.value || '').trim()
      fields.push({ name: clip(el.name, 60), type: el.type || el.tagName.toLowerCase(), filled })
    }
    track('form_submit', {
      form: formName(form),
      fields,
      field_count: fields.length,
      filled_count: fields.filter((f) => f.filled).length,
      time_to_submit_ms: form.__cvStarted ? Date.now() - form.__cvStarted : null,
    }, { now: true })
  }

  // ---------- video ----------

  function onMedia(e) {
    const v = e.target
    // Only players people control (the product videos); the intro and background videos have no controls.
    if (!(v instanceof HTMLVideoElement) || !v.controls) return
    const src = clip((v.currentSrc || v.src || '').split('/').pop(), 120)
    if (e.type === 'play' && !v.__cvPlayed) { v.__cvPlayed = true; track('video_play', { video: src }) }
    if (e.type === 'ended') { v.__cvPlayed = false; track('video_complete', { video: src, duration_s: Math.round(v.duration || 0) }) }
  }

  // ---------- dataLayer bridge ----------

  function bridgeDataLayer() {
    window.dataLayer = window.dataLayer || []
    const dl = window.dataLayer
    const original = dl.push.bind(dl)
    dl.push = (...items) => {
      for (const item of items) {
        if (item && typeof item === 'object' && typeof item.event === 'string' && NAME_RE.test(item.event)) {
          const { event, ...rest } = item
          track(event, rest, { now: true })
        }
      }
      return original(...items)
    }
  }

  // ---------- start ----------

  let scrollQueued = false
  document.addEventListener('click', onClick, true)
  document.addEventListener('focusin', onFocusIn, true)
  document.addEventListener('submit', onSubmit, true)
  document.addEventListener('play', onMedia, true)
  document.addEventListener('ended', onMedia, true)
  window.addEventListener('scroll', () => {
    if (scrollQueued) return
    scrollQueued = true
    requestAnimationFrame(() => { scrollQueued = false; onScroll() })
  }, { passive: true })
  document.addEventListener('visibilitychange', () => {
    if (!pv) return
    if (document.visibilityState === 'hidden') {
      if (pv.visibleSince) { pv.engaged += Date.now() - pv.visibleSince; pv.visibleSince = null }
      exitPage('hidden')
      flush()
    } else {
      pv.visibleSince = Date.now()
      pv.exited = false // back on the page: a later exit reports the new total
    }
  })
  window.addEventListener('pagehide', () => { exitPage('unload'); flush() })
  bridgeDataLayer()

  const api = { track, page, flush, visitorId: () => visitor.id, sessionId: () => session.id, optedOut: () => optedOut }
  window.cvTrack = (name, props) => track(name, props)
  return api
}
