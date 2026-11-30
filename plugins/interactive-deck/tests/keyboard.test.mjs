import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const TPL = join(here, '../skills/interactive-deck/assets/deck-template.html');

// Same resolution order as verify_deck.mjs: $PLAYWRIGHT_DIR, then the current directory.
function loadPlaywright() {
  for (const b of [process.env.PLAYWRIGHT_DIR && dirname(process.env.PLAYWRIGHT_DIR), process.cwd()].filter(Boolean)) {
    try { return createRequire(join(b, 'x.js'))('playwright'); } catch { /* next */ }
  }
  return null;
}

test('↓ ↑ step through scenarios, ← → still change slides', async (t) => {
  const pw = loadPlaywright();
  if (!pw) return t.skip('playwright not found (set PLAYWRIGHT_DIR)');
  const browser = await pw.chromium.launch();
  try {
    const page = await browser.newPage();
    await page.goto(pathToFileURL(TPL).href);
    await page.waitForFunction(() => window.deck);
    const n = await page.evaluate(() => window.deck.slides().findIndex((s) => s.scenarios.length >= 2));
    assert.ok(n >= 0, 'demo deck has a slide with two scenarios');
    await page.evaluate((i) => window.deck.go(i), n);
    const ids = await page.evaluate((i) => window.deck.slides()[i].scenarios, n);
    const cur = () => page.evaluate(() => window.deck.current());

    await page.keyboard.press('ArrowUp'); // already at the first: stays
    assert.equal((await cur()).scenario, ids[0]);
    await page.keyboard.press('ArrowDown');
    assert.equal((await cur()).scenario, ids[1]);
    for (let k = 0; k < ids.length + 2; k++) await page.keyboard.press('ArrowDown'); // clamps at the last
    assert.equal((await cur()).scenario, ids[ids.length - 1]);
    await page.keyboard.press('ArrowUp');
    assert.equal((await cur()).scenario, ids[ids.length - 2]);
    assert.equal((await cur()).index, n, '↑ ↓ never change the slide');

    await page.keyboard.press('ArrowRight');
    assert.equal((await cur()).index, Math.min(n + 1, (await page.evaluate(() => window.deck.slides().length)) - 1));
  } finally {
    await browser.close();
  }
});
