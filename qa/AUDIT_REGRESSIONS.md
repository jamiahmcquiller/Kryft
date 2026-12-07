# Marketing audit regression checks

Base: [audit and Stripe review #5](https://github.com/jamiahmcquiller/Kryft/pull/5), not the currently deployed site. The checker only serves a local checkout of the code.

Run with Python 3 and Playwright's Chromium browser installed:
`python3 qa/check_audit_regressions.py`. Set `CHROMIUM` to an existing Chromium executable if needed. Testing does not automatically install tools or require a signed-in session.

The eight routes run at 320, 390, 820, and 1440 pixels in both device themes. The check guards desktop and mobile menus and their anchors, the standalone Products redirect, the reported legacy light-mode contrast areas, a clearly labeled offline Developer sample, and honest Contact Sales availability. It inspects four verified **known link destinations** by DOM text only and requires the old Re-scan link to remain disabled on this review branch. When a separately approved replacement link becomes available, update that assertion with the verified $149 one-time price and checkout URL.

No provider requests, test payments, form submissions, DNS lookups, or assessments. The browser accepts only static loopback GETs, rejects unexpected traffic, and fails if any was attempted. Passing is not a checkout or delivery test.
