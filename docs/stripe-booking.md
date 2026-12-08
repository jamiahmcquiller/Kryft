# Kryft booking and inquiry handoff

The static marketing site uses Stripe-hosted Payment Links, with no Stripe secrets stored in the repository. Home and Pricing must point to the same links. Do not create a second payment integration just for redirects.

| Package | Displayed rate | Provider check, Dec 7, 2026 |
| --- | --- | --- |
| Basic | $299 one time | Active, KRYFT, matching amount |
| Standard | $399 one time | Active, KRYFT, matching amount |
| Premium | $499 one time | Active, KRYFT, matching amount |
| Re-scan | $149 one time | Active, KRYFT, matching one-time amount; replacement carried forward from PR #7 |
| Quarterly monitoring | $129/month | Active, KRYFT, matching recurring amount |

No payment was made and no Stripe settings were changed. Hosted checkout display does not prove money moves, receipts deliver, or a paid booking is fulfilled. Configure receipt/confirmation behavior in the Stripe Dashboard; use a test-mode Payment Link for an end-to-end test before claiming verification. Do not start a scan or treat a redirect as proof of paid status or written authorization. Keep those reviews separate.

## Maintain Re-scan checkout
Home and Pricing now use the same replacement link verified in [PR #7](https://github.com/jamiahmcquiller/Kryft/pull/7). Do not restore the previous Stripe URL or the temporary disabled state when applying the audit changes. Verify pricing and merchant again if replacing the link.

## Enable a real inquiries route
Set `data-business-inbox` on the Contact Sales form to the approved public Kryft business email address. The email button opens a completed draft in the visitor's mail app; they must send it. Download remains independent. Until an inbox is approved there is no email button, and the site does not claim that a request was sent. If an approved form receiver is added later, do not show a delivery confirmation until its accepted response has been verified.
