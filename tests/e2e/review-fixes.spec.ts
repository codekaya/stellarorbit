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

test('a lesson hides the world map labels from sight and from the tab order', async ({ page }) => {
  await fresh(page);
  await page.goto(`${APP}#/chapter/ch1`);
  await expect(page.locator('.map-label').first()).toBeVisible(SLOW);
  await page.goto(`${APP}&lesson=c1-lumens`, { waitUntil: 'commit' }).catch(() => page.goto(`${APP}&lesson=c1-lumens`));
  await expect(page.locator('.how-panel')).toBeVisible(SLOW);
  await expect(page.locator('#world')).toHaveAttribute('aria-hidden', 'true');
  expect(await page.locator('#world').evaluate(w => (w as HTMLElement).inert)).toBe(true);
  await expect(page.locator('.map-label:visible')).toHaveCount(0);
  // On a phone the panel starts under the game's title and task, and Start stays on screen.
  if ((page.viewportSize()?.width ?? 1440) <= 640) {
    const head = (await page.locator('main.lesson header').boundingBox())!;
    const panel = (await page.locator('.how-panel').boundingBox())!;
    expect(panel.y).toBeGreaterThanOrEqual(head.y + head.height);
    await expect(page.locator('.how-start')).toBeInViewport();
  }
  await page.locator('.how-start').click();
  await page.goto(`${APP}#/chapter/ch1`);
  await expect(page.locator('.map-label').first()).toBeVisible(SLOW);
  expect(await page.locator('#world').evaluate(w => (w as HTMLElement).inert)).toBe(false);
});

// agy W3 integration review (docs/reviews/w3-agy.md).
test('w3-1: Play stays put when pressed and its left half starts the game', async ({ page }) => {
  await fresh(page);
  await page.goto(`${APP}#/title`);
  const play = page.locator('.play');
  await expect(play).toBeVisible(SLOW);
  const box = (await play.boundingBox())!;
  await page.mouse.move(box.x + 8, box.y + box.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(400);   // past the press and hover transitions
  const pressed = (await play.boundingBox())!;
  // The bug threw the button half its width to the right (about 64 px off centre).
  expect(Math.abs(pressed.x + pressed.width / 2 - (box.x + box.width / 2))).toBeLessThan(12);
  await page.mouse.up();
  await expect(page).not.toHaveURL(/#\/title$/, SLOW);
});

test('w3-2: a gift link keeps Reduce motion and wakes a paused world', async ({ page }) => {
  await fresh(page, base({ motion: 'reduce' }));
  await page.goto(`${APP}#/dojo`);
  await page.reload();   // progress is read once, on load
  await expect(page.locator('.sheet-host')).toBeVisible(SLOW);
  await page.evaluate(() => { location.hash = `#gift=S${'GIFTC'.repeat(11)}`; });
  await expect(page.locator('.gift-host')).toBeVisible(SLOW);
  await expect(page.locator('body')).toHaveClass(/\bstill\b/);
  expect(await page.locator('#world').evaluate(w => (w as HTMLElement).inert)).toBe(true);
});

test('w3-3: moving from lesson to lesson refocuses the world on the new island', async ({ page }) => {
  await fresh(page, base({ stars: { 'c1-keys': 3 } }));
  await page.goto(`${APP}&lesson=c1-keys`, { waitUntil: 'commit' }).catch(() => page.goto(`${APP}&lesson=c1-keys`));
  await expect(page.locator('.how-panel')).toBeVisible(SLOW);
  type Info = { focus?: string; builds: number };
  const info = () => page.evaluate(() => (window as unknown as { __soWorldInfo?: () => Info }).__soWorldInfo?.());
  test.skip(!(await info()), 'needs the dev build world info hook');
  await expect.poll(async () => (await info())?.focus, SLOW).toBe('c1-keys');
  const before = (await info())!.builds;
  await page.evaluate(() => { location.hash = '#/lesson/c1-lumens'; });
  await expect.poll(async () => (await info())?.focus, SLOW).toBe('c1-lumens');
  // The old scene had every island but c1-keys fogged: a fresh one is built for c1-lumens.
  expect((await info())!.builds).toBeGreaterThan(before);
});

test('w3-4: Dojo and Settings take the world out of the tab order', async ({ page }) => {
  await fresh(page);
  for (const screen of ['dojo', 'settings']) {
    await page.goto(`${APP}#/${screen}`);
    await expect(page.locator('.sheet-host')).toBeVisible(SLOW);
    await expect(page.locator('#world')).toHaveAttribute('aria-hidden', 'true');
    expect(await page.locator('#world').evaluate(w => (w as HTMLElement).inert)).toBe(true);
    await expect(page.locator('#world .map-label:visible')).toHaveCount(0);
  }
});

// Live QA (Yusuf): the name tag under an island opens the lesson like the island does.
test('live-1: clicking or tapping a map label opens what it names', async ({ page, isMobile }) => {
  await fresh(page, base({ stars: { 'c1-keys': 3 } }));
  await page.goto(`${APP}#/chapter/ch1`);
  await page.reload();   // progress is read once, on load
  const tag = page.locator('.map-label[data-id="c1-lumens"]');
  await expect(tag).toHaveAttribute('data-state', 'current', SLOW);
  await expect(tag).toBeVisible(SLOW);
  await page.waitForTimeout(1500);   // the camera settles
  if (isMobile) await tag.tap(); else await tag.click();
  await expect(page).toHaveURL(/#\/lesson\/c1-lumens$/, SLOW);
  await expect(page.locator('main.lesson')).toBeVisible(SLOW);

  // A finished lesson's tag is compact on phones; tapping it must not grow it away from the finger.
  await page.goto(`${APP}#/chapter/ch1`);
  const done = page.locator('.map-label[data-id="c1-keys"]');
  await expect(done).toBeVisible(SLOW);
  await page.waitForTimeout(1500);
  if (isMobile) await done.tap(); else await done.click();
  await expect(page).toHaveURL(/#\/lesson\/c1-keys$/, SLOW);

  await page.goto(`${APP}#/galaxy`);
  const ch1 = page.locator('.map-label[data-id="ch1"]');
  await expect(ch1).toBeVisible(SLOW);
  await page.waitForTimeout(1500);
  if (isMobile) await ch1.tap(); else await ch1.click();
  await expect(page).toHaveURL(/#\/chapter\/ch1$/, SLOW);

  await page.goto(`${APP}#/galaxy`);
  const timeline = page.locator('.map-label[data-kind="timeline"]');
  await expect(timeline).toBeVisible(SLOW);
  await timeline.press('Enter');
  await expect(page).toHaveURL(/#\/timeline$/, SLOW);
});

test('live-2: the Settings card is full width, nothing spills out of it', async ({ page }) => {
  await fresh(page);
  await page.goto(`${APP}#/settings`);
  const card = page.locator('.sheet.settings');
  await expect(card).toBeVisible(SLOW);
  const box = (await card.boundingBox())!;
  expect(box.width).toBeGreaterThan(Math.min(320, page.viewportSize()!.width - 40));
  for (const row of await card.locator('.setting').all()) {
    const r = (await row.boundingBox())!;
    expect(r.x).toBeGreaterThanOrEqual(box.x - 1);
    expect(r.x + r.width).toBeLessThanOrEqual(box.x + box.width + 1);
  }
});

// Live QA (Yusuf): on a tall phone the Dojo and Settings buttons sat on the lower chapter tags.
test('live-3: galaxy tags, Dojo and Settings never overlap on phones', async ({ page }) => {
  await fresh(page);
  for (const size of [{ width: 390, height: 844 }, { width: 540, height: 960 }, { width: 360, height: 640 }]) {
    await page.setViewportSize(size);
    await page.goto(`${APP}#/galaxy`);
    await page.reload();
    await expect(page.locator('.shell-links')).toBeVisible(SLOW);
    await expect(page.locator('.map-label')).toHaveCount(6, SLOW);
    await page.waitForTimeout(1500);   // the camera settles
    const boxes = await page.locator('.map-label, .shell-links button').evaluateAll(els => els.map(e => {
      const r = e.getBoundingClientRect();
      return { name: e.textContent!.trim().slice(0, 20), l: r.left, t: r.top, r: r.right, b: r.bottom };
    }));
    for (const [i, a] of boxes.entries()) for (const b of boxes.slice(i + 1)) {
      const overlap = a.l < b.r - 1 && b.l < a.r - 1 && a.t < b.b - 1 && b.t < a.b - 1;
      expect(overlap, `${size.width}x${size.height}: "${a.name}" on "${b.name}"`).toBe(false);
    }
  }
});
