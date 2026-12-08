# Marketing audit regression checks

Base: [audit and Stripe review #5](https://github.com/jamiahmcquiller/Kryft/pull/5), not the currently deployed site. The checker only serves a local checkout of the code.

Run with Python 3 and Playwright's Chromium browser installed:
`python3 qa/check_audit_regressions.py`. Set `CHROMIUM` to an existing Chromium executable if needed. Testing does not automatically install tools or require a signed-in session.

The eight routes run at 320, 390, 820, and 1440 pixels in both device themes. The check guards desktop and mobile menus and their anchors, the standalone Products redirect, the reported legacy light-mode contrast areas, a clearly labeled offline Developer sample, and honest Contact Sales availability. It checks the displayed prices and all five known checkout paths on Home and Pricing, including the verified one-time $149 Re-scan replacement, without following payment links.

No provider requests, test payments, form submissions, DNS lookups, or assessments. The browser accepts only static loopback GETs, rejects unexpected traffic, and fails if any was attempted. Passing is not a checkout or delivery test.

## Sample console accessibility (December 8)

Added keyboard coverage for Scan, Report and Re-scan: arrow wrapping,
Home/End, one active tab and Tab into the selected panel. The checks also
verify reduced-motion replay completes all four recorded steps, the five
sample counts, and the explicitly illustrative re-scan result.

All 64 local route checks passed across four widths and both themes when
this test branch was composed with audit #5 at `b7734c043c5cd9bb18bf2ae176a1d53abfbb84c8`.
This is a test-only branch update; no runtime files, pricing, artwork,
animation, or live deployment changed.
