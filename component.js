/* Page logic: state, scroll-spy, counters, stepper, sample report and video modal. */
class Component extends DCLogic {
  componentDidMount() {
    this.p = 1;
    this.spy();
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;
    if (this.el && 'IntersectionObserver' in window) {
      this.io = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting && !this.running) this.count();
          else if (!en.isIntersecting && !this.running) this.setState({ p: 0 });
        });
      }, { threshold: 0.35 });
      this.io.observe(this.el);
    } else {
      this.count();
    }
  }
  componentWillUnmount() {
    if (this.io) this.io.disconnect();
    if (this.spyIo) this.spyIo.disconnect();
    clearTimeout(this.lockT);
    if (this.raf) cancelAnimationFrame(this.raf);
  }
  spy() {
    if (!('IntersectionObserver' in window) || !document.querySelectorAll) return;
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
  stepTo(i) {
    this.setState({ step: (i + 4) % 4 });
  }
  openVideo(k) {
    this.pick(k);
    this.setState({ modal: k });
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
      TPL.forEach((t, ti) => {
        if (rnd(c.id + t[0]) < 0.4) return;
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
    if (!this.setEl) this.setEl = (el) => { this.el = el; };
    const p = (this.state && typeof this.state.p === 'number') ? this.state.p : 1;
    // Rounded down so the "+" stays true; the count-up runs to the rounded figure.
    const floorTo = (n, step) => Math.floor(n / step) * step;
    const big = (n) => n >= 1e6 ? (n / 1e6).toFixed(1).replace(/\.0$/, '') + 'M' : n >= 1e4 ? Math.round(n / 1e3) + 'K' : Math.round(n).toLocaleString('en-US');
    const f = (target, step) => big(floorTo(target, step) * p) + '+';
    const active = (this.state && this.state.active) || 'home';
    const names = { home: 'Home', metrics: 'By the numbers', platform: 'Platform', pipelines: 'Pipelines', profiles: 'Profiles', touchpoints: 'TouchPoints', trafficgauge: 'TrafficGauge', how: 'How it works', winback: 'Re-engagement', portal: 'Client portal', contact: 'Contact', about: 'About' };
    const kids = ['pipelines', 'profiles', 'touchpoints', 'trafficgauge'];
    const act = {}, go = {};
    ['home','metrics','platform','pipelines','profiles','touchpoints','trafficgauge','how','winback','portal','contact','about'].forEach((id) => {
      act[id] = id === active ? 'is-active' : '';
      go[id] = () => this.pick(id);
    });
    if (kids.indexOf(active) > -1) act.platform = 'is-parent';
    const step = (this.state && typeof this.state.step === 'number') ? this.state.step : 0;
    const hw = { cls: {}, hid: {}, tab: {}, sel: {}, go: {} };
    [0, 1, 2, 3].forEach((i) => {
      const k = 's' + (i + 1);
      hw.cls[k] = i === step ? 'is-on' : '';
      hw.hid[k] = i === step ? 'false' : 'true';
      hw.tab[k] = i === step ? 'is-on' : (i < step ? 'is-done' : '');
      hw.sel[k] = i === step ? 'true' : 'false';
      hw.go[k] = () => this.stepTo(i);
    });
    hw.track = 'translateX(-' + (step * 100) + '%)';
    hw.num = '0' + (step + 1);
    hw.prev = () => this.stepTo(step - 1);
    hw.next = () => this.stepTo(step + 1);
    const VIDS = [
      { k: 'pipelines', t: 'Pipelines', src: 'assets/video/pipelines.mp4', d: 'Connects to your DMS and ingests your customer, vehicle, sales and service data.' },
      { k: 'profiles', t: 'Profiles', src: 'assets/video/profiles.mp4', d: 'Refines the data Pipelines ingests into audience segments built around your goals.' },
      { k: 'touchpoints', t: 'TouchPoints', src: 'assets/video/touchpoints.mp4', d: 'Reaches customers by text first, and email too, with AI and human agents handling every reply.' },
      { k: 'trafficgauge', t: 'TrafficGauge', src: 'assets/video/trafficgauge.mp4', d: 'The reporting stack that gauges how every executed campaign performed.' }
    ];
    const mk = this.state && this.state.modal;
    const vi = VIDS.findIndex((v) => v.k === mk);
    const cur = VIDS[vi] || VIDS[0];
    const pv = VIDS[(vi + 3) % 4], nx = VIDS[(vi + 1) % 4];
    if (!this.focusVm) this.focusVm = (el) => { if (el && el !== this.vmEl) { this.vmEl = el; el.focus(); } if (!el) this.vmEl = null; };
    const vm = {
      show: vi > -1, yes: true, focus: this.focusVm,
      title: cur.t, desc: cur.d, src: cur.src, step: 'Step ' + (vi + 1) + ' of 4 · 30-second overview',
      prevName: pv.t, nextName: nx.t,
      prev: () => this.openVideo(pv.k), next: () => this.openVideo(nx.k),
      close: () => this.setState({ modal: null }),
      keys: (e) => { if (e.key === 'Escape') this.setState({ modal: null }); },
      open: {}
    };
    VIDS.forEach((v) => { vm.open[v.k] = () => this.openVideo(v.k); });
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
    return {
      nav: nav,
      rep: this.report(),
      vm: vm,
      hw: hw,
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
