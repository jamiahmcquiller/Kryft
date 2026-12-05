# Kryft
A static GitHub Pages site for Kryft's external vulnerability assessment services. Open the site from an HTTP server at the repository root; paths also work under the published `/Kryft/` prefix.

## Layout and behavior
- The shared navigation, typography, surfaces and responsive styles are in `assets/kryft.css` and `assets/site.js`.
- Page-specific styles and scripts live alongside the shared assets. The original Kryft brand mark and service content remain in the static pages; the product illustrations use original SVG and HTML.
- Product demonstrations and API examples are illustrative. The Scan page looks up public DNS records only. Sales inquiries download locally and are not sent to a server.

## Browser checks
With Playwright and its Chromium installed, run `node tests/browser-smoke.cjs`. Optionally set `CHROMIUM_PATH` to a custom Chromium executable and `KRYFT_SHOTS` to an existing output directory for screenshots. The test starts its own HTTP server. It checks all eight routes across four widths, then exercises the main interactive flows. DNS is tested with a deterministic response fixture, not by depending on the live resolver.

## Appearance
Kryft follows the browser's light/dark preference until a visitor uses the theme button. The chosen mode is stored locally and shared across the site's pages. A visitor who has not chosen a mode sees changes to the device preference immediately. Browser checks exercise both modes at four widths and verify the manual selection survives navigation and reload.
