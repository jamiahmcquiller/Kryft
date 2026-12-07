# Public site browser checks

From a clean checkout, install Python Playwright and Chromium:

```sh
python -m pip install playwright
python -m playwright install chromium
python qa/check_public_journey.py
```

To use an existing Chromium binary, pass `--chromium /path/to/chromium`.

The checks use a temporary loopback HTTP server for the checkout and block browser traffic to any other origin. They also block write methods. Checkout addresses are compared as text only; no payments, scans, form submissions, credentials, or third-party service calls are exercised.

## Baseline run

Source: `885ef4f715d6a4b88cfb77351319a49fa13fde89`, December 7, 2026. All eight Chromium configurations passed: 320, 390, 820 and 1440 CSS px in light and dark appearance, with reduced motion enabled.

Covered: sample chooser deep links; accessible Scan/Report/Re-scan keyboard selection and recorded replay; quarterly selection with reduced motion; responsive menu and keyboard close; five prices and matching Stripe link destinations on the homepage and pricing page; written-authorization guidance.

Not covered: live provider availability, form delivery, Stripe configuration, Safari/WebKit fidelity, or a real scan. Run the check again before future website changes are merged; keep live checkout verification separate from the browser fixture.
