# Social preview update — 2026-12-02

Replaced homepage and lab-page Open Graph/Twitter artwork references with versioned
1200 × 630 PNGs under public/social. Dark green, mint and coral match showcase.css.
Control panel screenshot is the existing sanitized fixture, labelled demo data.
Homepage, /lab and /lab/build use absolute www.cauzlab.in image URLs.
Old images retained for existing links. No private endpoints or data added.

Rebuild artwork: NODE_PATH=/home/cauz/scratch-pw/node_modules node scripts/render-social.cjs
Requires Playwright and Chromium; no new runtime dependency.

Validation: npm run build passed; tests/seo.browser.cjs passed against production
preview on port 3214 (three routes, server-rendered metadata, image access,
canonical/redirect/CSP checks). Both cards visually inspected in Chromium renders.
Discord and WhatsApp app cache refresh timing is not verified. No test messages sent.
Publication uses the existing authorized GitHub main → Vercel deployment.
Rollback: revert this focused change and push through the same deployment path.
