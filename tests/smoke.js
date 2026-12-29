// Prüft index.html im echten Browser (Handy und Desktop) und simuliert mehrere Spieltage.
// Three.js kommt aus node_modules statt vom CDN, damit der Test ohne CDN-Zugriff läuft.
const { chromium, devices } = require('playwright');
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), out = path.join(__dirname, 'out');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const three = fs.readFileSync(path.join(root, 'node_modules/three/build/three.min.js'), 'utf8');
const must = (ok, msg) => { if (!ok) throw new Error(msg); };

async function open(browser, opts) {
  const ctx = await browser.newContext(opts), page = await ctx.newPage(), errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await ctx.route('**/*', r => {
    const u = r.request().url();
    if (u === 'http://spiel.test/') return r.fulfill({ contentType: 'text/html', body: html });
    if (u.includes('/three@0.160.0/')) return r.fulfill({ contentType: 'text/javascript', body: three });
    return r.abort();
  });
  await page.goto('http://spiel.test/');
  await page.waitForSelector('[data-a="new:relax"]');
  return { page, errors };
}

async function bedienung(browser, name, opts) {
  const { page, errors } = await open(browser, opts);
  await page.click('[data-a="new:relax"]');
  await page.click('[data-a="dlg"]');
  await page.click('[data-a^="acc:"]');
  must(await page.evaluate(() => window.__t.S.cons.length) >= 1, 'Auftrag nicht angenommen');
  for (const t of ['bauen', 'technik', 'verkehr', 'kasse']) {
    await page.click(`[data-a="tab:${t}"]`);
    must((await page.textContent('#body')).length > 40, `Reiter ${t} ist leer`);
  }
  await page.click('#sheet [data-a="close"]');
  await page.screenshot({ path: path.join(out, name + '.png') });
  await page.click('#menu');
  await page.click('[data-a="quit"]');
  await page.reload();
  await page.click('[data-a="cont"]');
  must(await page.evaluate(() => window.__t.S.st.acc) >= 1, 'Spielstand nicht geladen');
  must(!errors.length, errors.join(' | '));
}

async function simulation(browser) {
  const { page, errors } = await open(browser, { viewport: { width: 400, height: 300 } });
  const r = await page.evaluate(() => {
    Sim.on = {}; Sim.fresh('relax');
    while (S.t < 6 * DAY) {
      for (const o of S.offers.slice()) if (!o.shady && Sim.check(o).fits) Sim.accept(o.id);
      Sim.step(5, 1);
    }
    return { tag: S.t / DAY, geld: S.cash, ruf: S.rep, geliefert: S.st.done };
  });
  must(Number.isFinite(r.geld) && Number.isFinite(r.ruf), 'Ungültige Werte: ' + JSON.stringify(r));
  must(r.geliefert > 0, 'In 6 Tagen nichts ausgeliefert');
  must(!errors.length, errors.join(' | '));
  return JSON.stringify(r);
}

(async () => {
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch();
  const { defaultBrowserType, ...iphone } = devices['iPhone 13'];
  const tests = {
    Handy: () => bedienung(browser, 'handy', iphone),
    Desktop: () => bedienung(browser, 'desktop', { viewport: { width: 1280, height: 800 } }),
    Simulation: () => simulation(browser),
  };
  const res = await Promise.allSettled(Object.values(tests).map(f => f()));
  res.forEach((r, i) => console.log(r.status === 'fulfilled' ? 'OK    ' : 'FEHLER', Object.keys(tests)[i], r.value || r.reason || ''));
  await browser.close();
  process.exit(res.some(r => r.status === 'rejected') ? 1 : 0);
})();
