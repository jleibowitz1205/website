<script setup>
// "About" view: the Leadership Team, one card (<div class="lt-card">) per person: headshot, name and title.
// The people live in ~/logic/team.js. The page swaps this view in with the curtain transition (see logic/home.js).
import { TEAM } from '~/logic/team.js'

const initials = (name) => name.split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase()
// Brand gradients for the initials placeholder, so cards without a photo don't all look the same
const TONES = [
  'linear-gradient(150deg, #5e10bc 0%, #231b38 100%)',
  'linear-gradient(150deg, #2b2836 0%, #5e10bc 100%)',
  'linear-gradient(150deg, #9466f0 0%, #231b38 100%)',
  'linear-gradient(150deg, #231b38 0%, #7e54d9 100%)',
  'linear-gradient(150deg, #3a1a6e 0%, #16141c 100%)',
]
const people = TEAM.map((p, i) => ({ ...p, initials: initials(p.name), tone: TONES[i % TONES.length] }))
</script>

<template>
<section id="about" data-spy="about" aria-labelledby="about-h" class="lt">
<div class="wrap">
<div class="lt-head">
<span class="lt-eyebrow"><span class="lt-eyebrow-dot"></span>About Convergence</span>
<h2 id="about-h" tabindex="-1">Leadership Team</h2>
<p>The people behind every program: dealership operators, data engineers and BDC leaders who have spent their careers bringing customers back to the store.</p>
</div>
<div class="lt-grid">
<div v-for="(p, i) in people" :key="p.name" class="lt-card" :style="`--i: ${i};`">
<div class="lt-photo" :style="p.photo ? '' : `background: ${p.tone};`">
<img v-if="p.photo" :src="p.photo" :alt="`${p.name}, ${p.title}`" loading="lazy">
<span v-else class="lt-initials" aria-hidden="true">{{ p.initials }}</span>
</div>
<div class="lt-body">
<div class="lt-name-row">
<div style="min-width: 0;">
<h3 class="lt-name">{{ p.name }}</h3>
<span class="lt-title">{{ p.title }}</span>
</div>
<a v-if="p.linkedin" class="lt-in" :href="p.linkedin" target="_blank" rel="noopener" :aria-label="`${p.name} on LinkedIn`"><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M6.94 5a2 2 0 1 1-4-.002 2 2 0 0 1 4 .002zM7 8.48H3V21h4V8.48zm6.32 0H9.34V21h3.94v-6.57c0-3.66 4.77-4 4.77 0V21H22v-7.93c0-6.17-7.06-5.94-8.72-2.91l.04-1.68z"/></svg></a>
<a v-else class="lt-in" href="#" :aria-label="`${p.name} on LinkedIn (coming soon)`" @click.prevent><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M6.94 5a2 2 0 1 1-4-.002 2 2 0 0 1 4 .002zM7 8.48H3V21h4V8.48zm6.32 0H9.34V21h3.94v-6.57c0-3.66 4.77-4 4.77 0V21H22v-7.93c0-6.17-7.06-5.94-8.72-2.91l.04-1.68z"/></svg></a>
</div>
</div>
</div>
</div>
</div>
</section>
</template>
