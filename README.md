# Photo Calendar Studio

A 100% client-side static web app for creating print-ready **500 × 600 mm** photo wall calendars in the classic 2025 style (`DancingScript` banner & month names, `Roboto` weekday headers and dates, exact 1:1 square photo frames).

All image processing runs locally in the browser — photos are never uploaded to any server.

## Features

- **12 Exact Square Photo Frames (`85.75 × 85.75 mm`)** — bulk upload, drag-and-drop onto any month, drag between months to swap, interactive pan, zoom, and 90° rotation directly on the live preview
- **Custom Title, Year & Birthdays** — works for any year, with automatic Swiss public holiday computation (Standard Swiss, Zurich, or None) and saved birthday list
- **Classic Single-Colour Theme** — default light-blue/pink palette plus preset swatches and continuous hue slider
- **Print-Ready Export** — renders at full **8000 × 9600 px (406 DPI)** or **5906 × 7087 px (300 DPI)** as JPEG or lossless PNG with embedded physical DPI metadata (`JFIF` / PNG `pHYs`) so print services automatically detect 500 × 600 mm

## Running Locally

Because ES modules and bundled fonts are loaded over HTTP, serve the folder with any static file server:

```bash
# Python 3
python -m http.server 8080

# or Node / npx
npx serve .
```

Then open `http://localhost:8080` in your browser.

## Deploying

This directory is pure static files (`index.html`, `styles.css`, `app.js`, `renderer.js`, `fonts/`). Deploy directly to GitHub Pages, Cloudflare Pages, or Netlify with no build step required.
