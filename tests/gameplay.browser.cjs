// Real gameplay regressions, using an isolated local server and browser profile.
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const {pathToFileURL} = require('node:url');
const path = require('node:path');

(async () => {
 const server=await require('./helpers/browser-server.cjs').startServer();
 const browser = await chromium.launch({channel:'chrome',headless:true});
 try {
  const page = await browser.newPage({viewport:{width:1280,height:720}});
  const errors=[], missing=[];
  page.on('pageerror',error=>errors.push(error.stack));
  page.on('response',r=>{if(r.status()>=400 && !r.url().endsWith('favicon.ico')) missing.push(r.url());});
  await page.goto(server.url);
  assert.ok((await page.evaluate(()=>LD.Art.ready)).every(Boolean));
  const source=fs.readdirSync('src',{recursive:true}).filter(f=>f.endsWith('.js')).map(f=>fs.readFileSync(path.join('src',f),'utf8')).join('\n');
  assert.deepEqual(await page.evaluate(source=>[...new Set([...source.matchAll(/LD\.(\w+)\.(\w+)\s*\(/g)]
   .filter(([,ns,fn])=>typeof LD[ns]?.[fn]!=='function').map(([,ns,fn])=>ns+'.'+fn))],source),[]);

  // Enter through the actual menu and opening, then use actual keyboard input.
  await page.click('#btnNewGame');
  for(let i=0;i<3;i++) await page.click('#btnCutsceneNext');
  await page.waitForTimeout(250);
  assert.equal(await page.evaluate(()=>LD.Engine.state.mode),'playing');
  const startX=await page.evaluate(()=>LD.Player.x);
  await page.keyboard.down('d'); await page.waitForTimeout(220); await page.keyboard.up('d');
  assert.ok(await page.evaluate(()=>LD.Player.x)>startX+15);
  await page.keyboard.down('Space'); await page.waitForTimeout(140); await page.keyboard.up('Space');
  assert.ok(await page.evaluate(()=>LD.Player.y+LD.Player.h)<500);
  await page.waitForTimeout(850);
  assert.equal(await page.evaluate(()=>LD.Player.y+LD.Player.h),500);

  // E uses the same grounded location as rendering, not the old atlas coordinates.
  await page.evaluate(()=>{
   const chest=LD.World.region.chests[0],pos=LD.World.getObjectBounds(chest,'chest');
   LD.Player.x=chest.x-16;LD.Player.y=pos.baseline-LD.Player.h;LD.Player.resetMotion();
  });
  await page.keyboard.press('e');
  await page.waitForFunction(()=>LD.World.state.openedChests.includes('chest_lab_1'));
  assert.ok(await page.evaluate(()=>LD.World.state.openedChests.includes('chest_lab_1')));
  await page.evaluate(()=>{
   const lore=LD.World.region.interactables[0],pos=LD.World.getObjectBounds(lore,'interactable');
   LD.Player.x=lore.x-16;LD.Player.y=pos.baseline-LD.Player.h;LD.Player.resetMotion();
  });
  await page.keyboard.press('e');
  await page.waitForFunction(()=>LD.Inventory.documents.includes('doc_lab_warning'));
  assert.ok(await page.evaluate(()=>LD.Inventory.documents.includes('doc_lab_warning')));
  await page.evaluate(()=>{
   const m=LD.World.region.mechanisms[0],pos=LD.World.getObjectBounds(m,'mechanism');
   LD.Player.x=m.x-16;LD.Player.y=pos.baseline-LD.Player.h;LD.Player.resetMotion();
  });
  await page.keyboard.press('e');
  await page.locator('#circuitGrid').waitFor({state:'visible'});
  assert.ok(await page.locator('#circuitGrid').isVisible());
  await page.keyboard.press('Escape');
  await page.waitForFunction(()=>LD.Engine.state.mode==='playing');
  assert.equal(await page.evaluate(()=>LD.Engine.state.mode),'playing');

  // Regression: Q / Ancient Pulse and piercing light projectiles used to kill RAF.
  await page.evaluate(()=>{
   const m=LD.World.region.mechanisms[0], pos=LD.World.getObjectBounds(m,'mechanism');
   LD.Player.resetMotion(); LD.Player.x=m.x-16; LD.Player.y=pos.baseline-LD.Player.h;
   LD.Player.activeAbilityIdx=2; LD.Player.solar=100;
  });
  await page.keyboard.press('q');
  let before=await page.evaluate(()=>LD.Player.animTime);
  await page.waitForTimeout(250);
  assert.ok(await page.evaluate(()=>LD.Player.animTime)>before);
  assert.ok(!await page.evaluate(()=>LD.World.state.activatedMechanisms.includes('lab_circuit_1')),'spells must not bypass puzzles');
  await page.evaluate(()=>{
   const pos=LD.World.getObjectBounds(LD.World.region.mechanisms[0],'mechanism');
   LD.Engine.spawnProjectile({x:pos.x,y:pos.y,vx:0,vy:0,r:5,dmg:1,team:'player',pierce:true,life:0.15});
  });
  before=await page.evaluate(()=>LD.Player.animTime);
  await page.waitForTimeout(250);
  assert.ok(await page.evaluate(()=>LD.Player.animTime)>before);

  // Inspect all generated frames for foot contact, and every static object's support.
  const grounding=await page.evaluate(()=>{
   const failures=[]; let objects=0;
   for(const [atlas,rows] of Object.entries(LD.ATLAS_BASELINES)) for(let row=0;row<rows.length;row++) for(let col=0;col<4;col++) {
    const sprite=LD.Art.frame(atlas,4,rows.length,col,row,64,64);
    const alpha=sprite.getContext('2d').getImageData(0,62,64,2).data;
    if(!alpha.some((value,index)=>index%4===3 && value>128)) failures.push(`${atlas}:${row}:${col} floats`);
   }
   for(const reg of Object.values(LD.REGIONS)) {
    LD.World.loadRegion(reg.id);
    for(const [kind,list] of [['mechanism',reg.mechanisms],['interactable',reg.interactables],['chest',reg.chests],['npc',reg.npcs],['station',reg.id==='hq'?LD.HQ_STATIONS:[]]]) for(const object of list||[]) {
     objects++;
     const bounds=LD.World.getObjectBounds(object,kind);
     if(!reg.platforms.some(pl=>object.x>=pl.x && object.x<=pl.x+pl.w && bounds.baseline===pl.y)) failures.push(object.id+' has no support');
     if(kind==='npc' && !LD.DIALOGUES[object.dlg]) failures.push('missing dialogue '+object.dlg);
     for(const id of object.items||[]) if(!LD.ITEMS[id]) failures.push('missing item '+id);
     if(object.docId && !LD.ITEMS[object.docId]) failures.push('missing lore '+object.docId);
    }
   }
   return {failures,objects};
  });
  assert.deepEqual(grounding.failures,[]);

  // Real updates in every region: all abilities, enemy combat and boss resolution.
  for(const region of await page.evaluate(()=>Object.keys(LD.REGIONS))) {
   before=await page.evaluate(region=>{
    LD.World.loadRegion(region); LD.Player.fullRestore(); LD.Player.invulnTimer=100;
    LD.Engine.setMode('playing'); LD.Player.unlockedAbilities=LD.Player.ABILITIES.map(a=>a.id);
    for(let i=0;i<6;i++){LD.Player.solar=100;LD.Player.activeAbilityIdx=i;LD.Player.castResonator();}
    for(const enemy of [...LD.Enemies.list]) LD.Combat.damageEnemy(enemy,10000,1);
    const trigger=LD.World.region.bossTrigger;
    if(trigger){LD.Bosses.spawn(trigger); LD.Bosses.damage(100000,false);}
    return LD.Player.animTime;
   },region);
   await page.waitForTimeout(160);
   assert.ok(await page.evaluate(()=>LD.Player.animTime)>before,region+' game loop stopped');
   assert.ok(await page.evaluate(()=>[LD.Player.x,LD.Player.y,LD.Player.hp,LD.Player.atk].every(Number.isFinite)));
  }

  // A solved-but-closed puzzle must never complete a subsequently opened node.
  await page.evaluate(()=>{
   LD.World.loadRegion('solar_lab');
   const original=Math.random; Math.random=()=>0;
   LD.Puzzles.open(LD.World.region.mechanisms[1]); Math.random=original;
   for(const [id,value] of [['wAmp','28'],['wFreq','3'],['wShift','0']]) {
    const slider=document.getElementById(id); slider.value=value;slider.dispatchEvent(new Event('input'));
   }
  });
  await page.waitForTimeout(80);
  assert.ok((await page.locator('#waveMatch').innerText()).includes('LOCKED'));
  await page.evaluate(()=>LD.UI.openPanel('inventory'));
  await page.evaluate(()=>LD.Puzzles.open(LD.World.region.mechanisms[0]));
  await page.waitForTimeout(650);
  assert.ok(!await page.evaluate(()=>LD.World.state.activatedMechanisms.includes('lab_circuit_1')));
  assert.ok(await page.locator('#circuitGrid').isVisible());
  await page.evaluate(()=>LD.UI.closeModal());

  // Saves round-trip, incomplete legacy stat maps get defaults, malformed slots fail safely.
  assert.ok(await page.evaluate(()=>LD.SaveSystem.save('slot_1')));
  assert.ok(await page.evaluate(()=>{
   const key='last_dawn_save_slot_1', data=JSON.parse(localStorage.getItem(key));
   data.world.hqLevels={medical:1};data.player.skills={vigor:1};localStorage.setItem(key,JSON.stringify(data));
   return LD.SaveSystem.load('slot_1') && Number.isFinite(LD.Player.maxHp) && Number.isFinite(LD.Player.atk);
  }));
  assert.ok(await page.evaluate(()=>{
   const key='last_dawn_save_slot_1',data=JSON.parse(localStorage.getItem(key));
   data.inventory.items={};localStorage.setItem(key,JSON.stringify(data));
   return LD.SaveSystem.readSlot('slot_1').corrupted && !LD.SaveSystem.load('slot_1');
  }));

  // Pausing during the death animation must not lose the respawn screen.
  await page.evaluate(()=>{LD.UI.showGameUI();LD.Player.fullRestore();LD.Player.takeDamage(100000);LD.Engine.setMode('paused');});
  await page.waitForTimeout(1000);
  await page.evaluate(()=>LD.Engine.setMode('playing'));
  await page.waitForTimeout(1100);
  assert.ok(await page.locator('#btnRespawnHQ').isVisible());
  await page.click('#btnRespawnHQ');
  assert.equal(await page.evaluate(()=>LD.Player.dead),false);
  assert.equal(await page.evaluate(()=>LD.World.state.currentRegionId),'hq');

  await page.evaluate(()=>{LD.World.loadRegion('solar_lab');LD.Player.fullRestore();LD.UI.updateHUD();});
  await page.waitForTimeout(250);
  fs.mkdirSync('test-results',{recursive:true});
  await page.screenshot({path:'test-results/grounded-laboratory.png'});
  assert.deepEqual(errors,[]);assert.deepEqual(missing,[]);
  // Direct file opening must not depend on getImageData or cross-origin fetches.
  await page.goto(pathToFileURL(path.resolve('index.html')).href);
  assert.ok((await page.evaluate(()=>LD.Art.ready)).every(Boolean));
  await page.click('#btnNewGame');for(let i=0;i<3;i++)await page.click('#btnCutsceneNext');
  await page.waitForTimeout(200);
  assert.ok(await page.evaluate(()=>LD.World.state.stormTimer)>0);
  assert.deepEqual(errors,[]);
  console.log(`PASS: actual menu/startup, movement/jump, both crash regressions, 140 anchored frames, ${grounding.objects} supported objects, all regions/abilities/combat, puzzle cleanup, saves, death/resume and file:// startup.`);
 } finally {await browser.close();await server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
