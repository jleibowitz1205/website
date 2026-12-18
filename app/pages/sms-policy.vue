<script setup>
import html from '~/policies/sms-policy.html?raw'
</script>

<template>
  <PolicyPage
    title="SMS Policy"
    description="Consent and terms for text messages from Convergence. Reply STOP at any time to opt out."
    path="/sms-policy"
    :html="html"
  />
</template>
