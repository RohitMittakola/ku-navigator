// Run after building. Requires Chrome and Playwright, never connects to the live site.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const { join } = require('node:path');
const url = pathToFileURL(join(__dirname, 'index.html')).href;
(async () => {
  const browser = await chromium.launch({
    channel: 'chrome',
    headless: true,
    args: ['--enable-unsafe-swiftshader'],
  });
  const errors = [];
  async function page(options) {
    const p = await browser.newPage({ reducedMotion: 'reduce', offline: true, ...options });
    p.on('pageerror', (e) => errors.push(e));
    await p.goto(url);
    await p.waitForSelector('#loading', { state: 'detached' });
    return p;
  }
  const compass = (p) =>
    p.locator('#north svg').evaluate((el) => parseFloat(el.style.transform.split('(')[1]));
  const mini = (p) => p.locator('#mini').evaluate((el) => el.toDataURL());
  try {
    const p = await page({ viewport: { width: 1366, height: 820 }, deviceScaleFactor: 0.4 });
    const click = (s) => p.locator(s).click();
    const mode = (id) => click('button[data-view="' + id + '"]');
    const names = new Set();
    await click('#solo');
    for (let i = 0; i < 26; i++) {
      names.add(await p.textContent('h1'));
      const start = await compass(p);
      // One viewport height of horizontal drag gives a full turn.
      await p.mouse.move(1120, 320);
      await p.mouse.down();
      await p.mouse.move(710, 320);
      assert(Math.abs(Math.cos((await compass(p)) - start) + 1) < 0.001);
      await p.mouse.move(300, 320);
      await p.mouse.up();
      assert(Math.abs(Math.cos((await compass(p)) - start) - 1) < 0.001);
      await click('#next');
    }
    assert.equal(names.size, 26);
    await click('#solo');
    await mode('walk');
    const initial = await mini(p);
    await p.mouse.click(683, 682);
    await p.waitForSelector('#halt');
    await p.waitForSelector('#halt', { state: 'hidden', timeout: 10000 });
    assert((await mini(p)) !== initial, 'The walker should change position');
    await click('#restart');
    assert((await mini(p)) === initial, 'Reset should return to the start');
    await p.fill('#search', 'Main Gate');
    await p.keyboard.press('Enter');
    await click('#speed');
    const gate = await mini(p);
    await p.keyboard.down('w');
    await p.waitForTimeout(800);
    await p.keyboard.up('w');
    assert((await mini(p)) !== gate, 'Forward motion should move the map');
    await mode('fly');
    const height = parseInt(await p.textContent('#nearby'));
    await p.keyboard.down('e');
    await p.waitForTimeout(550);
    await p.keyboard.up('e');
    assert(parseInt(await p.textContent('#nearby')) > height);
    await mode('map');
    await click('#mode2');
    await click('#mode3');
    await p.close();

    const phone = await page({ isMobile: true, hasTouch: true, viewport: { width: 390, height: 844 } });
    const session = await phone.context().newCDPSession(phone);
    const touch = (type, points) => session.send('Input.dispatchTouchEvent', { type, touchPoints: points });
    const start = await compass(phone);
    await touch('touchStart', [{ x: 265, y: 415 }]);
    await touch('touchMove', [{ x: 105, y: 420 }]);
    await touch('touchEnd', []);
    await phone.waitForTimeout(250);
    assert.notEqual(await compass(phone), start);
    await phone.locator('button[data-view="walk"]').tap();
    await phone.locator('#joystick').waitFor({ state: 'visible' });
    const stick = await phone.locator('#joystick').boundingBox();
    const before = await mini(phone);
    await touch('touchStart', [{ x: stick.x + 55, y: stick.y + 16 }]);
    await phone.waitForTimeout(600);
    await touch('touchEnd', []);
    assert((await mini(phone)) !== before, 'The touch joystick should move the walker');
    assert.deepEqual(errors, []);
    console.log('All 26 full turns, walking, flight, map switching and mobile gestures passed offline.');
  } finally {
    await browser.close();
  }
})();
