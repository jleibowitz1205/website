# Convergence website

The Convergence homepage (redesign, Direction A), built with [Nuxt](https://nuxt.com). Every page is pre-rendered to plain HTML at build time, so search engines read the full content and Vercel serves static files.

| Path | What |
| --- | --- |
| `app/pages/index.vue` | The whole site: one page with a view per address (Home, Platform, each product, How it works, Client portal, About). Only the current view is rendered, so every address pre-renders as its own page for search engines; moving between them changes the address without reloading (car-lift transition to and from About, a quick fade otherwise). Also the head tags and the journey animation |
| `app/logic/pages.js` | Every address: its path, search title and description. Add a page here, in `definePageMeta` in `index.vue`, in `nuxt.config.ts` prerender routes and in `public/sitemap.xml` |
| `app/logic/products.js` | The four products' page copy and videos (`components/ProductPage.vue` shows them at `/platform/<product>`) |
| `app/router.options.ts` | Keeps the router from scrolling between the site's addresses (the page logic does it) |
| `app/logic/home.js` | Page logic: views and nav, scroll-spy, metric counters, intro video (Home only), sample TrafficGauge report |
| `app/analytics/tracker.js` | Analytics tracker: visitors, sessions, page views, clicks, calls, forms, scroll, video (see "Analytics") |
| `app/plugins/analytics.client.ts` | Starts the tracker in the browser and reports route changes |
| `app/components/InquiryModal.vue` | "Talk to our team" inquiry form (modal), opened from the re-engagement section and the sidebar's Company list |
| `app/logic/dclogic.js` | Small base class that makes the page logic's `setState()` reactive |
| `app/assets/css/site.css` | Homepage styles |
| `public/` | Files served as-is: logo, link-preview image (`og-image.png`), intro and product videos, the journey Lottie, favicons, `robots.txt`, `sitemap.xml` |
| `nuxt.config.ts` | Site-wide head (fonts, favicons, dark theme), Convergence UI tokens, pre-rendering |
| `vercel.json` | Build settings and the no-index rule for the temporary domains |

All report figures in the Client portal section are sample data.

## Inquiry form

"Talk to our team" opens `InquiryModal.vue`. Answers are saved to the shared form **Convergence Website** in Convergence Base (database.convergenceauto.ai) through its website-only endpoint `POST /api/public/website-inquiry` (`server/api/public/website-inquiry.ts` in `convergence-base`), keyed by each form field's key (`first_name`, `email`…). Each response becomes a record in that form's table, and any automation on "When a form is submitted" runs as usual. The endpoint accepts only this site's domains (and its Vercel previews). To add a field, add it to the form in Convergence Base, then to the modal with the same key.

The consent text links to the privacy and SMS policies on the current www.convergenceauto.com; bring those pages over before the domain moves.

## Analytics

`app/analytics/tracker.js` (started by `app/plugins/analytics.client.ts`) records how people use the site and sends it in small batches to Convergence Base's `POST /api/public/website-events` (`server/api/public/website-events.ts` in `convergence-base`), which saves one row per event in Supabase's `public.website_events` and adds the visitor's country, region and city. The `public.website_sessions` view rolls events up to one row per visit. Both are queryable from Convergence Base Reports and Metabase.

| Event | When |
| --- | --- |
| `page_view` | Each page load or route change, with the referrer |
| `click` | Any link or button (text, section, `data-track` label) |
| `phone_click` / `email_click` | `tel:` / `mailto:` links |
| `outbound_click` / `file_download` | Links to other sites / to PDFs, docs, videos |
| `form_start` / `form_submit` | First field focused / form submitted: which fields were filled, never their values |
| `inquiry_submitted` | The "Talk to our team" form saved (its `dataLayer.push`) |
| `scroll_depth` | 25, 50, 75, 90, 100% of the page |
| `page_exit` | Leaving or hiding the page: engaged time and deepest scroll (can repeat if they come back; use the latest per `page_view_id`) |
| `video_play` / `video_complete` | Videos with player controls, i.e. the product videos (not the intro) |

Every event carries the visitor id (first-party, in `localStorage`, no cookies), session id and number, the session's source (UTM tags, ad click id, referrer, and a `channel`: paid_search, paid_social, organic_search, social, email, sms, campaign, referral, direct), the visitor's first touch, and browser/device details. A session ends after 30 minutes without activity or when someone arrives from a new campaign link.

- **Custom events**: `useNuxtApp().$track('event_name', { detail: 'value' })`, `window.cvTrack(...)`, or `window.dataLayer.push({ event: 'event_name', ... })`. Names are snake_case. Add `data-track="label"` to an element to name its clicks.
- **Leave yourself out**: open the site once with `?cv_optout=1` (per browser; `?cv_optout=0` undoes it). Worth doing on the team's own browsers.
- **Local dev** only logs events to the console. Set `analyticsInDev: true` in `nuxt.config.ts` to send them (localhost is an allowed origin).

## Convergence UI

The shared component library [`@jleibowitz1205/ui-components`](https://github.com/jleibowitz1205/UI-Components) is installed, and its brand tokens are loaded (`--primary`, `--surface`, `--space-4` ...) with the dark theme. To use a component on a page, import just that component (only imported components end up in the download) and add the component styles in `nuxt.config.ts`:

```vue
<script setup>
import { Button, Scorecard } from '@jleibowitz1205/ui-components'
</script>
<template>
  <Button variant="primary">Book a demo</Button>
</template>
```

Anything on the site that scrolls (the sidebar on short windows and in the phone menu, the campaign table, the video and inquiry dialogs) is a `ScrollArea` from the library, so every scrollbar is the branded one. The browser window's own scrollbar gets the same look from `<ScrollArea page />` in `app/app.vue` (plus its class on `<html>` in `nuxt.config.ts`, so it shows on first paint). Don't add a bare `overflow: auto`; wrap the content in `<ScrollArea>` instead.

The package is private, so installing needs `NPM_TOKEN` (a classic GitHub token with `read:packages`). On Vercel it's a team-shared environment variable linked to this project. Locally, set it in your shell before `npm install`. The `.npmrc` here reads it; never commit the token.

## Working on it

```
export NPM_TOKEN=...     # read:packages token
npm install
npm run dev              # local site with live reload
npm run generate         # pre-render into .output/public (what Vercel deploys)
```

## Hosting and workflow

Hosted on Vercel (team: Convergence, project: `website`), deployed straight from this repo.

| Branch | Where it shows up | Who can see it |
| --- | --- | --- |
| `main` | https://website.convergenceauto.ai (live site) | Everyone |
| `staging` | https://website-git-staging-convergence10.vercel.app | Convergence Vercel team members only |
| any other branch | its own `website-git-<branch>-convergence10.vercel.app` preview | Convergence Vercel team members only |

1. Push edits to `staging` (or a feature branch). Vercel builds a preview link in about a minute.
2. Review the preview in the browser.
3. Merge into `main`. Vercel publishes it to the live site.

To undo a bad release, use **Instant Rollback** on the deployment in the Vercel dashboard.

convergenceauto.com will move to this project later; until then the live site is website.convergenceauto.ai.

## Search engines

`vercel.json` sends `X-Robots-Tag: noindex, nofollow` on website.convergenceauto.ai and every `*.vercel.app` address, so nothing is indexed before the move. The rule matches by host name, so once convergenceauto.com is added to the project it is indexable with no further change. The page's canonical tag, structured data (Organization JSON-LD in `app/pages/index.vue`), `robots.txt` and `sitemap.xml` already point at https://www.convergenceauto.com, the address Google has indexed today; when the domain moves, make www the primary domain in Vercel and redirect the bare convergenceauto.com to it. `vercel.json` also 301-redirects the old WordPress post, category and author URLs to the homepage so their links aren't lost. Don't make `robots.txt` block crawling: Google has to be able to fetch a page to see its noindex header.
