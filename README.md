# Convergence website

Static site for convergenceauto.com (redesign, Direction A). No build step: open `index.html` or serve the folder.

- `index.html` — page template (inside `#tpl`) and styles
- `component.js` — page logic: scroll-spy nav, metric counters, "How it works" stepper, sample TrafficGauge report, product video modal
- `runtime.js` — small renderer that fills the template and patches the DOM (uses `vendor/morphdom.min.js`)
- `main.js` — starts the app and loads the journey Lottie (`assets/convergence-journey-dark.json`, played with `vendor/lottie.min.js`)
- `assets/video/` — the four 30-second product overview videos

All report figures in the Client portal section are sample data.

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

Preview links are hidden from search engines automatically. To undo a bad release, use **Instant Rollback** on the deployment in the Vercel dashboard.

convergenceauto.com will move to this project later; until then the live site is website.convergenceauto.ai.

## Search engines

`vercel.json` sends `X-Robots-Tag: noindex, nofollow` on website.convergenceauto.ai and every `*.vercel.app` address, so nothing is indexed before the move. The rule matches by host name, so once convergenceauto.com is added to the project it is indexable with no further change. Don't add a `robots.txt` that blocks crawling: Google has to be able to fetch a page to see its noindex header.
