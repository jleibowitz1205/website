// The four products, in journey order. Each has its own page (/platform/<key>, see logic/pages.js).
// Copy only says what the rest of the site and the Google Business Profile already say about each product.
export const PRODUCTS = [
  {
    k: 'pipelines', name: 'Pipelines', video: '/assets/video/pipelines.mp4',
    tagline: 'Your DMS and CRM data, connected and ready to work.',
    intro: 'Pipelines connects to your DMS and ingests your customer, vehicle, sales and service data. It is where every Convergence program starts: the records your dealership already owns become the fuel for every campaign that follows.',
    points: [
      'Connects to your DMS and CRM',
      'Brings in customer, vehicle, sales and service records',
      'Hands clean, current data to Profiles',
    ],
  },
  {
    k: 'profiles', name: 'Profiles', video: '/assets/video/profiles.mp4',
    tagline: 'The right audience for every campaign.',
    intro: 'Profiles refines the data Pipelines ingests into audience segments built around your goals, so each message goes to the customers it was written for.',
    points: [
      'Sales audiences: equity, trade-in and lease-end owners',
      'Service audiences: maintenance due and lapsed service customers',
      'Recall audiences: owners with open safety recalls',
    ],
  },
  {
    k: 'touchpoints', name: 'TouchPoints', video: '/assets/video/touchpoints.mp4',
    tagline: 'Relevant, customized messages at the moments that matter most.',
    intro: 'TouchPoints delivers relevant, customized messages through multiple channels at the moments that matter most. It reaches customers by text first, and email too, with AI and human agents from our own BDC handling every reply.',
    points: [
      'Personal texts with each customer’s name, vehicle and offer',
      'Automatic follow-ups when there is no reply',
      'Appointments booked straight into your CRM and service scheduler',
    ],
  },
  {
    k: 'trafficgauge', name: 'TrafficGauge', video: '/assets/video/trafficgauge.mp4',
    tagline: 'See what every campaign brought back.',
    intro: 'TrafficGauge is the reporting stack that gauges how every executed campaign performed. Every rooftop sees its own program, and dealer groups see them all side by side in the client portal.',
    points: [
      'Messages sent, reply rate, appointments and cars sold',
      'Results by campaign type: service, sales and equity',
      'Every rooftop on its own, or a whole dealer group together',
    ],
  },
]
