// Every address on the site: its name, search title and description. Each is one view of pages/index.vue.
// Keep public/sitemap.xml in step with this list.
// Home is the full page; the others are the nav tabs (and each product), so each can show up in search on its own.
export const SITE = 'https://www.convergenceauto.com'

export const PAGES = {
  home: {
    label: 'Home',
    path: '/',
    title: 'Convergence | Automotive direct messaging for dealerships',
    description: 'Convergence turns dealership DMS and CRM data into personal texts that bring sales and service customers back, answered by our BDC and booked into your CRM.',
  },
  platform: {
    label: 'Platform',
    path: '/platform',
    title: 'The Convergence platform: Pipelines, Profiles, TouchPoints and TrafficGauge',
    description: 'Four products, one customer journey: from the DMS and CRM data a dealership already owns to the sales or service appointment on the books.',
  },
  pipelines: {
    label: 'Pipelines',
    path: '/platform/pipelines',
    title: 'Pipelines: DMS data integration for dealerships | Convergence',
    description: 'Pipelines connects to your DMS and ingests your customer, vehicle, sales and service data, so every campaign starts from accurate, current records.',
  },
  profiles: {
    label: 'Profiles',
    path: '/platform/profiles',
    title: 'Profiles: dealership customer segmentation | Convergence',
    description: 'Profiles refines the data Pipelines ingests into audience segments built around your goals: equity, lease-end, lapsed service, open recalls and more.',
  },
  touchpoints: {
    label: 'TouchPoints',
    path: '/platform/touchpoints',
    title: 'TouchPoints: dealership texting with AI and BDC replies | Convergence',
    // Opening line matches the TouchPoints listing on the Google Business Profile
    description: 'TouchPoints delivers relevant, customized messages through multiple channels at the moments that matter most, with AI and BDC agents handling every reply.',
  },
  trafficgauge: {
    label: 'TrafficGauge',
    path: '/platform/trafficgauge',
    title: 'TrafficGauge: dealership campaign reporting and ROI | Convergence',
    description: 'TrafficGauge is the reporting stack that gauges how every campaign performed: messages, replies, appointments set and cars sold, by rooftop.',
  },
  how: {
    label: 'How it works',
    path: '/how-it-works',
    title: 'How it works: sales, service and recall campaigns | Convergence',
    description: 'You share the data, we handle the conversation: personal texts, replies from our BDC, appointments booked into your CRM, and follow-up for months after.',
  },
  portal: {
    label: 'Client portal',
    path: '/client-portal',
    title: 'Client portal: track dealership campaign performance | Convergence',
    description: 'Every rooftop sees its own program and dealer groups see them all side by side: messages sent, reply rate, appointments and cars sold.',
  },
  about: {
    label: 'Leadership Team',
    path: '/about',
    title: 'Leadership Team | Convergence',
    description: 'Meet the Convergence leadership team: dealership operators, data engineers and BDC leaders who bring sales and service customers back to the store.',
  },
}

// The page key for an address (trailing slash allowed); unknown addresses are home.
export function pageForPath(path) {
  const p = (path || '/').replace(/\/+$/, '') || '/'
  return Object.keys(PAGES).find((k) => PAGES[k].path === p) || 'home'
}
