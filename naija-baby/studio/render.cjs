#!/usr/bin/env node
// Renders shots to PNG with headless Chromium (WebGL via SwiftShader).
// Usage:  node render.cjs jobs/art.cjs [outFilterRegex]   or   node render.cjs '{"shot":"lineup","out":"x.png"}'
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = __dirname;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.json': 'application/json', '.png': 'image/png' };

function serve() {
  return new Promise(res => {
    const srv = http.createServer((req, rsp) => {
      const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
      if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { rsp.writeHead(404); return rsp.end(); }
      rsp.writeHead(200, { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream' });
      fs.createReadStream(p).pipe(rsp);
    }).listen(0, () => res(srv));
  });
}

(async () => {
  const arg = process.argv[2];
  let jobs = fs.existsSync(arg) ? (arg.endsWith('.cjs') ? require(path.resolve(arg)) : JSON.parse(fs.readFileSync(arg, 'utf8'))) : JSON.parse(arg);
  if (!Array.isArray(jobs)) jobs = [jobs];
  const only = process.argv[3] ? new RegExp(process.argv[3]) : null;
  if (only) jobs = jobs.filter(j => only.test(j.out));
  const srv = await serve();
  const url = `http://127.0.0.1:${srv.address().port}/index.html`;
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  page.on('pageerror', e => console.error('PAGE ERROR', e.message));
  page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') console.error('console:', m.text()); });
  for (const job of jobs) {
    const t0 = Date.now();
    const w = job.w || 1080, h = job.h || 1920;
    await page.setViewportSize({ width: w, height: h });
    await page.goto(url);
    await page.waitForFunction(() => window.studioReady === true, null, { timeout: 60000 });
    const out = path.resolve(ROOT, job.out);
    fs.mkdirSync(path.dirname(out), { recursive: true });
    if (job.glb) {
      const b64 = await page.evaluate(j => window.studio.exportGLB(j.glb, j.opts || {}), job);
      fs.writeFileSync(out, Buffer.from(b64, 'base64'));
      console.log(`exported ${job.out}`);
      continue;
    }
    await page.evaluate(j => window.studio.render(j), job);
    await page.locator('#frame').screenshot({ path: out });
    console.log(`rendered ${job.out} (${w}x${h}) in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
  }
  await browser.close();
  srv.close();
})().catch(e => { console.error(e); process.exit(1); });
