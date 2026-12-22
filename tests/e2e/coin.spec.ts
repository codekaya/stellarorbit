import { expect, test, type Page } from '@playwright/test';
import { first, levels, solve } from '../../src/lessons/minigames/coin';

const moves = ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'];
const way = [[1, 0], [0, 1], [-1, 0], [0, -1]];
const idle = (page: Page) => expect(page.locator('.coin-game')).not.toHaveAttribute('data-busy');

/** A real swipe across the plaza with the pointer. */
async function swipe(page: Page, d: number) {
  const box = (await page.locator('svg.plaza').boundingBox())!;
  const x = box.x + box.width / 2, y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + way[d][0] * 70, y + way[d][1] * 70, { steps: 3 });
  await page.mouse.up();
  await idle(page);
}
async function open(page: Page) {
  const errors: string[] = [];
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', e => errors.push(e.message));
  await page.goto('./?chain=mock&lesson=c1-dex');
  await expect(page.locator('svg.plaza')).toBeVisible({ timeout: 30_000 });
  return errors;
}
const shot = async (page: Page, name: string) => {
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/${page.viewportSize()!.width}-${name}.png` });
};

test('all six levels of Sliding Coin are paid with real swipes', async ({ page }) => {
  test.setTimeout(120_000);
  if (page.viewportSize()!.width > 640) await page.emulateMedia({ reducedMotion: 'reduce' });
  const errors = await open(page);
  for (const [n, l] of levels.entries()) {
    await expect(page.locator('.coin-game .round')).toHaveText(`Level ${n + 1} / 6`);
    await shot(page, `${n + 1}`);
    const path = solve(l, first(l))!;
    for (const [i, d] of path.entries()) {
      await swipe(page, d);
      if (i === Math.floor(path.length / 2) - 1) await shot(page, `${n + 1}mid`);
    }
    await expect(page.locator('.continue')).toBeVisible();
    if (n === 5) await shot(page, 'end');
    await page.locator('.continue').click();
  }
  await expect(page.locator('main.lesson')).toHaveAttribute('data-step', /chain|proof/);
  expect(errors).toEqual([]);
});

test('a payment the friend refuses rolls back, a closed offer explains itself, and the keyboard plays', async ({ page }) => {
  test.setTimeout(90_000);
  const errors = await open(page);
  const swipes = page.locator('.moves');
  await page.keyboard.press(moves[1]);
  await expect(swipes).toHaveText('1 swipe');
  await idle(page);
  await page.keyboard.press(moves[0]);                         // XLM reaches the friend
  await expect(page.locator('.coin-tip')).toContainText('not XLM');
  await shot(page, 'refused');
  await idle(page);
  await expect(swipes).toHaveText('0 swipes');
  await expect(page.locator('.coin .tag text')).toHaveText('10 XLM');
  await page.keyboard.press(moves[0]);
  await idle(page);
  await expect(page.locator('.coin .tag text')).toHaveText('2 USDC');
  await page.locator('.undo').click();
  await expect(page.locator('.coin .tag text')).toHaveText('10 XLM');
  // Leaving in the middle of a slide is quiet.
  await page.keyboard.press(moves[0]);
  await page.evaluate(() => { location.hash = '#/chapter/ch1'; });
  await expect(page.locator('svg.plaza')).toHaveCount(0);
  await page.waitForTimeout(800);
  expect(errors).toEqual([]);
});
