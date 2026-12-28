// Convergence website (Nuxt). Every page is pre-rendered to plain HTML at build time (`npm run generate`),
// so Google reads the full content and Vercel serves static files.

// Google Tag Manager container. Its tags are managed at tagmanager.google.com, not here. Skipped in local dev.
const GTM_ID = 'GTM-PFW96SDQ'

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
      script: [{
        key: 'gtm',
        tagPriority: 'high',
        innerHTML: `if(!/^(localhost|127\\.0\\.0\\.1)$/.test(location.hostname))(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${GTM_ID}');`,
      }],
      noscript: [
        // Without JavaScript the intro never plays, so don't cover the page.
        { innerHTML: '<style>.intro-cover{display:none}</style>' },
        {
          key: 'gtm-noscript',
          tagPosition: 'bodyOpen',
          innerHTML: `<iframe src="https://www.googletagmanager.com/ns.html?id=${GTM_ID}" height="0" width="0" style="display:none;visibility:hidden"></iframe>`,
        },
      ],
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
    prerender: { routes: ['/', '/about', '/privacy-policy', '/sms-policy'], crawlLinks: true },
  },
})
