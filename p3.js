
/* ============================================================
   TYPES
   ============================================================ */
const TYPES = {
  scarab:{ hp:26, speed:40, dmg:7,  sc:0.95, hgt:56,  rare:'common', score:10, name:{ar:'جُعل',en:'Scarab'}, short:{ar:'جُعل',en:'Scarab'} },
  scorp: { hp:56, speed:31, dmg:11, sc:1.00, hgt:64,  rare:'common', score:18, name:{ar:'عقرب',en:'Scorpion'}, short:{ar:'عقرب',en:'Scorpion'} },
  wraith:{ hp:42, speed:56, dmg:9,  sc:1.00, hgt:66,  rare:'rare',   score:26, name:{ar:'طيف',en:'Wraith'}, short:{ar:'طيف',en:'Wraith'} },
  knight:{ hp:130,speed:25, dmg:17, sc:1.12, hgt:86,  rare:'rare',   score:42, name:{ar:'فارس رملي',en:'Dune Knight'}, short:{ar:'فارس',en:'Knight'} },
  boss:  { hp:560,speed:17, dmg:28, sc:1.35, hgt:110, rare:'epic',   score:220,name:{ar:'عملاق الرمال',en:'Colossus'}, short:{ar:'عملاق',en:'Colossus'} },
  thrower:{hp:34, speed:34, dmg:10, sc:1.00, hgt:72, rare:'common', score:20, name:{ar:'رامي الرمل',en:'Sand Thrower'}, short:{ar:'رامي',en:'Thrower'} },
  splitter:{hp:66,speed:36, dmg:12, sc:1.02, hgt:70, rare:'common', score:24, name:{ar:'منقسم',en:'Splitter'}, short:{ar:'منقسم',en:'Splitter'} },
  healer:{ hp:48, speed:30, dmg:6,  sc:1.00, hgt:70, rare:'rare',   score:34, name:{ar:'شافي',en:'Healer'}, short:{ar:'شافي',en:'Healer'} },
  summoner:{hp:620,speed:15,dmg:22, sc:1.28, hgt:104,rare:'epic',   score:240,name:{ar:'ساحر الرمال',en:'Sandcaller'}, short:{ar:'مستدعي',en:'Summoner'} },
  charger:{hp:700, speed:26, dmg:30, sc:1.30, hgt:100,rare:'epic',   score:260,name:{ar:'الطاعن',en:'Charger'}, short:{ar:'طاعن',en:'Charger'} }
};

/* ============================================================
   STATE
   ============================================================ */
const G = {
  state:'title', wave:0, score:0, captured:0,
  best: +(store.get('cj.best')||0),
  t:0, timeScale:1, slowT:0, shake:0,
  enemies:[], allies:[], bolts:[], eProj:[], parts:[], texts:[], fly:[],
  hand:[], handCap:6,
  queue:[], spawnT:0, waveGap:0, waveActive:false,
  player:{x:180, y:500, hp:100, maxHp:100, castCd:0, hurt:0, recoil:0},
  combo:0, comboT:0, hitStop:0, comboPop:0,
  kills:0
};

/* ============================================================
   SOUND — all generated
   ============================================================ */
const SFX = (function(){
  let ac=null, master=null, nb=null;
  let muted = store.get('cj.mute')==='1';
  function init(){
    if(ac){ if(ac.state==='suspended') ac.resume(); return; }
    const AC = window.AudioContext||window.webkitAudioContext;
    if(!AC) return;
    try{ ac = new AC(); }catch(e){ return; }
    master = ac.createGain(); master.gain.value = muted?0:0.32; master.connect(ac.destination);
    const n = Math.floor(ac.sampleRate*0.4);
    nb = ac.createBuffer(1,n,ac.sampleRate);
    const d = nb.getChannelData(0);
    for(let i=0;i<n;i++) d[i] = Math.random()*2-1;
  }
  function tone(f0,f1,dur,type,vol,when){
    if(!ac||muted) return;
    const t0 = ac.currentTime + (when||0);
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type||'sine'; o.frequency.setValueAtTime(f0,t0);
    o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t0+dur);
    g.gain.setValueAtTime(0.0001,t0);
    g.gain.exponentialRampToValueAtTime(vol||0.15,t0+0.012);
    g.gain.exponentialRampToValueAtTime(0.0001,t0+dur);
    o.connect(g); g.connect(master); o.start(t0); o.stop(t0+dur+0.02);
  }
  function noise(dur,vol,f0,f1,q,when){
    if(!ac||muted) return;
    const t0 = ac.currentTime + (when||0);
    const s = ac.createBufferSource(); s.buffer = nb;
    const f = ac.createBiquadFilter(); f.type='bandpass';
    f.frequency.setValueAtTime(f0,t0); f.frequency.exponentialRampToValueAtTime(Math.max(60,f1),t0+dur);
    f.Q.value = q||1.2;
    const g = ac.createGain();
    g.gain.setValueAtTime(vol||0.12,t0); g.gain.exponentialRampToValueAtTime(0.0001,t0+dur);
    s.connect(f); f.connect(g); g.connect(master); s.start(t0); s.stop(t0+dur+0.02);
  }
  return {
    init,
    setMuted(m){ muted=m; store.set('cj.mute', m?'1':'0'); if(master) master.gain.value = m?0:0.32; },
    isMuted(){ return muted; },
    cast(){ noise(0.14,0.10,2600,700,1.6); tone(760,240,0.13,'sine',0.10); },
    hit(){ noise(0.07,0.10,1400,500,1.0); },
    crack(){ noise(0.22,0.13,900,220,0.9); tone(300,120,0.18,'triangle',0.09); },
    jail(){ tone(660,660,0.10,'triangle',0.13); tone(990,990,0.10,'triangle',0.11,0.07); tone(1320,1320,0.16,'sine',0.10,0.14); noise(0.25,0.06,3000,6000,2); },
    summon(){ tone(180,70,0.22,'sawtooth',0.13); noise(0.18,0.10,600,180,0.8); tone(880,1320,0.14,'sine',0.07,0.05); },
    hurt(){ tone(150,60,0.24,'square',0.14); noise(0.2,0.14,500,120,0.7); },
    wave(){ tone(220,330,0.4,'triangle',0.10); tone(330,440,0.4,'sine',0.07,0.1); },
    over(){ tone(300,80,0.9,'sawtooth',0.14); tone(200,50,1.1,'sine',0.10,0.08); }
  };
})();

/* ============================================================
   PARTICLES / TEXT
   ============================================================ */
function burst(x,y,n,opt){
  opt=opt||{};
  if(G.parts.length>240) return;
  for(let i=0;i<n;i++){
    const a = opt.dir!==undefined ? opt.dir + rr(-0.9,0.9) : rr(0,TAU);
    const sp = rr(opt.sp0||30, opt.sp1||150);
    G.parts.push({
      x, y, vx:Math.cos(a)*sp, vy:Math.sin(a)*sp - (opt.lift||0),
      life:rr(0.3,opt.life||0.8), max:1, r:rr(1.2,opt.r||3.4),
      col: opt.col || pick(['#FFD98A','#FF8A3D','#F6E7C9']),
      g: opt.g===undefined?260:opt.g, drag:opt.drag===undefined?2.4:opt.drag,
      sq: opt.sq||1
    });
  }
}
function floatText(x,y,txt,col,size){
  G.texts.push({x,y,txt,col:col||'#FFE3A8',life:0.9,max:0.9,size:size||13});
}

/* ============================================================
   SPAWN / WAVES
   ============================================================ */
function waveQueue(n){
  const q=[];
  const count = Math.min(26, 4 + Math.round(n*1.25));
  const pool=['scarab'];
  if(n>=2) pool.push('scarab','scorp');
  if(n>=3) pool.push('scarab','wraith','thrower');
  if(n>=4) pool.push('knight','scorp');
  if(n>=5) pool.push('thrower','splitter');
  if(n>=6) pool.push('healer');
  if(n>=7) pool.push('knight','wraith','scorp');
  if(n>=9) pool.push('splitter','thrower','healer');
  for(let i=0;i<count;i++) q.push(pick(pool));
  if(n%5===0){
    const bossKind = ['boss','summoner','charger'][Math.floor(n/5-1) % 3];
    q.unshift(bossKind);
    if(n>=10) q.push('knight');
    if(n>=15) q.push('healer');
  }
  return q;
}
function spawnEnemy(type){
  const T = TYPES[type];
  const hpScale = 1 + (G.wave-1)*0.17;
  const spScale = 1 + (G.wave-1)*0.035;
  const e = {
    type, x: rr(28, W-28), y: L.horizon + (L.wide ? rr(34, 96) : rr(-6, 26)),
    hp: T.hp*hpScale, maxHp: T.hp*hpScale,
    speed: T.speed*spScale*1.12*(L.scale*0.9+0.35),
    dmg: T.dmg, size: T.sc*L.scale,
    t: rr(0,10), seed: rr(0,6.28), state:'walk', stag:0, flash:0, hitT:0,
    target:null
  };
  G.enemies.push(e);
  // spawn puff
  burst(e.x, e.y-10, 7, {col:'rgba(220,170,120,0.9)', sp1:60, life:0.5, g:80});
}

function startWave(n){
  G.wave = n;
  G.queue = waveQueue(n);
  G.spawnT = 0.5;
  G.waveActive = true;
  const isBoss = n%5===0;
  showBanner(isBoss ? t('boss') : t('wave')+' '+n, isBoss ? t('wave')+' '+n : '');
  SFX.wave();
  syncHUD();
}

/* ============================================================
   PLAYER ACTIONS
   ============================================================ */
function castAt(x,y){
  const p = G.player;
  if(p.castCd>0) return;
  p.castCd = 0.185;
  p.recoil = 1;
  const px = p.x, py = p.y-42;
  let tgt=null, bd=1e9;
  for(const e of G.enemies){
    if(e.state!=='walk') continue;
    const d = Math.hypot(e.x-x, (e.y-18)-y);
    if(d<bd){ bd=d; tgt=e; }
  }
  if(bd>95) tgt=null;
  const ang = Math.atan2(y-py, x-px);
  G.bolts.push({
    x:px, y:py, vx:Math.cos(ang)*760, vy:Math.sin(ang)*760,
    dmg: 12 + G.wave*0.7, life:1.6, tgt, trail:[]
  });
  SFX.cast();
  burst(px+Math.cos(ang)*10, py+Math.sin(ang)*10, 3, {col:'#FFE3A8', sp1:60, life:0.25, g:0});
}

function addShake(a){ G.shake = Math.min(18, G.shake + a); }
function hitStop(sec){ G.hitStop = Math.max(G.hitStop, sec); }
function buzz(ms){ try{ if(navigator && navigator.vibrate) navigator.vibrate(ms); }catch(e){} }

function capture(e){
  const T = TYPES[e.type];
  const idx = G.enemies.indexOf(e);
  if(idx>=0) G.enemies.splice(idx,1);
  G.captured++;
  G.combo = (G.comboT>0) ? G.combo+1 : 1;
  G.comboT = 2.4;
  const mult = 1 + Math.min(G.combo-1, 8)*0.15;
  G.score += Math.round(T.score*mult);
  G.slowT = 0.20; addShake(7); hitStop(0.12); buzz(30); G.comboPop = 1;
  SFX.jail();
  burst(e.x, e.y-20, 16, {col:'#4FD1C5', sp1:200, life:0.7, g:120});
  burst(e.x, e.y-20, 10, {col:'#FFE3A8', sp1:140, life:0.55, g:60});
  floatText(e.x, e.y-46, (LANG==='ar'?'+':'+')+Math.round(T.score*mult), '#FFE3A8', 14);

  // flying card
  if(e.type==='boss' || e.type==='summoner' || e.type==='charger') SDK.happy('boss_defeated');
  const card = { type:e.type, rare:T.rare, name:T.name, short:T.short, hp:T.hp, lv:1 };
  G.fly.push({ card, x0:e.x, y0:e.y-24, x1:W/2, y1:L.handTop+40, t:0, dur:0.42, rot:rr(-0.6,0.6) });
  syncHUD();
}

function addCard(card){
  if(G.hand.length >= G.handCap) G.hand.shift();
  G.hand.push(card);
  renderHand(true);
}

function summon(i){
  const card = G.hand[i];
  if(!card || G.state!=='play') return;
  G.hand.splice(i,1);
  renderHand(false);
  const T = TYPES[card.type];
  const lv = card.lv || 1;
  const lvHp = Math.pow(1.45, lv-1), lvDmg = Math.pow(1.35, lv-1);
  const px = clamp(G.player.x + rr(-40,40), 26, W-26);
  const ally = {
    type:card.type, lv:lv, x:px, y:G.player.y-2,
    hp:T.hp*0.85*lvHp, maxHp:T.hp*0.85*lvHp,
    speed:(T.speed*1.5)*(L.scale*0.9+0.35), dmg:Math.max(6,T.hp*0.14)*lvDmg,
    size:T.sc*L.scale, t:rr(0,6), atkCd:0, life:16,
    shield:(card.type==='knight'?1:0), invuln:0,
    slot:(G.allySeq = (G.allySeq||0) + 1) - 1
  };
  if(card.type==='wraith') ally.speed *= 0.85;
  if(card.type==='boss'){ ally.speed *= 0.55; ally.hp *= 1.5; ally.maxHp *= 1.5; ally.dmg *= 1.2; ally.size *= 1.15; }
  G.allies.push(ally);
  SFX.summon();
  addShake(4);
  burst(px, G.player.y-24, 14, {col:'#4FD1C5', sp1:170, life:0.6, g:-40});
  floatText(px, G.player.y-70, t('jailed'), '#4FD1C5', 12);
}

/* ============================================================
   UPDATE
   ============================================================ */
function update(dt){
  if(G.hitStop > 0){ G.hitStop -= dt; return; }
  G.t += dt;
  const p = G.player;
  if(G.comboPop > 0) G.comboPop = Math.max(0, G.comboPop - dt*3.2);

  if(G.slowT>0){ G.slowT -= dt; G.timeScale = 0.28; }
  else G.timeScale = lerp(G.timeScale, 1, 1-Math.pow(0.001,dt));
  const sdt = dt*G.timeScale;

  p.castCd = Math.max(0, p.castCd-dt);
  p.recoil = Math.max(0, p.recoil-dt*5);
  p.hurt = Math.max(0, p.hurt-dt);
  G.shake = Math.max(0, G.shake - dt*34);
  G.comboT = Math.max(0, G.comboT-dt);
  if(G.comboT<=0) G.combo = 0;

  // spawning
  if(G.state==='play'){
    if(G.queue.length){
      G.spawnT -= sdt;
      if(G.spawnT<=0){
        spawnEnemy(G.queue.shift());
        G.spawnT = Math.max(0.26, 1.18 - G.wave*0.07) * rr(0.75,1.15);
      }
    } else if(G.enemies.length===0){
      if(G.waveGap<=0){ G.waveGap = 2.6; if(typeof SDK!=='undefined') SDK.midgame(true); }
      G.waveGap -= sdt;
      if(G.waveGap<=0){ G.waveGap=0; startWave(G.wave+1); }
    }
  }

  // enemies
  for(let i=G.enemies.length-1;i>=0;i--){
    const e = G.enemies[i];
    e.t += sdt; e.flash = Math.max(0,e.flash-dt*4);
    if(e.poison>0 && e.state==='walk'){
      e.poison -= sdt;
      e.hp -= e.poisonDps*sdt;
      if(Math.random()<0.22) burst(e.x+rr(-9,9), e.y-18, 1, {col:'#7BE3A0', sp1:40, life:0.45, g:-25});
      if(e.hp<=0){ crackEnemy(e); }
    }
    if(e.state==='stag'){
      e.stag -= sdt;
      if(e.stag<=0){
        burst(e.x, e.y-20, 12, {col:'rgba(210,160,110,0.95)', sp1:90, life:0.7, g:200});
        G.enemies.splice(i,1);
      }
      continue;
    }
    // ---- thrower: kites and lobs sand
    if(e.type==='thrower'){
      const dp = Math.hypot(p.x-e.x, p.y-e.y) || 1;
      e.throwCd = (e.throwCd===undefined ? 1.6 : e.throwCd) - sdt;
      if(e.throwCd<=0 && dp<380){
        e.throwCd = 2.2;
        const ang = Math.atan2((p.y-28)-e.y, p.x-e.x);
        G.eProj.push({x:e.x, y:e.y-38, vx:Math.cos(ang)*195, vy:Math.sin(ang)*195, dmg:e.dmg, life:2.4});
        SFX.hit();
      }
      const dir = dp < 200 ? -1 : 1;
      e.x += ((p.x-e.x)/dp)*e.speed*dir*sdt*0.9;
      e.y += ((p.y-e.y)/dp)*e.speed*dir*sdt*0.75;
      e.x = clamp(e.x, 18, W-18);
      e.y = clamp(e.y, L.horizon-10, L.groundY);
      continue;
    }

    // ---- charger boss: wind up, then dash in a straight line
    if(e.type==='charger'){
      if(e.wind>0){
        e.wind -= sdt; e.charging = true;
        e.x += Math.sin(e.t*46)*0.9;
        if(e.wind<=0){ e.dashT = 0.55; }
        continue;
      }
      e.charging = false;
      if(e.dashT>0){
        e.dashT -= sdt;
        e.x += e.dx*560*sdt; e.y += e.dy*560*sdt*0.9;
        if(Math.hypot(p.x-e.x, p.y-e.y) < 40){
          hurtPlayer(Math.round(e.dmg*1.3));
          addShake(10); e.dashT = 0; e.chargeCd = 5.2;
        }
        e.x = clamp(e.x, 16, W-16);
        e.y = clamp(e.y, L.horizon-10, L.groundY);
        continue;
      }
      e.chargeCd = (e.chargeCd===undefined ? 4.0 : e.chargeCd) - sdt;
      if(e.chargeCd<=0){
        e.chargeCd = 5.6; e.wind = 0.85;
        const dd = Math.hypot(p.x-e.x, p.y-e.y) || 1;
        e.dx = (p.x-e.x)/dd; e.dy = (p.y-e.y)/dd;
        floatText(e.x, e.y-120, LANG==='ar'?'!':'!', '#FF6B5A', 18);
      }
    }

    // ---- summoner boss: calls minions
    if(e.type==='summoner'){
      e.sumCd = (e.sumCd===undefined ? 2.6 : e.sumCd) - sdt;
      if(e.sumCd<=0){
        e.sumCd = 5.2;
        for(let k=0;k<2;k++){
          spawnEnemy(pick(['scarab','wraith']));
          const ne = G.enemies[G.enemies.length-1];
          ne.x = clamp(e.x+rr(-46,46), 20, W-20);
          ne.y = clamp(e.y+rr(-8,22), L.horizon, L.groundY);
          burst(ne.x, ne.y-16, 8, {col:'#C77BFF', sp1:90, life:0.5, g:-30});
        }
        floatText(e.x, e.y-116, LANG==='ar'?'استدعاء':'SUMMON', '#C77BFF', 12);
      }
    }

    // ---- healer: patches up the wave
    if(e.type==='healer'){
      e.healCd = (e.healCd===undefined ? 1.4 : e.healCd) - sdt;
      if(e.healCd<=0){
        e.healCd = 1.8;
        let hurt=null, worst=1.01;
        for(const o2 of G.enemies){
          if(o2===e || o2.state!=='walk') continue;
          if(Math.hypot(o2.x-e.x, o2.y-e.y) > 155) continue;
          const f = o2.hp/o2.maxHp;
          if(f < worst){ worst = f; hurt = o2; }
        }
        if(hurt && worst < 0.98){
          hurt.hp = Math.min(hurt.maxHp, hurt.hp + hurt.maxHp*0.20);
          burst(hurt.x, hurt.y-26, 7, {col:'#7BE3A0', sp1:80, life:0.55, g:-50});
          floatText(hurt.x, hurt.y-64, '+', '#7BE3A0', 13);
        }
      }
    }

    // pick target: nearest ally in range, else the player
    let tx = p.x, ty = p.y, tgt=null, bd=1e9;
    for(const a of G.allies){
      let r = 150;
      if(a.type==='scarab') r = 265;        // scarab: pulls enemies from further out
      if(a.type==='boss')   r = 99999;      // colossus: taunts everything
      const d = Math.hypot(a.x-e.x, a.y-e.y);
      if(d<bd && d<r){ bd=d; tgt=a; }
    }
    if(tgt){ tx=tgt.x; ty=tgt.y; }
    const dx = tx-e.x, dy = ty-e.y, d = Math.hypot(dx,dy)||1;
    const wob = Math.sin(e.t*2.4+e.seed)*0.28;
    const ca = Math.cos(wob), sa = Math.sin(wob);
    const nx = (dx/d)*ca - (dy/d)*sa, ny = (dx/d)*sa + (dy/d)*ca;
    const stopAt = tgt ? 26 : 30;
    if(d > stopAt){
      e.x += nx*e.speed*sdt; e.y += ny*e.speed*sdt*0.92;
    } else if(tgt){
      tgt.invuln = Math.max(0, (tgt.invuln||0) - sdt);
      if(tgt.shield>0 && tgt.invuln<=0){
        tgt.shield--; tgt.invuln = 0.9;
        burst(tgt.x, tgt.y-34, 14, {col:'#FFE3A8', sp1:170, life:0.5, g:0});
        floatText(tgt.x, tgt.y-64, LANG==='ar'?'صد':'BLOCK', '#FFE3A8', 12);
      } else if(tgt.invuln<=0){
        tgt.hp -= e.dmg*1.5*sdt;
        if(Math.random()<0.25) burst(tgt.x+rr(-8,8), tgt.y-24, 1, {col:'#FF8A3D', sp1:60, life:0.3, g:0});
      }
    } else {
      // reached the player: a colossus ally within reach soaks it
      const guard = G.allies.find(function(a){ return a.type==='boss' && Math.hypot(a.x-p.x, a.y-p.y) < 160; });
      if(guard){
        guard.hp -= e.dmg*1.6;
        burst(guard.x, guard.y-40, 10, {col:'#FFE3A8', sp1:110, life:0.45, g:60});
      } else {
        hurtPlayer(e.dmg);
      }
      burst(e.x, e.y-20, 12, {col:'rgba(200,90,50,0.95)', sp1:120, life:0.6, g:200});
      G.enemies.splice(i,1);
    }
    // keep inside the arena
    e.x = clamp(e.x, 18, W-18);
    e.y = Math.max(e.y, L.arenaTop-30);
  }

  // allies
  for(let i=G.allies.length-1;i>=0;i--){
    const a = G.allies[i];
    a.t += sdt; a.life -= sdt; a.atkCd = Math.max(0,a.atkCd-sdt);
    if(a.life<=0 || a.hp<=0){
      burst(a.x, a.y-24, 10, {col:'#4FD1C5', sp1:110, life:0.6, g:-30});
      G.allies.splice(i,1); continue;
    }
    let best=null, bd=1e9;
    for(const e of G.enemies){
      if(e.state!=='walk') continue;
      const d = Math.hypot(e.x-a.x, e.y-a.y);
      if(d<bd){ bd=d; best=e; }
    }
    // allies hold a formation slot around the player and lean toward the nearest threat,
    // so a full hand reads as a ring of guards, never a single column
    const reach = (a.type==='wraith') ? 200 : 48;
    const lean = best ? clamp((best.x-p.x)*0.42, -34, 34) : 0;
    const tier = Math.floor(a.slot/2), side = (a.slot%2===0) ? -1 : 1;
    const dist = 74 + tier*50;
    const hx = clamp(p.x + side*dist + lean, 26, W-26);
    const hy = p.y - 4 - tier*9;
    const kk = 1-Math.pow(0.5,dt);
    a.x = lerp(a.x, hx, kk); a.y = lerp(a.y, hy, kk);
    if(best && bd <= reach && a.atkCd<=0){
        a.atkCd = (a.type==='wraith') ? 0.85 : (a.type==='boss' ? 0.95 : 0.55);
        if(a.type==='wraith'){
          // wraith: ranged, pierces up to 3
          let hits = 0;
          for(const e2 of G.enemies){
            if(e2.state!=='walk') continue;
            if(Math.hypot(e2.x-best.x, e2.y-best.y) < 72 && hits < 3){
              damageEnemy(e2, a.dmg*0.8, '#8FE8DD'); hits++;
            }
          }
          burst(best.x, best.y-24, 6, {col:'#8FE8DD', sp1:120, life:0.3, g:0});
        } else if(a.type==='scorp'){
          damageEnemy(best, a.dmg, '#4FD1C5');
          if(best.state==='walk'){ best.poison = 3.2; best.poisonDps = a.dmg*0.34; }
        } else {
          damageEnemy(best, a.dmg, '#4FD1C5');
        }
    }
    for(let k2=0;k2<G.allies.length;k2++){
      if(k2===i) continue;
      const o=G.allies[k2];
      const ox=a.x-o.x, oy=(a.y-o.y)*2.6, od=Math.hypot(ox,oy);
      if(od<42 && od>0.01){
        const push=(42-od)*0.55*Math.min(1,dt*9);
        a.x += ox/od*push; a.y += oy/od*push*0.4;
      }
    }
    a.y = clamp(a.y, L.groundY-54, L.groundY+4);
    a.x = clamp(a.x, 18, W-18);
  }

  // hostile projectiles
  for(let i=G.eProj.length-1;i>=0;i--){
    const q2 = G.eProj[i];
    q2.life -= sdt;
    q2.x += q2.vx*sdt; q2.y += q2.vy*sdt;
    if(q2.life<=0 || q2.x<-24 || q2.x>W+24 || q2.y<-24 || q2.y>H+24){ G.eProj.splice(i,1); continue; }
    if(Math.hypot(q2.x-p.x, q2.y-(p.y-38)) < 26){
      hurtPlayer(q2.dmg);
      burst(q2.x, q2.y, 9, {col:'#FF8A3D', sp1:100, life:0.4, g:60});
      G.eProj.splice(i,1);
    }
  }

  // bolts
  for(let i=G.bolts.length-1;i>=0;i--){
    const b = G.bolts[i];
    b.life -= sdt;
    if(b.tgt && G.enemies.indexOf(b.tgt)>=0){
      const tx = b.tgt.x, ty = b.tgt.y-20;
      const ang = Math.atan2(ty-b.y, tx-b.x);
      const sp = Math.hypot(b.vx,b.vy);
      const ca = Math.cos(ang), sa = Math.sin(ang);
      b.vx = lerp(b.vx, ca*sp, 0.22); b.vy = lerp(b.vy, sa*sp, 0.22);
    }
    b.x += b.vx*sdt; b.y += b.vy*sdt;
    b.trail.push({x:b.x,y:b.y}); if(b.trail.length>6) b.trail.shift();
    let hit=false;
    for(const e of G.enemies){
      if(e.state!=='walk') continue;
      if(Math.hypot(e.x-b.x, (e.y-20)-b.y) < 16*e.size/L.scale+10){
        damageEnemy(e, b.dmg, '#FFE3A8');
        hit=true; break;
      }
    }
    if(hit || b.life<=0 || b.x<-30||b.x>W+30||b.y<-30||b.y>H+30) G.bolts.splice(i,1);
  }

  // particles
  updateParts(dt);
  // texts
  for(let i=G.texts.length-1;i>=0;i--){
    const q = G.texts[i]; q.life -= dt; q.y -= 26*dt;
    if(q.life<=0) G.texts.splice(i,1);
  }
  // flying cards
  for(let i=G.fly.length-1;i>=0;i--){
    const f = G.fly[i];
    f.t += dt/f.dur;
    if(f.t>=1){ addCard(f.card); G.fly.splice(i,1); }
  }
}

function updateParts(dt){
  for(let i=G.parts.length-1;i>=0;i--){
    const q = G.parts[i];
    q.life -= dt;
    if(q.life<=0){ G.parts.splice(i,1); continue; }
    q.vy += q.g*dt;
    q.vx -= q.vx*q.drag*dt; q.vy -= q.vy*q.drag*dt*0.5;
    q.x += q.vx*dt; q.y += q.vy*dt;
  }
}

function crackEnemy(e){
  if(e.type==='splitter' && !e.gen){
    for(let k=0;k<2;k++){
      G.enemies.push({
        type:'splitter', gen:1, x:e.x+rr(-15,15), y:e.y+rr(-6,6),
        hp:e.maxHp*0.32, maxHp:e.maxHp*0.32, speed:e.speed*1.28, dmg:e.dmg*0.7,
        size:e.size*0.62, t:rr(0,6), seed:rr(0,6.28), state:'walk', stag:0, flash:0, hitT:0, target:null
      });
    }
  }
  e.state='stag'; e.stag=3.0; e.hp=0; e.poison=0;
  SFX.crack();
  hitStop(0.05); addShake(6);
  burst(e.x, e.y-24, 10, {col:'#F6E7C9', sp1:140, life:0.6, g:180});
  burst(e.x, e.y-16, 8, {col:'rgba(140,96,64,0.75)', sp1:90, life:0.8, g:60});
}

function damageEnemy(e, dmg, col){
  if(e.state!=='walk') return;
  e.hp -= dmg; e.flash = 1;
  burst(e.x, e.y-24, e.type==='boss'?7:4, {col:col||'#FFE3A8', sp1:110, life:0.35, g:120});
  burst(e.x, e.y-24, 3, {col:'#FFF6DF', sp1:210, life:0.22, g:40});
  floatText(e.x+rr(-8,8), e.y-40, Math.round(dmg), col||'#FFE3A8', 11);
  SFX.hit();
  addShake(e.type==='boss' ? 12 : 2);
  if(e.hp<=0) crackEnemy(e);
}

function hurtPlayer(dmg){
  const p = G.player;
  if(p.hurt>0.35) return;
  p.hp -= dmg; p.hurt = 0.55;
  addShake(9); G.combo = 0; G.comboT = 0; G.comboPop = 0;
  SFX.hurt();
  burst(p.x, p.y-40, 10, {col:'#B33A22', sp1:130, life:0.5, g:200});
  floatText(p.x, p.y-70, '-'+dmg, '#FF6B5A', 13);
  syncHUD();
  if(p.hp<=0){ p.hp=0; gameOver(); }
}
