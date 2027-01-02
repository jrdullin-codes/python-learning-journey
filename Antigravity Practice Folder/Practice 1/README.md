# Minimal Developer Portfolio

A clean, monochrome portfolio built with vanilla HTML, CSS, and JavaScript — no build step or frameworks required.

## Features

- **Dark / light theme toggle** (defaults to dark monochrome, persists in `localStorage`, zero flash on load)
- **Single-file customization** via [`data.js`](./data.js)
- **Selected projects showcase** with category filters, grid/list layout toggle, and custom geometric SVG previews
- **Accessible project detail modal** with `Esc` close, backdrop click, and keyboard focus management
- **Live local time**, copy-to-clipboard email button with toast feedback, responsive mobile menu, and scroll-reveal animations

## Quick Customization

Open `data.js` and update `window.PORTFOLIO_DATA`:

1. `profile` — name, monogram, role, availability status, bio, location, timezone, and email
2. `socials` — GitHub, LinkedIn, X/Twitter, and email links
3. `projects` — titles, categories, stacks, highlights, and live/source URLs
4. `about`, `skills`, and `experience` — your narrative, stack groups, and timeline

## Running Locally

Open `index.html` directly in your browser, or serve it locally with Python:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`.
