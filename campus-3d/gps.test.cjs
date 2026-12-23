// Serve only the local bundle to Chromium at a simulated secure origin.
// No device location, third-party services or production requests.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { join } = require('node:path');
const point = (x, z, accuracy = 5) => ({
  latitude: 18.026 - z / 110700,
  longitude: 79.553 + x / 105900,
  accuracy,
});
const url = 'https://ku.test/ku-navigator/campus-3d/';
(async () => {
  const browser = await chromium.launch({
    headless: true,
    channel: 'chrome',
    args: ['--enable-unsafe-swiftshader'],
  });
  const errors = [];
  try {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
      deviceScaleFactor: 0.6,
      permissions: ['geolocation'],
      geolocation: point(469, 479),
      reducedMotion: 'reduce',
    });
    const p = await context.newPage();
    p.on('pageerror', (e) => errors.push(e.message));
    await p.route('**/*', (r) => {
      if (r.request().url() === url) return r.fulfill({ path: join(__dirname, 'index.html') });
      errors.push('Unexpected external request: ' + r.request().url());
      return r.abort();
    });
    const tap = (s) => p.locator(s).tap();
    const read = (s) => p.locator(s).innerText();
    const wait = (pattern) => p.getByText(pattern).waitFor({ state: 'visible', timeout: 12000 });
    const path = () => p.getAttribute('#routeLine', 'd');
    const search = async (q) => {
      await p.fill('#search', q);
      await p.keyboard.press('Enter');
    };
    await p.goto(url);
    await p.waitForSelector('#loading', { state: 'detached' });
    assert.equal(await p.isVisible('#navigation'), false);
    await tap('#routeHere');
    await wait(/Live GPS/);
    await wait(/Turn left in 17 m/);
    assert.equal(await read('#destination'), 'Central Library');
    assert(await p.isVisible('#userPoint'));
    const before = await path();
    assert(before.includes('L'));
    await tap('#fitRoute');
    for (const viewport of [
      { width: 390, height: 844 },
      { width: 667, height: 320 },
      { width: 1280, height: 720 },
    ]) {
      await p.setViewportSize(viewport);
      await p.waitForFunction(() => document.querySelector('#routeLayer').clientWidth === innerWidth);
      const panel = await p.locator('#navigation').boundingBox();
      for (const marker of ['#userPoint', '#finishPin']) {
        const box = await p.locator(marker).boundingBox();
        assert(
          box.x >= 0 &&
            box.x + box.width <= viewport.width &&
            box.y >= 0 &&
            box.y + box.height <= viewport.height,
        );
        assert(box.y + box.height < panel.y || box.x >= panel.x + panel.width);
      }
    }
    await tap('#recenter');
    await context.setGeolocation(point(209.1, 269.6));
    await wait(/948 m left/);
    assert.notEqual(await path(), before);
    await context.setGeolocation(point(544.9, -106.1));
    await wait(/Head west/);
    await search('Phule');
    await wait(/Estimated road/);
    await context.setGeolocation(point(838, -180));
    await wait(/End of mapped route/);
    await context.setGeolocation(point(10, -200, 120));
    await wait(/Weak GPS/);
    assert.equal(await path(), '');
    await context.setGeolocation(point(10000, 10000));
    await wait(/Outside the KU map/);
    assert.equal(await p.isVisible('#userPoint'), false);
    await tap('#fromGate');
    await wait(/Preview · Main Gate/);
    assert((await path()).includes('L'));
    assert.equal(await p.isVisible('#userPoint'), false);
    await tap('#endGps');
    assert.equal(await p.isVisible('#navigation'), false);
    assert.equal(await path(), '');
    await p.addInitScript(() => {
      window.watches = [];
      Object.defineProperty(navigator, 'geolocation', {
        value: {
          watchPosition(success, failure) {
            window.watches.push({ success, failure, cleared: false });
            return window.watches.length - 1;
          },
          clearWatch(id) {
            window.watches[id].cleared = true;
          },
        },
      });
    });
    await p.reload();
    await p.waitForSelector('#loading', { state: 'detached' });
    assert.equal(await p.evaluate(() => watches.length), 0);
    await tap('button[data-view="gps"]');
    await p.evaluate(() => watches[0].failure({ code: 1 }));
    await wait(/Location blocked/);
    assert(await p.evaluate(() => watches[0].cleared));
    await tap('#retryGps');
    await p.evaluate(
      (coords) => watches[1].success({ coords, timestamp: Date.now() - 40000 }),
      point(23, -210),
    );
    await wait(/GPS signal is stale/);
    await p.evaluate((coords) => watches[1].success({ coords, timestamp: Date.now() }), point(469, 479));
    await wait(/Live GPS/);
    await search('Campus building 1');
    assert.equal(await read('#destination'), 'Campus building 1');
    await tap('button[data-view="walk"]');
    assert(await p.evaluate(() => watches[1].cleared));
    await p.evaluate((coords) => watches[1].success({ coords, timestamp: Date.now() }), point(50, -200));
    assert.equal(await p.isVisible('#navigation'), false);
    assert.equal(await path(), '');
    assert.deepEqual(errors, []);
    console.log('GPS updates, rerouting, route framing, permissions, stale readings and cleanup passed.');
  } finally {
    await browser.close();
  }
})();
