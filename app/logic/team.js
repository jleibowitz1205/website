/* Leadership Team (components/LeadershipTeam.vue), shown when a visitor opens "About".
 * Jared Leibowitz and Jim Daly are real; the other three are made-up PLACEHOLDERS until the real team is ready.
 * photo: a path under /public (e.g. '/assets/team/jared-leibowitz-v3.webp'); the card shows it square, centered.
 *        Leave it null and the card shows the person's initials instead.
 * linkedin: full profile URL. null keeps the icon but it goes nowhere (placeholder). */
export const TEAM = [
  {
    name: 'Jared Leibowitz',
    title: 'Chief Executive Officer',
    photo: '/assets/team/jared-leibowitz-v3.webp',
    linkedin: 'https://www.linkedin.com/in/jaredleibowitz',
  },
  {
    name: 'Jim Daly',
    title: 'Chief Operating Officer',
    photo: '/assets/team/jim-daly.webp',
    linkedin: 'https://www.linkedin.com/in/james-daly-26525912/',
  },
  {
    name: 'Taylor Brooks',
    title: 'Chief Technology Officer',
    photo: null,
    linkedin: null,
  },
  {
    name: 'Casey Whitman',
    title: 'VP, Client Success',
    photo: null,
    linkedin: null,
  },
  {
    name: 'Riley Chen',
    title: 'Director, BDC Operations',
    photo: null,
    linkedin: null,
  },
]
