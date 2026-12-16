<script setup>
// "How it works": pick a campaign type (Sales, Service, Recall) and walk the four steps as one text conversation.
// Each step adds its part of the thread to the phone, one message at a time; earlier steps stay above, dimmed.
// Picking a campaign runs the four steps automatically. Content lives in ~/logic/howItWorks.js. The page is pre-rendered with step 1 already shown in full (so it reads
// without JavaScript); the typing animation starts the first time the section scrolls into view.
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { ScrollArea } from '@jleibowitz1205/ui-components'
import { CAMPAIGNS, STEPS } from '~/logic/howItWorks.js'

const emit = defineEmits(['inquire'])

const ci = ref(0) // campaign index
const step = ref(0) // 0-3
const shown = ref(Infinity) // how many of the current step's messages are visible
const typing = ref(null) // 'in' | 'out' while the dots show
const campaign = computed(() => CAMPAIGNS[ci.value])
const info = computed(() => campaign.value.steps[step.value])
const stepMsgs = computed(() => campaign.value.thread.filter((m) => m.s === step.value))
const visible = computed(() => {
  const past = campaign.value.thread.filter((m) => m.s < step.value).map((m) => ({ ...m, past: true }))
  return past.concat(stepMsgs.value.slice(0, shown.value))
})
const playing = computed(() => shown.value < stepMsgs.value.length)
const pad = (n) => '0' + n

const sectionEl = ref(null)
const threadCmp = ref(null)
let timers = []
let io = null
let reduce = false

function clearTimers() { timers.forEach(clearTimeout); timers = [] }
function scrollDown(smooth = true) {
  nextTick(() => {
    const el = threadCmp.value?.$el
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: smooth && !reduce ? 'smooth' : 'auto' })
  })
}

// Autoplay: once running, each step reveals its messages one by one (typing dots before each text bubble),
// holds for a moment so the visitor can read, then moves to the next step on its own. It stops after step 4.
// Picking a campaign or a step (re)starts it from there; the Pause button stops it and shows the step in full.
const auto = ref(false) // running through the steps on its own
const finished = ref(false) // reached the end of step 4
const stepMs = ref(0) // how long the current step runs, for the tab's progress bar
const runId = ref(0) // restarts the progress bar animation
const HOLD = 3200 // pause on a finished step before moving on

function play() {
  clearTimers()
  typing.value = null
  finished.value = false
  runId.value++
  if (reduce || !auto.value) { shown.value = Infinity; stepMs.value = 0; scrollDown(false); return }
  shown.value = 0
  scrollDown(false)
  let t = 350
  stepMsgs.value.forEach((m, i) => {
    const text = m.k === 'in' || m.k === 'out'
    if (text) {
      timers.push(setTimeout(() => { typing.value = m.k; scrollDown() }, t))
      t += m.k === 'in' ? 900 : 1100
    }
    timers.push(setTimeout(() => { typing.value = null; shown.value = i + 1; scrollDown() }, t))
    t += text ? 650 : 750
  })
  if (step.value < 3) {
    t += HOLD
    timers.push(setTimeout(() => { step.value += 1; play() }, t))
  } else {
    timers.push(setTimeout(() => { auto.value = false; finished.value = true }, t))
  }
  stepMs.value = t
}

function start(i) { auto.value = !reduce; step.value = i; play() }
function goStep(i) { start((i + 4) % 4) }
function goCampaign(i) { ci.value = (i + CAMPAIGNS.length) % CAMPAIGNS.length; start(0) }
function pause() { auto.value = false; play() }
function pickerKeys(e) {
  const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]
  if (!d) return
  e.preventDefault()
  goCampaign(ci.value + d)
  nextTick(() => sectionEl.value?.querySelector('.hiw-camp[aria-checked="true"]')?.focus())
}
const nextCampaign = computed(() => CAMPAIGNS[(ci.value + 1) % CAMPAIGNS.length])

onMounted(() => {
  reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  scrollDown(false)
  if (reduce || !('IntersectionObserver' in window) || !sectionEl.value) return
  io = new IntersectionObserver((entries) => {
    if (entries.some((en) => en.isIntersecting)) { io.disconnect(); io = null; if (!auto.value) start(step.value) }
  }, { threshold: 0.35 })
  io.observe(sectionEl.value)
})
onBeforeUnmount(() => { clearTimers(); io?.disconnect() })

const ICONS = {
  sales: 'M5 17h14v-5l-2-5H7l-2 5zM5 12h14M8 17v2M16 17v2',
  service: 'M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z',
  recall: 'M12 3l8 3v6c0 4.5-3.4 8.2-8 9-4.6-.8-8-4.5-8-9V6zM12 8v5M12 16h.01',
}
</script>

<template>
<section id="how" ref="sectionEl" data-spy="how" aria-labelledby="how-h" style="background: #000; color: #f4f2ee; border-top: 1px solid #1c1a22; padding: 96px 0;">
<div class="wrap" style="display: flex; flex-direction: column; gap: 32px;">

<div style="display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 24px;">
  <div style="display: flex; flex-direction: column; gap: 12px; max-width: 680px;">
    <span style="font: 600 12px/16px 'Inter Tight', Inter, sans-serif; letter-spacing: 0.08em; text-transform: uppercase; color: #80e55c;">How it works</span>
    <h2 id="how-h" style="margin: 0; font: 600 44px/52px Rubik, sans-serif; letter-spacing: -0.01em;">You share the data. We handle the conversation.</h2>
    <p style="margin: 0; font-size: 18px; line-height: 28px; color: #aca7b8;">Pick a campaign and follow one customer from the first text to the next conversation, months later.</p>
  </div>
</div>

<!-- Campaign picker -->
<div role="radiogroup" aria-label="Campaign type" class="hiw-camps" @keydown="pickerKeys">
  <button v-for="(c, i) in CAMPAIGNS" :key="c.id" type="button" role="radio" :class="['hiw-camp', { 'is-on': i === ci }]" :aria-checked="i === ci ? 'true' : 'false'" :tabindex="i === ci ? 0 : -1" :data-track="'how-campaign-' + c.id" @click="goCampaign(i)">
    <span class="hiw-camp-ic" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path :d="ICONS[c.id]"/></svg></span>
    <span style="flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; text-align: left;">
      <span style="font: 600 17px/24px Rubik, sans-serif;">{{ c.name }} campaigns</span>
      <span class="hiw-camp-sub">{{ c.blurb }}</span>
    </span>
    <span class="hiw-camp-dot" aria-hidden="true"></span>
  </button>
</div>

<!-- Steps -->
<div style="display: flex; flex-wrap: wrap; align-items: flex-end; gap: 16px 24px;">
  <div role="group" aria-label="Steps" style="flex: 1 1 560px; min-width: 0; display: flex; flex-wrap: wrap; gap: 16px 24px;">
    <button v-for="(name, i) in STEPS" :key="name" type="button" :class="['hw-tab', i === step ? 'is-on' : (i < step ? 'is-done' : '')]" :aria-pressed="i === step ? 'true' : 'false'" :data-track="'how-step-' + (i + 1)" @click="goStep(i)" style="flex: 1 1 160px; min-width: 0; display: flex; flex-direction: column; gap: 10px; padding: 0 0 4px; border: 0; background: transparent; text-align: left; cursor: pointer; font-family: Inter, sans-serif;">
      <span class="hw-bar" style="display: block; height: 3px; border-radius: 9999px; background: #2b2836; overflow: hidden;"><span :key="i === step ? 'r' + runId : 'x'" :class="{ 'is-timed': i === step && auto }" :style="i === step && auto ? `animation-duration: ${stepMs}ms` : undefined" style="display: block; height: 100%; background: #80e55c;"></span></span>
      <span style="display: flex; align-items: baseline; gap: 10px;"><span style="font: 600 13px/20px Rubik, sans-serif;">{{ pad(i + 1) }}</span><span style="font-size: 15px; font-weight: 500; line-height: 20px;">{{ name }}</span></span>
    </button>
  </div>
  <div style="display: flex; align-items: center; gap: 12px;">
    <span aria-live="polite" style="font: 500 14px/20px Rubik, sans-serif; color: #aca7b8; font-variant-numeric: tabular-nums; min-width: 56px; text-align: right;"><span style="color: #f4f2ee;">{{ pad(step + 1) }}</span> / 04</span>
    <button type="button" class="btn-ghost hw-nav" aria-label="Previous step" @click="goStep(step - 1)" style="display: inline-flex; align-items: center; justify-content: center; width: 48px; height: 48px; border-radius: 50%; border: 1px solid #57535f; background: transparent; color: #f4f2ee; cursor: pointer;"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg></button>
    <button type="button" class="btn-neon hw-nav" aria-label="Next step" @click="goStep(step + 1)" style="display: inline-flex; align-items: center; justify-content: center; width: 48px; height: 48px; border-radius: 50%; border: 1px solid #80e55c; background: #80e55c; color: #000; cursor: pointer;"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg></button>
  </div>
</div>

<!-- Stage: step text + phone -->
<div class="hiw-stage">
  <div class="hiw-copy">
    <Transition name="hiw-swap" mode="out-in">
      <div :key="campaign.id + step" style="display: flex; flex-direction: column; gap: 18px;">
        <span style="font: 600 12px/16px 'Inter Tight', Inter, sans-serif; letter-spacing: 0.08em; text-transform: uppercase; color: #80e55c;">Step {{ step + 1 }} of 4 · {{ campaign.name }} campaign</span>
        <h3 style="margin: 0; font: 600 40px/46px Rubik, sans-serif; letter-spacing: -0.01em; color: #f4f2ee;">{{ STEPS[step] }}</h3>
        <p style="margin: 0; font-size: 17px; line-height: 27px; color: #aca7b8;">{{ info.desc }}</p>
        <ul class="hiw-points" style="margin: 4px 0 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 10px; font-size: 15px; color: #f4f2ee;">
          <li v-for="p in info.points" :key="p" style="display: flex; gap: 10px; align-items: center;"><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#80e55c" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex: none;"><path d="M5 12l5 5L20 7"/></svg>{{ p }}</li>
        </ul>
      </div>
    </Transition>
  </div>
  <div class="hiw-actions">
    <button v-if="auto" type="button" class="btn-ghost hiw-next" data-track="how-pause" @click="pause"><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>Pause</button>
    <template v-else-if="finished">
      <button type="button" class="btn-ghost hiw-next" :data-track="'how-campaign-next-' + nextCampaign.id" @click="goCampaign(ci + 1)">See a {{ nextCampaign.name }} campaign<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>
      <button type="button" class="hiw-skip" data-track="how-replay" @click="start(0)">Replay {{ campaign.name }}</button>
    </template>
    <button v-else type="button" class="btn-ghost hiw-next" data-track="how-play" @click="start(step)"><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>{{ step === 0 ? 'Play the walkthrough' : 'Resume' }}</button>
  </div>

  <div class="hiw-side">
    <div class="hiw-phone">
      <div style="display: flex; align-items: center; gap: 10px; padding: 4px 4px 14px; border-bottom: 1px solid #2b2836;">
        <span style="flex: none; width: 36px; height: 36px; border-radius: 50%; background: #5e10bc; display: flex; align-items: center; justify-content: center; color: #fff; font: 600 13px/1 Rubik, sans-serif;">{{ campaign.initials }}</span>
        <span style="flex: 1; min-width: 0; display: flex; flex-direction: column;"><span style="font-weight: 600; font-size: 14px; color: #f4f2ee;">{{ campaign.dealer }}</span><span style="font-size: 12px; color: #8e889c;">{{ campaign.line }} · Text message</span></span>
        <span class="hiw-with" style="flex: none; height: 22px; padding: 0 8px; border-radius: 9999px; background: #1c1a22; color: #d4c9f4; font: 500 11px/22px Inter, sans-serif;">with {{ campaign.customer }}</span>
      </div>
      <ScrollArea ref="threadCmp" fade label="Example text conversation" class="hiw-thread">
        <div role="log" aria-live="polite" :aria-busy="playing ? 'true' : 'false'" style="display: flex; flex-direction: column; gap: 10px; min-height: 100%; justify-content: flex-end;">
          <TransitionGroup name="hiw-msg">
            <div v-for="(m, i) in visible" :key="campaign.id + i" :class="['hiw-m', { 'is-past': m.past }]">
              <template v-if="m.k === 'out'">
                <span class="hiw-by">{{ m.by }}</span>
                <p class="hiw-bub hiw-bub--out">{{ m.text }}</p>
              </template>
              <p v-else-if="m.k === 'in'" class="hiw-bub hiw-bub--in">{{ m.text }}</p>
              <span v-else-if="m.k === 'event'" :class="['hiw-event', { 'is-win': m.tone === 'win' }]">{{ m.text }}</span>
              <div v-else-if="m.k === 'later'" class="hiw-later"><span>{{ m.text }}</span></div>
              <div v-else-if="m.k === 'profile'" class="hiw-profile">
                <span style="font: 600 10px/14px 'Inter Tight', Inter, sans-serif; letter-spacing: 0.08em; text-transform: uppercase; color: #aca7b8;">Profile updated</span>
                <span style="display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 6px; font-size: 13px; line-height: 18px;"><span style="color: #8e889c; text-decoration: line-through;">{{ m.from }}</span><svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#aca7b8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg><span style="color: #80e55c; font-weight: 600;">{{ m.to }}</span></span>
              </div>
              <div v-else-if="m.k === 'appt'" class="hiw-appt">
                <span style="flex: none; width: 32px; height: 32px; border-radius: 8px; background: #5e10bc; color: #fff; display: flex; align-items: center; justify-content: center;"><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M9 15l2 2 4-4"/></svg></span>
                <span style="flex: 1; min-width: 0; display: flex; flex-direction: column;">
                  <span style="font-size: 11px; line-height: 16px; letter-spacing: 0.04em; text-transform: uppercase; color: #aca7b8;">{{ m.label }}</span>
                  <span style="font-size: 14px; line-height: 20px; font-weight: 600; color: #f4f2ee;">{{ m.when }}</span>
                  <span style="font-size: 12px; line-height: 16px; color: #8e889c;">{{ m.detail }}</span>
                </span>
                <span style="flex: none; align-self: flex-start; padding: 2px 8px; border-radius: 999px; background: #18290f; color: #80e55c; font-size: 11px; line-height: 16px; font-weight: 600; white-space: nowrap;">{{ m.dest }}</span>
              </div>
            </div>
            <div v-if="typing" key="typing" :class="['hiw-m', 'hiw-typing', 'is-' + typing]" aria-hidden="true"><span class="hiw-dots"><span></span><span></span><span></span></span></div>
          </TransitionGroup>
        </div>
      </ScrollArea>
    </div>
  </div>
</div>

<div class="hiw-cta">
  <p style="margin: 0; font-size: 16px; line-height: 24px; color: #aca7b8;">Customers drift to the shop down the street. We find them in your data and give them a reason to come back.</p>
  <a class="btn-ghost" href="#contact" @click.prevent="emit('inquire')" aria-haspopup="dialog" style="flex: none; display: inline-flex; align-items: center; height: 48px; padding: 0 24px; border-radius: 8px; border: 1px solid #6f697e; background: transparent; color: #f4f2ee; font-weight: 500; text-decoration: none;">Talk to our team</a>
</div>

</div>
</section>
</template>
