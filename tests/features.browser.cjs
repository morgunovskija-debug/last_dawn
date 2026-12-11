const {chromium}=require(process.env.PLAYWRIGHT_PATH || 'playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
(async()=>{
 const server=await require('./helpers/browser-server.cjs').startServer();
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try {
  const page=await browser.newPage({viewport:{width:1280,height:720}}),errors=[];
  page.on('pageerror',e=>errors.push(e.stack));
  await page.goto(server.url);await page.evaluate(()=>Promise.all([LD.Art.ready,document.fonts.ready]));
  await page.evaluate(()=>{
   LD.Inventory.reset();LD.World.reset();LD.Quests.reset();LD.Player.reset();
   LD.Quests.start('q_lab_escape',true);LD.World.loadRegion('solar_lab');LD.UI.showGameUI();LD.Journal.update();
   LD.Engine.setMode('paused');LD.UI.openPanel('map');
  });
  assert.equal(await page.locator('.region-map').count(),1);
  assert.ok(await page.locator('.marker-quest').count()>0);
  const chests=await page.locator('.marker-chest').count();assert.ok(chests>0);
  await page.getByRole('button',{name:'Chests',exact:true}).click();assert.equal(await page.locator('.marker-chest').count(),0);
  await page.getByRole('button',{name:'Chests',exact:true}).click();assert.equal(await page.locator('.marker-chest').count(),chests);
  await page.evaluate(()=>{LD.Journal.track('q_lab_escape');LD.UI.openPanel('map');});
  assert.ok((await page.locator('.marker-quest').first().getAttribute('aria-label')).includes('Repair'));

  const tactics=await page.evaluate(()=>{
   LD.UI.closeModal();LD.Engine.setMode('paused');LD.World.loadRegion('forgotten_lands');LD.Player.fullRestore();LD.Player.invulnTimer=100;
   const results=[];
   for(const [type,profile] of Object.entries(LD.EnemyTactics.profiles)) {
    const template=LD.Enemies.catalogue[type],reg=LD.World.region;
    const en={...template,type,x:100,y:reg.groundY-template.h,vx:0,vy:0,facing:1,hp:1000,maxHp:1000,attackTimer:0,hurtTimer:0,windupTimer:0,animTime:0,detect:800,mercy:0};
    LD.Player.x=170;LD.Player.y=reg.groundY-LD.Player.h;
    const before=LD.Engine.state.projectiles.length;
    LD.EnemyTactics.update(en,0.016,LD.Player,reg);
    const warned=en.windupTimer>0 && LD.Engine.state.projectiles.length===before;
    LD.EnemyTactics.update(en,profile.windup+0.02,LD.Player,reg);
    const count=LD.Engine.state.projectiles.length-before;
    en.hp=1000;en.shielded=false;LD.Combat.damageEnemy(en,20,1,false,false,0,'physical');const regular=1000-en.hp;
    en.hp=1000;en.shielded=false;LD.Combat.damageEnemy(en,20,1,false,false,0,profile.weakness);const weak=1000-en.hp;
    results.push({type,warned,regular,weak,projectiles:count});
   }
   return results;
  });
  assert.equal(tactics.length,8);
  for(const result of tactics){assert.ok(result.warned,result.type+' needs windup');assert.ok(result.weak>result.regular,result.type+' weakness');}
  assert.equal(tactics.find(r=>r.type==='void_harbinger').projectiles,3);
  assert.equal(tactics.find(r=>r.type==='solar_wisp').projectiles,1);

  // Piercing projectiles apply their damage once to each target, not once per frame.
  const initialHP=await page.evaluate(()=>{
   LD.World.loadRegion('forgotten_lands');const enemy=LD.Enemies.list[0];
   enemy.y=LD.World.region.groundY-enemy.h;enemy.stunTimer=1;enemy.scannedTimer=0;LD.Player.x=100;LD.Player.invulnTimer=100;
   LD.Engine.spawnProjectile({x:enemy.x+enemy.w/2,y:enemy.y+enemy.h/2,vx:0,vy:0,r:40,dmg:10,team:'player',life:0.2,pierce:true,damageKind:'physical'});
   LD.Engine.setMode('playing');return enemy.hp;
  });
  await page.waitForTimeout(260);
  assert.equal(await page.evaluate(()=>LD.Enemies.list[0].hp),initialHP-10);

  // Actual hold/release input must produce a charged attack.
  await page.evaluate(()=>{LD.World.loadRegion('solar_lab');LD.Player.fullRestore();LD.Engine.setMode('playing');});
  await page.keyboard.down('k');await page.waitForFunction(()=>LD.Player.charging);
  await page.waitForTimeout(500);assert.ok((await page.locator('#combatStatus').innerText()).includes('CHARGING'));
  await page.keyboard.up('k');await page.waitForFunction(()=>LD.Player.attackState==='charged');
  const combos=await page.evaluate(()=>{
   const p=LD.Player;LD.Engine.setMode('paused');p.resetMotion();p.stamina=100;p.animTime=10;
   LD.Combat.startAttack('light');LD.Combat.updatePlayerAttack(1);p.stamina=100;p.animTime=10.4;
   LD.Combat.startAttack('light');LD.Combat.updatePlayerAttack(1);p.stamina=100;p.animTime=10.8;
   LD.Combat.startAttack('heavy');const cleave=p.comboName;LD.Combat.updatePlayerAttack(1);
   LD.Engine.setMode('playing');p.solar=100;p.activeAbilityIdx=0;LD.Player.castResonator();p.stamina=100;
   LD.Combat.startAttack('light');const resonant=p.attackKind;LD.Combat.updatePlayerAttack(1);
   p.invulnTimer=0;p.blocking=true;p.parryWindow=0.2;const hp=p.hp;LD.Player.takeDamage(20);p.blocking=false;p.stamina=100;
   LD.Combat.startAttack('light');return {cleave,resonant,riposte:p.attackState,parried:p.hp===hp};
  });
  assert.deepEqual(combos,{cleave:'DAWN CLEAVE',resonant:'resonant',riposte:'riposte',parried:true});

  const buddies=await page.evaluate(()=>{
   LD.World.loadRegion('aetheris_landing');LD.Player.fullRestore();LD.Engine.setMode('playing');
   for(const enemy of LD.Enemies.list) LD.Enemies.spare(enemy);
   LD.Companions.gainXP(70);LD.Player.hp=40;
   const healed=LD.Companions.assist('pip'),hp=LD.Player.hp,again=LD.Companions.assist('pip');
   LD.World.loadRegion('forgotten_lands');LD.Player.x=650;LD.Player.y=464;
   const scan=LD.Companions.assist('bzz7'),scanned=LD.Enemies.list[0].scannedTimer>0;
   LD.Inventory.add('slime_gel',3);LD.Inventory.add('ancient_gear',3);
   for(const enemy of LD.Enemies.list.slice(0,3)) LD.Enemies.spare(enemy);
   LD.Companions.refreshQuests();LD.World.loadRegion('solar_lab');
   for(const mechanism of LD.World.region.mechanisms.slice(0,2)) LD.World.completeMechanismPuzzle(mechanism);
   LD.Companions.refreshQuests();
   return {healed,hp,again,scan,scanned,pip:LD.Companions.level('pip'),bzz:LD.Companions.level('bzz7'),
    garden:LD.World.state.flags.pip_bond_quest_done,signal:LD.World.state.flags.bzz7_bond_quest_done};
  });
  assert.ok(buddies.healed && buddies.hp>40 && !buddies.again && buddies.scan && buddies.scanned);
  assert.ok(buddies.pip>=2 && buddies.bzz>=2 && buddies.garden && buddies.signal);
  await page.evaluate(()=>{LD.UI.openPanel('companions');});
  assert.equal(await page.locator('.companion-roster .card').count(),2);
  await page.getByRole('button',{name:'Talk',exact:true}).first().click();
  await page.getByRole('button',{name:'Ask for advice',exact:true}).click();
  assert.ok((await page.locator('.act-reply').innerText()).includes('voice'));
  await page.evaluate(()=>LD.UI.openPanel('bestiary'));
  assert.ok(await page.locator('.creature-entry').count()>0);
  await page.getByRole('searchbox').fill('Corrupted Hound');assert.equal(await page.locator('.creature-entry').count(),1);

  const saved=await page.evaluate(()=>{
   LD.Journal.reveal('lab_lore_1');LD.Journal.track('q_lab_escape');
   const xp=LD.Companions.entry('pip').xp;LD.SaveSystem.save('slot_2');
   LD.World.reset();LD.Quests.reset();LD.Inventory.reset();LD.Player.reset();
   const ok=LD.SaveSystem.load('slot_2');
   return {ok,xp,restored:LD.Companions.entry('pip').xp,discovered:LD.Journal.state().discovered.solar_lab.includes('lab_lore_1'),
    encounter:!!LD.Journal.state().creatures.corrupted_wolf,tracked:LD.Journal.state().trackedQuest};
  });
  assert.ok(saved.ok && saved.discovered && saved.encounter);assert.equal(saved.xp,saved.restored);assert.equal(saved.tracked,'q_lab_escape');
  const weather=await page.evaluate(()=>{
   const canvas=document.createElement('canvas');canvas.width=640;canvas.height=360;const ctx=canvas.getContext('2d');
   function render(time){ctx.clearRect(0,0,640,360);LD.World.state.stormTimer=time;LD.Weather.render(ctx,{x:0,y:0},640,360);return canvas.toDataURL();}
   const first=render(10),same=render(10),later=render(30);
   LD.Engine.setMode('paused');return {deterministic:first===same,changes:first!==later,time:LD.World.state.stormTimer};
  });
  assert.ok(weather.deterministic && weather.changes);await page.waitForTimeout(100);
  assert.equal(await page.evaluate(()=>LD.World.state.stormTimer),weather.time);
  fs.mkdirSync('test-results',{recursive:true});
  for(const panel of ['map','bestiary','companions']) {
   await page.evaluate(panel=>LD.UI.openPanel(panel),panel);await page.screenshot({path:`test-results/feature-${panel}.png`});
  }
  await page.setViewportSize({width:390,height:844});
  for(const panel of ['map','bestiary','companions','quests','settings']) {
   await page.evaluate(panel=>LD.UI.openPanel(panel),panel);
   assert.ok(await page.locator('#modalBody').evaluate(el=>el.scrollWidth<=el.clientWidth+1),'mobile '+panel);
  }
  await page.evaluate(()=>LD.UI.openPanel('map'));await page.screenshot({path:'test-results/feature-map-mobile.png'});
  await page.evaluate(()=>{
   const key='last_dawn_save_slot_2',data=JSON.parse(localStorage.getItem(key));
   delete data.world.journal;delete data.world.companionProgress;localStorage.setItem(key,JSON.stringify(data));
   if(!LD.SaveSystem.load('slot_2')) throw Error('legacy save failed');
  });
  assert.deepEqual(errors,[]);
  console.log('PASS: map filters/goals, 8 telegraphed tactics and weaknesses, real charge input, 3 combos/parry, companion abilities/quests/dialogue/bonds, bestiary/search, persistence/legacy migration, deterministic weather/pause, and mobile panels.');
 } finally {await browser.close();await server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
