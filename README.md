# Cosmic Voyager — space tourism landing page

A one-page site for a fictional space-tourism company: destinations, technology, and a booking section, with the planets as the visual anchor.

**Stack:** plain HTML, CSS and vanilla JavaScript. No build step, no dependencies.

## Run it

```bash
python3 -m http.server 8080
# http://localhost:8080
```

## Structure

```
index.html              nav, hero, #destination, #technology, #booking
styles/
  variables.css         colour and type tokens
  base.css              reset and element defaults
  components.css        buttons, cards, nav
  sections.css          per-section layout
  animations.css        keyframes and reveal states
  main.css              imports the five files above
scripts/
  main.js               nav state, scroll behaviour, section wiring
  hero-animations.js    the hero motion, kept separate so it can be swapped
assets/                 europa.png, mars.png, titan.png
```

## Known limits

- Content is hard-coded; the booking section collects nothing and posts nowhere.
- Planet images are PNGs of a single resolution — no `srcset`, so phones download desktop-size art.
- No tests: the interactive surface is scroll state and a nav toggle.
- Deployed nowhere; this is a local demo.

## License

Not declared.
