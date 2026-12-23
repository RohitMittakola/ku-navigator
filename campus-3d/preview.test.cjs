// Run after building. Requires Chrome and Playwright, never connects to the live site.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const { join } = require('node:path');
const { buildSync } = require('esbuild');
async function checkRoads(page) {
  const scene = buildSync({
    stdin: {
      contents:
        "export {places} from './places.js'; export {viewpoints,floorHeight} from './interiors.js';export {makeCampus} from './model.js'; export {makeCollision} from './travel.js'; export * from './routing.js'; export { default as plan } from './plan.json';",
      resolveDir: __dirname,
    },
    bundle: true,
    write: false,
    globalName: 'roadTests',
    format: 'iife',
  });
  await page.addScriptTag({ content: scene.outputFiles[0].text });
  const blocked = await page.evaluate(() => {
    const collision = roadTests.makeCollision();
    const { roads, terrain, outlines, canalPath } = roadTests.makeCampus({ add() {} }, collision);
    const network = roadTests.createNetwork(roads, roadTests.plan.roads.length, canalPath);
    const mainGate = roadTests.projectFix({ latitude: 18.02157, longitude: 79.557421 });
    const gate2 = roadTests.projectFix({ latitude: 18.026536, longitude: 79.545967 });
    const byId = (id) => roadTests.places.find((p) => p.id === id);
    if (
      roadTests.distance(mainGate, roadTests.approach(byId('gate1'))) > 15 ||
      roadTests.distance(gate2, roadTests.approach(byId('gate2'))) > 20
    )
      throw Error('Gate coordinate mismatch');
    for (const place of [...roadTests.places, ...outlines]) {
      const to = network.to(place);
      for (const from of [mainGate, gate2]) {
        const route = to(from);
        if (
          !route ||
          !Number.isFinite(route.length) ||
          route.startGap > 20 ||
          route.endGap > (place.outline ? 180 : 80)
        )
          throw Error('Missing route for ' + place.name);
        if (to(route.points.at(-1)).length > 0.01) throw Error('Bad route endpoint for ' + place.name);
      }
    }
    const toLibrary = network.to(byId('library'));
    const libraryRoute = toLibrary(mainGate);
    if (roadTests.directions(libraryRoute.points).turn !== 'left') throw Error('Missed gate fork');
    let lastDistance = Infinity;
    for (const point of libraryRoute.points) {
      const remaining = toLibrary(point).length;
      if (remaining > lastDistance + 0.01) throw Error('Route goes backwards');
      lastDistance = remaining;
    }
    const crossing = network.to(byId('engineering'))(mainGate);
    if (!crossing.estimated || !crossing.points.some(([x, z]) => x === 807.2 && z === -684.4))
      throw Error('KUCET route must take the bridge and mark estimated roads');
    console.log('Route checks passed for both gates');
    const hits = [];
    for (const [index, { p }] of roads.entries()) {
      for (let j = 1; j < p.length; j++) {
        const [x, z] = p[j - 1],
          [u, v] = p[j],
          samples = Math.ceil(Math.hypot(x - u, z - v) * 2);
        for (let i = 0; i < samples; i++) {
          const X = x + (i * (u - x)) / samples,
            Z = z + (i * (v - z)) / samples;
          // External streets extend beyond the limits of Walk mode.
          if (Math.abs(X - 40) > 1020 || Z < -1130 || Z > 575) continue;
          if (!collision.clear(X, Z)) {
            hits.push({ index, x: X, z: Z });
            break;
          }
        }
      }
    }
    // Check ground-level routes through the actual model and all entry presets.
    function route(id, x, z, endX, endZ) {
      const p = roadTests.places.find((p) => p.id === id);
      const n = Math.max(1, Math.ceil(10 * Math.hypot(endX - x, endZ - z)));
      let last;
      for (let j = 0; j <= n; j++) {
        const u = x + (j * (endX - x)) / n,
          v = z + (j * (endZ - z)) / n;
        const X = p.x + u * Math.cos(p.a) + v * Math.sin(p.a),
          Z = p.z + v * Math.cos(p.a) - u * Math.sin(p.a);
        const height = roadTests.floorHeight(X, Z, terrain);
        if (
          !collision.clear(X, Z) ||
          !Number.isFinite(height) ||
          (last !== undefined && Math.abs(height - last) > 0.25)
        ) {
          hits.push({ id, u, v, height, last });
          break;
        }
        last = height;
      }
    }
    route('auditorium', 0, 65.5, 0, -19);
    route('phule', 0, 53.5, 0, 0);
    route('babu', 0, 21, 0, -17);
    route('babu', -16, -5.32, 0, -5.32);
    route('babu', -9, -5.32, -9, -1);
    route('mess', -5.6, 45, -5.6, 5);
    route('canal', 0, 33, 0, -36);
    for (const [id, presets] of Object.entries(roadTests.viewpoints))
      for (const [, x, z] of presets) route(id, x, z, x, z);
    return { hits, total: roadTests.places.length + outlines.length };
  });
  assert.deepEqual(blocked.hits, [], 'The centre of each drive should be walkable');
  console.log('Routes from both gates passed for ' + blocked.total + ' destinations.');
}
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
    p.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text());
    });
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
    const count = Number((await p.textContent('#counter')).split('/')[1]);
    assert(count >= 44);
    await checkRoads(p);
    for (const q of ['Babu', 'auditorium', 'Phule', 'Common Mess']) {
      await p.fill('#search', q);
      await p.keyboard.press('Enter');
      await click('#inside');
      const indoor = await mini(p);
      await click('#visit');
      assert.notEqual(await mini(p), indoor);
      await click('#restart');
      assert.equal(await p.textContent('#visit'), 'Enter');
      await mode('orbit');
    }
    await p.fill('#search', 'Central Library');
    await p.keyboard.press('Enter');
    await click('#solo');
    for (let i = 0; i < count; i++) {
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
    assert.equal(names.size, count);
    await click('#solo');
    await mode('walk');
    const initial = await mini(p);
    await p.mouse.click(683, 682);
    await p.waitForSelector('#halt');
    await p.waitForSelector('#halt', { state: 'hidden', timeout: 10000 });
    assert((await mini(p)) !== initial, 'The walker should change position');
    await click('#restart');
    assert((await mini(p)) === initial, 'Reset should return to the start');
    for (const query of [
      'phule',
      'Common Mess',
      'Informatics',
      'Bus Stop',
      'KU Canteen',
      'statue',
      'Vidyaranya',
      'Pothana',
    ]) {
      await p.fill('#search', query);
      await p.keyboard.press('Enter');
      const name = await p.textContent('h1');
      assert(name.toLowerCase().includes(query.toLowerCase()), query + ' should select the named place');
      assert((await p.textContent('#nearby')).includes(name));
      if (query === 'Informatics') {
        assert((await p.textContent('#bearing')).includes('195°'));
        await p.fill('#search', 'Informatics Bus Stop');
        await click('#results .guide');
        assert((await p.textContent('#turnTo small')).startsWith('N'));
        await click('#turnTo');
        assert(Math.abs(Math.sin(await compass(p))) < 0.4);
        await click('#endGuide');
      }
      if (query === 'phule') {
        const start = await mini(p);
        await p.keyboard.down('w');
        await p.waitForTimeout(700);
        await p.keyboard.up('w');
        assert.notEqual(await mini(p), start);
        await mode('orbit');
        assert.equal(await p.textContent('h1'), name);
        await mode('walk');
      }
    }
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
    console.log(
      'All ' + count + ' full turns, walking, flight, map switching and mobile gestures passed offline.',
    );
  } finally {
    await browser.close();
  }
})();
