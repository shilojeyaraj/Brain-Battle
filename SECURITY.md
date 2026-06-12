# Security Policy

## Supported versions

Brain Battle is a continuously deployed web application. Security fixes are
applied to the latest version running on `main`. There are no separately
maintained older release lines.

| Version         | Supported |
| --------------- | --------- |
| Latest (`main`) | ✅        |
| Older commits   | ❌        |

## Reporting a vulnerability

**Please do not open a public GitHub issue for security vulnerabilities.**

Instead, report it privately via one of:

- **Email:** shilo@coincidencelabs.com
- **GitHub:** [Private vulnerability reporting](https://github.com/shilojeyaraj/Brain-Battle/security/advisories/new)
  (Security → Advisories → Report a vulnerability)

Please include:

- A description of the vulnerability and its potential impact.
- Steps to reproduce (proof-of-concept if possible).
- Any suggested remediation.

## What to expect

- **Acknowledgement** within 3 business days.
- **Triage and assessment** within 7 business days, including a severity rating.
- **Resolution updates** as we work on a fix. We aim to patch high-severity
  issues promptly and will coordinate disclosure timing with you.

## Disclosure policy

We follow responsible/coordinated disclosure. Please give us a reasonable window
to release a fix before any public disclosure. We are happy to credit reporters
who wish to be acknowledged.

## Scope

In scope: this repository's source code and the deployed application.
Out of scope: third-party services we depend on (Supabase, Stripe, Vercel,
Sentry, PostHog) — report those to the respective vendors.
