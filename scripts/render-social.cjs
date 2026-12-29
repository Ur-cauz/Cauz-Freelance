// Social preview cards in the C-LAB Aurora look: the site's own sky, hills and stickers.
// Rebuild with NODE_PATH pointing to an installed Playwright package; set CHROMIUM_PATH to use a specific browser.
const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
const pub = path.join(__dirname, '../public');
const uri = (f, type) => `data:${type};base64,${fs.readFileSync(path.join(pub, f)).toString('base64')}`;
const svg = (f) => uri(f, 'image/svg+xml');
const row = (ids) => ids.map((id, i) => `<img class="st" style="left:${(i + 0.5) * 100 / ids.length}%;top:${[8, 44, 0, 52, 14, 40, 4][i]}px;rotate:${[-7, 6, -4, 7, -6, 5, -7][i]}deg" src="${svg(`stickers/${id}.svg`)}">`).join('');
(async () => {
  const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH, args: ['--no-sandbox'] } : {}) });
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  const font = uri('fonts/schibsted-grotesk.woff2', 'font/woff2');
  for (const [name, title, line, ids] of [
    ['home', 'I build web apps, bots, home servers and circuit boards.', 'cauzlab.in', ['lab', 'cjam', 'rispense', 'music', 'dashboard', 'gamebox', 'washer']],
    ['lab', 'C-LAB is the server I run at home.', 'cauzlab.in/lab', ['jellyfin', 'vault', 'dns', 'siren', 'automation', 'minecraft', 'links']]
  ]) {
    await page.setContent(`<!doctype html><html><head><style>
      @font-face{font-family:SG;src:url(${font}) format("woff2");font-weight:400 900}
      *{box-sizing:border-box}body{margin:0;width:1200px;height:630px;overflow:hidden;position:relative;background:#03141b url(${svg('sky.svg')}) 0 0/100% 900px no-repeat;color:#f1fffa;font-family:SG,sans-serif}
      h1{position:absolute;left:64px;top:104px;margin:0;width:1040px;font-size:88px;font-weight:800;letter-spacing:-.052em;line-height:1;text-wrap:balance}
      p{position:absolute;left:66px;top:48px;margin:0;font-size:30px;font-weight:700;color:#d8f4eb}
      .hills{position:absolute;left:0;bottom:-120px;width:1200px;height:330px}.row{position:absolute;left:30px;right:30px;top:368px;height:200px}
      .st{position:absolute;width:150px;height:150px;margin-left:-75px;filter:drop-shadow(0 2px 2px rgba(0,0,0,.4)) drop-shadow(0 10px 12px rgba(0,0,0,.35))}
    </style></head><body><p>${line}</p><h1>${title}</h1><img class="hills" src="${svg('hills-plain.svg')}"><div class="row">${row(ids)}</div></body></html>`);
    await page.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map((i) => i.decode())]));
    await page.screenshot({ path: path.join(pub, `social/${name}-aurora-v1.png`) });
  }
  await browser.close();
})();
