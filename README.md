# Convergence website

The Convergence homepage (redesign, Direction A), built with [Nuxt](https://nuxt.com). Every page is pre-rendered to plain HTML at build time, so search engines read the full content and Vercel serves static files.

| Path | What |
| --- | --- |
| `app/pages/index.vue` | The homepage: markup, page titles and social tags, and the journey animation |
| `app/logic/home.js` | Page logic: scroll-spy nav, metric counters, "How it works" stepper, intro video, sample TrafficGauge report, product video modal |
| `app/components/InquiryModal.vue` | "Talk to our team" inquiry form (modal), opened from the re-engagement section and the sidebar's Company list |
| `app/logic/dclogic.js` | Small base class that makes the page logic's `setState()` reactive |
| `app/assets/css/site.css` | Homepage styles |
| `public/` | Files served as-is: logo, intro and product videos, the journey Lottie, favicons, `robots.txt`, `sitemap.xml` |
| `nuxt.config.ts` | Site-wide head (fonts, favicons, dark theme), Convergence UI tokens, pre-rendering |
| `vercel.json` | Build settings and the no-index rule for the temporary domains |

All report figures in the Client portal section are sample data.

## Inquiry form

"Talk to our team" opens `InquiryModal.vue`. Answers are saved to the shared form **Convergence Website** in Convergence Base (database.convergenceauto.ai) through its website-only endpoint `POST /api/public/website-inquiry` (`server/api/public/website-inquiry.ts` in `convergence-base`), keyed by each form field's key (`first_name`, `email`…). Each response becomes a record in that form's table, and any automation on "When a form is submitted" runs as usual. The endpoint accepts only this site's domains (and its Vercel previews). To add a field, add it to the form in Convergence Base, then to the modal with the same key.

The consent text links to the privacy and SMS policies on the current www.convergenceauto.com; bring those pages over before the domain moves.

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

`vercel.json` sends `X-Robots-Tag: noindex, nofollow` on website.convergenceauto.ai and every `*.vercel.app` address, so nothing is indexed before the move. The rule matches by host name, so once convergenceauto.com is added to the project it is indexable with no further change. The page's canonical tag, `robots.txt` and `sitemap.xml` already point at convergenceauto.com. Don't make `robots.txt` block crawling: Google has to be able to fetch a page to see its noindex header.
