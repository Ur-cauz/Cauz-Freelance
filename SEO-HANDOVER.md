# Cauzlab SEO — 2026-12-02

Implementation complete and locally tested on `feat/cauzlab-seo`, based on `0bff77e`. Publication follows the owner's existing push authorization. Live deployment and Google indexing are separate checks; no Search Console access or verification is available in this session.

## Changes

- Preferred origin is `https://www.cauzlab.in`, matching the owner's Vercel apex-to-www redirect. All three page canonicals, social-image URLs, Open Graph URLs, robots sitemap reference and sitemap entries now use it.
- Unique titles and descriptions identify Cauz, Cauzlab and C-LAB naturally. Homepage copy explains the relationship; no keyword stuffing or ranking claims.
- Server-rendered WebSite, Person and WebPage JSON-LD on the homepage. Public GitHub is the only sameAs profile. JSON escapes `<` before embedding. No invented reviews, address, organization credentials or search action.
- Visible breadcrumb microdata on both static lab pages. Their strict CSP is unchanged and no inline script was introduced there.
- Permanent redirects from the exact old hostname preserve paths and query strings. Direct static HTML aliases redirect to the clean canonical routes. DNS and Vercel account settings were not modified.
- Theme metadata matches the current palette.

## Validation

- `npm run build`: passed, including lint and type checking, without warnings.
- `NODE_PATH=/home/cauz/scratch-pw/node_modules node tests/seo.browser.cjs`: passed against production build on port 3211. Checks canonical pages without JS; unique titles/descriptions; social images; structured identity; breadcrumb positions; strict lab CSP; robots and sitemap; four old-host redirects including a query; two HTML aliases; unrelated-host negative test.
- `PREVIEW_URL=http://127.0.0.1:3211 SCREENSHOT_DIR=/tmp/cauz-seo-review NODE_PATH=/home/cauz/scratch-pw/node_modules node tests/showcase.browser.cjs`: passed all 24 viewport/theme/route combinations plus existing navigation/contact/status checks. No messages submitted.
- `git diff --check`: passed.

## Owner account steps

The owner confirmed Search Console is not verified yet. Add the Domain property `cauzlab.in` (no protocol, path or www) in Google Search Console. In GoDaddy, add the Google-provided TXT value at `@`, retain other DNS records, then verify in Search Console. Submit `https://www.cauzlab.in/sitemap.xml` and inspect/request indexing for the homepage, `/lab` and `/lab/build`.

Account verification and sitemap submission are not completed by this code change. Google decides indexing, displayed site names and rankings. No first-position claim is made. Once verified, monitor impressions and queries for Cauz and Cauzlab. Link the new domain from the owner's public profiles when appropriate; no external profiles were edited.

References: Google Search Central site-name documentation, SEO starter guide and Search Console DNS ownership verification guide. Existing historical showcase notes describe the pre-migration state; this file supersedes their pending canonical-domain task.
