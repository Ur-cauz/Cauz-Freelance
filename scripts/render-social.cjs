// Social preview cards in the Lagoon plain look (dark, neutral, one lime accent).
// Rebuild with NODE_PATH pointing to an installed Playwright package; set CHROMIUM_PATH to use a specific browser.
const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
const pub = path.join(__dirname, '../public');
const b64 = (f) => fs.readFileSync(f).toString('base64');
(async () => {
  const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH, args: ['--no-sandbox'] } : {}) });
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  const image = b64(path.join(pub, 'lab/images/control-panel.png'));
  const font = b64(path.join(pub, 'fonts/inter.woff2'));
  const mark = '<svg viewBox="0 0 256 256" width="46" height="46"><path fill="#f2f2f3" d="M205.287 58.41 A104 104 0 1 0 205.287 197.59 A18 18 0 0 0 178.534 173.501 A68 68 0 1 1 178.534 82.499 A18 18 0 0 0 205.287 58.41 Z"/><path fill="#d2ff4a" d="M116 78 Q130 78 130 92 V138 H160 Q174 138 174 152 Q174 166 160 166 H116 Q102 166 102 152 V92 Q102 78 116 78 Z M234 128 A14 14 0 1 1 206 128 A14 14 0 1 1 234 128 Z"/></svg>';
  for (const [name, title, description] of [
    ['home', 'Cauzlab.', 'My home server.<br>The tools I build for it.'],
    ['lab', 'Inside C-LAB.', 'A custom control panel.<br>A lab I run at home.']
  ]) {
    await page.setContent(`<!doctype html><html><head><style>
      @font-face{font-family:Inter;src:url(data:font/woff2;base64,${font}) format("woff2");font-weight:400 700}
      *{box-sizing:border-box}body{margin:0;width:1200px;height:630px;overflow:hidden;background:linear-gradient(180deg,#121315,#0e0f11);color:#f2f2f3;font-family:Inter,sans-serif}
      main{position:relative;padding:56px 64px;height:100%}.brand{display:flex;align-items:center;gap:14px;font-size:24px;font-weight:650;letter-spacing:-.01em}
      .tag{color:#b8bac0;font-size:20px;font-weight:550;margin-top:64px}
      h1{font-size:84px;font-weight:700;letter-spacing:-3px;line-height:1.04;margin:14px 0 22px}p{font-size:30px;line-height:1.4;font-weight:500;color:#b8bac0;margin:0}
      .preview{position:absolute;left:640px;top:96px;width:620px;height:440px;border-radius:28px;overflow:hidden;background:#18191c;box-shadow:inset 0 0 0 1px rgba(255,255,255,.1),0 24px 70px rgba(0,0,0,.5)}
      img{width:100%;display:block;object-fit:cover;object-position:top;opacity:.98}
      footer{position:absolute;bottom:44px;left:64px;display:flex;align-items:center;font-size:22px;font-weight:600;color:#f2f2f3}footer i{display:inline-block;width:10px;height:10px;border-radius:50%;background:#d2ff4a;margin-right:12px}
    </style></head><body><main><div class="brand">${mark} CAUZ / C-LAB</div><div class="tag">Built and run by Cauz</div><h1>${title}</h1><p>${description}</p><div class="preview"><img src="data:image/png;base64,${image}"></div><footer><i></i>cauzlab.in</footer></main></body></html>`);
    await page.locator('img').evaluate((img) => img.decode());
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: path.join(pub, `social/${name}-lagoon-v1.png`) });
  }
  await browser.close();
})();
