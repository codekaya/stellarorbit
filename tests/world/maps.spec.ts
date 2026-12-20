import { test, expect, type Page } from '@playwright/test';

const shots = '/tmp/stellarorbit-shots/w1';
async function checkLabels(page: Page) {
  const issues = await page.locator('.map-label').evaluateAll(nodes => {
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
  expect(issues).toEqual([]);
}

for (const screen of ['title','galaxy','chapter-ch1','chapter-ch3','chapter-ch2','chapter-ch4']) {
  test(screen, async ({page},testInfo) => {
    const mobile = testInfo.project.name === 'mobile';
    const errors: string[]=[];
    page.on('pageerror', e => errors.push(e.message));
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.goto('./?world=demo&screen='+screen+'&chrome=0');
    await expect(page.locator('canvas')).toHaveCount(1,{timeout:15000});
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({path:shots+'/'+testInfo.project.name+'-'+screen+'.png'});
    const info = await page.evaluate(() => (window as unknown as {
      __soWorldInfo: () => { calls:number; triangles:number; frame:number }
    }).__soWorldInfo());
    console.log(screen,info);
    expect(info.calls).toBeLessThanOrEqual(120);
    expect(info.triangles).toBeLessThanOrEqual(80000);
    expect(errors).toEqual([]);
    if (screen==='title') return;
    // Coming soon chapters (not in PLAYABLE) have no current lesson, so no name opens on a phone.
    const named = mobile && (screen==='chapter-ch1');
    const buttons = page.locator('.map-label');
    await expect(buttons).toHaveCount(screen==='chapter-ch1'?7:6);
    await checkLabels(page);
    if (named)
      await expect(page.locator('.map-name:visible')).toHaveCount(1);
    await page.evaluate(() => {
      const root = document.querySelector('#world')!;
      root.addEventListener('world-pick', event => {
        root.setAttribute('data-pick',JSON.stringify((event as CustomEvent).detail));
      });
    });
    for (let i=0; i<await buttons.count(); i++) {
      await page.keyboard.press('Tab');
      await expect(buttons.nth(i)).toBeFocused();
      await checkLabels(page);
      if (named)
        await expect(page.locator('.map-name:visible')).toHaveCount(i===2 ? 1 : 2);
    }
    await buttons.first().focus();
    await page.keyboard.press('Enter');
    const kind = screen==='galaxy'?'chapter':'lesson';
    await expect(page.locator('#world')).toHaveAttribute('data-pick',new RegExp('"kind":"'+kind+'"'));
  });
}

test('Play, pick an island, tap a badge and return home', async ({page},testInfo) => {
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('./?world=demo&screen=title&chrome=0');
  await page.getByRole('button',{name:'Play'}).click();
  const first = page.locator('[data-id="ch1"]');
  await expect(first).toBeVisible();
  const box = (await first.boundingBox())!;
  const x = box.x+box.width/2, y = box.y-(testInfo.project.name==='mobile'?53:106);
  if (testInfo.project.name==='mobile') await page.touchscreen.tap(x,y);
  else await page.mouse.click(x,y);
  await expect(page.getByRole('heading',{name:'First Orbit'})).toBeVisible();
  const badge = page.locator('[data-id="c1-lumens"]');
  if (testInfo.project.name==='mobile') await badge.tap();
  else await badge.click();
  await expect(page.locator('output')).toHaveText('Fuel & Reserve');
  await badge.press('Space');
  await expect(page.locator('output')).toHaveText('Fuel & Reserve');
  await page.getByRole('button',{name:'Home'}).click();
  await expect(page.getByRole('button',{name:'Play'})).toBeVisible();
  await expect(page.locator('canvas')).toHaveCount(1);
});
