/* Content for the interactive "How it works" section (components/HowItWorks.vue).
 *
 * One conversation per campaign type, split across the four steps. The wording follows the patterns in our
 * real Sales, Service and Recall line threads (CONVERGENCE_SMS.exchanges_messages_all) and the appointment
 * types our BDC books (CONVERGENCE.switchbird_calendar_events: "Sales Appointment To CRM", "Service
 * Appointment", "AI Follow Up"). Dealerships, customers and vehicles are made up: never paste real customer
 * names, numbers or VINs in here.
 *
 * Message kinds:
 *   out      dealership side (campaign text or BDC reply). `by` is the small label above the bubble.
 *   in       the customer
 *   event    a centered status pill (follow-up sent, link opened, recall closed ...)
 *   appt     an appointment card. `dest` says where it landed (CRM or service scheduler).
 *   later    a time-gap divider
 *   profile  the customer moving from one profile (audience) to another
 * Each message has `s`, the step (0-3) it belongs to.
 */

export const STEPS = ['Personal messages', 'Our BDC replies', 'Appointments booked', 'Ongoing engagement']

export const CAMPAIGNS = [
  {
    id: 'sales',
    name: 'Sales',
    blurb: 'Equity, trade-in and lease-end',
    dealer: 'Pine Tree Hyundai',
    initials: 'PH',
    line: 'Sales line',
    customer: 'Lindsey',
    steps: [
      {
        desc: 'We find owners in your DMS with equity, a lease ending or a trade worth chasing, and text each one about their vehicle.',
        points: ['Built from DMS ownership and equity data', 'Their name, vehicle and offer in every text', 'Automatic follow-ups when there is no reply'],
      },
      {
        desc: 'Our AI and human BDC answers in seconds, works through objections like negative equity and steers the customer to a visit.',
        points: ['Replies day or night, in seconds', 'Objections handled, not dropped', 'BDC specialists step in when it matters'],
      },
      {
        desc: 'The moment the customer picks a time, the appointment is pushed to your CRM with notes for your sales team.',
        points: ['Confirmation and calendar links sent', 'Reminders the day before and the morning of', 'Notes on vehicle, payoff and timing'],
      },
      {
        desc: 'After the sale the customer moves into a new profile, so the next conversation fits where they are now: first service, then the next trade.',
        points: ['Profiles refresh as your DMS changes', 'Sales customers become service customers', 'No customer goes quiet'],
      },
    ],
    thread: [
      { s: 0, k: 'out', by: 'Campaign text · Tue 10:00 AM', text: "Hi Lindsey! This is Erin from Pine Tree Hyundai. We're low on pre-owned Hyundais and would love to take a look at your 2022 Palisade. We're offering up to $2,500 over KBB on eligible trades, with rates as low as 0% on select new models. Do you still own your Palisade?" },
      { s: 0, k: 'event', text: 'No reply · follow-up sent 7 days later' },
      { s: 0, k: 'out', by: 'Follow-up text', text: 'Hey Lindsey, it\'s Erin again. Are you still driving your 2022 Palisade?' },
      { s: 0, k: 'in', text: "I am, and I'm interested in what you can do. But I refuse to go upside down." },

      { s: 1, k: 'out', by: 'Convergence BDC · replied in 35 sec', text: "Totally understand, and that's a smart approach. Palisades like yours are holding solid value right now, so the numbers may be better than you'd expect. A quick appraisal shows exactly where you stand, no pressure. Would a weekday or Saturday work better?" },
      { s: 1, k: 'in', text: 'Weekdays are tough with my work schedule. Saturdays are best.' },
      { s: 1, k: 'out', by: 'Convergence BDC', text: "Saturday it is! We're open 9 to 6. Would 10:00 AM or 1:00 PM work better?" },
      { s: 1, k: 'in', text: '10?' },

      { s: 2, k: 'appt', label: 'Sales appointment', when: 'Sat, Dec 12 · 10:00 AM', detail: '2022 Palisade · trade-in appraisal', dest: 'Sent to CRM' },
      { s: 2, k: 'out', by: 'Convergence BDC', text: "You're all set for Saturday at 10:00 AM! Check in at the sales desk and a team member will get your appraisal started. Bring your license and your latest loan statement." },
      { s: 2, k: 'event', text: 'Reminders sent Friday and Saturday morning' },
      { s: 2, k: 'event', tone: 'win', text: 'Lindsey arrived · drove home in a 2026 Santa Fe' },

      { s: 3, k: 'later', text: '5 months later' },
      { s: 3, k: 'profile', from: 'Equity owner', to: 'New owner · first service' },
      { s: 3, k: 'out', by: 'Service campaign text', text: "Hi Lindsey! Your Santa Fe is coming up on its first oil change. Reply with a day and time that works for you and we'll take care of the rest." },
      { s: 3, k: 'in', text: 'Anything Wednesday morning?' },
      { s: 3, k: 'out', by: 'Dana · BDC specialist', text: 'We have 8:30 or 10:00 on Wednesday. Which works best?' },
      { s: 3, k: 'in', text: '8:30!' },
      { s: 3, k: 'appt', label: 'Service appointment', when: 'Wed · 8:30 AM', detail: '2026 Santa Fe · first service', dest: 'In your scheduler' },
    ],
  },
  {
    id: 'service',
    name: 'Service',
    blurb: 'Maintenance and lapsed service',
    dealer: 'Lakeview Toyota',
    initials: 'LT',
    line: 'Service line',
    customer: 'Jennifer',
    steps: [
      {
        desc: 'We reach customers who are due or overdue for maintenance, based on mileage and last visit, with the specials you are running.',
        points: ['Due dates from your DMS service history', 'Your current offers in every text', 'Book-by-text: just reply with a day and time'],
      },
      {
        desc: 'Customers book by replying. Our BDC finds an opening, works out drop-off and pickup, and answers the questions your advisors would.',
        points: ['Real openings, not a "call us" link', 'Drop-off, wait or pickup sorted by text', 'Every reply answered, even after hours'],
      },
      {
        desc: 'The appointment lands in your service scheduler with the details your advisors need, and we send the reminders.',
        points: ['Booked straight into your scheduler', 'Reminders cut no-shows', 'Reschedules handled by text'],
      },
      {
        desc: 'When a service customer shows buying signals, they move into a sales profile and we book an appraisal for your sales team.',
        points: ['Buying signals caught in every reply', 'Service customers become sales leads', 'Appraisals pushed to your CRM'],
      },
    ],
    thread: [
      { s: 0, k: 'out', by: 'Campaign text · Wed 10:08 AM', text: "Hi Jennifer! Is your Tacoma due for service? Get a $69.95 full synthetic oil change at Lakeview Toyota. And you can now book by text! Just reply with a day and time that works for you, and we'll take care of the rest." },
      { s: 0, k: 'in', text: 'Hello, do you have any appointments Wed the 16th for an oil change?' },

      { s: 1, k: 'out', by: 'Dana · BDC specialist · replied in 5 min', text: 'Good morning, Jennifer! We do have openings on the 16th. Would you like a morning or afternoon?' },
      { s: 1, k: 'in', text: 'Could I drop it off around 9 and pick it up around 2?' },
      { s: 1, k: 'out', by: 'Dana · BDC specialist', text: "Absolutely. I'll put you down for a 9:00 drop-off and let the team know you're picking up at 2." },

      { s: 2, k: 'appt', label: 'Service appointment', when: 'Wed, Dec 16 · 9:00 AM', detail: '2023 Tacoma · oil change · pickup 2 PM', dest: 'In your scheduler' },
      { s: 2, k: 'out', by: 'Convergence BDC', text: 'Thanks for choosing Lakeview Toyota! You\'re scheduled for Wed, Dec 16 at 9:00 AM. If anything changes, just text us here.' },
      { s: 2, k: 'in', text: 'Thanks!' },
      { s: 2, k: 'event', text: 'Reminders sent the day before and that morning' },

      { s: 3, k: 'later', text: '9 months later' },
      { s: 3, k: 'out', by: 'Campaign text', text: "Hi Jennifer, your Tacoma is coming up on its 30K service. Reply with a day and time and we'll get you in." },
      { s: 3, k: 'in', text: 'Actually, do you guys buy back trucks? Thinking about something bigger.' },
      { s: 3, k: 'profile', from: 'Service customer', to: 'Trade-in prospect' },
      { s: 3, k: 'out', by: 'Convergence BDC · replied in 30 sec', text: 'We do! Tacomas are in high demand. The appraisal takes about 20 minutes, no obligation. Would Thursday after work or Saturday be better?' },
      { s: 3, k: 'in', text: 'Thursday around 4.' },
      { s: 3, k: 'appt', label: 'Sales appointment', when: 'Thu · 4:00 PM', detail: '2023 Tacoma · appraisal · upgrade', dest: 'Sent to CRM' },
    ],
  },
  {
    id: 'recall',
    name: 'Recall',
    blurb: 'Open safety recalls, fixed at no cost',
    dealer: 'Summit Ford',
    initials: 'SF',
    line: 'Recall line',
    customer: 'David',
    steps: [
      {
        desc: 'We match open recalls to the owners in your DMS and keep reaching out, politely, until the repair is booked.',
        points: ['Open recalls matched by VIN', 'Safety first, no-cost repair, clear next step', 'Weekly follow-ups until it is done'],
      },
      {
        desc: 'Our BDC answers the real questions (how long, is it free, can I wait) and turns the reply into a booked visit.',
        points: ['Answers in seconds, any hour', 'Plans around the customer\'s work day', 'Escalates to your team when needed'],
      },
      {
        desc: 'Recall repairs go straight into your scheduler, so parts and technicians are lined up before the customer arrives.',
        points: ['Booked into your service scheduler', 'Recall details in the appointment notes', 'Completed recalls tracked in TrafficGauge'],
      },
      {
        desc: 'Once the recall is closed, the owner moves into an equity profile, turning a safety visit into a sales opportunity.',
        points: ['Recall customers re-profiled automatically', 'Equity and trade offers when the timing is right', 'Appraisals pushed to your CRM'],
      },
    ],
    thread: [
      { s: 0, k: 'out', by: 'Campaign text · Mon 9:00 AM', text: 'Hello David, this is Summit Ford. Your 2019 F-150 has an open safety recall, and your safety is our top priority. We can take care of it quickly and at no cost. Just reply here to pick a time.' },
      { s: 0, k: 'event', text: 'No reply · reminder sent 7 days later' },
      { s: 0, k: 'out', by: 'Follow-up text', text: 'Hi David, just making sure you saw the recall notice for your F-150. The repair is free and we can work around your schedule.' },
      { s: 0, k: 'in', text: 'How long does it take? I need my truck for work.' },

      { s: 1, k: 'out', by: 'Convergence BDC · replied in 40 sec', text: 'Totally get it. We have early openings so you can be back on the road fast, and you\'re welcome to wait in our lounge. Would tomorrow or Friday work better?' },
      { s: 1, k: 'in', text: 'Friday first thing?' },
      { s: 1, k: 'out', by: 'Convergence BDC', text: 'We open at 7:30. Want the 7:30 slot?' },
      { s: 1, k: 'in', text: 'Perfect' },

      { s: 2, k: 'appt', label: 'Recall repair', when: 'Fri · 7:30 AM', detail: '2019 F-150 · open safety recall', dest: 'In your scheduler' },
      { s: 2, k: 'out', by: 'Convergence BDC', text: "You're booked for Friday at 7:30 AM. Pull into the service drive and we'll get you on your way." },
      { s: 2, k: 'event', tone: 'win', text: 'Recall completed · marked closed' },

      { s: 3, k: 'later', text: '4 months later' },
      { s: 3, k: 'profile', from: 'Open recall', to: 'Equity owner' },
      { s: 3, k: 'out', by: 'Sales campaign text', text: 'Hi David, it\'s Erin at Summit Ford. Trucks like your 2019 F-150 are in high demand and yours may be worth more than you think. Want a quick trade-in number?' },
      { s: 3, k: 'in', text: 'Been eyeing the new Lightning actually. What would you give me?' },
      { s: 3, k: 'out', by: 'Convergence BDC · replied in 25 sec', text: 'Great truck! A 20-minute appraisal gets you a real number, and you can test drive a Lightning while you wait. Saturday at 11 or 2?' },
      { s: 3, k: 'in', text: '11 works' },
      { s: 3, k: 'appt', label: 'Sales appointment', when: 'Sat · 11:00 AM', detail: '2019 F-150 · appraisal · Lightning test drive', dest: 'Sent to CRM' },
    ],
  },
]
