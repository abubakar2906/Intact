// Screenshots chart.html and chat.html at 1200 by 675, the size of a post image. Run: node render.cjs
// The model logos are read from site/public/logos.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1200, height: 675 }, deviceScaleFactor: 2 });
  for (const n of ['chart', 'chat']) { await p.goto('file://' + __dirname + '/' + n + '.html', { waitUntil: 'networkidle' }); await p.screenshot({ path: __dirname + `/exp04-keys-${n}.png` }); }
  await b.close();
})();
