# Client status on cauzlab.in — 2026-12-02

Owner requested the custom-domain links and deployment through the existing GitHub →
Vercel integration. The new clean route is `https://www.cauzlab.in/client-status`.
The apex domain keeps its existing redirect to www. No DNS or Vercel domain change.

The static encrypted viewer is copied from HomeLab's
`infrastructure/client-status/viewer/`. `viewer.js` remains unchanged; the page
HTML and CSS provide the clean `/client-status/` asset paths, noindex metadata and
the responsive Field Console layout. Preserve those hosting-specific HTML paths
when synchronising from HomeLab.

The page has no React bootstrapping or analytics. It keeps the strict CSP, allows only
GitHub API/raw encrypted-envelope fetches, sets no-referrer, and is excluded from
robots/sitemap with noindex response headers. AES-GCM keys stay in the URL fragment.
No private share registry, server credentials or client data is included in this repo.
Existing GitHub Pages links remain usable; new dashboard links use the new domain
without rotating stored share IDs/keys. HomeLab link-generator rollout is separate.

Validation: before publication, the production Next build (including lint/type
checks) and `tests/client-status.browser.cjs` passed against localhost:3212. The
browser flow uses an encrypted synthetic record and checks decryption, wrong-key
refusal, fragment preservation through the trailing-slash redirect, no keys in
requests, no referrer on feed fetches, CSP/noindex, desktop/mobile rendering and
unchanged homepage CSP. No real client link was used.

Published 2026-12-06 through the existing GitHub-to-Vercel integration in commit
`2ccb65d`. Live `https://www.cauzlab.in/client-status` returned 200; the live
stylesheet was 5,317 bytes and its SHA-256 matched the published file. A cache-busted
HTML fetch returned the new `#090d10` theme color. No share IDs, keys or client data
were changed. Rollback: revert this public-site change and restore HomeLab's old
viewer base URL; stored shares need no modification.
