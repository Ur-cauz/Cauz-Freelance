// Rebuild with NODE_PATH pointing to an installed Playwright package.
const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
(async () => {
  const browser = await chromium.launch({headless:true});
  const page = await browser.newPage({viewport:{width:1200,height:630},deviceScaleFactor:1});
  const image = fs.readFileSync(path.join(__dirname,'../public/lab/images/control-panel.png')).toString('base64');
  for (const [name,title,description] of [
    ['home','Cauzlab.','My home server.<br>The tools I build for it.'],
    ['lab','Inside C-LAB.','A custom control panel.<br>A lab I run at home.']
  ]) {
    await page.setContent(`<!doctype html><html><head><style>
      *{box-sizing:border-box}body{margin:0;width:1200px;height:630px;overflow:hidden;background:#0e1b1a;color:#ecf4ee;font-family:Arial,sans-serif}
      .glow{position:absolute;inset:0;background:radial-gradient(ellipse at 85% 20%,#244f403d,transparent 60%)}
      main{position:relative;padding:54px 58px;height:100%}.brand{display:flex;align-items:center;gap:14px;font-size:22px;font-weight:bold;letter-spacing:2px}
      .mark{background:#b7ebd7;color:#122b25;border-radius:14px;padding:13px 15px;font-size:23px;letter-spacing:-2px}.tag{color:#f0ac98;font-size:17px;letter-spacing:2px;margin-top:58px}
      h1{font-size:76px;letter-spacing:-4px;line-height:1.05;margin:18px 0 22px}p{font-size:29px;line-height:1.5;color:#c2d3cd;margin:0}
      .preview{position:absolute;left:600px;top:120px;width:650px;padding:12px;background:#182d28;border:1px solid #426456;border-radius:22px;transform:rotate(-4deg);box-shadow:0 28px 70px #0007}
      img{width:100%;height:342px;object-fit:cover;object-position:top;display:block;border-radius:12px}.caption{font-size:14px;color:#c2d3cd;padding:12px 5px 2px}
      footer{position:absolute;bottom:46px;left:58px;right:58px;display:flex;justify-content:space-between;border-top:1px solid #365147;padding-top:24px;font-size:20px;color:#b7ebd7}footer span:last-child{color:#f0ac98}
    </style></head><body><div class="glow"></div><main><div class="brand"><span class="mark">CL</span> CAUZ / C-LAB</div><div class="tag">BUILT & RUN BY CAUZ</div><h1>${title}</h1><p>${description}</p><div class="preview"><img src="data:image/png;base64,${image}"><div class="caption">Control panel · demo data</div></div><footer><span>cauzlab.in</span><span>Code. Containers. Home lab.</span></footer></main></body></html>`);
    await page.locator('img').evaluate(img=>img.decode());
    await page.screenshot({path:path.join(__dirname,`../public/social/${name}-mint-coral-v1.png`)});
  }
  await browser.close();
})();
