<script setup>
// Homepage. The markup below was converted from the original page template; the logic lives in ~/logic/home.js.
import { computed, onMounted, onBeforeUnmount, ref } from 'vue'
import { ScrollArea } from '@jleibowitz1205/ui-components'
import { Component, INTROS, isAboutPath } from '~/logic/home.js'

// This page also answers at /about, where it opens on the Leadership Team view. One page (same key) for both
// addresses, so moving between them plays the car-lift transition instead of reloading the page.
definePageMeta({ alias: ['/about'], key: 'home' })
const route = useRoute()
const router = useRouter()

const comp = new Component()
comp.router = router
if (isAboutPath(route.path)) comp.setState({ view: 'about', active: 'about' })
const isAbout = computed(() => comp.state.view === 'about')
const v = computed(() => comp.renderVals())
const mounted = computed(() => !!comp.state.mounted)

// Every box that can scroll is a Convergence UI ScrollArea, so its scrollbar is the branded one.
// The video dialog's focus hook needs the element, not the component; a stable function keeps Vue from re-running it each render.
const vmBoxRef = (c) => v.value.vm.focus(c ? c.$el : null)

// "Talk to our team" inquiry form (components/InquiryModal.vue)
const inquiry = ref(false)
function openInquiry() {
  comp.setState({ nav: false }) // close the mobile menu if it's open
  inquiry.value = true
}

// Search and social tags. SITE is the address Google should treat as the real one once the domain moves
// (www, matching what Google already has indexed for the current convergenceauto.com).
const SITE = 'https://www.convergenceauto.com'
useSeoMeta({
  title: () => isAbout.value ? 'Leadership Team | Convergence' : 'Convergence | Automotive direct messaging for dealerships',
  description: () => isAbout.value
    ? 'Meet the Convergence leadership team: dealership operators, data engineers and BDC leaders who bring sales and service customers back to the store.'
    : 'Convergence turns dealership DMS and CRM data into personal texts that bring sales and service customers back, answered by our BDC and booked into your CRM.',
  ogTitle: () => isAbout.value ? 'Leadership Team | Convergence' : 'Convergence | Automotive direct messaging',
  ogDescription: () => isAbout.value
    ? 'The people behind every Convergence program.'
    : "Your data is the fuel. We're the engine. Pipelines, Profiles, TouchPoints and TrafficGauge: one customer journey.",
  ogType: 'website',
  ogUrl: () => `${SITE}${isAbout.value ? '/about' : '/'}`,
  ogSiteName: 'Convergence',
  // Link-preview image (LinkedIn, texts, Slack...): the Convergence primary logo (purple mark beside the wordmark, wordmark in white) on black, 1200x630 (public/og-image.png)
  ogImage: `${SITE}/og-image.png`,
  ogImageWidth: 1200,
  ogImageHeight: 630,
  ogImageAlt: 'Convergence',
  twitterCard: 'summary_large_image',
  twitterImage: `${SITE}/og-image.png`,
})
// Structured data: tells Google who the company is (name, logo, address, phone, social profiles),
// which feeds the brand knowledge panel and rich results.
const ORG = {
  '@type': 'Organization',
  '@id': `${SITE}/#organization`,
  name: 'Convergence',
  alternateName: 'Convergence Auto',
  url: `${SITE}/`,
  logo: `${SITE}/icon-192.png`,
  description: 'Automotive direct messaging for dealerships and dealer groups: personal texts built from DMS and CRM data, answered by a dedicated BDC and booked into the CRM and service scheduler.',
  telephone: '+1-410-384-6518',
  address: {
    '@type': 'PostalAddress',
    streetAddress: '11350 McCormick Road, EP2 Suite 701',
    addressLocality: 'Hunt Valley',
    addressRegion: 'MD',
    postalCode: '21031',
    addressCountry: 'US',
  },
  contactPoint: [{
    '@type': 'ContactPoint',
    contactType: 'sales',
    telephone: '+1-410-384-6518',
    areaServed: 'US',
    availableLanguage: 'English',
    hoursAvailable: { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '09:00', closes: '17:00' },
  }],
  sameAs: ['https://www.linkedin.com/company/107691546', 'https://www.youtube.com/@ConvergenceAuto'],
}
useHead({
  link: [{ rel: 'canonical', href: () => `${SITE}${isAbout.value ? '/about' : '/'}` }],
  script: [{
    type: 'application/ld+json',
    innerHTML: JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': [ORG, { '@type': 'WebSite', '@id': `${SITE}/#website`, url: `${SITE}/`, name: 'Convergence', publisher: { '@id': `${SITE}/#organization` } }],
    }),
  }],
})

// Loading cover: before the page's scripts run, this tiny head script picks the visit's intro video (same rotation
// as pickIntro in logic/home.js) and shows that video's first frame on the cover instead of plain black. Visitors see
// the same thing, but the browser paints a real image right away, so the page counts as loaded sooner (Core Web Vitals).
const POSTERS = JSON.stringify(INTROS.map((c) => c.poster))
useHead({
  script: [{
    // Old links to /#about (before About had its own address) go to /about
    key: 'about-redirect',
    innerHTML: `if(location.hash==='#about'&&location.pathname==='/')location.replace('/about')`,
  }, {
    key: 'intro-cover',
    innerHTML: `(function(){try{if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;var P=${POSTERS},n=P.length,l=parseInt(localStorage.getItem('cv-intro'),10),i=isNaN(l)?Math.floor(Math.random()*n):(l+1)%n;localStorage.setItem('cv-intro',String(i));window.__cvIntro=i;document.documentElement.style.setProperty('--intro-poster','url('+P[i]+')')}catch(e){}})()`,
  }],
})

let anim = null
onMounted(async () => {
  comp.setState({ mounted: true })
  comp.componentDidMount()
  // Journey animation (Lottie), loaded only in the browser
  const el = document.getElementById('journey-lottie')
  if (!el) return
  const { default: lottie } = await import('lottie-web/build/player/lottie_light')
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  anim = lottie.loadAnimation({ container: el, renderer: 'svg', loop: !reduce, autoplay: !reduce, path: '/assets/convergence-journey-dark.json' })
  if (reduce) anim.addEventListener('DOMLoaded', () => anim.goToAndStop(395, true))
})
onBeforeUnmount(() => {
  comp.componentWillUnmount()
  anim?.destroy()
})
</script>

<template>
<div v-if="!mounted" class="intro-cover" aria-hidden="true"></div>
<div style="width: 100%; display: flex; flex-wrap: wrap; align-items: stretch; font-family: Inter, ui-sans-serif, system-ui, sans-serif; color: #f4f2ee; background: #000;">
<template v-if="v.intro.on">
<div class="intro" :ref="v.intro.wrapRef" role="dialog" aria-label="Convergence intro video" :style="`height: ${v.intro.h}px;`">
<video :ref="v.intro.vidRef" :src="v.intro.src" :poster="v.intro.poster" :autoplay="v.intro.yes" :muted="v.intro.muted" :playsinline="v.intro.yes" preload="auto" :style="`width: ${v.intro.w}px; height: ${v.intro.vh}px;`"></video>
<div :hidden="v.intro.hideCtl" style="position: absolute; right: 24px; bottom: 24px; display: flex; gap: 8px;">
<button type="button" :class="`intro-btn ${v.intro.askCls}`" @click="v.intro.sound" :aria-pressed="v.intro.soundOn"><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5L6 9H3v6h3l5 4V5z"/><path :d="v.intro.soundPath"/></svg>{{ v.intro.soundLabel }}</button>
<button type="button" class="intro-btn" @click="v.intro.skip">Skip intro<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg></button>
</div>
</div>
</template>
<div class="mbar" style="position: sticky; top: 0; z-index: 60; flex: 1 1 100%; align-items: center; gap: 8px; height: 60px; padding: 0 16px 0 8px; box-sizing: border-box; background: rgba(0,0,0,0.92); border-bottom: 1px solid #1c1a22; -webkit-backdrop-filter: blur(10px); backdrop-filter: blur(10px);">
<button type="button" class="mbar-btn" :ref="v.nav.btnRef" aria-label="Open menu" :aria-expanded="v.nav.exp" aria-controls="site-nav" @click="v.nav.toggle" style="flex: none; width: 44px; height: 44px; display: flex; align-items: center; justify-content: center; border: 0; border-radius: 8px; background: transparent; color: #f4f2ee; cursor: pointer;"><svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>
<a href="/#top" @click="v.go.home" style="display: flex; align-items: center; min-width: 0;"><img src="/assets/convergence-logo-white.png" alt="Convergence" style="height: 22px; width: auto; max-width: 100%;"></a>
<a class="btn-neon" href="https://app.fyxer.com/e/jim-daly-42f/30?scribe_click_id=7a0909ee-ab26-4c1a-be29-b2227b31884c" target="_blank" rel="noopener" style="margin-left: auto; flex: none; display: inline-flex; align-items: center; height: 38px; padding: 0 14px; border-radius: 8px; background: #80e55c; color: #000; font: 600 14px/20px Inter, sans-serif; text-decoration: none; white-space: nowrap;">Book a demo</a>
</div>
<aside id="site-nav" :class="`side ${v.nav.cls}`" aria-label="Site navigation" @keydown="v.nav.keys" style="flex: 1 1 256px; max-width: 100%; background: #000; color: #f4f2ee;">
<ScrollArea class="side-sticky" tone="nav" fade label="Site navigation" style="position: sticky; top: 0; display: flex; flex-direction: column; gap: var(--side-gap, 16px); padding: var(--side-pad, 16px) 12px; box-sizing: border-box;">
<div style="display: flex; align-items: center; gap: 8px;"><a href="/#top" @click="v.go.home" style="flex: 1; min-width: 0; display: flex; align-items: center; height: var(--side-logo, 40px); padding: 0 8px;"><img src="/assets/convergence-logo-white.png" alt="Convergence" style="height: 26px; width: auto; max-width: 100%; object-fit: contain; object-position: left;"></a><button type="button" class="side-x" :ref="v.nav.xRef" aria-label="Close menu" @click="v.nav.close" style="flex: none; width: 40px; height: 40px; align-items: center; justify-content: center; border: 0; border-radius: 8px; background: transparent; color: #f4f2ee; cursor: pointer;"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
<nav aria-label="Sections">
<ul style="list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 2px;">
<li><a :class="`side-item ${v.act.home}`" href="/#top" @click="v.go.home"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" style="flex: none;"><path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/></svg><span style="flex: 1; overflow: hidden; text-overflow: ellipsis;">Home</span></a></li>
<li><a :class="`side-item ${v.act.metrics}`" href="/#metrics" @click="v.go.metrics"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" style="flex: none;"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg><span style="flex: 1; overflow: hidden; text-overflow: ellipsis;">By the numbers</span></a></li>
<li><a :class="`side-item ${v.act.platform}`" href="/#platform" @click="v.go.platform"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" style="flex: none;"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg><span style="flex: 1; overflow: hidden; text-overflow: ellipsis;">Platform</span><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" style="transform: rotate(180deg);"><path d="M6 9l6 6 6-6"/></svg></a></li>
<li><ul class="side-sub" style="list-style: none; margin: 2px 0 4px; padding: 0 0 0 32px; display: flex; flex-direction: column; gap: 2px;">
<li><a :class="v.act.pipelines" href="/#platform" @click="v.vm.open.pipelines" style="display: flex; align-items: center; justify-content: space-between;">Pipelines<svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="currentColor" style="opacity: .7;"><path d="M8 5v14l11-7z"/></svg></a></li>
<li><a :class="v.act.profiles" href="/#platform" @click="v.vm.open.profiles" style="display: flex; align-items: center; justify-content: space-between;">Profiles<svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="currentColor" style="opacity: .7;"><path d="M8 5v14l11-7z"/></svg></a></li>
<li><a :class="v.act.touchpoints" href="/#platform" @click="v.vm.open.touchpoints" style="display: flex; align-items: center; justify-content: space-between;">TouchPoints<svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="currentColor" style="opacity: .7;"><path d="M8 5v14l11-7z"/></svg></a></li>
<li><a :class="v.act.trafficgauge" href="/#platform" @click="v.vm.open.trafficgauge" style="display: flex; align-items: center; justify-content: space-between;">TrafficGauge<svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="currentColor" style="opacity: .7;"><path d="M8 5v14l11-7z"/></svg></a></li>
</ul></li>
<li><a :class="`side-item ${v.act.how}`" href="/#how" @click="v.go.how"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" style="flex: none;"><circle cx="5" cy="6" r="2"/><circle cx="5" cy="18" r="2"/><path d="M5 8v8M10 6h10M10 12h10M10 18h10"/></svg><span style="flex: 1; overflow: hidden; text-overflow: ellipsis;">How it works</span></a></li>
<li><a :class="`side-item ${v.act.portal}`" href="/#portal" @click="v.go.portal"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" style="flex: none;"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M9 9v11"/></svg><span style="flex: 1; overflow: hidden; text-overflow: ellipsis;">Client portal</span></a></li>
<li style="padding: var(--side-lab, 16px) 12px 4px; font: 600 11px/16px 'Inter Tight', Inter, sans-serif; letter-spacing: 0.08em; text-transform: uppercase; color: #aca7b8;">Company</li>
<li><a class="side-item" href="/#contact" @click.prevent="openInquiry" aria-haspopup="dialog"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" style="flex: none;"><path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4 20-7z"/></svg><span style="flex: 1; overflow: hidden; text-overflow: ellipsis;">Talk to our team</span></a></li>
<li><a :class="`side-item ${v.act.contact}`" href="/#contact" @click="v.go.contact"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" style="flex: none;"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg><span style="flex: 1; overflow: hidden; text-overflow: ellipsis;">Contact</span></a></li>
<li><a :class="`side-item ${v.act.about}`" href="/about" @click="v.go.about"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" style="flex: none;"><path d="M4 21V5l8-2v18M12 8h8v13M4 21h16"/><path d="M8 8v.01M8 12v.01M8 16v.01M16 12v.01M16 16v.01"/></svg><span style="flex: 1; overflow: hidden; text-overflow: ellipsis;">About</span></a></li>
<li><a class="side-item" href="https://portal.convergenceauto.com" target="_blank" rel="noopener"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" style="flex: none;"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><path d="M10 17l5-5-5-5M15 12H3"/></svg><span style="flex: 1;">Portal log in</span></a></li>
</ul>
</nav>
<div class="side-foot" style="display: flex; flex-direction: column; gap: 8px; padding-top: var(--side-ft, 12px); border-top: 1px solid #1c1a22;">
<a class="btn-neon" href="https://app.fyxer.com/e/jim-daly-42f/30?scribe_click_id=7a0909ee-ab26-4c1a-be29-b2227b31884c" target="_blank" rel="noopener" style="display: flex; align-items: center; justify-content: center; height: var(--side-btn, 44px); border-radius: 8px; background: #80e55c; color: #000; font: 600 14px/20px Inter, sans-serif; text-decoration: none;">Book a demo</a>
<span style="padding: 4px 12px 0; font-size: 12px; line-height: 16px; color: #aca7b8;">(410) 384-6518 · Mon–Fri 9–5 ET</span>
</div>
</ScrollArea>
</aside>
<button type="button" :class="`nav-scrim ${v.nav.cls}`" aria-label="Close menu" tabIndex="-1" @click="v.nav.close" style="position: fixed; inset: 0; z-index: 65; border: 0; background: rgba(0,0,0,0.6); cursor: pointer;"></button>
<main style="flex: 999 1 560px; min-width: 0;">

<!-- Home view: every section. "About" swaps it for the Leadership Team view below (curtain transition, logic/home.js). -->
<div v-show="v.view.home" :class="`view ${v.view.homeCls}`">
<section id="top" data-spy="home" style="background: #000; color: #f4f2ee; padding: 72px 0 96px;">
<div class="wrap" style="display: flex; flex-wrap: wrap; align-items: center; gap: 64px;">
<div style="flex: 1 1 480px; min-width: 0; display: flex; flex-direction: column; gap: 24px;">
<span style="align-self: flex-start; display: inline-flex; align-items: center; gap: 8px; height: 28px; padding: 0 12px; border-radius: 9999px; background: #1c1a22; color: #80e55c; font: 600 12px/16px 'Inter Tight', Inter, sans-serif; letter-spacing: 0.08em; text-transform: uppercase;"><span style="width: 6px; height: 6px; border-radius: 50%; background: #80e55c;"></span>Automotive direct messaging</span>
<h1 style="margin: 0; font-family: Rubik, sans-serif; font-weight: 600; font-size: clamp(44px, 6vw, 72px); line-height: 1.04; letter-spacing: -0.02em;">Your data is the fuel. <span style="color: #9466f0;">We're the engine.</span></h1>
<p style="margin: 0; font-size: 19px; line-height: 30px; color: #aca7b8; max-width: 560px;">Convergence turns your DMS and CRM data into personal texts and emails that bring sales and service customers back — answered by our own BDC and booked straight into your CRM and service scheduler.</p>
<div style="display: flex; flex-wrap: wrap; gap: 12px; padding-top: 8px;">
<a class="btn-neon" href="https://app.fyxer.com/e/jim-daly-42f/30?scribe_click_id=7a0909ee-ab26-4c1a-be29-b2227b31884c" target="_blank" rel="noopener" style="display: inline-flex; align-items: center; gap: 8px; height: 52px; padding: 0 28px; border-radius: 8px; background: #80e55c; color: #000; font-weight: 600; font-size: 16px; text-decoration: none;">Book a demo<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>
<a class="btn-ghost" href="/#how" style="display: inline-flex; align-items: center; height: 52px; padding: 0 24px; border-radius: 8px; border: 1px solid #6f697e; color: #f4f2ee; font-weight: 500; font-size: 16px; text-decoration: none;">See how it works</a>
</div>
<ul style="margin: 8px 0 0; padding: 0; list-style: none; display: flex; flex-wrap: wrap; gap: 12px 28px; font-size: 15px; color: #f4f2ee;">
<li style="display: flex; align-items: center; gap: 8px;"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#80e55c" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5L20 7"/></svg>Turnkey — we run it for you</li>
<li style="display: flex; align-items: center; gap: 8px;"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#80e55c" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5L20 7"/></svg>Right message, right time</li>
<li style="display: flex; align-items: center; gap: 8px;"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#80e55c" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5L20 7"/></svg>Less defection, more retention</li>
</ul>
</div>

<div style="flex: 1 1 420px; min-width: 0; display: flex; justify-content: center; position: relative; padding: 24px 0;">
<div :class="`phone ${v.intro.go}`" style="width: 320px; max-width: 100%; background: #16141c; border: 1px solid #2b2836; border-radius: 36px; padding: 20px 16px 24px; box-sizing: border-box; box-shadow: 0 16px 40px rgba(0,0,0,0.6);">
<div style="display: flex; align-items: center; gap: 10px; padding: 4px 4px 16px; border-bottom: 1px solid #2b2836;">
<span style="width: 36px; height: 36px; border-radius: 50%; background: #5e10bc; display: flex; align-items: center; justify-content: center; color: #fff; font: 600 14px/1 Rubik, sans-serif;">PT</span>
<span style="display: flex; flex-direction: column;"><span style="font-weight: 600; font-size: 14px; color: #f4f2ee;">Pine Tree Toyota Service</span><span style="font-size: 12px; color: #8e889c;">Text message</span></span>
</div>
<div class="thread" role="log" aria-label="Example text conversation" style="margin-top: 6px; height: 340px; overflow: hidden; display: flex; flex-direction: column; justify-content: flex-end; font-size: 14px; line-height: 20px;">
<div class="m c0" style="display: flex; flex-direction: column;"><button type="button" :class="`vmsg ${v.intro.thumb}`" :ref="v.intro.thumbRef" @click="v.intro.replay" aria-label="Video message from Pine Tree Toyota. Play it again" style="align-self: flex-start; position: relative; width: 210px; aspect-ratio: 16 / 9; padding: 0; border: 0; border-radius: 14px 14px 14px 4px; overflow: hidden; background: #000; cursor: pointer;"><img :src="v.intro.poster" alt="" style="position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover;"><span aria-hidden="true" style="position: absolute; left: 50%; top: 50%; width: 40px; height: 40px; margin: -20px 0 0 -20px; border-radius: 50%; background: rgba(244,242,238,0.92); display: flex; align-items: center; justify-content: center;"><svg width="16" height="16" viewBox="0 0 24 24" fill="#5e10bc"><path d="M8 5v14l11-7z"/></svg></span><span aria-hidden="true" style="position: absolute; left: 8px; bottom: 8px; padding: 1px 6px; border-radius: 4px; background: rgba(0,0,0,0.65); color: #f4f2ee; font-size: 11px; line-height: 16px; font-weight: 600;">{{ v.intro.dur }}</span></button></div>
<div class="m c1" style="display: flex; flex-direction: column;"><div style="margin: 0; align-self: flex-start; max-width: 85%; background: #2b2836; color: #f4f2ee; padding: 10px 14px; border-radius: 16px 16px 16px 4px; display: flex; flex-direction: column; gap: 8px;"><span>Hi Maria — your RAV4 is right around 30,000 miles. Grab a service time here:</span><span style="display: flex; flex-direction: column; padding: 8px 10px; border-radius: 10px; background: #1c1a22; border-left: 3px solid #80e55c;"><span style="font-size: 11px; line-height: 16px; color: #8e889c;">pinetreetoyota.com</span><span style="font-size: 13px; line-height: 18px; font-weight: 600; color: #d4c9f4; text-decoration: underline; text-underline-offset: 2px;">Book your 30K service</span></span></div></div>
<div class="m c2" style="display: flex; flex-direction: column;"><span style="align-self: center; display: inline-flex; align-items: center; gap: 6px; padding: 4px 10px; border-radius: 999px; background: #1c1a22; color: #d4c9f4; font-size: 12px; line-height: 16px;"><svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17L17 7M9 7h8v8"/></svg>Maria opened the booking link</span></div>
<div class="m c3" style="display: flex; flex-direction: column;"><div style="align-self: stretch; display: flex; align-items: center; gap: 10px; padding: 10px 12px; border-radius: 12px; background: #1c1a22; border: 1px solid #2b2836;"><span style="flex: none; width: 32px; height: 32px; border-radius: 8px; background: #5e10bc; color: #fff; display: flex; align-items: center; justify-content: center;"><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg></span><span style="flex: 1; min-width: 0; display: flex; flex-direction: column;"><span style="font-size: 11px; line-height: 16px; letter-spacing: 0.04em; text-transform: uppercase; color: #aca7b8;">Service appointment</span><span style="font-size: 14px; line-height: 20px; font-weight: 600; color: #f4f2ee;">Thursday · 9:00 AM</span><span style="font-size: 12px; line-height: 16px; color: #8e889c;">RAV4 · 30K service</span></span><span style="flex: none; align-self: flex-start; padding: 2px 8px; border-radius: 999px; background: #18290f; color: #80e55c; font-size: 11px; line-height: 16px; font-weight: 600;">Booked</span></div></div>
<div class="m c4" style="display: flex; flex-direction: column;"><p style="margin: 0; align-self: flex-start; max-width: 85%; background: #2b2836; color: #f4f2ee; padding: 10px 14px; border-radius: 16px 16px 16px 4px;">You're all set for Thursday at 9:00. See you then!</p></div>
<div class="m c5" style="display: flex; flex-direction: column;"><span style="align-self: center; display: inline-flex; align-items: center; gap: 6px; padding: 4px 10px; border-radius: 999px; background: #1c1a22; color: #8e889c; font-size: 12px; line-height: 16px;">Later that day</span></div>
<div class="m c6" style="display: flex; flex-direction: column;"><p style="margin: 0; align-self: flex-end; max-width: 78%; background: #5e10bc; color: #fff; padding: 10px 14px; border-radius: 16px 16px 4px 16px;">Something came up Thursday. Can we move it?</p></div>
<div class="m tdots c7" style="display: flex; flex-direction: column;"><span aria-hidden="true" style="align-self: flex-start; display: inline-flex; gap: 4px; background: #2b2836; padding: 13px 14px; border-radius: 16px 16px 16px 4px;"><span class="dot" style="width: 6px; height: 6px; border-radius: 50%; background: #aca7b8;"></span><span class="dot" style="width: 6px; height: 6px; border-radius: 50%; background: #aca7b8;"></span><span class="dot" style="width: 6px; height: 6px; border-radius: 50%; background: #aca7b8;"></span></span></div>
<div class="m c8" style="display: flex; flex-direction: column;"><p style="margin: 0; align-self: flex-start; max-width: 85%; background: #2b2836; color: #f4f2ee; padding: 10px 14px; border-radius: 16px 16px 16px 4px;">No problem! Friday at 8:30 or 11:00. Which works best?</p></div>
<div class="m c9" style="display: flex; flex-direction: column;"><p style="margin: 0; align-self: flex-end; max-width: 78%; background: #5e10bc; color: #fff; padding: 10px 14px; border-radius: 16px 16px 4px 16px;">8:30 please</p></div>
<div class="m tdots c10" style="display: flex; flex-direction: column;"><span aria-hidden="true" style="align-self: flex-start; display: inline-flex; gap: 4px; background: #2b2836; padding: 13px 14px; border-radius: 16px 16px 16px 4px;"><span class="dot" style="width: 6px; height: 6px; border-radius: 50%; background: #aca7b8;"></span><span class="dot" style="width: 6px; height: 6px; border-radius: 50%; background: #aca7b8;"></span><span class="dot" style="width: 6px; height: 6px; border-radius: 50%; background: #aca7b8;"></span></span></div>
<div class="m c11" style="display: flex; flex-direction: column;"><p style="margin: 0; align-self: flex-start; max-width: 85%; background: #2b2836; color: #f4f2ee; padding: 10px 14px; border-radius: 16px 16px 16px 4px;">Done. You're moved to Friday at 8:30.</p></div>
<div class="m c12" style="display: flex; flex-direction: column;"><div style="align-self: stretch; display: flex; align-items: center; gap: 10px; padding: 10px 12px; border-radius: 12px; background: #1c1a22; border: 1px solid #2b2836;"><span style="flex: none; width: 32px; height: 32px; border-radius: 8px; background: #5e10bc; color: #fff; display: flex; align-items: center; justify-content: center;"><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg></span><span style="flex: 1; min-width: 0; display: flex; flex-direction: column;"><span style="font-size: 11px; line-height: 16px; letter-spacing: 0.04em; text-transform: uppercase; color: #aca7b8;">Rescheduled</span><span style="font-size: 12px; line-height: 16px; color: #6f697e; text-decoration: line-through;">Thursday · 9:00 AM</span><span style="font-size: 14px; line-height: 20px; font-weight: 600; color: #f4f2ee;">Friday · 8:30 AM</span><span style="font-size: 12px; line-height: 16px; color: #8e889c;">RAV4 · 30K service</span></span><span style="flex: none; align-self: flex-start; padding: 2px 8px; border-radius: 999px; background: #2a2710; color: #f7e74b; font-size: 11px; line-height: 16px; font-weight: 600;">Moved</span></div></div>
</div>
<div class="chip" style="margin-top: 16px; display: flex; align-items: center; gap: 8px; padding: 10px 12px; border-radius: 12px; background: #18290f; color: #80e55c; font-size: 13px; font-weight: 600;"><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M9 15l2 2 4-4"/></svg>Rescheduled in the service scheduler</div>
</div>
</div>
</div>
</section>

<section id="metrics" data-spy="metrics" :ref="v.setEl" aria-labelledby="metrics-h" style="background: #000; color: #f4f2ee; border-top: 1px solid #1c1a22; padding: 80px 0;">
<div class="wrap" style="display: flex; flex-direction: column; gap: 40px;">
<div style="display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 16px 32px;">
<div style="display: flex; flex-direction: column; gap: 10px; max-width: 640px;">
<span style="font: 600 12px/16px 'Inter Tight', Inter, sans-serif; letter-spacing: 0.08em; text-transform: uppercase; color: #80e55c;">By the numbers</span>
<h2 id="metrics-h" style="margin: 0; font: 600 44px/52px Rubik, sans-serif; letter-spacing: -0.01em;">Metrics worth mentioning</h2>
<p style="margin: 0; font-size: 18px; line-height: 28px; color: #aca7b8;">Running totals across every dealership we work with.</p>
</div>
</div>
<div class="stat-grid" style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 20px;">
<article class="stat" style="background: #16141c; border: 1px solid #2b2836; border-radius: 12px; padding: 24px; display: flex; flex-direction: column; gap: 14px; min-width: 0;">
<span style="width: 44px; height: 44px; border-radius: 12px; background: #5e10bc; display: flex; align-items: center; justify-content: center;"><svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/><path d="M8.5 11h7M8.5 14h4"/></svg></span>
<span class="stat-num" style="font: 600 36px/40px Rubik, sans-serif; letter-spacing: -0.01em; font-variant-numeric: tabular-nums; color: #f4f2ee; white-space: nowrap;">{{ v.texts }}</span>
<span style="font-size: 15px; line-height: 22px; color: #aca7b8;">Text messages exchanged</span>
<span aria-hidden="true" style="height: 4px; border-radius: 9999px; background: #2b2836; overflow: hidden;"><span :style="`display: block; height: 100%; background: #9466f0; border-radius: 9999px; width: ${v.bar.width};`"></span></span>
</article>
<article class="stat" style="background: #16141c; border: 1px solid #2b2836; border-radius: 12px; padding: 24px; display: flex; flex-direction: column; gap: 14px; min-width: 0;">
<span style="width: 44px; height: 44px; border-radius: 12px; background: #d4c9f4; display: flex; align-items: center; justify-content: center;"><svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M9 9l11 4-4.5 1.5L14 19z"/><path d="M5 3v3M3 5h3M5.5 9.5l-2 2M9.5 5.5l2-2"/></svg></span>
<span class="stat-num" style="font: 600 36px/40px Rubik, sans-serif; letter-spacing: -0.01em; font-variant-numeric: tabular-nums; color: #f4f2ee; white-space: nowrap;">{{ v.links }}</span>
<span style="font-size: 15px; line-height: 22px; color: #aca7b8;">Links clicked</span>
<span aria-hidden="true" style="height: 4px; border-radius: 9999px; background: #2b2836; overflow: hidden;"><span :style="`display: block; height: 100%; background: #d4c9f4; border-radius: 9999px; width: ${v.bar.width};`"></span></span>
</article>
<article class="stat" style="background: #16141c; border: 1px solid #2b2836; border-radius: 12px; padding: 24px; display: flex; flex-direction: column; gap: 14px; min-width: 0;">
<span style="width: 44px; height: 44px; border-radius: 12px; background: #80e55c; display: flex; align-items: center; justify-content: center;"><svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M9 15l2 2 4-4"/></svg></span>
<span class="stat-num" style="font: 600 36px/40px Rubik, sans-serif; letter-spacing: -0.01em; font-variant-numeric: tabular-nums; color: #f4f2ee; white-space: nowrap;">{{ v.appts }}</span>
<span style="font-size: 15px; line-height: 22px; color: #aca7b8;">Appointments set</span>
<span aria-hidden="true" style="height: 4px; border-radius: 9999px; background: #2b2836; overflow: hidden;"><span :style="`display: block; height: 100%; background: #80e55c; border-radius: 9999px; width: ${v.bar.width};`"></span></span>
</article>
<article class="stat" style="background: #16141c; border: 1px solid #2b2836; border-radius: 12px; padding: 24px; display: flex; flex-direction: column; gap: 14px; min-width: 0;">
<span style="width: 44px; height: 44px; border-radius: 12px; background: #f7e74b; display: flex; align-items: center; justify-content: center;"><svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M5 17h14v-5l-2-5H7l-2 5z"/><path d="M5 12h14"/><circle cx="8" cy="17" r="2"/><circle cx="16" cy="17" r="2"/></svg></span>
<span class="stat-num" style="font: 600 36px/40px Rubik, sans-serif; letter-spacing: -0.01em; font-variant-numeric: tabular-nums; color: #f4f2ee; white-space: nowrap;">{{ v.cars }}</span>
<span style="font-size: 15px; line-height: 22px; color: #aca7b8;">Cars sold</span>
<span aria-hidden="true" style="height: 4px; border-radius: 9999px; background: #2b2836; overflow: hidden;"><span :style="`display: block; height: 100%; background: #f7e74b; border-radius: 9999px; width: ${v.bar.width};`"></span></span>
</article>
</div>
</div>
</section>

<section id="platform" data-spy="platform" aria-labelledby="platform-h" style="background: #000; color: #f4f2ee; border-top: 1px solid #1c1a22; padding: 96px 0;">
<div class="wrap" style="display: flex; flex-direction: column; gap: 48px;">
<div style="display: flex; flex-direction: column; gap: 12px; max-width: 720px;">
<span style="font: 600 12px/16px 'Inter Tight', Inter, sans-serif; letter-spacing: 0.08em; text-transform: uppercase; color: #80e55c;">The platform</span>
<h2 id="platform-h" style="margin: 0; font: 600 44px/52px Rubik, sans-serif; letter-spacing: -0.01em;">Four products. One customer journey.</h2>
<p style="margin: 0; font-size: 18px; line-height: 28px; color: #aca7b8;">From the data you already own to the appointment on the books — each piece hands off to the next.</p>
</div>
<figure style="position: relative; margin: 0;">
<div id="journey-lottie" data-keep="1" role="img" aria-label="Animation of the Convergence journey: customer data flows from your DMS into Pipelines, is refined into segments in Profiles, reaches customers by text and email in TouchPoints and turns into replies, link clicks, inbound calls and sales and service appointments, and is measured in TrafficGauge." style="width: 100%; aspect-ratio: 1200 / 420;"></div>
<button type="button" class="spot" aria-label="Learn more about Pipelines: play a 30-second video" @click="v.vm.open.pipelines" style="position: absolute; left: 12.92%; top: 42%; width: 17.5%; height: 52%; border: 0; border-radius: 16px; background: transparent; cursor: pointer;"></button><button type="button" class="spot" aria-label="Learn more about Profiles: play a 30-second video" @click="v.vm.open.profiles" style="position: absolute; left: 34.58%; top: 42%; width: 17.5%; height: 52%; border: 0; border-radius: 16px; background: transparent; cursor: pointer;"></button><button type="button" class="spot" aria-label="Learn more about TouchPoints: play a 30-second video" @click="v.vm.open.touchpoints" style="position: absolute; left: 56.25%; top: 42%; width: 17.5%; height: 52%; border: 0; border-radius: 16px; background: transparent; cursor: pointer;"></button><button type="button" class="spot" aria-label="Learn more about TrafficGauge: play a 30-second video" @click="v.vm.open.trafficgauge" style="position: absolute; left: 77.92%; top: 42%; width: 17.5%; height: 52%; border: 0; border-radius: 16px; background: transparent; cursor: pointer;"></button>
</figure>
<div class="prod-btns" role="group" aria-label="Watch a 30-second product overview" style="gap: 10px;"><button type="button" class="prod-btn" @click="v.vm.open.pipelines" aria-label="Play the 30-second Pipelines overview"><span aria-hidden="true" style="flex: none; width: 28px; height: 28px; border-radius: 50%; background: #5e10bc; display: flex; align-items: center; justify-content: center;"><svg width="12" height="12" viewBox="0 0 24 24" fill="#fff"><path d="M8 5v14l11-7z"/></svg></span><span style="min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">Pipelines</span></button><button type="button" class="prod-btn" @click="v.vm.open.profiles" aria-label="Play the 30-second Profiles overview"><span aria-hidden="true" style="flex: none; width: 28px; height: 28px; border-radius: 50%; background: #5e10bc; display: flex; align-items: center; justify-content: center;"><svg width="12" height="12" viewBox="0 0 24 24" fill="#fff"><path d="M8 5v14l11-7z"/></svg></span><span style="min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">Profiles</span></button><button type="button" class="prod-btn" @click="v.vm.open.touchpoints" aria-label="Play the 30-second TouchPoints overview"><span aria-hidden="true" style="flex: none; width: 28px; height: 28px; border-radius: 50%; background: #5e10bc; display: flex; align-items: center; justify-content: center;"><svg width="12" height="12" viewBox="0 0 24 24" fill="#fff"><path d="M8 5v14l11-7z"/></svg></span><span style="min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">TouchPoints</span></button><button type="button" class="prod-btn" @click="v.vm.open.trafficgauge" aria-label="Play the 30-second TrafficGauge overview"><span aria-hidden="true" style="flex: none; width: 28px; height: 28px; border-radius: 50%; background: #5e10bc; display: flex; align-items: center; justify-content: center;"><svg width="12" height="12" viewBox="0 0 24 24" fill="#fff"><path d="M8 5v14l11-7z"/></svg></span><span style="min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">TrafficGauge</span></button></div>
</div>
</section>

<HowItWorks @inquire="openInquiry" />

<section id="portal" data-spy="portal" aria-labelledby="portal-h" data-nosnippet style="background: #000; color: #f4f2ee; border-top: 1px solid #1c1a22; padding: 96px 0;">
<div class="wrap" style="display: flex; flex-wrap: wrap; align-items: flex-start; gap: 40px;">
<div style="flex: 1 1 0; min-width: 240px; display: flex; flex-direction: column; gap: 16px;">
<span style="font: 600 12px/16px 'Inter Tight', Inter, sans-serif; letter-spacing: 0.08em; text-transform: uppercase; color: #80e55c;">Client portal</span>
<h2 id="portal-h" style="margin: 0; font: 600 36px/44px Rubik, sans-serif; letter-spacing: -0.01em;">Track performance. Measure ROI.</h2>
<p style="margin: 0; font-size: 17px; line-height: 27px; color: #aca7b8;">Every rooftop sees its own program, and dealer groups see them all side by side.</p>
<p style="margin: 0; font-size: 15px; line-height: 23px; color: #8e889c;">Try it: switch dealerships, change the date range or filter by campaign type.</p>
<a class="btn-ghost" href="https://portal.convergenceauto.com" target="_blank" rel="noopener" style="align-self: flex-start; margin-top: 8px; display: inline-flex; align-items: center; height: 48px; padding: 0 24px; border-radius: 8px; border: 1px solid #6f697e; color: #f4f2ee; font-weight: 500; text-decoration: none;">Portal log in</a>
</div>
<div role="region" aria-label="Sample TrafficGauge report" style="flex: 3 1 0; min-width: min(100%, 560px); background: #16141c; border: 1px solid #2b2836; border-radius: 16px; overflow: hidden;">
<div class="rp-bar-top" style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px 20px; padding: 16px 20px; border-bottom: 1px solid #2b2836;">
<label style="display: flex; align-items: center; gap: 10px; font-size: 13px; color: #aca7b8;">Client
<span style="position: relative; display: inline-flex;"><select class="rp-select" @change="v.rep.onClient" :value="v.rep.client" aria-label="Choose client">
<option value="all">All clients</option>
<optgroup label="Apex Auto Group"><option value="g:Apex Auto Group">All Apex Auto Group</option><option value="lt">Lakeview Toyota</option><option value="lh">Lakeview Honda</option><option value="sf">Summit Ford</option></optgroup>
<optgroup label="Bayline Motors"><option value="g:Bayline Motors">All Bayline Motors</option><option value="hk">Harbor Kia</option><option value="hh">Harbor Hyundai</option></optgroup>
<optgroup label="Independent"><option value="pt">Pine Tree Toyota</option></optgroup>
</select><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#aca7b8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="position: absolute; right: 10px; top: 10px; pointer-events: none;"><path d="M6 9l6 6 6-6"/></svg></span></label>
<div role="group" aria-label="Date range" style="display: inline-flex; padding: 3px; border-radius: 8px; background: #000; border: 1px solid #2b2836;"><button type="button" :class="`rp-seg ${v.rep.rangeCls.r6}`" :aria-pressed="v.rep.rangeSel.r6" @click="v.rep.setRange.r6">6 months</button><button type="button" :class="`rp-seg ${v.rep.rangeCls.r12}`" :aria-pressed="v.rep.rangeSel.r12" @click="v.rep.setRange.r12">12 months</button><button type="button" :class="`rp-seg ${v.rep.rangeCls.r24}`" :aria-pressed="v.rep.rangeSel.r24" @click="v.rep.setRange.r24">24 months</button></div>
<div role="group" aria-label="Campaign type" style="display: flex; flex-wrap: wrap; gap: 8px;"><button type="button" :class="`rp-chip ${v.rep.typeCls.all}`" :aria-pressed="v.rep.typeSel.all" @click="v.rep.setType.all">All types</button><button type="button" :class="`rp-chip ${v.rep.typeCls.service}`" :aria-pressed="v.rep.typeSel.service" @click="v.rep.setType.service">Service</button><button type="button" :class="`rp-chip ${v.rep.typeCls.sales}`" :aria-pressed="v.rep.typeSel.sales" @click="v.rep.setType.sales">Sales</button><button type="button" :class="`rp-chip ${v.rep.typeCls.equity}`" :aria-pressed="v.rep.typeSel.equity" @click="v.rep.setType.equity">Equity</button></div>
<span style="margin-left: auto; display: inline-flex; align-items: center; height: 24px; padding: 0 10px; border-radius: 9999px; background: #2a2610; color: #f7e74b; font: 600 11px/16px 'Inter Tight', Inter, sans-serif; letter-spacing: 0.08em; text-transform: uppercase;">Sample data</span>
</div>

<div class="rp-body" style="padding: 20px; display: flex; flex-direction: column; gap: 20px;">
<div style="display: flex; flex-wrap: wrap; gap: 12px;">
<div style="flex: 1 1 340px; min-width: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px;">
<div style="background: #1f1c28; border: 1px solid #2b2836; border-radius: 12px; padding: 16px; display: flex; flex-direction: column; gap: 6px; min-width: 0;">
<span style="font: 600 11px/16px 'Inter Tight', Inter, sans-serif; letter-spacing: 0.08em; text-transform: uppercase; color: #aca7b8;">Messages sent</span>
<span style="font: 600 30px/36px Rubik, sans-serif; font-variant-numeric: tabular-nums; color: #fff;">{{ v.rep.kpi.sent.v }}</span>
<span style="font-size: 12px; line-height: 16px; color: #aca7b8;"><span :style="`color: ${v.rep.kpi.sent.c}; font-weight: 600;`">{{ v.rep.kpi.sent.d }}</span> vs prior period</span>
</div><div style="background: #1f1c28; border: 1px solid #2b2836; border-radius: 12px; padding: 16px; display: flex; flex-direction: column; gap: 6px; min-width: 0;">
<span style="font: 600 11px/16px 'Inter Tight', Inter, sans-serif; letter-spacing: 0.08em; text-transform: uppercase; color: #aca7b8;">Reply rate</span>
<span style="font: 600 30px/36px Rubik, sans-serif; font-variant-numeric: tabular-nums; color: #fff;">{{ v.rep.kpi.rate.v }}</span>
<span style="font-size: 12px; line-height: 16px; color: #aca7b8;"><span :style="`color: ${v.rep.kpi.rate.c}; font-weight: 600;`">{{ v.rep.kpi.rate.d }}</span> vs prior period</span>
</div><div style="background: #5e10bc; border: 1px solid #5e10bc; border-radius: 12px; padding: 16px; display: flex; flex-direction: column; gap: 6px; min-width: 0;">
<span style="font: 600 11px/16px 'Inter Tight', Inter, sans-serif; letter-spacing: 0.08em; text-transform: uppercase; color: #d4c9f4;">Appointments</span>
<span style="font: 600 30px/36px Rubik, sans-serif; font-variant-numeric: tabular-nums; color: #fff;">{{ v.rep.kpi.appts.v }}</span>
<span style="font-size: 12px; line-height: 16px; color: #f4f2ee;"><span style="color: #ffffff; font-weight: 600;">{{ v.rep.kpi.appts.d }}</span> vs prior period</span>
</div><div style="background: #1f1c28; border: 1px solid #2b2836; border-radius: 12px; padding: 16px; display: flex; flex-direction: column; gap: 6px; min-width: 0;">
<span style="font: 600 11px/16px 'Inter Tight', Inter, sans-serif; letter-spacing: 0.08em; text-transform: uppercase; color: #aca7b8;">Cars sold</span>
<span style="font: 600 30px/36px Rubik, sans-serif; font-variant-numeric: tabular-nums; color: #fff;">{{ v.rep.kpi.sold.v }}</span>
<span style="font-size: 12px; line-height: 16px; color: #aca7b8;"><span :style="`color: ${v.rep.kpi.sold.c}; font-weight: 600;`">{{ v.rep.kpi.sold.d }}</span> vs prior period</span>
</div>
</div>
<div style="flex: 1 1 280px; min-width: 0; background: #1f1c28; border-radius: 12px; padding: 16px 18px; display: flex; flex-direction: column; gap: 16px;">
<span style="font: 500 16px/24px Rubik, sans-serif;">Appointments by campaign type</span>
<div role="img" :aria-label="v.rep.mixLabel" style="display: flex; height: 14px; border-radius: 9999px; overflow: hidden; background: #2b2836;"><template v-for="(t, $index) in v.rep.mix" :key="$index"><span :style="`width: ${t.w}; background: ${t.c};`"></span></template></div>
<div style="display: flex; flex-direction: column; gap: 12px;"><template v-for="(t, $index) in v.rep.mix" :key="$index">
<div style="display: flex; align-items: center; gap: 10px; font-size: 14px;"><span :style="`width: 10px; height: 10px; border-radius: 3px; background: ${t.c};`"></span><span style="flex: 1; color: #f4f2ee;">{{ t.name }}</span><span style="font-variant-numeric: tabular-nums; color: #f4f2ee; font-weight: 600;">{{ t.v }}</span><span style="width: 44px; text-align: right; font-variant-numeric: tabular-nums; color: #8e889c;">{{ t.p }}</span></div>
</template></div>
</div>
</div>

<div style="display: flex; flex-wrap: wrap; gap: 20px;">
<div style="flex: 1 1 260px; min-width: 0; background: #1f1c28; border-radius: 12px; padding: 16px 18px; display: flex; flex-direction: column; gap: 14px;">
<div style="display: flex; justify-content: space-between; align-items: baseline; gap: 12px;"><span style="font: 500 16px/24px Rubik, sans-serif;">Appointments over time</span><span style="font-size: 12px; color: #8e889c;">{{ v.rep.bucketLabel }}</span></div>
<div style="display: flex; gap: 10px;">
<div aria-hidden="true" style="display: flex; flex-direction: column; justify-content: space-between; height: 180px; font-size: 11px; color: #8e889c; text-align: right; min-width: 28px; font-variant-numeric: tabular-nums;"><span>{{ v.rep.axisMax }}</span><span>{{ v.rep.axisMid }}</span><span>0</span></div>
<div style="flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 6px; padding-right: 22px;">
<div role="img" :aria-label="v.rep.chartLabel" style="position: relative; height: 180px; border-bottom: 1px solid #2b2836; background: repeating-linear-gradient(to top, transparent 0, transparent 89px, #24212e 89px, #24212e 90px);">
<svg aria-hidden="true" viewBox="0 0 1000 180" preserveAspectRatio="none" style="position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible;">
<path :d="v.rep.line.area" fill="#9466f0" fill-opacity="0.14"></path>
<path :d="v.rep.line.d" fill="none" stroke="#9466f0" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"></path>
</svg>
<template v-for="(b, $index) in v.rep.pts" :key="$index">
<span class="rp-pt" :style="`left: ${b.x}; bottom: ${b.y}; background: ${b.c};`"><span class="rp-tip">{{ b.l }} · {{ b.v }}</span></span>
</template>
</div>
<div aria-hidden="true" style="position: relative; height: 16px; font-size: 11px; color: #8e889c; font-variant-numeric: tabular-nums;"><template v-for="(b, $index) in v.rep.pts" :key="$index"><span :style="`position: absolute; left: ${b.x}; transform: translateX(-50%); white-space: nowrap;`">{{ b.tick }}</span></template></div>
</div>
</div>
</div>
<div style="flex: 1.6 1 380px; min-width: 0; background: #1f1c28; border-radius: 12px; overflow: hidden; display: flex; flex-direction: column;">
<div style="display: flex; justify-content: space-between; align-items: baseline; gap: 12px; padding: 14px 18px;"><span style="font: 500 16px/24px Rubik, sans-serif;">Campaigns</span><span style="font-size: 12px; color: #8e889c;">{{ v.rep.count }} · click a column to sort</span></div>
<ScrollArea direction="horizontal" fade label="Campaign table" style="flex: 1;">
<div role="table" aria-label="Campaign results" style="min-width: 540px;">
<div role="row" style="display: grid; grid-template-columns: minmax(120px, 2fr) repeat(5, minmax(50px, 1fr)); padding: 0 18px; background: #100e15; border-top: 1px solid #2b2836; border-bottom: 1px solid #2b2836;">
<button type="button" class="rp-th" role="columnheader" :aria-sort="v.rep.aria.name" @click="v.rep.sortBy.name" style="justify-content: flex-start;">Campaign<span aria-hidden="true" style="width: 10px; text-align: center;">{{ v.rep.arrow.name }}</span></button><button type="button" class="rp-th" role="columnheader" :aria-sort="v.rep.aria.sent" @click="v.rep.sortBy.sent" style="justify-content: flex-end;">Sent<span aria-hidden="true" style="width: 10px; text-align: center;">{{ v.rep.arrow.sent }}</span></button><button type="button" class="rp-th" role="columnheader" :aria-sort="v.rep.aria.replies" @click="v.rep.sortBy.replies" style="justify-content: flex-end;">Replies<span aria-hidden="true" style="width: 10px; text-align: center;">{{ v.rep.arrow.replies }}</span></button><button type="button" class="rp-th" role="columnheader" :aria-sort="v.rep.aria.rate" @click="v.rep.sortBy.rate" style="justify-content: flex-end;">Reply rate<span aria-hidden="true" style="width: 10px; text-align: center;">{{ v.rep.arrow.rate }}</span></button><button type="button" class="rp-th" role="columnheader" :aria-sort="v.rep.aria.appts" @click="v.rep.sortBy.appts" style="justify-content: flex-end;">Appts<span aria-hidden="true" style="width: 10px; text-align: center;">{{ v.rep.arrow.appts }}</span></button><button type="button" class="rp-th" role="columnheader" :aria-sort="v.rep.aria.sold" @click="v.rep.sortBy.sold" style="justify-content: flex-end;">Sold<span aria-hidden="true" style="width: 10px; text-align: center;">{{ v.rep.arrow.sold }}</span></button>
</div>
<template v-for="(r, $index) in v.rep.rows" :key="$index">
<div role="row" class="rp-row" style="display: grid; grid-template-columns: minmax(120px, 2fr) repeat(5, minmax(50px, 1fr)); align-items: center; padding: 0 18px; min-height: 42px; border-bottom: 1px solid #24212e; font-size: 13px;">
<span role="cell" :title="r.client" style="color: #f4f2ee; font-weight: 500; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; padding-right: 12px;">{{ r.name }}</span>
<span role="cell" style="text-align: right; font-variant-numeric: tabular-nums;">{{ r.sentF }}</span>
<span role="cell" style="text-align: right; font-variant-numeric: tabular-nums;">{{ r.repliesF }}</span>
<span role="cell" style="text-align: right; font-variant-numeric: tabular-nums;">{{ r.rateF }}</span>
<span role="cell" style="text-align: right; font-variant-numeric: tabular-nums; color: #f4f2ee; font-weight: 600;">{{ r.apptsF }}</span>
<span role="cell" style="text-align: right; font-variant-numeric: tabular-nums;">{{ r.soldF }}</span>
</div>
</template>
</div>
</ScrollArea>
<template v-if="v.rep.hasMore"><div style="padding: 10px 18px 14px;"><button type="button" class="rp-chip is-on" @click="v.rep.toggleMore">{{ v.rep.moreLabel }}</button></div></template>
</div>
</div>

</div>
</div>
</div>
</section>

<section id="contact" data-spy="contact" class="cx" style="background: #5e10bc; color: #fff; padding: 0;">
<div class="cx-copy">
<h2 style="margin: 0; font: 600 44px/52px Rubik, sans-serif; letter-spacing: -0.01em;">Put your data to work.</h2>
<p style="margin: 0; font-size: 18px; line-height: 28px; color: #d4c9f4;">See what a Convergence program could bring back to your store in a 20-minute demo.</p>
</div>
<nav class="cx-panels" aria-label="Get in touch">
<a class="cx-p cx-demo" href="https://app.fyxer.com/e/jim-daly-42f/30?scribe_click_id=7a0909ee-ab26-4c1a-be29-b2227b31884c" target="_blank" rel="noopener" data-track="contact-book-demo"><span class="cx-in"><span class="cx-ico" aria-hidden="true"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="1.5"/><path d="M16 3v4M8 3v4M3 10h18"/><g class="cx-grid"><circle cx="6.5" cy="13.5" r=".4" fill="currentColor"/><circle cx="10" cy="13.5" r=".4" fill="currentColor"/><circle cx="14" cy="13.5" r=".4" fill="currentColor"/><circle cx="17.5" cy="13.5" r=".4" fill="currentColor"/><circle cx="6.5" cy="17.5" r=".4" fill="currentColor"/><circle cx="10" cy="17.5" r=".4" fill="currentColor"/><circle cx="14" cy="17.5" r=".4" fill="currentColor"/><circle cx="17.5" cy="17.5" r=".4" fill="currentColor"/></g><path class="cx-check" d="M9 15.5l2 2 4-4"/></svg></span><span class="cx-lbl">Book a demo</span><span class="cx-sub">20-minute walkthrough</span><svg class="cx-arr" aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span></a>
<a class="cx-p cx-talk" href="/#contact" data-track="contact-talk-to-team" aria-haspopup="dialog" @click.prevent="openInquiry"><span class="cx-in"><span class="cx-ico" aria-hidden="true"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-8l-5 4v-4H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/><g class="cx-dots"><circle cx="8.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="12" cy="10.5" r=".5" fill="currentColor"/><circle cx="15.5" cy="10.5" r=".5" fill="currentColor"/></g></svg></span><span class="cx-lbl">Talk to our team</span><span class="cx-sub">Send us a message</span><svg class="cx-arr" aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span></a>
<a class="cx-p cx-call" href="tel:4103846518" data-track="contact-call"><span class="cx-in"><span class="cx-ico" aria-hidden="true"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/><path class="cx-wave" d="M14.5 2.5a8 8 0 0 1 7 7"/><path class="cx-wave cx-wave2" d="M14.5 6a4.5 4.5 0 0 1 3.5 3.5"/></svg></span><span class="cx-lbl">Call</span><span class="cx-sub cx-num">(410) 384-6518</span><svg class="cx-arr" aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span></a>
</nav>
</section>
</div>

<!-- About view: the Leadership Team (components/LeadershipTeam.vue, people in logic/team.js) -->
<LeadershipTeam v-show="v.view.about" :class="`view ${v.view.aboutCls}`" />

<footer style="background: #000; color: #aca7b8; padding: 64px 0 32px;">
<div class="wrap" style="display: flex; flex-direction: column; gap: 40px;">
<div style="display: flex; flex-wrap: wrap; justify-content: space-between; gap: 40px;">
<div style="flex: 1 1 280px; display: flex; flex-direction: column; gap: 16px;">
<img src="/assets/convergence-logo-white.png" alt="Convergence" style="height: 32px; width: auto; align-self: flex-start;">
<p style="margin: 0; font-size: 14px; line-height: 22px; max-width: 300px;">Automotive direct messaging for dealerships and dealer groups.</p>
</div>
<nav aria-label="Footer" style="flex: 1 1 160px; display: flex; flex-direction: column; gap: 10px; font-size: 14px;">
<span style="font: 600 12px/16px 'Inter Tight', Inter, sans-serif; letter-spacing: 0.08em; text-transform: uppercase; color: #f4f2ee;">Company</span>
<a href="/about" @click="v.go.about" style="color: #aca7b8; text-decoration: none;">About</a><a href="/#how" @click="v.go.how" style="color: #aca7b8; text-decoration: none;">How it works</a><a href="https://info.convergenceauto.com/knowledgebase" target="_blank" rel="noopener" style="color: #aca7b8; text-decoration: none;">Knowledge base</a><a href="https://portal.convergenceauto.com" target="_blank" rel="noopener" style="color: #aca7b8; text-decoration: none;">Portal log in</a>
</nav>
<div style="flex: 1 1 240px; display: flex; flex-direction: column; gap: 10px; font-size: 14px; line-height: 22px;">
<span style="font: 600 12px/16px 'Inter Tight', Inter, sans-serif; letter-spacing: 0.08em; text-transform: uppercase; color: #f4f2ee;">Contact</span>
<span>11350 McCormick Road, EP2 Suite 701<br>Hunt Valley, MD 21031</span>
<a href="tel:4103846518" style="color: #aca7b8; text-decoration: none;">(410) 384-6518</a>
<span>Mon–Fri, 9:00am–5:00pm ET</span>
</div>
</div>
<div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 16px; padding-top: 24px; border-top: 1px solid #2b2836; font-size: 13px;">
<span>© 2026 Convergence. All rights reserved.</span>
<span role="group" aria-label="Follow Convergence" style="display: flex; gap: 12px;"><a class="soc" href="https://www.linkedin.com/company/107691546" target="_blank" rel="noopener" aria-label="Convergence on LinkedIn" title="LinkedIn" style="width: 40px; height: 40px; border-radius: 10px; background: #5e10bc; color: #fff; display: inline-flex; align-items: center; justify-content: center;"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="currentColor" fill-rule="evenodd"><path d="M6.94 5a2 2 0 1 1-4-.002 2 2 0 0 1 4 .002zM7 8.48H3V21h4V8.48zm6.32 0H9.34V21h3.94v-6.57c0-3.66 4.77-4 4.77 0V21H22v-7.93c0-6.17-7.06-5.94-8.72-2.91l.04-1.68z"/></svg></a><a class="soc" href="https://www.youtube.com/@ConvergenceAuto" target="_blank" rel="noopener" aria-label="Convergence on YouTube" title="YouTube" style="width: 40px; height: 40px; border-radius: 10px; background: #5e10bc; color: #fff; display: inline-flex; align-items: center; justify-content: center;"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="currentColor" fill-rule="evenodd"><path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31.3 31.3 0 0 0 0 12a31.3 31.3 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1 31.3 31.3 0 0 0 .5-5.8 31.3 31.3 0 0 0-.5-5.8zM9.6 15.6V8.4l6.3 3.6-6.3 3.6z"/></svg></a><a class="soc" href="https://www.google.com/search?q=Convergence+Auto&stick=H4sIAAAAAAAA_-NgU1IxqEhMSk0ySUm0TDFNSzMwM0qzMqgwSzNNTLZMNUoxMrc0NElexCrgnJ9XllqUnpqXnKrgWFqSDwBBPDv5OwAAAA&hl=en&mat=CZSHobR_6aHrElYB88OiL29R4ZDi9EnPweXRYeqL2WviFB9KQ01SqX5D-0KXZNBSRA_n5J5E6R9wQm4q5FHMADOQ5NFcAT0s44SiR6Q1bvixW-m5kflB4RQj4nMMKdJncw&ved=1t:350944#mpd=~16979108804864083860/customers/reviews" target="_blank" rel="noopener" aria-label="Convergence on Google: business profile and reviews" title="Google reviews" style="width: 40px; height: 40px; border-radius: 10px; background: #5e10bc; color: #fff; display: inline-flex; align-items: center; justify-content: center;"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="currentColor" fill-rule="evenodd"><path d="M12 1.8 C7.9 1.8 4.6 5.1 4.6 9.2 C4.6 14.6 12 22.2 12 22.2 C12 22.2 19.4 14.6 19.4 9.2 C19.4 5.1 16.1 1.8 12 1.8 Z M12.00 5.00 L13.09 7.80 L16.09 7.97 L13.76 9.87 L14.53 12.78 L12.00 11.15 L9.47 12.78 L10.24 9.87 L7.91 7.97 L10.91 7.80 Z"/></svg></a></span>

</div>
</div>
</footer>
</main>
<!-- Car lift that covers the main column while the Home and About views swap (logic/home.js switchView).
     The garage wall (.vt-door) rides on the lift: it rises with the car into About and comes down with it on the way back. -->
<div v-if="v.vt.on" :class="`vt ${v.vt.cls}`" :style="v.vt.style" aria-hidden="true">
<div class="vt-door">
<span class="vt-label">{{ v.vt.label }}</span>
<div class="vt-rig">
<div class="vt-car"><img class="vt-car-img" src="/assets/lift-car.webp" alt="" width="1232" height="274" decoding="async"><img class="vt-wheel" src="/assets/lift-car-wheel-rear.webp" alt="" style="left: 11.688%; top: 38.321%; width: 11.039%; transform-origin: 50% 50%;"><img class="vt-wheel" src="/assets/lift-car-wheel-front.webp" alt="" style="left: 76.299%; top: 44.526%; width: 11.039%; transform-origin: 50.37% 50%;"></div>
<div class="vt-plat"></div>
</div>
</div>
<span class="vt-post vt-post--l"></span><span class="vt-post vt-post--r"></span><span class="vt-floor"></span>
</div>
<template v-if="v.vm.show">
<div class="vm-wrap" style="position: fixed; inset: 0; z-index: 90; display: flex; align-items: center; justify-content: center; padding: 24px; box-sizing: border-box;">
<button type="button" class="vm-scrim" aria-label="Close video" @click="v.vm.close" style="position: absolute; inset: 0; border: 0; background: rgba(0,0,0,0.78); cursor: pointer;"></button>
<ScrollArea class="vm-box" role="dialog" aria-modal="true" aria-labelledby="vm-title" tabindex="-1" :ref="vmBoxRef" @keydown="v.vm.keys" style="position: relative; width: 100%; max-width: 980px; max-height: 100%; background: #16141c; border: 1px solid #2b2836; border-radius: 16px; padding: 20px; box-sizing: border-box; display: flex; flex-direction: column; gap: 16px; box-shadow: 0 16px 40px rgba(0,0,0,0.6), 0 4px 12px rgba(0,0,0,0.5); outline: none;">
<div style="display: flex; align-items: center; gap: 16px;">
<div style="flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px;">
<span style="font: 600 12px/16px 'Inter Tight', Inter, sans-serif; letter-spacing: 0.08em; text-transform: uppercase; color: #80e55c;">{{ v.vm.step }}</span>
<h3 id="vm-title" style="margin: 0; font: 600 24px/32px Rubik, sans-serif; color: #f4f2ee;">{{ v.vm.title }}</h3>
</div>
<button type="button" class="vm-x" aria-label="Close video" @click="v.vm.close" style="flex: none; width: 44px; height: 44px; border-radius: 50%; border: 1px solid #2b2836; background: transparent; color: #f4f2ee; display: flex; align-items: center; justify-content: center; cursor: pointer;"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
</div>
<video class="vm-video" :src="v.vm.src" :controls="v.vm.yes" :playsinline="v.vm.yes" preload="auto" @loadeddata="v.vm.start" style="display: block; width: 100%; aspect-ratio: 16 / 9; border-radius: 12px; background: #000;"></video>
<div style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px 24px;">
<p style="margin: 0; flex: 1 1 320px; font-size: 15px; line-height: 22px; color: #aca7b8;">{{ v.vm.desc }}</p>
<div style="display: flex; gap: 8px;">
<button type="button" class="btn-ghost vm-nav" @click="v.vm.prev" style="display: inline-flex; align-items: center; gap: 6px; height: 40px; padding: 0 14px 0 10px; border-radius: 8px; border: 1px solid #6f697e; background: transparent; color: #f4f2ee; font: 500 14px/20px Inter, sans-serif; cursor: pointer;"><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>{{ v.vm.prevName }}</button>
<button type="button" class="btn-neon vm-nav" @click="v.vm.next" style="display: inline-flex; align-items: center; gap: 6px; height: 40px; padding: 0 10px 0 14px; border-radius: 8px; border: 0; background: #80e55c; color: #000; font: 600 14px/20px Inter, sans-serif; cursor: pointer;">{{ v.vm.nextName }}<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg></button>
</div>
</div>
</ScrollArea>
</div>
</template>
</div>
<InquiryModal v-model="inquiry" />
</template>
