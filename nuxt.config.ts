// Convergence website (Nuxt). Every page is pre-rendered to plain HTML at build time (`npm run generate`),
// so Google reads the full content and Vercel serves static files.
export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  ssr: true,
  devtools: { enabled: false },

  css: [
    // Convergence UI brand tokens (--primary, --surface, --space-4 ...). Dark theme matches the site.
    // Component styles: pages import only the components they use from '@jleibowitz1205/ui-components'
    // (only those get bundled); the inquiry form uses TextField, TextArea and Checkbox.
    '@jleibowitz1205/ui-components/tokens.css',
    '@jleibowitz1205/ui-components/styles.css',
    '~/assets/css/site.css',
  ],

  app: {
    head: {
      htmlAttrs: { lang: 'en', 'data-theme': 'dark', class: 'cv-scroll-page cv-scroll-page--tone-auto' },
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'theme-color', content: '#000000' },
      ],
      link: [
        { rel: 'icon', href: '/favicon.ico', sizes: 'any' },
        { rel: 'icon', type: 'image/png', sizes: '32x32', href: '/favicon-32.png' },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Inter+Tight:wght@500;600&family=Rubik:wght@500;600;700&display=swap' },
      ],
      // Without JavaScript the intro never plays, so don't cover the page.
      noscript: [{ innerHTML: '<style>.intro-cover{display:none}</style>' }],
    },
  },

  runtimeConfig: {
    public: {
      // Convergence Base endpoint that saves "Talk to our team" inquiries (website-only CORS)
      inquiryEndpoint: 'https://database.convergenceauto.ai/api/public/website-inquiry',
      // Convergence Base endpoint that saves analytics events to Supabase (public.website_events).
      // See app/analytics/tracker.js. Local dev only logs events unless analyticsInDev is true.
      analyticsEndpoint: 'https://database.convergenceauto.ai/api/public/website-events',
      analyticsInDev: false,
    },
  },

  nitro: {
    prerender: { routes: ['/', '/platform', '/platform/pipelines', '/platform/profiles', '/platform/touchpoints', '/platform/trafficgauge', '/how-it-works', '/client-portal', '/about'], crawlLinks: true },
  },
})
