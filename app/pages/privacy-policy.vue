<script setup>
import html from '~/policies/privacy-policy.html?raw'
</script>

<template>
  <PolicyPage
    title="Privacy Policy"
    description="How Convergence collects, uses and protects your information, and your privacy rights."
    path="/privacy-policy"
    :html="html"
  />
</template>
