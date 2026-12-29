# Public showcase — 2026-12-02

Status: implementation and local validation complete. Owner authorized commit and push on 2026-12-02. Deployment verification is pending publication; the checks below describe the local build. No Vercel domain settings changed.

Branch: `feat/lab-showcase`, based on `005a824` from `origin/main`.
Worktree: `/home/cauz/Desktop/A.Personal/Portfolio/Cauz-Freelance-showcase`.
The existing portfolio and hosting checkouts were left unchanged.

## Pages

- `/`: C-LAB-led introduction, screenshots and links to the walkthrough, followed by the existing projects, services and contact form. General marketing copy replaced with specific descriptions.
- `/lab`: existing published status retained, with a screenshot and walkthrough link first. Hosting section moved below status and hardware. Hosting contact links and section anchors retained. Overstated backup/container claims corrected.
- `/lab/build`: static walkthrough of the panel, phone, storage, recovery and public/private access roles. Works without JavaScript; the small script only shares the existing theme preference. Added to the sitemap.

`public/showcase.css` supplies the mint/coral palette in both themes, a full-width layout, horizontal desktop navigation, rounded surfaces and larger project previews. The old enclosing dashboard frame and desktop sidebar were removed. Mobile navigation remains available. The logo and SVG favicons now match the current rounded C-LAB mark. The existing static lab CSP remains unchanged. No additional API, credentials or private service connections were added. Contact API and status polling code were not changed.

## Images and claims

`public/lab/images/` contains screenshots generated from the real HomeLab interface code with synthetic fixtures, not live data. Captions state this. The phone previews are browser renders at 940 × 423 CSS pixels, not actual-device photographs or a new measurement of the phone viewport. All three files were visually reviewed; no private addresses, account names or real media filenames appear.

Source: `HomeLab-panel-usability/infrastructure/dashboard/tests/usability.browser.cjs`, with a temporary capture variant for the panel viewport (1512 × 1150). Fixture navigation/state checks passed during generation. UI and storage descriptions were checked against current HomeLab documentation and implementation context. No new hardware, uptime or performance claims were invented.

## Validation

- `npm ci`: completed. Existing lockfile retained. Audit reports one critical transitive `cross-spawn` advisory (Windows batch-file command injection); dependencies were not changed as part of this presentation work.
- `npm run build`: passes, including Next.js lint/type validation, without warnings.
- New palette foreground, muted, link and coral text against base/card backgrounds: minimum calculated contrast 7.73:1 dark and 5.15:1 light. This is a palette check, not a full accessibility audit.
- `NODE_PATH=/home/cauz/scratch-pw/node_modules node tests/showcase.browser.cjs`: run against the production build at 127.0.0.1:3210. Passed all 24 route/theme/viewport combinations at 1440, 768, 390 and 320 CSS pixels. Covers mobile menu open/close/Escape, dark/light, internal links, images, fragment targets, strict lab CSP, theme persistence, keyboard focus, hosting preselection, invalid contact form and synthetic stale/unavailable feed. No contact messages are sent.
- Actual public homepage and `/lab` were opened in Chromium for before screenshots. New pages are local browser previews, not a deployed-site check.
- No physical-phone test is relevant to this public-site update; no physical-device browser check was performed.

Review images: `/home/cauz/Pictures/Cauz-public-20261202/`.
Review patch: `/home/cauz/Cauz-public-showcase-review.patch` (includes new static files and binary images).

## Domain switch

Canonical URLs, sitemap base and social-image URLs still use `https://cauz.is-a.dev`. When the owner switches the Vercel domain to `cauzlab.in`, update `content/site.json` and the static metadata in `public/lab/index.html` and `public/lab/build.html` together. The existing absolute project/external links remain intentional. This change does not perform the domain switch.

## 2026-12-10: Lagoon plain restyle (supersedes the mint/coral palette and both themes above)

The public pages (`/`, `/lab`, `/lab/build`, `/client-status`) now use the C-LAB control panel's Lagoon plain design: dark only, neutral surfaces, one lime accent, Inter self-hosted, floating glass top bar plus a mobile tab bar, no sidebar, no theme toggle. Everything lives in `public/lagoon.css` (replaces `tokens.css`, `panel.css`, `showcase.css`, `lab/lab.css`, `lab/hosting.css`). Source of truth: `docs/design/ayaan-dashboard-v2-2026-12-08/` in the homeserver repo. `/lab` leads with a status sentence computed from the real snapshot (it never says "running" when services are stopped, stale or unreachable). Preview images are the design mockups (sample data) plus the display's own clock page; social cards are rebuilt with `scripts/render-social.cjs` as `*-lagoon-v1.png`. Tests: `tests/*.browser.cjs` accept `CHROMIUM_PATH`.

## 2026-12-29: Aurora look (supersedes Lagoon plain)

The public pages (`/`, `/lab`, `/lab/build`, `/client-status`) now match the current C-LAB dashboard: dark teal sky, hills, die-cut stickers, one apricot action colour, Schibsted Grotesk.

- `public/aurora.css` replaces `public/lagoon.css`. The `lg-*` class names and the ids that `public/lab/app.js` and the tests use did not change.
- `public/sky.svg`, `public/hills*.svg` and `public/stickers/*.svg` are plain files, so the strict `/lab` policy still allows no inline scripts or styles.
- A project's `sticker` in `content/projects.json` puts it on the hills of the home page; the first eight show, C-LAB included.
- Screenshots in `public/lab/images/` are the real dashboard and phone display with sample data.
- `public/social/*-aurora-v1.png` come from `scripts/render-social.cjs`.
- `/client-status` changed colours and font only. `viewer.js` and its policy are untouched.
