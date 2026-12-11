// Run with PLAYWRIGHT_PATH pointing at an installed playwright package.
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
(async () => {
 const server=await require('./helpers/browser-server.cjs').startServer();
 const browser = await chromium.launch({ channel: 'chrome', headless: true });
 try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(server.url);
  await page.evaluate(() => LD.Art.ready);
  const report = await page.evaluate(() => {
   const fingerprint = canvas => canvas.toDataURL();
   const unique = make => new Set([0,1,2,3].map(i => fingerprint(make(i)))).size;
   const results = {};
   for (const pose of ['idle','run','attack_light','attack_heavy','dodge','block','hurt','death'])
    results[pose] = unique(i => LD.Sprites.getPlayerSprite(pose,i));
   for (const type of ['corrupted_wolf','ancient_sentinel','solar_wisp','shadow_lurker','ash_raider','elite_warden','solar_titan','void_harbinger','pip_slime','stray_drone'])
    results[type] = unique(i => LD.Sprites.getEnemySprite(type,i));
   for (const id of ['argos','solara','nyx','solaris_vessel'])
    results[id] = unique(i => LD.Sprites.getBossSprite(id,1,i));
   for (const npc of ['npc_elder','npc_scholar','npc_commander','pip_npc','bzz7_npc','argos_npc','solara_npc','nyx_npc'])
    results[npc] = unique(i => LD.Sprites.getNpcSprite(npc,i));
   for (let row=0;row<8;row++) results['prop'+row] = unique(i => LD.Art.frame('props',4,8,i,row,72,72));
   LD.Inventory.reset(); LD.World.reset(); LD.Quests.reset(); LD.Player.reset();
   LD.World.loadRegion('solar_lab'); LD.UI.showGameUI(); LD.Engine.state.mode = 'paused';
   LD.SaveSystem.saveSettings(); LD.UI.openPanel('settings'); LD.UI.closeModal();
   const ctx = document.createElement('canvas').getContext('2d');
   for (const id of Object.keys(LD.REGIONS)) {
    LD.World.loadRegion(id); LD.World.renderWorld(ctx, {x:0,y:0,w:1280,h:720});
    LD.Enemies.render(ctx);
    if (LD.World.region.bossTrigger) { LD.Bosses.spawn(LD.World.region.bossTrigger); LD.Bosses.render(ctx); }
   }
   LD.World.loadRegion('solar_lab');
   const t = LD.World.state.stormTimer;
   return { results, loaded: Object.keys(LD.Art.images), t };
  });
  for (const [id,count] of Object.entries(report.results)) assert.equal(count,4,id+' needs distinct frames');
  assert.equal(report.loaded.length,14);
  await page.evaluate(() => { LD.Engine.state.mode='paused'; });
  const before = await page.evaluate(() => LD.World.state.stormTimer);
  await page.waitForTimeout(300);
  assert.equal(await page.evaluate(() => LD.World.state.stormTimer), before, 'pause must freeze animation');
  await page.evaluate(() => { LD.Engine.state.mode='playing'; });
  await page.keyboard.down('d'); await page.waitForTimeout(350); await page.keyboard.up('d');
  assert.ok(await page.evaluate(() => LD.World.state.stormTimer) > before);
  fs.mkdirSync('test-results', {recursive:true});
  await page.screenshot({path:'test-results/pixel-game.png'});
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify(report,null,2));
 } finally { await browser.close(); await server.close(); }
})().catch(e => {console.error(e); process.exitCode=1;});
