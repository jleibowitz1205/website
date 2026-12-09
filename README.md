# Convergence website

Static site for convergenceauto.com (redesign, Direction A). No build step: open `index.html` or serve the folder.

- `index.html` — page template (inside `#tpl`) and styles
- `component.js` — page logic: scroll-spy nav, metric counters, "How it works" stepper, sample TrafficGauge report, product video modal
- `runtime.js` — small renderer that fills the template and patches the DOM (uses `vendor/morphdom.min.js`)
- `main.js` — starts the app and loads the journey Lottie (`assets/convergence-journey-dark.json`, played with `vendor/lottie.min.js`)
- `assets/video/` — the four 30-second product overview videos

Hosted with GitHub Pages from the `main` branch. All report figures in the Client portal section are sample data.
