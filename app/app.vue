<script setup>
// Gives the browser window's own scrollbar the Convergence UI look (same as every ScrollArea on the site).
// nuxt.config also puts its class on <html>, so the branded bar shows on first paint, before the app starts.
import { ScrollArea } from '@jleibowitz1205/ui-components'
</script>

<template>
  <ScrollArea page />
  <NuxtPage />
</template>
