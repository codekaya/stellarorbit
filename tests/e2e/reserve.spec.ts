import { expect, test } from '@playwright/test';
import { rounds } from '../../src/lessons/minigames/reserve';

test('reserve budget guides the player, then pays for six real plans', async ({ page, isMobile }) => {
  test.setTimeout(120000);
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto('./?chain=mock&test=1&world=fake&lesson=c1-lumens');
  const use = async (selector: string) => {
    const target = page.locator(selector);
    if (isMobile) await target.tap();
    else await target.click();
  };
  await use('.how-start');
  for (const [i, round] of rounds.entries()) {
    await expect(page.locator('.round')).toHaveText(`Round ${i + 1} / 6`);
    await expect(page.locator('.hint')).toHaveText(round.caption);
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({path: `/tmp/stellarorbit-shots/g1/rezerv-butce-${i + 1}-${page.viewportSize()!.width}.png`});
    if (i === 0) {
      await use('[data-kind=offer]');
      await use('[data-kind=trustline]');
      await use('[data-tile="0"]');
      await expect(page.locator('.lives')).toHaveAttribute('aria-label', '3 lives');
      await expect(page.locator('.built-count')).toHaveText('0 / 3 built');
    }
    const calm = () => expect(page.locator('.fee b')).toHaveText('0.00001', {timeout: 8000});
    for (const [tile, t] of round.tiles.entries()) {
      if (!t.old) continue;
      await use(`[data-tile="${tile}"]`);
      await calm();
      await use('.remove');
    }
    for (const [tile, t] of round.tiles.entries()) {
      if (!t.need) continue;
      if (i !== 0 || tile !== 1) {
        if (isMobile) await use(`[data-kind=${t.need}]`);
        else await page.keyboard.press(({trustline:'1', offer:'2', data:'3'})[t.need]);
      }
      await calm();
      if (isMobile) await use(`[data-tile="${tile}"]`);
      else await page.keyboard.press('Enter');
    }
    await expect(page.locator('.controls p')).toHaveText(round.learned);
    if (isMobile) await use('.continue');
    else await page.keyboard.press('Space');
  }
  await expect(page.locator('main.lesson')).toHaveAttribute('data-step', 'proof');
  await expect(page.locator('.lesson-card')).toContainText('Friendbot');
  expect(errors).toEqual([]);
});

test('reserve mock win still reaches the funding proof', async ({ page }) => {
  await page.goto('./?chain=mock&test=1&world=fake&lesson=c1-lumens');
  await page.waitForFunction(() => !!window.__so);
  await page.evaluate(() => window.__so!.win());
  await expect(page.locator('.lesson-card')).toContainText('Friendbot');
});
