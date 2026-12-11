const {chromium}=require(process.env.PLAYWRIGHT_PATH || 'playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
(async()=>{
 const server=await require('./helpers/browser-server.cjs').startServer();
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try {
  const page=await browser.newPage({viewport:{width:1280,height:720}});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(server.url);await page.evaluate(()=>Promise.all([LD.Art.ready,document.fonts.ready]));
  assert.equal(await page.evaluate(()=>new Set([0,1].flatMap(row=>[0,1,2,3].map(column=>LD.Art.frame('runes',4,2,column,row,96,96).toDataURL()))).size),8);
  await page.evaluate(()=>{
   LD.Inventory.reset();LD.World.reset();LD.Quests.reset();LD.Player.reset();LD.World.loadRegion('aetheris_landing');LD.UI.showGameUI();
   const m=LD.World.region.mechanisms[0],p=LD.World.getObjectBounds(m,'mechanism');
   LD.Player.x=m.x-16;LD.Player.y=p.baseline-LD.Player.h;
  });
  await page.keyboard.press('e');await page.locator('#balGrid').waitFor();
  assert.equal(await page.locator('#balGrid .puzzle-object-icon').count(),4);
  assert.deepEqual(await page.locator('.rune-weight').allTextContents(),['1','3','2','4']);
  assert.ok(await page.locator('.puzzle-object-icon').first().evaluate(el=>getComputedStyle(el).backgroundImage.includes('pixel-puzzle-runes.png')));
  fs.mkdirSync('test-results',{recursive:true});
  await page.screenshot({path:'test-results/crystal-balance.png'});
  await page.locator('.bal-btn').nth(2).click();
  assert.equal(await page.locator('.bal-btn').nth(2).getAttribute('aria-pressed'),'true');
  await page.setViewportSize({width:390,height:844});
  assert.ok(await page.locator('#modalBody').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  await page.screenshot({path:'test-results/crystal-balance-mobile.png'});
  await page.locator('.bal-btn').nth(3).click();
  assert.deepEqual(await page.locator('.rune-weight').allTextContents(),['1','3','4','2']);
  assert.ok((await page.locator('#balStatus').innerText()).includes('HARMONIZED'));
  assert.equal(await page.locator('.bal-btn:disabled').count(),4);
  await page.waitForTimeout(650);
  assert.ok(await page.evaluate(()=>LD.World.state.activatedMechanisms.includes('aeth_balance_1')));
  await page.evaluate(()=>LD.Puzzles.open(LD.REGIONS.solar_lab.mechanisms[2]));
  assert.equal(await page.locator('.seq-btn .puzzle-object-icon').count(),4);
  assert.ok(await page.locator('.seq-btn').first().evaluate(el=>el.textContent.includes('SOLAR')));
  await page.evaluate(()=>LD.UI.closeModal());
  assert.deepEqual(errors,[]);
  console.log('PASS: eight unique puzzle illustrations, crystal swapping, selection, solve/rewards, memory medallions and mobile layout.');
 } finally {await browser.close();await server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
