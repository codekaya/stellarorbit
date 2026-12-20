import { expect, test, type Page } from '@playwright/test';

// One check per finding of the agy Ch1 games review (docs/reviews/ch1-games-agy.md).
const APP = './?chain=mock&test=1';
const PROGRESS = 'so.v2.progress.mock';

// The real 3D world flies to each island; software WebGL in CI is slow.
const SLOW = { timeout: 30_000 };
test.describe.configure({ timeout: 120_000 });

async function fresh(page: Page, progress?: object) {
  await page.goto(APP);
  await page.evaluate(([k, p]) => {
    localStorage.clear();
    if (p) localStorage.setItem(k as string, JSON.stringify(p));
  }, [PROGRESS, progress] as const);
}
const base = (extra: object = {}) => ({ v: 2, stars: {}, bestMs: {}, submitted: {}, txs: {}, events: [], read: [],
  resume: null, view: { screen: 'galaxy' }, muted: false, motion: 'system', ...extra });

async function openGame(page: Page, id: string) {
  await page.goto(`${APP}&lesson=${id}`, { waitUntil: 'commit' }).catch(() => page.goto(`${APP}&lesson=${id}`));
  await page.locator('.how-start').click();
}

test('2: removing a bridge in Five-Second Pages gives its plank back', async ({ page }) => {
  await fresh(page);
  await openGame(page, 'c1-ledgers');
  const left = page.locator('.readout .left');
  const before = Number(await left.textContent());
  const tap = (i: number) => page.locator(`[data-tower="${i}"] .body`).click({ force: true });
  await tap(0); await tap(2);
  await expect(left).toHaveText(String(before - 1));
  await tap(0); await tap(2);
  await expect(left).toHaveText(String(before));
});

test('4: Reset progress also drops the old gift link', async ({ page }) => {
  await fresh(page, base({ giftLink: 'https://example.invalid/#gift=SOLD', stars: { 'c1-keys': 3 } }));
  await page.goto(`${APP}#/settings`);
  await page.getByRole('button', { name: 'Reset progress' }).click();
  await page.getByRole('button', { name: 'Reset', exact: true }).click();
  await expect(page).toHaveURL(/#\/title$/);
  const p = await page.evaluate(k => JSON.parse(localStorage.getItem(k)!), PROGRESS);
  expect(p.giftLink).toBeUndefined();
});

test('5: one Dojo submit at a time, and its result stays on its own board', async ({ page }) => {
  await fresh(page, base({ bestMs: { 'c1-keys': 18000, 'c1-lumens': 30000 }, stars: { 'c1-keys': 3, 'c1-lumens': 3 } }));
  await page.goto('./?chain=mock#/dojo');   // normal mock delays, so the submit is still running
  await page.getByRole('button', { name: 'Submit best' }).click();
  await page.getByRole('tab', { name: 'Fuel & Reserve' }).click();
  await expect(page.getByRole('button', { name: 'Submit best' })).toBeDisabled();
  await expect(page.getByRole('button', { name: 'Submit best' })).toBeEnabled({ timeout: 20_000 });
  await expect(page.locator('.mine')).not.toContainText('Sent.');
  await page.getByRole('tab', { name: 'Two Keys' }).click();
  await expect(page.locator('.board-list .me')).toBeVisible();
});

test('7: a focused button keeps Enter and Space in Exchange Bridges and Fix the Contract', async ({ page }) => {
  await fresh(page);
  await openGame(page, 'c1-dex');
  const moves = page.locator('.ledger-line');
  const count = async () => Number((await moves.textContent())!.match(/(\d+) moves? left/)![1]);
  const before = await count();
  await page.locator('.rotate').focus();
  await page.keyboard.press('Enter');
  await expect.poll(count).toBe(before - 1);

  await openGame(page, 'c1-contracts');
  const switches = page.locator('.switch');
  const states = () => switches.evaluateAll(b => b.map(x => x.getAttribute('aria-checked')));
  const start = await states();
  await switches.nth(1).focus();
  await page.keyboard.press('Space');
  const after = await states();
  expect(after[0]).toBe(start[0]);
  expect(after[1]).not.toBe(start[1]);
});

test('minor 1: board time starts when How to play closes', async ({ page }) => {
  await fresh(page);
  for (const id of ['c1-keys', 'c1-lumens', 'c1-ledgers', 'c1-assets']) {
    await page.goto(`${APP}&lesson=${id}`);
    await page.waitForFunction(() => !!(window as { __so?: unknown }).__so);
    await page.waitForTimeout(1500);
    await page.locator('.how-start').click();
    await page.evaluate(() => (window as unknown as { __so: { win: () => void } }).__so.win());
    await expect(page.locator('main.lesson')).toHaveAttribute('data-step', 'proof', SLOW);
    const ms = await page.evaluate(k => JSON.parse(localStorage.getItem(k)!).resume.result.ms, PROGRESS);
    expect(ms, id).toBeLessThan(1200);
  }
});

test('minor 2: Settings back returns inside the app', async ({ page }) => {
  await fresh(page);
  await page.goto(`${APP}#/galaxy`);
  await page.locator('.shell-links').getByRole('button', { name: 'Settings' }).click();
  await expect(page).toHaveURL(/#\/settings$/);
  await page.getByRole('button', { name: 'Back' }).click();
  await expect(page).toHaveURL(/#\/galaxy$/);
  await page.goto('about:blank');
  await page.goto(`${APP}#/settings`);
  await page.getByRole('button', { name: 'Back' }).click();
  await expect(page).toHaveURL(/stellarorbit\/\?chain=mock&test=1#\/title$/);
});
