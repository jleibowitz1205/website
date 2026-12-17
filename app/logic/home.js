/* Site logic: views (one per address), nav, scroll-spy, counters, sample report and the intro video.
 * Server rendering (Nuxt): values that need the browser (screen size, the intro rotation, reduced motion)
 * wait for state.mounted, which pages/index.vue sets once the page is running in the browser. */
import { nextTick } from 'vue'
import { DCLogic } from './dclogic.js'
import { PAGES, pageForPath } from './pages.js'

// The site is one page with a view per address (logic/pages.js): Home (hero, numbers, contact), Platform, each
// product, How it works, Client portal and About. Only the current view is rendered, so each address is its own page
// for search engines. Moving between views changes the address without reloading:
//   to or from About: a car-lift scene covers the main column (markup in pages/index.vue, CSS in site.css) while the
//                     view swaps underneath; the lift raises the car into About and lowers it on the way back.
//   between the others: a quick fade.
// Each nav item -> [the view it opens (null: stay on the current one), the element it lands on].
const NAV = {
  home: ['home', 'top'], metrics: ['home', 'metrics'], contact: [null, 'contact'], about: ['about', 'top'],
  platform: ['platform', 'top'], pipelines: ['pipelines', 'top'], profiles: ['profiles', 'top'], touchpoints: ['touchpoints', 'top'], trafficgauge: ['trafficgauge', 'top'],
  how: ['how', 'top'], portal: ['portal', 'top']
};
// The nav item that is lit for a view and the spot it landed on
const activeFor = (view, anchor) => view === 'home' ? (anchor === 'top' ? 'home' : anchor) : (anchor === 'contact' ? 'contact' : view);
// The address for a view and spot
const addr = (view, anchor) => PAGES[view].path + (anchor && anchor !== 'top' ? '#' + anchor : '');
// ms per direction, matching the .vt animations in site.css: cover, pause while covered, reveal
const VT_MS = { up: [600, 120, 880], down: [860, 120, 760] };

// Intro videos, rotated one per visit (each with its opening frame as the thumbnail)
export const INTROS = [
  { src: '/assets/video/intro.mp4', poster: '/assets/intro-poster.jpg', dur: '0:11' },
  { src: '/assets/video/intro-car.mp4', poster: '/assets/intro-car-poster.jpg', dur: '0:10' },
  { src: '/assets/video/intro-ferrari.mp4', poster: '/assets/intro-ferrari-poster.jpg', dur: '0:17' },
  { src: '/assets/video/intro-lambo.mp4', poster: '/assets/intro-lambo-poster.jpg', dur: '0:14' },
  { src: '/assets/video/intro-speedometer.mp4', poster: '/assets/intro-speedometer-poster.jpg', dur: '0:15' }
];
function pickIntro() {
  // The head script in pages/index.vue already picked this visit's intro (to show its first frame on the cover)
  if (typeof window.__cvIntro === 'number') return window.__cvIntro;
  try {
    const last = parseInt(window.localStorage.getItem('cv-intro'), 10);
    const next = isNaN(last) ? Math.floor(Math.random() * INTROS.length) : (last + 1) % INTROS.length;
    window.localStorage.setItem('cv-intro', String(next));
    return next;
  } catch (e) { return Math.floor(Math.random() * INTROS.length); }
}
export class Component extends DCLogic {
  componentDidMount() {
    this.p = 1;
    this.viewStart();
    this.introStart();
    this.spy();
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;
    if ('IntersectionObserver' in window) {
      this.io = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting && !this.running) this.count();
          else if (!en.isIntersecting && !this.running) this.setState({ p: 0 });
        });
      }, { threshold: 0.35 });
      if (this.el) this.io.observe(this.el);
    } else {
      this.count();
    }
  }
  // ----- Views -----
  viewStart() {
    // (Old /#about links are sent to /about by a head script in pages/index.vue, before the app starts.)
    // Arriving on an address with a #section: go to it (the router leaves scrolling to this page).
    const h0 = window.location.hash.slice(1);
    if (h0) nextTick(() => this.land(this.view(), h0, false));
    // Back / Forward move between the views too.
    this.onPop = () => {
      // Back/Forward during the car lift: finish it first, then catch up with the address
      if (this.vt) { this.popPending = true; return; }
      const want = pageForPath(window.location.pathname), h = window.location.hash.slice(1) || 'top';
      if (want !== this.view()) this.switchView(want, h, { push: false, label: PAGES[want].label });
      else { this.setState({ active: activeFor(want, h) }); this.land(want, h, true); }
    };
    window.addEventListener('popstate', this.onPop);
  }
  // Changes the address bar. pages/index.vue sets this.router (Nuxt's router) so new addresses count as
  // page views in analytics; plain history calls are the fallback.
  url(to, replace) {
    try {
      if (this.router) {
        // force: every address is this same page to the router, which would otherwise skip the change as a duplicate
        const [path, hash] = to.split('#');
        this.router[replace ? 'replace' : 'push']({ path, hash: hash ? '#' + hash : '', force: true });
        return;
      }
      window.history[replace ? 'replaceState' : 'pushState'](null, '', to);
    } catch (e) {}
  }
  view() { return (this.state && this.state.view) || 'home'; }
  // Scrolls to a spot on the current view ('top' = the top of the page)
  land(view, anchor, smooth) {
    const el = anchor && anchor !== 'top' ? document.getElementById(anchor) : null;
    let top = 0;
    if (el) top = el.getBoundingClientRect().top + window.scrollY - (parseFloat(getComputedStyle(el).scrollMarginTop) || 0);
    window.scrollTo({ top: Math.max(0, top), behavior: smooth ? 'smooth' : 'instant' });
  }
  // Every nav link: same view -> smooth scroll to the spot; other view -> switch views (new address).
  navTo(id, e, after) {
    // let Cmd/Ctrl/Shift/middle clicks open the link the browser's way (new tab or window)
    if (e && (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1)) return;
    if (e) e.preventDefault();
    if (this.vt) return; // one transition at a time
    const nav = NAV[id] || NAV.home, want = nav[0] || this.view(), anchor = nav[1];
    this.pick(id);
    if (want === this.view()) {
      this.url(addr(want, anchor), true);
      this.land(want, anchor, true);
      if (after) after();
      return;
    }
    this.switchView(want, anchor, { push: true, label: PAGES[want].label, after });
  }
  switchView(view, anchor, opts) {
    const o = opts || {}, from = this.view();
    if (o.push) this.url(addr(view, anchor));
    const land = () => {
      this.land(view, anchor, false);
      if (view === 'about') { const h = document.getElementById('about-h'); if (h) h.focus({ preventScroll: true }); }
      this.spy(); // the new view's sections
    };
    const active = activeFor(view, anchor);
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || (view !== 'about' && from !== 'about')) {
      // a quick fade (none for reduced motion) between pages other than About
      this.setState({ view, active, fade: reduce ? null : view });
      nextTick(() => { land(); if (o.after) o.after(); });
      return;
    }
    // the curtain covers only the main column, so the sidebar stays put on desktop
    const main = document.querySelector('main');
    const left = main ? Math.max(0, Math.round(main.getBoundingClientRect().left)) : 0;
    this.vt = true;
    const dir = view === 'about' ? 'up' : 'down', ms = VT_MS[dir];
    this.setState({ vt: 'in', vtDir: dir, vtLeft: left, vtLabel: o.label || '' });
    clearTimeout(this.vtT);
    this.vtT = setTimeout(() => {
      this.setState({ view, active, vtEnter: view, fade: null });
      nextTick(() => {
        land();
        this.vtT = setTimeout(() => {
          this.setState({ vt: 'out' });
          this.vtT = setTimeout(() => {
            this.vt = false;
            this.setState({ vt: null, vtEnter: null });
            if (o.after) o.after();
            if (this.popPending) { this.popPending = false; this.onPop(); }
          }, ms[2]);
        }, ms[1]);
      });
    }, ms[0]);
  }
  introStart() {
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.onIntroKey = (e) => { if (e.key === 'Escape') this.introFly(); };
    this.onIntroResize = () => this.setState({ vw: window.innerWidth });
    // The intro plays only when a visit starts on Home (it lands in the hero's phone)
    if (reduce || this.view() !== 'home') { this.setState({ intro: 'done', go: true, landed: true }); return; }
    if (window.innerHeight < 2400) document.documentElement.style.overflow = 'hidden';
    document.addEventListener('keydown', this.onIntroKey);
    window.addEventListener('resize', this.onIntroResize);
  }
  introFly() {
    if (this.flying) return;
    this.flying = true;
    this.setState({ flying: true });
    const fly = () => {
      const v = this.introVid, w = this.introWrap, t = this.thumbEl;
      const done = () => this.introDone();
      if (!v || !w || !t || !v.animate) { done(); return; }
      try { v.pause(); v.currentTime = 0; } catch (e) {}
      const a = v.getBoundingClientRect(), b = t.getBoundingClientRect();
      const onScreen = b.width > 0 && b.top >= 0 && b.bottom <= window.innerHeight;
      w.animate([{ backgroundColor: 'rgba(0,0,0,1)' }, { backgroundColor: 'rgba(0,0,0,0)' }], { duration: 700, easing: 'ease-out', fill: 'forwards' });
      if (!onScreen) {
        w.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500, fill: 'forwards' }).onfinish = done;
        return;
      }
      const s = b.width / a.width;
      v.animate([
        { transform: 'none', borderRadius: '0px' },
        { transform: 'translate(' + (b.left - a.left) + 'px,' + (b.top - a.top) + 'px) scale(' + s + ')', borderRadius: (14 / s) + 'px ' + (14 / s) + 'px ' + (14 / s) + 'px ' + (4 / s) + 'px' }
      ], { duration: 950, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'forwards' }).onfinish = done;
    };
    // the first message needs a moment to open up in the thread before the video lands in it
    if (this.state && this.state.go) fly(); else { this.setState({ go: true }); setTimeout(fly, 650); }
  }
  introDone() {
    this.flying = false;
    document.documentElement.style.overflow = '';
    document.removeEventListener('keydown', this.onIntroKey);
    window.removeEventListener('resize', this.onIntroResize);
    this.setState({ intro: 'done', landed: true, flying: false, go: true });
  }
  introReplay() {
    if (this.flying) return;
    // the page keeps the same player elements, so clear the finished fade / shrink animations or it replays invisibly
    [this.introWrap, this.introVid].forEach((el) => { if (el && el.getAnimations) el.getAnimations().forEach((an) => an.cancel()); });
    if (this.introVid) { try { this.introVid.currentTime = 0; this.introVid.muted = false; } catch (e) {} }
    this.introVid = null;
    if (window.innerHeight < 2400) document.documentElement.style.overflow = 'hidden';
    document.addEventListener('keydown', this.onIntroKey);
    window.addEventListener('resize', this.onIntroResize);
    this.setState({ intro: 'play', landed: false, flying: false, sound: true, askSound: false });
  }
  componentWillUnmount() {
    document.documentElement.style.overflow = '';
    if (this.onIntroKey) document.removeEventListener('keydown', this.onIntroKey);
    if (this.onIntroResize) window.removeEventListener('resize', this.onIntroResize);
    if (this.io) this.io.disconnect();
    if (this.spyIo) this.spyIo.disconnect();
    if (this.onPop) window.removeEventListener('popstate', this.onPop);
    clearTimeout(this.lockT); clearTimeout(this.vtT);
    if (this.raf) cancelAnimationFrame(this.raf);
  }
  spy() {
    if (!('IntersectionObserver' in window) || !document.querySelectorAll) return;
    if (this.spyIo) this.spyIo.disconnect();
    const els = document.querySelectorAll('[data-spy]');
    this.spyIo = new IntersectionObserver((entries) => {
      if (this.lock) return;
      entries.forEach((en) => { if (en.isIntersecting) this.setState({ active: en.target.getAttribute('data-spy') }); });
    }, { rootMargin: '-30% 0px -65% 0px' });
    els.forEach((el) => this.spyIo.observe(el));
  }
  pick(id) {
    this.lock = true; clearTimeout(this.lockT);
    this.lockT = setTimeout(() => { this.lock = false; }, 900);
    this.setState({ active: id, nav: false });
  }
  report() {
    const st = this.state || {};
    const client = st.client || 'all', range = st.range || '12', type = st.rtype || 'all';
    const sort = st.sort || { key: 'appts', dir: 'desc' };
    const CL = [
      { id: 'lt', name: 'Lakeview Toyota', g: 'Apex Auto Group' }, { id: 'lh', name: 'Lakeview Honda', g: 'Apex Auto Group' },
      { id: 'sf', name: 'Summit Ford', g: 'Apex Auto Group' }, { id: 'hk', name: 'Harbor Kia', g: 'Bayline Motors' },
      { id: 'hh', name: 'Harbor Hyundai', g: 'Bayline Motors' }, { id: 'pt', name: 'Pine Tree Toyota', g: 'Independent' }
    ];
    const TPL = [['30K service reminder', 'service'], ['Lapsed service win-back', 'service'], ['Lease-end outreach', 'sales'],
      ['Equity trade-in offer', 'equity'], ['Recall notice', 'service'], ['New model launch', 'sales'], ['Loyalty upgrade', 'equity']];
    const TYPES = { service: ['Service', '#d4c9f4', '#231b38', '#d4c9f4'], sales: ['Sales', '#80e55c', '#18290f', '#80e55c'], equity: ['Equity', '#f7e74b', '#2a2610', '#f7e74b'] };
    const rnd = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return ((h >>> 0) % 10000) / 10000; };
    const scale = { '6': 6, '12': 12, '24': 24 }[range];
    let rows = [];
    CL.forEach((c, ci) => {
      // Keep ~60% of templates at random, but always keep each client's best-scoring template of every type,
      // so no dealership shows all zeros when a campaign-type filter is on.
      const best = {};
      TPL.forEach((t) => { const s = rnd(c.id + t[0]); if (!best[t[1]] || s > best[t[1]].s) best[t[1]] = { s, n: t[0] }; });
      TPL.forEach((t, ti) => {
        if (rnd(c.id + t[0]) < 0.4 && best[t[1]].n !== t[0]) return;
        const r = rnd(c.id + t[0] + 'x'), sent = Math.round((900 + r * 2600) * scale * (0.9 + rnd(range + c.id + ti) * 0.2));
        const rate = 0.11 + rnd(t[0] + c.id + 'r') * 0.12, replies = Math.round(sent * rate);
        const appts = Math.round(replies * (0.22 + rnd(c.id + ti + 'a') * 0.18));
        const sold = Math.round(appts * (t[1] === 'service' ? 0.06 : 0.22) * (0.8 + rnd(c.id + 's' + ti) * 0.4));
        rows.push({ id: c.id + ti, name: t[0], client: c.name, cid: c.id, g: c.g, type: t[1], sent, replies, rate: replies / sent, appts, sold });
      });
    });
    rows = rows.filter((r) => client === 'all' || (client.indexOf('g:') === 0 ? r.g === client.slice(2) : r.cid === client));
    if (type !== 'all') rows = rows.filter((r) => r.type === type);
    const sum = (k) => rows.reduce((a, r) => a + r[k], 0);
    const tSent = sum('sent'), tRep = sum('replies'), tAp = sum('appts'), tSold = sum('sold');
    const fmt = (n) => Math.round(n).toLocaleString('en-US');
    const dv = (k) => rnd(client + range + type + k) * 24 - 6;
    const delta = (k) => { const d = dv(k); return (d >= 0 ? '▲ ' : '▼ ') + Math.abs(d).toFixed(1) + '%'; };
    const dc = (k) => dv(k) >= 0 ? '#80e55c' : '#ff8b7a';
    const kpi = {
      sent: { v: fmt(tSent), d: delta('s'), c: dc('s') }, rate: { v: tSent ? (tRep / tSent * 100).toFixed(1) + '%' : '0%', d: delta('r'), c: dc('r') },
      appts: { v: fmt(tAp), d: delta('a') }, sold: { v: fmt(tSold), d: delta('c'), c: dc('c') }
    };
    const n = Number(range), LB = [];
    for (let i = n - 1; i >= 0; i--) { const d = new Date(2026, 11 - i, 1); LB.push(String(d.getMonth() + 1).padStart(2, '0') + '/' + d.getFullYear()); }
    const w = LB.map((l, i) => 0.7 + (i / LB.length) * 0.5 + rnd(client + type + range + l) * 0.45);
    const wt = w.reduce((a, b) => a + b, 0);
    const vals = w.map((x) => Math.round(tAp * x / wt));
    const max = Math.max(1, ...vals), top = Math.ceil(max * 1.1 / 10) * 10 || 10;
    const every = n > 12 ? 6 : (n > 6 ? 3 : 2);
    const xy = vals.map((v, i) => [n === 1 ? 500 : 20 + i * (960 / (n - 1)), 180 - v / top * 180]);
    const line = { d: xy.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ') };
    line.area = line.d + ' L' + xy[xy.length - 1][0].toFixed(1) + ' 180 L' + xy[0][0].toFixed(1) + ' 180 Z';
    const pts = vals.map((v, i) => ({ v: fmt(v), l: LB[i], tick: (n - 1 - i) % every === 0 ? LB[i] : '', x: (xy[i][0] / 10).toFixed(2) + '%', y: (v / top * 100).toFixed(2) + '%', c: i === n - 1 ? '#80e55c' : '#9466f0' }));
    const mix = ['service', 'sales', 'equity'].map((k) => {
      const v = rows.filter((r) => r.type === k).reduce((a, r) => a + r.appts, 0);
      return { name: TYPES[k][0], c: TYPES[k][1], v: fmt(v), p: tAp ? Math.round(v / tAp * 100) + '%' : '0%', w: tAp ? (v / tAp * 100).toFixed(1) + '%' : '0%' };
    });
    rows.sort((a, b) => { const x = a[sort.key], y = b[sort.key]; const c = typeof x === 'string' ? x.localeCompare(y) : x - y; return sort.dir === 'asc' ? c : -c; });
    const showAll = !!st.showAll;
    const outAll = rows.map((r) => Object.assign({}, r, {
      typeName: TYPES[r.type][0], tbg: TYPES[r.type][2], tfg: TYPES[r.type][3],
      sentF: fmt(r.sent), repliesF: fmt(r.replies), rateF: (r.rate * 100).toFixed(1) + '%', apptsF: fmt(r.appts), soldF: fmt(r.sold)
    }));
    const out = showAll ? outAll : outAll.slice(0, 5);
    const keys = ['name', 'client', 'type', 'sent', 'replies', 'rate', 'appts', 'sold'];
    const aria = {}, arrow = {}, sortBy = {};
    keys.forEach((k) => {
      const on = sort.key === k;
      aria[k] = on ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none';
      arrow[k] = on ? (sort.dir === 'asc' ? '↑' : '↓') : '';
      sortBy[k] = () => this.setState({ sort: { key: k, dir: on && sort.dir === 'desc' ? 'asc' : 'desc' } });
    });
    const rangeCls = {}, rangeSel = {}, setRange = {};
    ['6', '12', '24'].forEach((r) => { rangeCls['r' + r] = r === range ? 'is-on' : ''; rangeSel['r' + r] = r === range ? 'true' : 'false'; setRange['r' + r] = () => this.setState({ range: r }); });
    const typeCls = {}, typeSel = {}, setType = {};
    ['all', 'service', 'sales', 'equity'].forEach((t) => { typeCls[t] = t === type ? 'is-on' : ''; typeSel[t] = t === type ? 'true' : 'false'; setType[t] = () => this.setState({ rtype: t }); });
    return {
      client, kpi, line, pts, mix, rows: out, aria, arrow, sortBy, rangeCls, rangeSel, setRange, typeCls, typeSel, setType,
      onClient: (e) => this.setState({ client: e.target.value }),
      axisMax: fmt(top), axisMid: fmt(top / 2),
      bucketLabel: 'By month',
      chartLabel: 'Appointments by month: ' + pts.map((b) => b.l + ' ' + b.v).join(', '),
      mixLabel: mix.map((t) => t.name + ' ' + t.p).join(', '),
      count: (outAll.length > 5 && !showAll ? 'Top 5 of ' : '') + outAll.length + (outAll.length === 1 ? ' campaign' : ' campaigns'),
      hasMore: outAll.length > 5,
      moreLabel: showAll ? 'Show top 5' : 'Show all ' + outAll.length + ' campaigns',
      toggleMore: () => this.setState({ showAll: !showAll })
    };
  }
  count() {
    this.running = true;
    const start = performance.now(), dur = 2400;
    const step = (now) => {
      const t = Math.min(1, (now - start) / dur);
      this.setState({ p: 1 - Math.pow(1 - t, 3) });
      if (t < 1) this.raf = requestAnimationFrame(step); else this.running = false;
    };
    this.raf = requestAnimationFrame(step);
  }
  renderVals() {
    // The numbers section comes and goes with the Home view, so the count-up watches whichever one is on the page
    if (!this.setEl) this.setEl = (el) => { if (el === this.el) return; if (this.el && this.io) this.io.unobserve(this.el); this.el = el; if (el && this.io) this.io.observe(el); };
    const p = (this.state && typeof this.state.p === 'number') ? this.state.p : 1;
    // Rounded down so the "+" stays true; the count-up runs to the rounded figure.
    const floorTo = (n, step) => Math.floor(n / step) * step;
    const big = (n) => n >= 1e6 ? (n / 1e6).toFixed(1).replace(/\.0$/, '') + 'M' : n >= 1e4 ? Math.round(n / 1e3) + 'K' : Math.round(n).toLocaleString('en-US');
    const f = (target, step) => big(floorTo(target, step) * p) + '+';
    const active = (this.state && this.state.active) || 'home';
    const names = { home: 'Home', metrics: 'By the numbers', platform: 'Platform', pipelines: 'Pipelines', profiles: 'Profiles', touchpoints: 'TouchPoints', trafficgauge: 'TrafficGauge', how: 'How it works', portal: 'Client portal', contact: 'Contact', about: 'About' };
    const kids = ['pipelines', 'profiles', 'touchpoints', 'trafficgauge'];
    const act = {}, go = {};
    ['home','metrics','platform','pipelines','profiles','touchpoints','trafficgauge','how','portal','contact','about'].forEach((id) => {
      act[id] = id === active ? 'is-active' : '';
      go[id] = (e) => this.navTo(id, e);
    });
    if (kids.indexOf(active) > -1) act.platform = 'is-parent';
    const navOpen = !!(this.state && this.state.nav);
    if (!this.navRefs) {
      this.navRefs = true;
      this.btnRef = (el) => { this.btnEl = el; };
      // Focus moves into the drawer when it opens, so Esc and Tab work there.
      this.xRef = (el) => {
        const open = !!(this.state && this.state.nav);
        if (el && open && !this.navFocused) { this.navFocused = true; setTimeout(() => el.focus(), 30); }
        if (!open) this.navFocused = false;
      };
    }
    const closeNav = (back) => { this.setState({ nav: false }); if (back && this.btnEl) this.btnEl.focus(); };
    const nav = {
      cls: navOpen ? 'is-open' : '', exp: navOpen ? 'true' : 'false',
      btnRef: this.btnRef, xRef: this.xRef,
      toggle: () => this.setState({ nav: !navOpen }),
      close: () => closeNav(true),
      keys: (e) => { if (e.key === 'Escape') closeNav(true); }
    };
    // ----- intro video -----
    const st = this.state || {};
    if (!this.introRefs) {
      this.introRefs = true;
      this.introWrapRef = (el) => { this.introWrap = el; };
      this.thumbRef = (el) => { this.thumbEl = el; };
      this.introVidRef = (el) => {
        if (!el || el === this.introVid) return;
        this.introVid = el;
        el.addEventListener('timeupdate', () => {
          // open the first message just before the video ends, so it is ready to receive it
          if (!(this.state && this.state.go) && el.duration && el.currentTime > el.duration - 0.8) this.setState({ go: true });
        });
        el.addEventListener('ended', () => this.introFly());
        // Sound is on by default. Browsers refuse unmuted autoplay until the visitor has interacted with the site,
        // so if that happens play muted and ask for a tap; only skip if even muted autoplay is refused.
        const pr = el.play && el.play();
        if (pr && pr.catch) pr.catch(() => {
          el.muted = true;
          this.setState({ sound: false, askSound: true });
          const p2 = el.play();
          if (p2 && p2.catch) p2.catch(() => this.introFly());
        });
      };
    }
    const live = !!st.mounted;
    const reduceIntro = live && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let ih = live ? window.innerHeight : 900;
    const iw = live ? (document.documentElement.clientWidth || window.innerWidth) : 1440;
    if (ih > 2400) ih = 900;   // design canvas: the frame is the whole page tall, so cover just the first screen
    const vidW = Math.round(Math.min(iw, ih * 16 / 9)), vidH = Math.round(vidW * 9 / 16);
    if (this.introIdx === undefined && live) this.introIdx = pickIntro();
    const clip = INTROS[this.introIdx ?? 0];
    const soundOn = st.sound !== false;
    const intro = {
      on: live && !reduceIntro && st.intro !== 'done', hideCtl: !!st.flying, yes: true,
      h: ih, w: vidW, vh: vidH, muted: !soundOn,
      go: (reduceIntro || st.go) ? 'go' : '',
      thumb: (reduceIntro || st.landed) ? '' : 'is-landing',
      wrapRef: this.introWrapRef, vidRef: this.introVidRef, thumbRef: this.thumbRef,
      src: clip.src, poster: clip.poster, dur: clip.dur,
      askCls: (!soundOn && st.askSound) ? 'is-ask' : '',
      soundOn: soundOn ? 'true' : 'false', soundLabel: soundOn ? 'Sound on' : (st.askSound ? 'Tap for sound' : 'Sound off'),
      soundPath: soundOn ? 'M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13' : 'M16 9l5 6M21 9l-5 6',
      sound: () => { const on = !soundOn; if (this.introVid) this.introVid.muted = !on; this.setState({ sound: on, askSound: false }); },
      skip: () => this.introFly(),
      replay: () => this.introReplay()
    };
    // ----- Views and the car-lift curtain (About) -----
    const curView = st.view || 'home';
    const view = { cls: {} };
    Object.keys(PAGES).forEach((k) => {
      view[k] = curView === k;
      view.cls[k] = st.vtEnter === k ? 'vt-enter' : (st.fade === k ? 'view-fade' : '');
    });
    view.product = ['pipelines', 'profiles', 'touchpoints', 'trafficgauge'].indexOf(curView) > -1 ? curView : null;
    const vt = { on: !!st.vt, cls: 'vt--' + (st.vtDir || 'up') + ' ' + (st.vt === 'out' ? 'is-out' : 'is-in'), style: 'left: ' + (st.vtLeft || 0) + 'px;', label: st.vtLabel || '' };
    return {
      view: view, vt: vt,
      intro: intro,
      nav: nav,
      rep: this.report(),
      act: act, go: go, crumb: names[active] || 'Home',
      setEl: this.setEl,
      texts: f(this.props.texts ?? 9508095, 100000),
      links: f(this.props.links ?? 181165, 10000),
      appts: f(this.props.appointments ?? 45317, 1000),
      cars: f(this.props.carsSold ?? 9754, 100),
      bar: { width: (p * 100).toFixed(1) + '%' }
    };
  }
}
