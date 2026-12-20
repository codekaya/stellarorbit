import { test, expect, type Page } from '@playwright/test';

const shots = '/tmp/stellarorbit-shots/w1';
type Info = { calls:number; triangles:number; frame:number; view?:string; scene?:string; focus?:string };
const info = (page: Page) => page.evaluate(() =>
  (window as unknown as { __soWorldInfo: () => Info }).__soWorldInfo());
const world = (page: Page, script: string) => page.evaluate(script);

async function open(page: Page, screen: string) {
  await page.goto('./?world=demo&screen='+screen+'&chrome=0');
  await expect(page.locator('canvas')).toHaveCount(1,{timeout:15000});
  await page.evaluate(() => document.fonts.ready);
}

async function labelIssues(page: Page) {
  return page.locator('.map-label:visible').evaluateAll(nodes => {
    const boxes = nodes.map(node => node.getBoundingClientRect());
    return boxes.flatMap((a,i) => {
      const bad: string[] = [];
      if (a.x<0 || a.right>innerWidth || a.top<0 || a.bottom>innerHeight) bad.push('clipped '+i);
      for (const [j,b] of boxes.entries()) {
        if (j>i && a.right>b.left && b.right>a.left && a.bottom>b.top && b.bottom>a.top)
          bad.push('overlap '+i+' '+j);
      }
      return bad;
    });
  });
}

for (const screen of ['lesson-c1-keys','lesson-final','timeline','gift']) {
  test('screen '+screen, async ({page},testInfo) => {
    const errors: string[] = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.emulateMedia({reducedMotion:'reduce'});
    await open(page,screen);
    await page.screenshot({path:shots+'/'+testInfo.project.name+'-'+screen+'.png'});
    const data = await info(page);
    console.log(screen,testInfo.project.name,data);
    expect(data.calls).toBeLessThanOrEqual(120);
    expect(data.triangles).toBeLessThanOrEqual(80000);
    expect(await labelIssues(page)).toEqual([]);
    expect(errors).toEqual([]);
  });
}

test('focusLesson on a fresh page builds the right chapter scene', async ({page}) => {
  await page.emulateMedia({reducedMotion:'reduce'});
  await open(page,'lesson-c3-oracles');
  const data = await info(page);
  expect(data).toMatchObject({ view:'chapter', scene:'ch3', focus:'c3-oracles' });
  await expect(page.locator('#world')).toHaveAttribute('data-scene','ch3');
  await expect(page.locator('.map-labels')).toBeHidden();
  await open(page,'lesson-final');
  expect(await info(page)).toMatchObject({ view:'galaxy', focus:'final' });
});

test('timeline months are keyboard buttons that pick their month', async ({page}) => {
  await page.emulateMedia({reducedMotion:'reduce'});
  await open(page,'timeline');
  const months = page.locator('.map-label[data-kind="month"]');
  await expect(months).toHaveCount(12);
  await expect(page.locator('.map-label[data-state="lit"]')).toHaveCount(3);
  await page.evaluate(() => {
    const root = document.querySelector('#world')!;
    root.addEventListener('world-pick', event => root.setAttribute('data-pick',JSON.stringify((event as CustomEvent).detail)));
  });
  await page.keyboard.press('Tab');
  await expect(months.first()).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#world')).toHaveAttribute('data-pick','{"kind":"month","month":1}');
});

test('setPaused(true) stops frames and keeps the picture through a resize', async ({page}) => {
  await open(page,'chapter-ch1');
  await page.waitForTimeout(1300);
  await world(page,'window.__soWorld.setPaused(true)');
  const before = (await info(page)).frame;
  await page.waitForTimeout(500);
  expect((await info(page)).frame).toBe(before);
  const size = page.viewportSize()!;
  await page.setViewportSize({ width:size.width, height:size.height-60 });
  await page.waitForTimeout(300);
  expect((await info(page)).frame).toBe(before);
  // The drawing buffer is not cleared: the canvas still holds the islands
  // (an empty transparent canvas compresses to a few KB).
  const png = await page.locator('canvas').screenshot();
  expect(png.length).toBeGreaterThan(20000);
  await world(page,'window.__soWorld.setPaused(false)');
  await expect.poll(async () => (await info(page)).frame).toBeGreaterThan(before);
});

test('celebrate and a lost WebGL context keep the world usable', async ({page}) => {
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  await open(page,'chapter-ch1');
  await world(page,'window.__soWorld.celebrate("chapter")');
  await page.waitForTimeout(400);
  expect((await info(page)).calls).toBeLessThanOrEqual(120);
  await page.evaluate(() => {
    const canvas = document.querySelector('canvas')!;
    (canvas.getContext('webgl2') as WebGL2RenderingContext).getExtension('WEBGL_lose_context')!.loseContext();
  });
  await expect(page.locator('.flat-world')).toBeVisible({timeout:5000});
  await expect(page.locator('canvas')).toHaveCount(0);
  await page.evaluate(() => {
    const root = document.querySelector('#world')!;
    root.addEventListener('world-pick', event => root.setAttribute('data-pick',JSON.stringify((event as CustomEvent).detail)));
  });
  await page.locator('.flat-world [data-id="c1-keys"]').click();
  await expect(page.locator('#world')).toHaveAttribute('data-pick',/c1-keys/);
  expect(errors).toEqual([]);
});

test('no label overlaps on a landscape phone', async ({page},testInfo) => {
  test.skip(testInfo.project.name !== 'desktop');
  await page.setViewportSize({ width:844, height:390 });
  await page.emulateMedia({reducedMotion:'reduce'});
  for (const screen of ['galaxy','chapter-ch1','chapter-ch3','timeline']) {
    await open(page,screen);
    expect(await labelIssues(page), screen).toEqual([]);
  }
});

test('fps on a 4x CPU-throttled run (reported, not gated)', async ({page},testInfo) => {
  test.skip(testInfo.project.name !== 'desktop');
  test.setTimeout(120000);
  await open(page,'galaxy');
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
  for (const screen of ['title','galaxy','chapter-ch1','timeline']) {
    await open(page,screen);
    const fps = await page.evaluate(() => new Promise<number>(done => {
      let n = 0;
      const t0 = performance.now();
      const tick = () => { n++; if (performance.now()-t0 < 2000) requestAnimationFrame(tick); else done(n/2); };
      requestAnimationFrame(tick);
    }));
    console.log('fps 4x throttled',screen,fps);
  }
});
