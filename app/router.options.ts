import type { RouterConfig } from '@nuxt/schema'

// Home (/) and About (/about) are one page with two views. Moving between them, logic/home.js runs the
// car-lift transition and lands on the right spot itself, so the router must not scroll. Otherwise: Back/Forward
// restore where you were, a #section scrolls to that section, and anything else starts at the top.
const HOME_PAGE = /^\/(about\/?)?$/

export default <RouterConfig>{
  scrollBehavior(to, from, saved) {
    if (to.path !== from.path && HOME_PAGE.test(to.path) && HOME_PAGE.test(from.path)) return false
    if (saved) return saved
    if (to.hash) return { el: to.hash }
    return { top: 0 }
  },
}
