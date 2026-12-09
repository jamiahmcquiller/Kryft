# KAERU

KAERU is an external vulnerability scanning service. It finds what is exposed on your public-facing systems and tells you what to fix first. Leave nothing to luck.

Live site: https://jamiahmcquiller.github.io/kaeru-website/

## Who it is for

Small teams and businesses that need to know what attackers can see from outside, and what to fix first, without hiring a full security team.

## What it does

- Scan: find external vulnerabilities, open ports, exposed services, SSL/TLS setup, and known vulnerabilities, across up to 16 public IPs or hostnames plus one website
- Report: a plain-language report with CVSS scores, a fix-first list, and an executive summary, within 5 business days
- Re-scan: after you fix what the report lists, KAERU scans again and confirms what changed
- Quarterly: a scan every quarter, so new exposures do not sit unnoticed

## How it works

1. Pick a package and pay.
2. Sign the authorization form.
3. KAERU scans your authorized targets and sends your report.

Scanning starts only after written authorization. KAERU does not scan anything without it.

## Plans

- Basic, $299 per scan: scan and report, for a one-time check of your external exposure
- Standard, $399 per scan: scan and report, plus a 30-minute debrief to review the findings
- Premium, $499 per scan: scan and report, debrief, plus one re-scan within 30 days to verify your fixes
- Re-scan, $149 per re-scan: verify fixes from a previous KAERU scan, on the same authorized targets
- Quarterly Monitoring, $129 per month: one scan each quarter, billed monthly

## Limits, stated plainly

- External and public-facing systems only. KAERU does not scan internal networks and does not fix the issues it finds. A re-scan checks whether the reported issues are still visible. It does not apply fixes.
- Quarterly monitoring is periodic, not continuous. It is one scan per quarter, not live monitoring.
- The scan, report, and re-scan examples on the site are samples. They show example findings, not a live scan of your systems.

## This repository

This repository holds the KAERU website only. The scanner itself lives in a separate private repository.

## Built by

Jamiah McQuiller

- GitHub: https://github.com/jamiahmcquiller
- Portfolio: https://jamiahmcquiller.github.io/
