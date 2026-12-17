<script setup>
// One product's page (/platform/pipelines, /platform/profiles ...): what it does, its 30-second video,
// and links along the journey. Products and their copy are in logic/products.js.
import { computed } from 'vue'
import { PRODUCTS } from '~/logic/products.js'
import { PAGES } from '~/logic/pages.js'

const props = defineProps({ product: { type: String, required: true } })
const emit = defineEmits(['go'])

const i = computed(() => Math.max(0, PRODUCTS.findIndex((p) => p.k === props.product)))
const p = computed(() => PRODUCTS[i.value])
const prev = computed(() => PRODUCTS[i.value - 1] || null)
const next = computed(() => PRODUCTS[i.value + 1] || null)
const href = (k) => PAGES[k].path
</script>

<template>
<section :id="p.k" :data-spy="p.k" aria-labelledby="product-h" class="pp">
<div class="wrap pp-wrap">
<nav class="pp-crumbs" aria-label="Breadcrumb"><a :href="href('platform')" @click="emit('go', 'platform', $event)">The platform</a><span aria-hidden="true">/</span><span aria-current="page">{{ p.name }}</span></nav>
<div class="pp-grid">
<div class="pp-copy">
<span class="pp-eyebrow">Step {{ i + 1 }} of 4 · The platform</span>
<h1 id="product-h" class="pp-h">{{ p.name }}</h1>
<p class="pp-tag">{{ p.tagline }}</p>
<p class="pp-intro">{{ p.intro }}</p>
<ul class="pp-points">
<li v-for="t in p.points" :key="t"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#80e55c" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5L20 7"/></svg>{{ t }}</li>
</ul>
</div>
<figure class="pp-video">
<video :key="p.k" :src="p.video" controls playsinline preload="metadata" :aria-label="`${p.name}: 30-second overview video`"></video>
<figcaption>{{ p.name }} in 30 seconds</figcaption>
</figure>
</div>
<nav class="pp-steps" aria-label="The platform, step by step">
<a v-if="prev" class="pp-step" :href="href(prev.k)" @click="emit('go', prev.k, $event)"><span class="pp-step-dir">← Before this</span><span class="pp-step-name">{{ prev.name }}</span></a>
<a v-else class="pp-step" :href="href('platform')" @click="emit('go', 'platform', $event)"><span class="pp-step-dir">← Overview</span><span class="pp-step-name">The platform</span></a>
<a v-if="next" class="pp-step pp-step--next" :href="href(next.k)" @click="emit('go', next.k, $event)"><span class="pp-step-dir">Next step →</span><span class="pp-step-name">{{ next.name }}</span></a>
<a v-else class="pp-step pp-step--next" :href="href('portal')" @click="emit('go', 'portal', $event)"><span class="pp-step-dir">See it live →</span><span class="pp-step-name">Client portal</span></a>
</nav>
</div>
</section>
</template>
