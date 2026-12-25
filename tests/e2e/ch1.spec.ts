import { expect, test, type Page } from '@playwright/test';
import { CHAPTERS } from '../../src/game/chapters';
import { lessons } from '../../src/lessons/content/lessons';

// Chapter 1 end to end on the mock chain. `test=1` gives the mock zero delay and
// exposes window.__so.win() so each mini-game can be finished at once.
const APP = './?chain=mock&test=1';
const PROGRESS = 'so.v2.progress.mock';

// The real 3D world flies to each island; software WebGL in CI is slow.
const SLOW = { timeout: 30_000 };
test.describe.configure({ timeout: 120_000 });

declare global { interface Window { __so?: { win: () => void } } }

function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on('console', m => { if (m.type() === 'error' && !/favicon|404/.test(m.text())) errors.push(m.text()); });
  page.on('pageerror', e => errors.push(String(e)));
  return errors;
}

async function fresh(page: Page) {
  await page.goto(APP);
  await page.evaluate(() => localStorage.clear());
  await page.goto(APP + '#/title');
}

const card = (page: Page) => page.locator('main.lesson > .lesson-card');

async function playLesson(page: Page, id: string) {
  const lesson = lessons[id as keyof typeof lessons]!;
  await page.goto(`${APP}#/lesson/${id}`);
  await expect(page.locator('main.lesson')).toHaveAttribute('data-step', 'dialogue', SLOW);
  for (let i = 1; i < lesson.dialogue.length; i++) await card(page).getByRole('button', { name: 'Next' }).click();
  await card(page).getByRole('button', { name: 'Start puzzle' }).click();
  await page.waitForFunction(() => !!window.__so);
  await expect(page.locator(id === 'c1-lumens' ? 'svg.isles' : id === 'c1-dex' ? 'svg.plaza' : '.how-to')).toBeVisible();
  await page.evaluate(() => window.__so!.win());
  await expect(page.locator('main.lesson')).toHaveAttribute('data-step', 'proof', SLOW);
  if (lesson.chainAction === 'submitScore') {
    // Hooked wins are never board times, so nothing is sent to the leaderboard.
    await expect(card(page)).toContainText('No board time yet');
    await expect(card(page).locator('a.explorer')).toHaveCount(0);
  } else if (lesson.chainAction && lesson.chainAction !== 'ensureAccount') {
    await expect(card(page).locator('a.explorer')).toHaveAttribute('href', /stellar\.expert/);
  }
  await expect(card(page).locator('.sources a').first()).toBeVisible();
  if (lesson.chainAction === 'createGift') {
    // The X post links the game, never the gift link on the same card.
    const href = await card(page).locator('.gift-link .share-x').getAttribute('href');
    expect(new URL(href!).searchParams.get('url')).toMatch(/\/stellarorbit\/$/);
    expect(decodeURIComponent(href!)).not.toContain('gift=');
  }
  await card(page).getByRole('button', { name: 'Take quiz' }).click();
  await card(page).locator('.quiz-options button').nth(lesson.quiz.answer).click();
  await expect(card(page)).toContainText('Correct:');
  await card(page).getByRole('button', { name: 'See stars' }).click();
  await expect(card(page).locator('.stars')).toHaveAttribute('aria-label', /[23] stars/);
  const share = card(page).getByRole('link', { name: 'Share on X' });
  await expect(share).toHaveAttribute('target', '_blank');
  const intent = new URL((await share.getAttribute('href'))!);
  expect(intent.origin + intent.pathname).toBe('https://twitter.com/intent/tweet');
  expect(intent.searchParams.get('text')).toContain(lesson.title);
  expect(intent.searchParams.get('text')).not.toContain('real transaction');   // mock: no testnet claim
  expect(intent.searchParams.get('url')).toMatch(/^https?:\/\/[^#?]+\/stellarorbit\/$/);
  await card(page).getByRole('button', { name: 'Back to map' }).click();
  await expect(page).toHaveURL(/#\/chapter\/ch1$/);
}

test('plays every Chapter 1 lesson in order', async ({ page }) => {
  test.setTimeout(300_000);   // the real 3D world flies to every island
  const errors = watchErrors(page);
  await fresh(page);
  const ready = CHAPTERS.ch1.lessons.filter(id => id in lessons);
  for (const id of ready) await playLesson(page, id);
  const saved = await page.evaluate(k => JSON.parse(localStorage.getItem(k)!), PROGRESS);
  expect(Object.keys(saved.stars).sort()).toEqual([...ready].sort());
  expect(saved.bestMs).toEqual({});
  expect(saved.submitted).toEqual({});
  expect(errors).toEqual([]);
});

test('reload in the middle of a lesson keeps the step and the transaction', async ({ page }) => {
  const errors = watchErrors(page);
  await fresh(page);
  await page.goto(`${APP}&lesson=c1-keys`);
  await page.waitForFunction(() => !!window.__so);
  await page.evaluate(() => window.__so!.win());
  await expect(page.locator('main.lesson')).toHaveAttribute('data-step', 'proof', SLOW);
  await page.reload();
  await expect(page.locator('main.lesson')).toHaveAttribute('data-step', 'proof', SLOW);
  await expect(page.locator('main.lesson > .lesson-card, main.lesson > .pending')).toHaveCount(1);

  await page.goto(`${APP}&lesson=c1-lumens`);
  await page.waitForFunction(() => !!window.__so);
  await page.evaluate(() => window.__so!.win());
  const hash = card(page).locator('code');
  await expect(hash).toHaveText(/^[0-9a-f]{64}$/, SLOW);
  const first = await hash.textContent();
  await page.reload();
  await expect(card(page).locator('code')).toHaveText(first!, SLOW);
  await card(page).getByRole('button', { name: 'Take quiz' }).click();
  await page.reload();
  await expect(page.locator('main.lesson')).toHaveAttribute('data-step', 'quiz', SLOW);
  expect(errors).toEqual([]);
});

test('a gift link opens once, then reads as already opened', async ({ page }) => {
  const errors = watchErrors(page);
  await fresh(page);
  const link = `${APP}#gift=S${'GIFTB'.repeat(11)}`;
  await page.goto(link);
  await expect(page).not.toHaveURL(/gift=/);
  await page.getByRole('button', { name: 'Open the parcel' }).click();
  await expect(page.getByRole('heading', { name: 'The parcel is yours' })).toBeVisible();
  await expect(page.locator('.gift a.explorer')).toHaveAttribute('href', /stellar\.expert/);

  await page.goto(link);
  await page.getByRole('button', { name: 'Open the parcel' }).click();
  await expect(page.getByRole('heading', { name: 'Already opened' })).toBeVisible();
  await page.getByRole('button', { name: 'Start your journey' }).click();
  await expect(page).toHaveURL(/#\/galaxy$/);

  await page.goto(`${APP}#gift=broken`);
  await page.getByRole('button', { name: 'Open the parcel' }).click();
  await expect(page.getByRole('heading', { name: 'The seal is broken' })).toBeVisible();
  expect(errors).toEqual([]);
});

test('Dojo sends a best time and Settings keeps motion and resets progress', async ({ page }) => {
  const errors = watchErrors(page);
  await fresh(page);
  // A real (unhooked) best time, as a played round would leave it.
  await page.evaluate(k => {
    const p = JSON.parse(localStorage.getItem(k) ?? 'null') ?? {};
    localStorage.setItem(k, JSON.stringify({ v: 2, stars: { 'c1-keys': 3 }, submitted: {}, txs: {}, events: [], read: [],
      resume: null, view: { screen: 'galaxy' }, muted: false, motion: 'system', ...p, bestMs: { 'c1-keys': 21000 } }));
  }, PROGRESS);
  await page.reload();   // the app reads progress once, on load
  await page.goto(`${APP}#/dojo`);
  await page.getByRole('button', { name: 'Submit best' }).click();
  await expect(page.locator('.board-list .me')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Submit best' })).toHaveCount(0);

  await page.goto(`${APP}#/settings`);
  await page.getByRole('radio', { name: 'Reduce' }).click();
  await page.reload();
  await expect(page.getByRole('radio', { name: 'Reduce' })).toHaveAttribute('aria-checked', 'true');
  await expect(page.locator('body')).toHaveClass(/still/);
  await page.getByRole('button', { name: 'Reveal' }).click();
  await expect(page.locator('.secret')).toHaveText(/^S[A-Z2-7]{55}$/);
  await page.getByRole('button', { name: 'Reset progress' }).click();
  await page.getByRole('button', { name: 'Reset', exact: true }).click();
  await expect(page).toHaveURL(/#\/title$/);
  const p = await page.evaluate(k => JSON.parse(localStorage.getItem(k)!), PROGRESS);
  expect(p.stars).toEqual({});
  expect(p.motion).toBe('reduce');
  expect(errors).toEqual([]);
});

test('the win hook never exists on testnet', async ({ page }) => {
  await page.goto('./?test=1&lesson=c1-keys');
  await expect(page.locator('.how-to')).toBeVisible(SLOW);
  await page.waitForTimeout(1000);
  expect(await page.evaluate(() => 'win' in (window.__so ?? {}))).toBe(false);
});
