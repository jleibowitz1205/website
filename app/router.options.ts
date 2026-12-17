import type { RouterConfig } from '@nuxt/schema'
import { PAGES } from '~/logic/pages.js'

// Every address in logic/pages.js is one page with a view per address. Moving between them (and to a #section),
// logic/home.js runs the transition and scrolls to the right spot itself, so the router must not scroll.
// Anything else (the 404 page): Back/Forward restore where you were, otherwise start at the top.
const SITE_PATHS = new Set(Object.values(PAGES).map((p) => p.path))
const onSite = (path: string) => SITE_PATHS.has(path.replace(/\/+$/, '') || '/')

export default <RouterConfig>{
  scrollBehavior(to, from, saved) {
    if (onSite(to.path) && onSite(from.path)) return false
    if (saved) return saved
    if (to.hash) return { el: to.hash }
    return { top: 0 }
  },
}
