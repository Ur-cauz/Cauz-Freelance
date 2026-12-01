# Client status on cauzlab.in — 2026-12-02

Owner requested the custom-domain links and deployment through the existing GitHub →
Vercel integration. The new clean route is `https://www.cauzlab.in/client-status`.
The apex domain keeps its existing redirect to www. No DNS or Vercel domain change.

The static encrypted viewer is copied from HomeLab's
`infrastructure/client-status/viewer/`. JavaScript and CSS are unchanged; HTML uses
absolute `/client-status/` asset paths for the clean route and adds noindex metadata.
For future synchronisation, preserve these hosting-specific HTML differences.

The page has no React bootstrapping or analytics. It keeps the strict CSP, allows only
GitHub API/raw encrypted-envelope fetches, sets no-referrer, and is excluded from
robots/sitemap with noindex response headers. AES-GCM keys stay in the URL fragment.
No private share registry, server credentials or client data is included in this repo.
Existing GitHub Pages links remain usable; new dashboard links use the new domain
without rotating stored share IDs/keys. HomeLab link-generator rollout is separate.

Validation: production Next build (lint/type checks included), and
`NODE_PATH=/path/to/playwright/node_modules node tests/client-status.browser.cjs`
against localhost:3212 passed. Browser tests use an encrypted synthetic record and
check successful decryption, wrong-key refusal, fragment preservation through the
trailing-slash redirect, no keys in requests, no referrer on feed fetches, CSP/noindex,
desktop/mobile rendering, and unchanged homepage CSP. No real client link was used.
Live publication verification follows the push. Rollback: revert this public-site
change and restore HomeLab's old viewer base URL; stored shares need no modification.
