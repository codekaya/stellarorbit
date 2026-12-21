import { expect, test } from '@playwright/test';
import { levels, type Site } from '../../src/lessons/minigames/reserve';

const url = './?chain=mock&test=1&world=fake&lesson=c1-lumens';

test('Floating Island plays all six levels and keeps completed levels after three losses', async ({page,isMobile}) => {
  test.setTimeout(180000);
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto(url);
  const use = async (selector: string) => {
    const b = page.locator(selector);
    if (isMobile) await b.tap(); else await b.click();
  };
  const shot = async (name: string) => {
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({path:`/tmp/stellarorbit-shots/g1/${name}-${page.viewportSize()!.width}.png`});
  };
  const play = async (site: Site, calm = false) => {
    const button = page.locator(`[data-site="${site}"]`);
    await expect(page.locator('.controls')).not.toHaveAttribute('inert','');
    if (isMobile) await button.tap();
    else await page.keyboard.press(String((await page.locator('[data-site]').evaluateAll(nodes => nodes.map(n => n.getAttribute('data-site')))).indexOf(site)+1));
    await expect(page.locator('.projection')).toHaveAttribute('visibility','visible');
    if (calm) await expect(page.locator('.bid')).toContainText(/100 stroops · [3456]s/, {timeout:11000});
    if (isMobile) await use('.confirm');
    else await page.keyboard.press('Enter');
    await expect(page.locator('.controls')).not.toHaveAttribute('inert','');
  };
  await use('.how-start');
  for (const [i,plan] of ([
    ['gate'], ['market','gate'], ['oldOffer','oldData','archive','gate'],
    ['oldOffer','gate','archive','market'], ['archive','market','archive','gate'],
    ['oldData','oldOffer','gate','market','market','archive','market'],
  ] as Site[][]).entries()) {
    await expect(page.locator('.round')).toHaveText(`Level ${i+1} / 6`);
    await expect(page.locator('.reserve-caption')).toHaveText(levels[i].caption);
    if (i === 0) await shot('guided');
    if (i === 2) await shot('old-entries');
    if (i === 3) {
      const score = await page.locator('.points').textContent();
      for (let attempt=0; attempt<3; attempt++) {
        await play('gate');
        await expect(page.getByRole('alert')).toContainText('100 stroops');
        if (attempt === 0) await shot('sink');
        await use('.retry');
        await expect(page.locator('.round')).toHaveText('Level 4 / 6');
        await expect(page.locator('.points')).toHaveText(score!);
      }
      await expect(page.locator('.lives')).toHaveAttribute('aria-label','3 lives');
    }
    for (const site of plan) await play(site,i>=4);
    await expect(page.locator('.reserve-strip p')).toHaveText(levels[i].learned);
    if (isMobile) await use('.continue'); else await page.keyboard.press('Space');
  }
  await expect(page.locator('main.lesson')).toHaveAttribute('data-step','proof');
  await expect(page.locator('.lesson-card')).toContainText('Friendbot');
  expect(errors).toEqual([]);
});

test('reserve mock win still reaches the funding proof', async ({ page }) => {
  await page.goto(url);
  await page.waitForFunction(() => !!window.__so);
  await page.evaluate(() => window.__so!.win());
  await expect(page.locator('.lesson-card')).toContainText('Friendbot');
});
