import { expect, test } from '@playwright/test';

test('Wick lands the first flight with pointer holds', async ({ page }) => {
  test.setTimeout(100_000);
  const errors: string[] = [];
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
  page.on('pageerror', err => errors.push(err.message));
  await page.goto('./?chain=mock&lesson=c1-lumens');
  const stage = page.locator('.balloon-game canvas');
  await expect(stage).toBeVisible({ timeout: 30_000 });
  await stage.hover({ position: { x: 220, y: 460 } });
  for (const ms of [1250, 650, 400, 900, 600]) {
    await page.mouse.down();
    await page.waitForTimeout(ms);
    await page.mouse.up();
    await page.waitForTimeout(900);
  }
  await expect(page.getByRole('button', { name: 'Continue' })).toBeVisible({ timeout: 55_000 });
  expect(errors).toEqual([]);
});
