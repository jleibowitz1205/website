// Starts the analytics tracker (app/analytics/tracker.js) in the browser and reports
// Nuxt route changes as page views. Events go to Convergence Base, which saves them in
// Supabase (public.website_events). Not loaded during pre-rendering (.client plugin).
//
// Custom events from a component:  useNuxtApp().$track('pricing_toggle', { plan: 'pro' })
import { createTracker } from '~/analytics/tracker.js'

export default defineNuxtPlugin(() => {
  const config = useRuntimeConfig().public
  const router = useRouter()
  const local = ['localhost', '127.0.0.1'].includes(location.hostname)

  // Local dev only logs events to the console, unless analyticsInDev is turned on.
  const tracker = createTracker({
    endpoint: local && !config.analyticsInDev ? null : (config.analyticsEndpoint as string),
    debug: local,
  })

  tracker.page()
  router.afterEach((to, from) => {
    if (to.path !== from.path) nextTick(() => tracker.page(from.path))
  })

  return {
    provide: {
      track: (name: string, props: Record<string, unknown> = {}) => tracker.track(name, props),
    },
  }
})
