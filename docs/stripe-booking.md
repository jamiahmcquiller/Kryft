# Kryft booking and inquiry handoff

The static marketing site uses Stripe-hosted Payment Links, with no Stripe secrets stored in the repository. Home and Pricing must point to the same links. Do not create a second payment integration just for redirects.

| Package | Displayed rate | Provider check, Dec 7, 2026 |
| --- | --- | --- |
| Basic | $299 one time | Active, KRYFT, matching amount |
| Standard | $399 one time | Active, KRYFT, matching amount |
| Premium | $499 one time | Active, KRYFT, matching amount |
| Re-scan | $149 one time | Prior link not found by Stripe; online CTA disabled pending a valid replacement |
| Quarterly monitoring | $129/month | Active, KRYFT, matching recurring amount |

No payment was made and no Stripe settings were changed. Hosted checkout display does not prove money moves, receipts deliver, or a paid booking is fulfilled. Configure receipt/confirmation behavior in the Stripe Dashboard; use a test-mode Payment Link for an end-to-end test before claiming verification. Do not start a scan or treat a redirect as proof of paid status or written authorization. Keep those reviews separate.

## Restore online re-scan booking
1. In the KRYFT Stripe Dashboard select the active one-time USD $149 Re-scan product and copy its payment link. Verify the merchant, product name, amount, and one-time billing on the hosted checkout.
2. In the Re-scan card on **both** Home and Pricing, replace the disabled CTA with the existing book-button styling and the verified link. Remove the availability notice after verification.

## Enable a real inquiries route
Set `data-business-inbox` on the Contact Sales form to the approved public Kryft business email address. The email button opens a completed draft in the visitor's mail app; they must send it. Download remains independent. Until an inbox is approved there is no email button, and the site does not claim that a request was sent. If an approved form receiver is added later, do not show a delivery confirmation until its accepted response has been verified.
