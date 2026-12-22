import { expect, test, type Page } from '@playwright/test';

/** Follows the game's own Hint: a pulsing lamp or a pulsing isle is the next tap. */
async function step(page: Page) {
  await page.locator('.tools .hint').click();
  const next = page.locator('svg.isles .pulse');
  await expect(next).toHaveCount(1);
  const lamp = next.locator('.hit');
  const isLamp = await next.evaluate(n => n.classList.contains('lamp'));
  const box = (await (isLamp ? lamp : next.locator('.top')).boundingBox())!;
  await page.mouse.click(box.x + box.width * (isLamp ? .5 : .32), box.y + box.height * (isLamp ? .5 : .62));
  await expect(page.locator('.isles-game')).not.toHaveAttribute('data-busy');
}

test('all five levels of Lift the Isles are solved with real taps', async ({ page }) => {
  test.setTimeout(120_000);
  // The wide project plays with reduced motion, the phone with every animation.
  if (page.viewportSize()!.width > 640) await page.emulateMedia({ reducedMotion: 'reduce' });
  const errors: string[] = [];
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', e => errors.push(e.message));
  await page.goto('./?chain=mock&lesson=c1-lumens');
  await expect(page.locator('svg.isles')).toBeVisible({ timeout: 30_000 });
  const done = page.locator('.isles-game .continue');
  for (let n = 1; n <= 5; n++) {
    await expect(page.locator('.isles-game .round')).toHaveText(`Level ${n} / 5`);
    if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/${page.viewportSize()!.width}-${n}.png` });
    for (let i = 0; i < 24 && !(await done.isVisible()); i++) {
      await step(page);
      if (process.env.SHOTS && i === 5) await page.screenshot({ path: `${process.env.SHOTS}/${page.viewportSize()!.width}-${n}mid.png` });
    }
    await expect(done).toBeVisible();
    if (n < 5) await done.click();
  }
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/${page.viewportSize()!.width}-end.png` });
  await done.click();
  await expect(page.locator('main.lesson')).toHaveAttribute('data-step', 'proof');
  expect(errors).toEqual([]);
});

test('a refused lamp explains itself, a taken asset leaves its isle, and Undo steps back', async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto('./?chain=mock&lesson=c1-lumens');
  await expect(page.locator('svg.isles')).toBeVisible({ timeout: 30_000 });
  const idle = () => expect(page.locator('.isles-game')).not.toHaveAttribute('data-busy');
  const lamp = async (i: number) => { await page.locator(`[data-lamp="${i}"] .hit`).click(); await idle(); };
  await lamp(0);
  await expect(page.locator('.moves')).toHaveText('1 move');
  await lamp(1);
  await expect(page.locator('.isles-tip')).toHaveText('No free light. Take one back first.');
  await expect(page.locator('.moves')).toHaveText('1 move');
  await page.locator('.undo').click();
  await expect(page.locator('.moves')).toHaveText('0 moves');
  await expect(page.locator('.undo')).toBeDisabled();
  for (let i = 0; i < 6 && !(await page.locator('.continue').isVisible()); i++) await step(page);
  await page.locator('.continue').click();
  for (let i = 0; i < 12 && !(await page.locator('.lamp.locked').count()); i++) await step(page);
  await expect(page.locator('[data-asset="5"]')).toHaveCSS('opacity', '0');
  await lamp(5);
  await expect(page.locator('.isles-tip')).toHaveText('Locked. Put USDC back here to free this light.');
});

test('the keyboard still works after a click on Undo, and leaving mid-move is quiet', async ({ page }) => {
  test.setTimeout(90_000);
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto('./?chain=mock&lesson=c1-lumens');
  await expect(page.locator('svg.isles')).toBeVisible({ timeout: 30_000 });
  const moves = page.locator('.moves');
  await page.keyboard.press(' ');
  await expect(moves).toHaveText('1 move');
  await page.locator('.undo').click();
  await expect(moves).toHaveText('0 moves');
  await page.keyboard.press(' ');
  await expect(moves).toHaveText('1 move');
  // Walk right, then Space at once: the lamp under Wick's new isle is the one that answers.
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press(' ');
  await expect(page.locator('.isles-tip')).toHaveText('No free light. Take one back first.');
  await page.keyboard.press('Shift+ArrowLeft');
  await expect(moves).toHaveText('2 moves');
  await page.keyboard.press(' ');
  await page.evaluate(() => { location.hash = '#/chapter/ch1'; });
  await expect(page.locator('svg.isles')).toHaveCount(0);
  await page.waitForTimeout(1200);
  expect(errors).toEqual([]);
});
