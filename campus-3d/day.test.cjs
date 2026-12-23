const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const url = pathToFileURL(path.resolve('day.html')).href;
const mobile = process.argv.includes('--mobile');
const slow = process.argv.includes('--quality');
const perfect = process.argv.includes('--perfect');
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
let page, browser;
(async () => {
  browser = await chromium.launch({
    headless: true,
    channel: 'chrome',
    args: ['--enable-unsafe-swiftshader'],
  });
  page = await browser.newPage({
    offline: true,
    viewport: mobile ? { width: 390, height: 844 } : { width: 1280, height: 720 },
    hasTouch: mobile,
    deviceScaleFactor: slow ? 1 : mobile ? 0.8 : 0.56,
  });
  const errors = [];
  page.on('pageerror', (e) => {
    errors.push(e.message);
    console.log('ERROR', e.message, e.stack?.slice(0, 350));
  });
  page.on('console', (m) => {
    if (m.type() === 'error') console.log('error', m.text().slice(0, 250));
  });
  page.setDefaultTimeout(20000);
  if (!slow)
    await page.addInitScript(() => {
      const raf = window.requestAnimationFrame;
      window.requestAnimationFrame = (fn) => raf((t) => fn(t * 5));
    });
  await page.goto(url);
  fs.mkdirSync('checks', { recursive: true });
  const shot = async (name) => {
    await pause(550);
    await page.screenshot({ path: 'checks/' + (mobile ? 'phone-' : 'game-') + name + '.png' });
  };
  const click = (selector) => page.locator(selector).first().click();
  const select = async (text) => page.locator('#options button').filter({ hasText: text }).first().click();
  const stage = () => page.locator('#hud').getAttribute('data-stage');
  const act = async () => (mobile ? click('#act') : page.keyboard.press('e'));
  await page.locator('#title').waitFor();
  await shot('title');
  await page.fill('#name', 'Arun');
  await click('#startButton');
  await shot('wake');
  if (mobile) {
    const stick = await page.locator('#stick').boundingBox();
    await page.mouse.move(stick.x + 51, stick.y + 50);
    await page.mouse.down();
    await page.mouse.move(stick.x + 51, stick.y + 12);
    await pause(550);
    await page.mouse.up();
    await click('#run');
    if ((await page.innerText('#act span')) === 'Follow path') await click('#act');
    await page.waitForFunction(() => !document.querySelector('#act').classList.contains('travelling'));
    await click('#act');
    await page.waitForSelector('#hud[data-stage=track]');
    await shot('outside');
    await click('#journal');
    await shot('id');
    await select('Back to campus');
    await click('#miniMap');
    await shot('map');
    await select('Continue');
    assert.deepEqual(errors, []);
    if (!perfect) return;
  }
  if (!mobile) await page.keyboard.down('w');
  await pause(250);
  await page.keyboard.up('w');
  await click('#journal');
  await shot('journal');
  await select('Back to campus');
  let retried = false;
  for (let i = 0; i < 36; i++) {
    let q = await stage();
    console.log(i, q);
    if (q === 'track') {
      await shot('start');
      await click('#miniMap');
      await shot('map');
      await select('Continue');
      await page.reload();
      await page.waitForSelector('#title');
      assert.match(await page.innerText('#startButton'), /Continue/);
      await click('#startButton');
      assert.equal(await stage(), 'track');
    }
    if (q === 'lunch' && !retried) {
      retried = true;
      await click('#journal');
      await select('Digital Library');
      q = await stage();
    }
    if (await page.isVisible('#skip')) await click('#skip');
    else if ((await page.innerText('#act span')) === 'Follow path') await act();
    await page.waitForFunction(() => !document.querySelector('#act').classList.contains('travelling'), null, {
      timeout: 55000,
    });
    assert.notEqual(await page.innerText('#act span'), 'Follow path', q);
    if (
      [
        'track',
        'sprint',
        'ready',
        'pack',
        'class',
        'tea',
        'hall',
        'math',
        'return',
        'sleep',
        'cross',
        'home',
        'lab',
      ].includes(q)
    )
      await shot(q);
    if (q === 'books' && perfect) await click('#study');
    else await act();
    if (q === 'track') await select('Go!');
    if (q === 'sprint') await select('Head to breakfast');
    if (['lunch', 'breakfast', 'tea'].includes(q)) {
      await shot(q + '-meal');
      await click('#options button');
      await select('Continue');
    }
    if (q === 'pack' && perfect) await select('Just my ID');
    else if (q === 'pack') {
      await select('Backpack');
      await select('Notebook');
      await select('Pen');
      await select('Take selected');
    }
    if (q === 'class') {
      await shot('seated');
      if (!perfect) {
        await select('4');
        await page.waitForSelector('#feedback:not(:empty)');
      }
      await select('7');
      await select('Leave Informatics');
    }
    if (q === 'computer') {
      await shot('pc');
      const seq = (await page.innerText('#extra code')).match(/\d+/g);
      for (const digit of seq.reverse()) await page.getByRole('button', { name: digit, exact: true }).click();
      await select('Leave Informatics');
    }
    if (q === 'onlineDesk' || q === 'readDesk') {
      await shot(q);
      await select(q === 'readDesk' ? 'The first one' : '8 bits');
      await select('Finish studying');
    }
    if (q === 'books' && !perfect) await select('Central Library');
    if (q === 'sleep') {
      await shot('results');
      assert.match(await page.innerText('#headline'), /XP/);
      assert.match(await page.innerText('#extra'), /2 \/ 2/);
      const [xp, max] = await page.innerText('#headline').then((t) => t.match(/\d+/g).map(Number));
      assert.equal(xp, perfect ? max : max - 15);
      await select('Photo album');
      await shot('album');
      const download = page.waitForEvent('download');
      await select('Save this postcard');
      assert.match((await download).suggestedFilename(), /ku-math.png/);
      await select('Next photo');
      await shot('postcard');
      await select('Next photo');
      await shot('auditorium');
      await select('Back');
      await select('Play another day');
      await page.locator('#title').waitFor();
      assert.match(await page.innerText('#startButton'), /Wake up/);
      assert.deepEqual(errors, []);
      console.log('PASS', xp, max);
      return;
    }
    await page.waitForFunction((old) => document.querySelector('#hud').dataset.stage !== old, q);
  }
  throw new Error('Did not reach the end');
})()
  .catch(async (err) => {
    console.log(err);
    process.exitCode = 1;
    await page?.screenshot({ path: 'checks/' + (mobile ? 'phone' : 'game') + '-fail.png' }).catch(() => {});
  })
  .finally(() => browser?.close());
