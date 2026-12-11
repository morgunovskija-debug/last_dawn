// The browser check starts its own isolated local static server.
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
(async () => {
 const server=await require('./helpers/browser-server.cjs').startServer();
 const browser = await chromium.launch({ channel: 'chrome', headless: true });
 try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errors = [], failed = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('response', r => { if (r.status() >= 400 && !r.url().endsWith('favicon.ico')) failed.push(r.url()); });
  await page.goto(server.url);
  await page.evaluate(() => Promise.all([LD.Art.ready, document.fonts.ready]));
  assert.ok(await page.evaluate(() => document.fonts.check('20px "Dawn Pixel"')));
  fs.mkdirSync('test-results', {recursive:true});
  await page.screenshot({path:'test-results/pixel-title.png'});
  await page.click('#btnSettings');
  await page.locator('#rngMusic').fill('35');
  await page.locator('#rngMusic').dispatchEvent('input');
  assert.equal(await page.evaluate(() => LD.Audio.getSettings().musicVol),0.35);
  await page.click('#btnCloseModal');
  await page.evaluate(() => {
   LD.Inventory.reset(); LD.World.reset(); LD.Quests.reset(); LD.Player.reset();
   LD.World.loadRegion('solar_lab'); LD.UI.showGameUI();
   LD.UI.updateHUD(); LD.Engine.state.mode='paused';
  });
  const backgrounds = await page.evaluate(() => {
   const fingerprints = [], canvas = document.createElement('canvas');
   canvas.width=1280; canvas.height=720;
   const ctx=canvas.getContext('2d'); ctx.imageSmoothingEnabled=false;
   for (const region of ['solar_lab','forgotten_lands','ashen_desert','underground_kingdom','city_last_light','heart_of_sun']) {
    LD.World.loadRegion(region);
    LD.World.renderBackground(ctx,{x:0,y:0,w:1280,h:720},1280,720);
    fingerprints.push(canvas.toDataURL());
   }
   LD.World.loadRegion('solar_lab'); LD.UI.updateHUD();
   return new Set(fingerprints).size;
  });
  assert.equal(backgrounds,6);
  await page.evaluate(() => LD.UI.openPanel('inventory'));
  await page.screenshot({path:'test-results/pixel-inventory.png'});
  for (const panel of ['inventory','crafting','character','map','quests','hq','saveload','settings','pause','credits','menu_load','menu_settings']) {
   await page.evaluate(panel => LD.UI.openPanel(panel),panel);
   assert.ok(await page.locator('#modalBody').innerText(),panel);
   assert.equal(await page.locator('#modalContainer').getAttribute('data-panel'),panel);
   assert.ok(await page.locator('#modalContainer').evaluate(el => getComputedStyle(el).borderImageSource.includes('pixel-panel-frame')));
   assert.ok(await page.locator('#modalBody').evaluate(el => el.scrollWidth <= el.clientWidth+1),panel+' overflows horizontally');
  }
  await page.evaluate(() => LD.UI.openPanel('map'));
  await page.locator('.map-preview').evaluateAll(imgs => Promise.all(imgs.map(img => img.decode())));
  await page.screenshot({path:'test-results/pixel-atlas.png'});
  await page.evaluate(() => LD.UI.closeModal());
  await page.evaluate(() => { LD.Engine.state.mode='paused'; });
  await page.screenshot({path:'test-results/pixel-laboratory.png'});
  await page.evaluate(() => LD.Dialogue.start('final_choice'));
  await page.evaluate(() => new Promise(resolve => {
   const image = new Image(); image.onload=resolve; image.onerror=resolve;
   image.src='assets/art/pixel-solaris-decision.png';
  }));
  await page.waitForTimeout(450);
  await page.screenshot({path:'test-results/pixel-dialogue.png'});
  assert.ok(await page.locator('#dlgText').innerText());
  await page.evaluate(() => {
   document.getElementById('dialogueOverlay').classList.add('hidden');
   LD.UI.openDeathModal();
  });
  assert.ok(await page.locator('#btnRespawnHQ').isVisible());
  await page.evaluate(() => LD.UI.showEnding('good'));
  assert.ok(await page.locator('#btnEndMenu').isVisible());
  await page.setViewportSize({width:390,height:844});
  for (const panel of ['inventory','crafting','character','map','quests','hq','saveload','settings','pause']) {
   await page.evaluate(panel => LD.UI.openPanel(panel),panel);
   assert.ok(await page.locator('#modalBody').evaluate(el => el.scrollWidth <= el.clientWidth+1), 'mobile '+panel+' overflows horizontally');
  }
  await page.screenshot({path:'test-results/pixel-mobile.png'});
  await page.evaluate(() => LD.UI.showMainMenu());
  await page.waitForTimeout(1000);
  await page.screenshot({path:'test-results/pixel-title-mobile.png'});
  assert.ok(await page.locator('#btnNewGame').isVisible());
  assert.deepEqual(errors,[]); assert.deepEqual(failed,[]);
  console.log('PASS: six backgrounds, local pixel font, twelve panels, settings input, map previews, dialogue, death/ending and mobile layouts.');
 } finally { await browser.close(); await server.close(); }
})().catch(e => { console.error(e); process.exitCode=1; });
