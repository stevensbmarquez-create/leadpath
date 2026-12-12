// Genera los íconos PNG de la PWA a partir de public/icon.svg (usa Playwright).
const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const svg = fs.readFileSync('public/icon.svg', 'utf8');
  const b = await chromium.launch();
  const p = await b.newPage();
  const shot = async (size, file, pad = 0) => {
    await p.setViewportSize({ width: size, height: size });
    const inner = svg.replace('rx="112"', pad ? 'rx="0"' : 'rx="112"');
    await p.setContent(`<body style="margin:0;background:#0f766e;display:grid;place-items:center;height:${size}px">
      <div style="width:${size - pad * 2}px;height:${size - pad * 2}px">${inner.replace('<svg ', '<svg width="100%" height="100%" ')}</div></body>`);
    await p.screenshot({ path: `public/${file}`, omitBackground: !pad });
  };
  await shot(192, 'pwa-192.png');
  await shot(512, 'pwa-512.png');
  await shot(512, 'pwa-maskable-512.png', 60);
  await shot(180, 'apple-touch-icon.png', 1);
  await b.close();
})();
