<script setup>
// "Talk to our team" inquiry form. Opens as a modal over the homepage (from the
// re-engagement section's button and the sidebar's Company list).
// Answers are saved to the shared form "Convergence Website" in Convergence Base
// through its website-only endpoint (POST /api/public/website-inquiry), keyed by
// each form field's key. Fields come from Convergence UI, which in the dark theme
// uses the same colors as the site.
import { computed, nextTick, onBeforeUnmount, reactive, ref, watch } from 'vue'
import { Checkbox, ScrollArea, TextArea, TextField } from '@jleibowitz1205/ui-components'

const props = defineProps({ modelValue: { type: Boolean, default: false } })
const emit = defineEmits(['update:modelValue'])

const ENDPOINT = useRuntimeConfig().public.inquiryEndpoint
const PRIVACY_URL = 'https://www.convergenceauto.com/privacy-policy/'
const SMS_URL = 'https://www.convergenceauto.com/sms-policy/'

const blank = () => ({
  first_name: '', last_name: '', position: '', email: '', phone_number: '',
  dealership: '', website_url: '', additional_information: '', consent: false,
})
const form = reactive(blank())
const honeypot = ref('') // left empty by people; bots fill it in
const errors = reactive({})
const status = ref('idle') // idle | sending | sent
const serverError = ref('')
const boxCmp = ref(null)
const box = computed(() => boxCmp.value?.$el ?? null)
let restoreFocus = null

const digits = (s) => String(s || '').replace(/\D/g, '')
const firstName = computed(() => form.first_name.trim())

function validate() {
  for (const k of Object.keys(errors)) delete errors[k]
  if (!form.first_name.trim()) errors.first_name = 'Enter your first name'
  if (!form.position.trim()) errors.position = 'Enter your position'
  const email = form.email.trim()
  if (!email) errors.email = 'Enter your email address'
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Enter a full email address, like name@dealer.com'
  const phone = digits(form.phone_number)
  if (!phone) errors.phone_number = 'Enter your phone number'
  else if (phone.length < 10 || phone.length > 11) errors.phone_number = 'Enter a 10-digit phone number'
  if (!form.consent) errors.consent = 'Check this box so we can reach out'
  return Object.keys(errors).length === 0
}

async function submit() {
  serverError.value = ''
  if (!validate()) {
    await nextTick()
    box.value?.querySelector('[aria-invalid="true"], .inq-consent--error input')?.focus()
    return
  }
  status.value = 'sending'
  const phone = digits(form.phone_number)
  let site = form.website_url.trim()
  if (site && !/^https?:\/\//i.test(site)) site = `https://${site}`
  try {
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        website: honeypot.value,
        fields: {
          ...form,
          phone_number: phone.length === 11 && phone.startsWith('1') ? phone.slice(1) : phone,
          website_url: site,
        },
      }),
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok || !data.ok) throw new Error(data.error || 'Something went wrong sending your message.')
    status.value = 'sent'
    await nextTick()
    box.value?.querySelector('.inq-done button')?.focus()
    window.dataLayer?.push({ event: 'inquiry_submitted', form: 'talk_to_our_team' })
  } catch (e) {
    status.value = 'idle'
    serverError.value = e instanceof Error && e.message !== 'Failed to fetch'
      ? e.message
      : "We couldn't reach our server. Check your connection and try again, or call (410) 384-6518."
  }
}

function close() {
  emit('update:modelValue', false)
}

function onKey(e) {
  if (e.key === 'Escape') { e.preventDefault(); close(); return }
  if (e.key !== 'Tab' || !box.value) return
  if (!box.value.contains(document.activeElement)) { e.preventDefault(); box.value.querySelector('input, button')?.focus(); return }
  const els = [...box.value.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]):not([tabindex="-1"]),textarea,select')]
  if (!els.length) return
  const first = els[0], last = els[els.length - 1]
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
}

watch(() => props.modelValue, async (open) => {
  if (typeof document === 'undefined') return
  if (open) {
    restoreFocus = document.activeElement
    if (status.value === 'sent') { Object.assign(form, blank()); status.value = 'idle' }
    document.documentElement.style.overflow = 'hidden'
    document.addEventListener('keydown', onKey)
    await nextTick()
    box.value?.querySelector('input')?.focus()
  } else {
    document.documentElement.style.overflow = ''
    document.removeEventListener('keydown', onKey)
    restoreFocus?.focus?.()
  }
})
onBeforeUnmount(() => {
  if (typeof document === 'undefined') return
  document.documentElement.style.overflow = ''
  document.removeEventListener('keydown', onKey)
})
</script>

<template>
  <Teleport to="body">
    <div v-if="modelValue" class="vm-wrap inq-wrap">
      <button type="button" class="vm-scrim inq-scrim" aria-label="Close" tabindex="-1" @click="close" />
      <ScrollArea ref="boxCmp" class="vm-box inq-box" role="dialog" aria-modal="true" aria-labelledby="inq-title" tabindex="-1">
        <div class="inq-head">
          <div class="inq-titles">
            <span class="inq-over">Talk to our team</span>
            <h3 id="inq-title" class="inq-title">{{ status === 'sent' ? `Thanks${firstName ? `, ${firstName}` : ''}!` : "Let's bring your customers back." }}</h3>
          </div>
          <button type="button" class="vm-x inq-x" aria-label="Close" @click="close">
            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </div>

        <div v-if="status === 'sent'" class="inq-done" role="status">
          <span class="inq-done__icon" aria-hidden="true">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5L20 7" /></svg>
          </span>
          <p>Your message is on its way to our team, and we'll be in touch soon. Need us sooner? Call <a href="tel:+14103846518">(410) 384-6518</a>, Mon–Fri 9–5 ET.</p>
          <button type="button" class="btn-neon inq-btn" @click="close">Done</button>
        </div>

        <form v-else class="inq-form" novalidate @submit.prevent="submit">
          <p class="inq-lead">Tell us a little about you and your dealership. A member of our team will reach out to walk you through Pipelines, Profiles, TouchPoints and TrafficGauge.</p>
          <div class="inq-grid">
            <TextField v-model="form.first_name" label="First name" required autocomplete="given-name" name="first_name" :error="errors.first_name" />
            <TextField v-model="form.last_name" label="Last name" autocomplete="family-name" name="last_name" />
            <TextField v-model="form.position" class="inq-full" label="Position" required autocomplete="organization-title" name="position" placeholder="General Manager, Service Director…" :error="errors.position" />
            <TextField v-model="form.email" label="Email" type="email" required autocomplete="email" name="email" :error="errors.email" />
            <TextField v-model="form.phone_number" label="Phone number" type="tel" required autocomplete="tel" name="phone" placeholder="(555) 555-5555" :error="errors.phone_number" />
            <TextField v-model="form.dealership" label="Dealership" autocomplete="organization" name="dealership" />
            <TextField v-model="form.website_url" label="Website" type="url" autocomplete="url" name="website_url" placeholder="yourdealership.com" />
            <TextArea v-model="form.additional_information" class="inq-full" label="Anything else we should know?" :rows="3" name="additional_information" />
          </div>

          <!-- Honeypot: hidden from people and screen readers; bots fill it in. -->
          <div class="inq-hp" aria-hidden="true">
            <label>Website <input v-model="honeypot" type="text" name="website" tabindex="-1" autocomplete="off" /></label>
          </div>

          <div :class="['inq-consent', { 'inq-consent--error': errors.consent }]">
            <Checkbox v-model="form.consent" name="consent">
              I agree to be contacted by Convergence by text, email and phone about my inquiry, and I've reviewed the
              <a :href="PRIVACY_URL" target="_blank" rel="noopener">privacy policy</a> and
              <a :href="SMS_URL" target="_blank" rel="noopener">SMS policy</a>. Reply STOP at any time to opt out. Msg &amp; data rates may apply.
            </Checkbox>
            <p v-if="errors.consent" class="inq-err">{{ errors.consent }}</p>
          </div>

          <p v-if="serverError" class="inq-alert" role="alert">{{ serverError }}</p>

          <div class="inq-actions">
            <button type="submit" class="btn-neon inq-btn" :disabled="status === 'sending'">
              {{ status === 'sending' ? 'Sending…' : 'Send message' }}
            </button>
            <span class="inq-note">Prefer the phone? <a href="tel:+14103846518">(410) 384-6518</a></span>
          </div>
        </form>
      </ScrollArea>
    </div>
  </Teleport>
</template>

<style>
.inq-wrap { position: fixed; inset: 0; z-index: 95; display: flex; align-items: center; justify-content: center; padding: 24px; box-sizing: border-box; font-family: Inter, ui-sans-serif, system-ui, sans-serif; }
.inq-scrim { position: absolute; inset: 0; border: 0; background: rgba(0, 0, 0, 0.78); cursor: pointer; }
.inq-box { position: relative; width: 100%; max-width: 640px; max-height: 100%; background: #16141c; border: 1px solid #2b2836; border-radius: 16px; padding: 24px; box-sizing: border-box; display: flex; flex-direction: column; gap: 20px; box-shadow: 0 16px 40px rgba(0, 0, 0, 0.6), 0 4px 12px rgba(0, 0, 0, 0.5); color: #f4f2ee; outline: none; }
.inq-head { display: flex; align-items: flex-start; gap: 16px; }
.inq-titles { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 4px; }
.inq-over { font: 600 12px/16px 'Inter Tight', Inter, sans-serif; letter-spacing: 0.08em; text-transform: uppercase; color: #80e55c; }
.inq-title { margin: 0; font: 600 28px/34px Rubik, sans-serif; letter-spacing: -0.01em; color: #f4f2ee; }
.inq-x { flex: none; width: 44px; height: 44px; border-radius: 50%; border: 1px solid #2b2836; background: transparent; color: #f4f2ee; display: flex; align-items: center; justify-content: center; cursor: pointer; }
.inq-lead { margin: 0 0 4px; font-size: 15px; line-height: 22px; color: #aca7b8; }
.inq-form { display: flex; flex-direction: column; gap: 16px; }
.inq-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }
.inq-full { grid-column: 1 / -1; }
.inq-box .cv-input, .inq-box .cv-textarea { background: #000; }
.inq-hp { position: absolute; left: -10000px; width: 1px; height: 1px; overflow: hidden; }
.inq-consent { padding: 14px 16px; border: 1px solid #2b2836; border-radius: 12px; background: #100e15; }
.inq-consent--error { border-color: #ff8b7a; }
.inq-consent .cv-check__label { font: 400 13px/20px Inter, sans-serif; color: #aca7b8; }
.inq-consent a, .inq-done a, .inq-note a { color: #d4c9f4; text-decoration: underline; text-underline-offset: 2px; }
.inq-consent a:hover, .inq-done a:hover, .inq-note a:hover { color: #80e55c; }
.inq-err { margin: 8px 0 0 30px; font: 400 12px/16px Inter, sans-serif; color: #ff8b7a; }
.inq-alert { margin: 0; padding: 12px 14px; border-radius: 8px; background: #3a1712; color: #ffb4a8; font-size: 14px; line-height: 20px; }
.inq-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 20px; }
.inq-btn { display: inline-flex; align-items: center; justify-content: center; height: 48px; padding: 0 28px; border: 0; border-radius: 8px; background: #80e55c; color: #000; font: 600 15px/20px Inter, sans-serif; cursor: pointer; }
.inq-btn:disabled { opacity: 0.6; cursor: progress; }
.inq-note { font-size: 13px; color: #8e889c; }
.inq-done { display: flex; flex-direction: column; align-items: flex-start; gap: 16px; }
.inq-done p { margin: 0; font-size: 16px; line-height: 26px; color: #aca7b8; }
.inq-done__icon { width: 52px; height: 52px; border-radius: 50%; background: #80e55c; display: flex; align-items: center; justify-content: center; }
@media (max-width: 560px) {
  .inq-wrap { padding: 12px; }
  .inq-box { padding: 18px; gap: 16px; }
  .inq-grid { grid-template-columns: minmax(0, 1fr); }
  .inq-title { font-size: 24px; line-height: 30px; }
  .inq-btn { width: 100%; }
}
</style>
