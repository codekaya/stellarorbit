import { expect, test, type Page } from '@playwright/test';

const SHOTS = '/tmp/stellarorbit-shots';

const shot = async (page: Page, name: string) => {
  await page.waitForTimeout(450);
  await page.screenshot({ path: `${SHOTS}/${test.info().project.name}-${name}.png` });
};

async function playPlanet(page: Page, id: string) {
  await page.getByTestId('skip').click();
  await page.waitForTimeout(150);
  if (id === 'birth' || id === 'fuel' || id === 'gift' || id === 'trust' || id === 'bridge') {
    await page.waitForFunction(() => !!window.__soWin, null, { timeout: 20_000 });
    await shot(page, `${id}-1-game`);
  }
  await page.waitForFunction(() => {
    window.__soWin?.();
    return !!document.querySelector('[data-test=card-next], [data-test=gift-done]');
  }, null, { polling: 250, timeout: 30_000 });
  if (id === 'gift') {
    await expect(page.getByTestId('gift-link')).toHaveValue(/#gift=S/);
    await shot(page, `${id}-2-link`);
    await page.getByTestId('gift-done').click();
  }
  await expect(page.getByTestId('explorer')).toHaveAttribute('href', /stellar\.expert/);
  await shot(page, `${id}-3-card`);
  await page.getByTestId('card-next').click();
  await page.locator('[data-correct="1"]').click();
  await shot(page, `${id}-4-quiz`);
  await page.getByTestId('quiz-continue').click();
  await expect(page.getByTestId('next')).toBeVisible();
  await page.waitForTimeout(1200);
  await shot(page, `${id}-5-result`);
  await page.getByTestId('next').click();
}

test('plays all five planets, the dojo, 2026 and a gift claim', async ({ page, context }) => {
  const errors: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(String(e)));

  await page.goto('./?e2e=1');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.waitForTimeout(800);
  await shot(page, '00-title');
  await page.getByTestId('play').click();
  await shot(page, '01-avatar');
  await page.getByTestId('avatar-done').click();
  await page.waitForTimeout(600);
  await shot(page, '02-map');
  await page.getByTestId('map-go').click();
  await page.waitForTimeout(900);
  await shot(page, 'birth-0-dialogue');

  for (const id of ['birth', 'fuel', 'trust', 'bridge', 'gift']) await playPlanet(page, id);

  // dojo
  await page.waitForTimeout(500);
  await shot(page, 'dojo-0');
  await page.getByTestId('submit-scores').click();
  await page.getByTestId('submit-ok').click({ timeout: 20_000 });
  await expect(page.locator('.board li.me').first()).toBeVisible({ timeout: 10_000 });
  await shot(page, 'dojo-1-board');

  // chapter 2
  await page.getByTestId('back').click();
  await page.waitForTimeout(500);
  await shot(page, '03-map-done');
  await page.getByTestId('planet-y2026').click();
  await shot(page, 'year-0-list');
  await page.getByTestId('milestone-0').click();
  await shot(page, 'year-1-story');
  await page.getByTestId('milestone-quiz').click();
  await page.locator('[data-correct="1"]').click();
  await page.getByTestId('quiz-continue').click();
  await expect(page.getByTestId('milestone-next')).toBeVisible();
  await shot(page, 'year-2-star');

  const stars = await page.evaluate(() => JSON.parse(localStorage.getItem('so.progress') ?? '{}').stars);
  expect(Object.keys(stars)).toEqual(expect.arrayContaining(['birth', 'fuel', 'trust', 'bridge', 'gift', 'y26-01']));

  // a friend opens the gift link
  const link: string = await page.evaluate(() => JSON.parse(localStorage.getItem('so.progress') ?? '{}').giftLink);
  expect(link).toMatch(/#gift=S/);
  const friend = await context.browser()!.newContext({ viewport: page.viewportSize()! });
  const fp = await friend.newPage();
  fp.on('pageerror', (e) => errors.push(String(e)));
  await fp.goto(link.replace(/^https?:\/\/[^/]+\/stellarorbit\//, 'http://localhost:5174/stellarorbit/?e2e=1'));
  await fp.getByTestId('open-gift').click();
  await expect(fp.getByTestId('gift-play')).toBeVisible({ timeout: 15_000 });
  await fp.screenshot({ path: `${SHOTS}/${test.info().project.name}-gift-claimed.png` });
  await friend.close();

  expect(errors).toEqual([]);
});

test('a chain error shows an in-fiction retry and keeps progress', async ({ page }) => {
  await page.goto('./?e2e=1');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.getByTestId('play').click();
  await page.getByTestId('avatar-done').click();
  await page.getByTestId('map-go').click();
  // make the next chain call fail (mock hook)
  await page.evaluate(() => (window as unknown as { __soChain: { failNext(k: string): void } }).__soChain.failNext('network'));
  await page.getByTestId('skip').click();
  await expect(page.getByTestId('retry')).toBeVisible({ timeout: 15_000 });
  await shot(page, 'error-retry');
  await page.getByTestId('retry').click();
  await page.waitForFunction(() => { window.__soWin?.(); return !!document.querySelector('[data-test=card-next]'); }, null, { polling: 250, timeout: 20_000 });
});
