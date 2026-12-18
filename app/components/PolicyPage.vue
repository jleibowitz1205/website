<script setup>
// Shared layout for the legal pages (/privacy-policy and /sms-policy). The policy text itself lives in
// app/policies/*.html, copied word for word from the old convergenceauto.com WordPress pages.
const props = defineProps({
  title: { type: String, required: true },
  description: { type: String, required: true },
  path: { type: String, required: true },
  html: { type: String, required: true },
})

const SITE = 'https://www.convergenceauto.com'
useSeoMeta({
  title: `${props.title} | Convergence`,
  description: props.description,
  ogTitle: `${props.title} | Convergence`,
  ogDescription: props.description,
  ogType: 'website',
  ogUrl: `${SITE}${props.path}`,
  ogSiteName: 'Convergence',
  ogImage: `${SITE}/og-image.png`,
})
useHead({ link: [{ rel: 'canonical', href: `${SITE}${props.path}` }] })
</script>

<template>
  <div class="policy">
    <header class="policy-bar">
      <div class="wrap policy-bar-in">
        <NuxtLink to="/" class="policy-logo"><img src="/assets/convergence-logo-white.png" alt="Convergence" height="24"></NuxtLink>
        <NuxtLink to="/" class="policy-back">Back to home</NuxtLink>
      </div>
    </header>
    <main class="wrap policy-main">
      <article class="policy-body" v-html="html" />
    </main>
    <footer class="policy-foot">
      <div class="wrap policy-foot-in">
        <span>© 2026 Convergence. All rights reserved.</span>
        <nav aria-label="Legal" class="policy-foot-links">
          <NuxtLink to="/privacy-policy">Privacy Policy</NuxtLink>
          <NuxtLink to="/sms-policy">SMS Policy</NuxtLink>
        </nav>
      </div>
    </footer>
  </div>
</template>
