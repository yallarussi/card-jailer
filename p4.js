
/* ============================================================
   RENDER
   ============================================================ */
let ringQ = [];
let coverMode = false;
function drawJailRing(e){
  const p = clamp(e.stag/3.0, 0, 1);
  const T = TYPES[e.type]||{hgt:70};
  const hgt = T.hgt*e.size;
  const cx = e.x, cy = e.y - hgt*0.5;
  const R = Math.max(hgt*0.46, 26);
  const pu = 0.5+0.5*Math.sin(G.t*7);
  ctx.save(); ctx.translate(cx,cy);
  ctx.strokeStyle='rgba(255,196,90,'+(0.28+0.34*pu)+')'; ctx.lineWidth=8;
  ctx.beginPath(); ctx.arc(0,0,R+5,0,TAU); ctx.stroke();
  ctx.strokeStyle='rgba(28,12,8,0.5)'; ctx.lineWidth=7;
  ctx.beginPath(); ctx.arc(0,0,R,0,TAU); ctx.stroke();
  ctx.strokeStyle='#FFE3A8'; ctx.lineWidth=5; ctx.lineCap='round';
  ctx.beginPath(); ctx.arc(0,0,R,-Math.PI/2,-Math.PI/2+TAU*p); ctx.stroke();
  ctx.strokeStyle='rgba(79,209,197,'+(0.6+0.4*pu)+')'; ctx.lineWidth=2.5;
  ctx.beginPath(); ctx.arc(0,0,R-6,0,TAU); ctx.stroke();
  const pp=(G.t*1.15)%1;
  ctx.strokeStyle='rgba(120,240,225,'+(0.55*(1-pp))+')'; ctx.lineWidth=3;
  ctx.beginPath(); ctx.arc(0,0,R*(0.55+0.95*pp),0,TAU); ctx.stroke();
  ctx.restore();
  const bob = Math.sin(G.t*5)*2.6;
  const iw = Math.max(15, 13*e.size), ih = iw*1.36;
  ctx.save(); ctx.translate(cx, cy - R - 18 + bob);
  ctx.shadowColor='rgba(79,209,197,0.95)'; ctx.shadowBlur=14;
  ctx.fillStyle='#FAF4E4'; ctx.strokeStyle='#4FD1C5'; ctx.lineWidth=2;
  ctx.beginPath(); ctx.rect(-iw/2,-ih/2,iw,ih); ctx.fill(); ctx.stroke();
  ctx.shadowBlur=0;
  ctx.fillStyle='#1B6E67';
  ctx.beginPath(); ctx.arc(0,0,iw*0.22,0,TAU); ctx.fill();
  ctx.restore();
  if(coverMode) return;
  const secs = Math.max(1, Math.ceil(e.stag));
  const br = Math.max(8.5, 8*e.size);
  const bx = cx + iw*0.92, by = cy - R - 22 + bob;
  ctx.save(); ctx.translate(bx,by);
  ctx.fillStyle='rgba(24,10,8,0.9)'; ctx.strokeStyle='#FFD87A'; ctx.lineWidth=1.8;
  ctx.beginPath(); ctx.arc(0,0,br,0,TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle='#FFE9A8';
  ctx.font='900 '+Math.round(br*1.35)+'px system-ui,-apple-system,Segoe UI,sans-serif';
  ctx.textAlign='center'; ctx.textBaseline='middle';
  ctx.fillText(String(secs), 0, br*0.06);
  ctx.restore();
}

function drawEnemy(e){
  const s = e.size;
  gShadow(ctx, e.x, e.y, 17*s, e.state==='stag'?0.22:0.32);
  if(e.state==='stag'){
    const pu = 0.5+0.5*Math.sin(G.t*7);
    blob(e.x, e.y-30*s, 38*s, 'rgb(120,240,225)', 0.34+0.16*pu);
    ctx.save();
    ctx.shadowColor='rgba(120,240,225,0.95)'; ctx.shadowBlur=18+10*pu;
    drawCreature(ctx, e.type, e.x, e.y, s, e.t, {ghost:true});
    ctx.restore();
  } else {
    drawCreature(ctx, e.type, e.x, e.y, s, e.t, {charging: !!e.charging});
  }
  if(e.flash>0.02) blob(e.x, e.y-24*s, 20*s, '#FFE3A8', e.flash*0.35);
  if(e.state==='stag'){ ringQ.push(e); return; }
  if(e.hp < e.maxHp-0.5 && e.type!=='boss'){
    const w = 26*Math.max(0.8,s), hh=3.2;
    const x = e.x-w/2, y = e.y - (TYPES[e.type]?TYPES[e.type].hgt:70)*s - 6;
    ctx.fillStyle='rgba(20,10,14,0.6)'; ctx.fillRect(x-1,y-1,w+2,hh+2);
    const k = clamp(e.hp/e.maxHp,0,1);
    ctx.fillStyle = k>0.5?'#4FD1C5':(k>0.22?'#F2B441':'#E2703A');
    ctx.fillRect(x,y,w*k,hh);
  }
}

function drawAllies(){
  for(const a of G.allies){
    gShadow(ctx, a.x, a.y, 15*a.size, 0.28);
    drawCreature(ctx, a.type, a.x, a.y, a.size, a.t, {ally:true});
    ctx.save(); ctx.translate(a.x, a.y-30*a.size);
    ctx.globalAlpha = 0.30 + 0.15*Math.sin(G.t*3);
    ctx.strokeStyle = '#4FD1C5'; ctx.lineWidth = 1.4; ctx.setLineDash([5,4]);
    ctx.strokeRect(-15*a.size, -22*a.size, 30*a.size, 44*a.size);
    ctx.setLineDash([]); ctx.globalAlpha=1; ctx.restore();
    const w = 24*Math.max(0.8,a.size);
    ctx.fillStyle='rgba(20,10,14,0.55)'; ctx.fillRect(a.x-w/2, a.y-58*a.size, w, 3);
    ctx.fillStyle='#4FD1C5'; ctx.fillRect(a.x-w/2, a.y-58*a.size, w*clamp(a.hp/a.maxHp,0,1), 3);
    if(a.life < 3){
      ctx.globalAlpha = 0.6*(a.life/3);
      ctx.strokeStyle='#F6E7C9'; ctx.lineWidth=1;
      ctx.beginPath(); ctx.arc(a.x, a.y-6, 20*a.size, 0, TAU*(a.life/3)); ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }
}

function drawBolts(){
  for(const b of G.bolts){
    if(b.trail.length>1){
      ctx.strokeStyle='rgba(255,227,168,0.35)'; ctx.lineWidth=4; ctx.lineCap='round';
      ctx.beginPath(); ctx.moveTo(b.trail[0].x,b.trail[0].y);
      for(let i=1;i<b.trail.length;i++) ctx.lineTo(b.trail[i].x,b.trail[i].y);
      ctx.stroke();
    }
    blob(b.x,b.y,15,'#FFE3A8',0.9);
    ctx.fillStyle='#FFF8E6'; ctx.beginPath(); ctx.arc(b.x,b.y,3,0,TAU); ctx.fill();
  }
}

function drawParts(){
  for(const q of G.parts){
    ctx.globalAlpha = clamp(q.life/0.7,0,1);
    ctx.fillStyle = q.col;
    ctx.fillRect(q.x-q.r/2, q.y-q.r/2, q.r, q.r*q.sq);
  }
  ctx.globalAlpha=1;
}

function drawTexts(){
  ctx.textAlign='center'; ctx.textBaseline='middle';
  for(const q of G.texts){
    ctx.globalAlpha = clamp(q.life/0.9,0,1);
    ctx.font = '900 '+q.size+'px system-ui,-apple-system,Tahoma,sans-serif';
    ctx.fillStyle = 'rgba(30,12,8,0.55)';
    ctx.fillText(q.txt, q.x+1, q.y+1.5);
    ctx.fillStyle = q.col;
    ctx.fillText(q.txt, q.x, q.y);
  }
  ctx.globalAlpha=1;
}

function drawFly(){
  for(const f of G.fly){
    const x = lerp(f.x0, f.x1, f.t), y = lerp(f.y0, f.y1, f.t) - Math.sin(f.t*Math.PI)*54;
    const w = 22*(1-0.25*f.t), h = 31*(1-0.25*f.t);
    ctx.save(); ctx.translate(x,y);
    ctx.rotate(f.rot*(1-f.t) + f.t*0.1);
    ctx.scale(1, 0.35 + 0.65*Math.abs(Math.cos(f.t*3.4)));
    ctx.fillStyle='#F8EED6'; ctx.strokeStyle='#C9A468'; ctx.lineWidth=1.4;
    ctx.beginPath(); ctx.rect(-w/2,-h/2,w,h); ctx.fill(); ctx.stroke();
    ctx.fillStyle='rgba(79,209,197,0.85)';
    ctx.beginPath(); ctx.arc(0,0,3.2,0,TAU); ctx.fill();
    ctx.restore();
    blob(x,y,18,'#4FD1C5',0.35*(1-f.t));
  }
}

function drawTitleScene(){
  const cy = H*0.445;
  const cx = W*0.5;
  const s = L.scale*1.05;
  // big card behind the scribe
  ctx.save();
  ctx.translate(cx, cy-70);
  ctx.rotate(Math.sin(G.t*0.5)*0.05);
  ctx.globalAlpha = 0.85;
  const cw = 74, chh = 104;
  const g2 = ctx.createLinearGradient(0,-chh/2,0,chh/2);
  g2.addColorStop(0,'rgba(248,238,214,0.20)'); g2.addColorStop(1,'rgba(242,180,65,0.10)');
  ctx.fillStyle = g2;
  ctx.strokeStyle = 'rgba(255,227,168,0.55)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.rect(-cw/2,-chh/2,cw,chh); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(79,209,197,0.35)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.rect(-cw/2+6,-chh/2+6,cw-12,chh-12); ctx.stroke();
  ctx.restore();
  blob(cx, cy-70, 86, 'rgb(255,190,120)', 0.22);
  // enemies in silhouette
  ctx.save(); ctx.globalAlpha = 0.55;
  drawCreature(ctx,'knight', cx-W*0.31, cy+2, s*0.9, G.t*0.6, {});
  drawCreature(ctx,'scorp',  cx+W*0.31, cy+4, s*0.85, G.t*0.7, {});
  ctx.restore();
  gShadow(ctx, cx, cy, 26, 0.35);
  drawScribe(ctx, cx, cy, s, G.t, {});
  // drifting motes
  if(G.parts.length<40 && Math.random()<0.3){
    G.parts.push({x:rr(0,W),y:rr(L.arenaTop,H),vx:rr(-8,8),vy:rr(-14,-4),
      life:rr(2,4),max:4,r:rr(1,2.2),col:'rgba(255,220,170,0.5)',g:-4,drag:0.4,sq:1});
  }
}

/* ---------- living sky: dust veils + birds ---------- */
function drawSkyAtmos(){
  const tm = G.t, hy = L.horizon;
  ctx.globalCompositeOperation = 'lighter';
  for(let i=0;i<3;i++){
    const x = ((tm*(5+i*2) + i*W*0.55) % (W*1.8)) - W*0.4;
    const y = hy*(0.34+i*0.16) + Math.sin(tm*0.35+i*1.3)*5;
    const r = W*(0.34+i*0.05);
    ctx.globalAlpha = 0.055 - i*0.012;
    ctx.drawImage(glow('rgb(255,186,136)',64), x-r, y-r*0.42, r*2, r*0.84);
  }
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  for(let i=0;i<4;i++){
    const sp = 8+i*2.6;
    const bx = ((tm*sp + i*W*0.41) % (W+140)) - 70;
    const by = hy*(0.20+i*0.105) + Math.sin(tm*0.9+i*1.7)*3.5;
    const sz = 3.0+i*0.55, f = Math.sin(tm*7+i*2.1)*0.5+0.5;
    ctx.strokeStyle = 'rgba(52,24,24,'+(0.26+i*0.035).toFixed(3)+')';
    ctx.lineWidth = 1.15; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(bx-sz, by+sz*0.55*f);
    ctx.quadraticCurveTo(bx-sz*0.42, by-sz*0.25, bx, by);
    ctx.quadraticCurveTo(bx+sz*0.42, by-sz*0.25, bx+sz, by+sz*0.55*f);
    ctx.stroke();
  }
}

function render(){
  ctx.setTransform(DPR,0,0,DPR,0,0);
  const sh = G.shake;
  ctx.save();
  if(sh>0.2) ctx.translate(rr(-sh,sh), rr(-sh,sh)*0.7);
  ctx.drawImage(bgCanvas,0,0,W,H);
  drawSkyAtmos();

  const g = ctx.createLinearGradient(0,L.groundY-40,0,L.groundY+18);
  g.addColorStop(0,'rgba(255,200,140,0)'); g.addColorStop(1,'rgba(255,190,120,0.18)');
  ctx.fillStyle=g; ctx.fillRect(0,L.groundY-40,W,58);

  if(G.state==='title' && !DEMO.on) drawTitleScene();

  const list = [];
  ringQ.length = 0;
  for(const e of G.enemies) list.push({y:e.y, f:(function(en){return function(){drawEnemy(en);};})(e)});
  list.sort((p,q)=>p.y-q.y);
  drawAllies();
  for(const it of list) it.f();
  drawBolts();
  for(const q2 of G.eProj){
    blob(q2.x, q2.y, 15, 'rgb(255,140,70)', 0.55);
    ctx.fillStyle = '#FFD9A8';
    ctx.beginPath(); ctx.arc(q2.x, q2.y, 4.4, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(255,140,70,0.7)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(q2.x - q2.vx*0.035, q2.y - q2.vy*0.035); ctx.lineTo(q2.x, q2.y); ctx.stroke();
  }
  drawFly();

  if(G.state!=='title'){
    const p = G.player;
    const ps = L.scale * 1.05 * (W>600?1.25:1) * playerScaleK;
    if(p.hurt>0 && Math.floor(G.t*20)%2===0) ctx.globalAlpha=0.85;
    drawScribe(ctx, p.x, p.y, ps, G.t, {recoil:p.recoil});
    ctx.globalAlpha=1;
    for(let i=0;i<ringQ.length;i++) drawJailRing(ringQ[i]);   // always on top: a staggered enemy can stand behind the player
  }

  drawParts();
  drawTexts();
  if(coverFX) drawCoverFX();
  ctx.restore();

  if(G.state!=='title' && G.player.hurt>0){
    const v = ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*0.25,W/2,H/2,Math.max(W,H)*0.62);
    v.addColorStop(0,'rgba(180,40,20,0)'); v.addColorStop(1,'rgba(180,40,20,'+(0.5*G.player.hurt)+')');
    ctx.fillStyle=v; ctx.fillRect(0,0,W,H);
  }
}


/* ---------- cover composition (?scene=cover) ---------- */
let playerScaleK = 1;
let coverFX = null;
function drawCoverFX(){
  for(let i=0;i<coverFX.length;i++){
    const f = coverFX[i];
    const img = cardArt[f.type];
    if(!img) continue;
    const w = f.w, h = w*170/120;
    for(let k=3;k>=0;k--){
      const t = ((G.t*0.42 + f.phase - k*0.035) % 1 + 1) % 1;
      const x = f.x0 + (f.x1-f.x0)*t;
      const y = f.y0 + (f.y1-f.y0)*t - Math.sin(t*Math.PI)*f.arc;
      ctx.save();
      ctx.translate(x,y);
      ctx.rotate(f.rot + t*0.55);
      ctx.globalAlpha = k===0 ? 1 : 0.10*(4-k)/3;
      if(k===0){ ctx.shadowColor='rgba(0,0,0,0.55)'; ctx.shadowBlur=20; ctx.shadowOffsetY=9; }
      ctx.drawImage(img, -w/2, -h/2, w, h);
      ctx.restore();
    }
  }
}

/* ---------- art gallery (?gallery=1) ---------- */
let GALLERY = false;
function renderGallery(){
  ctx.setTransform(DPR,0,0,DPR,0,0);
  const g = ctx.createLinearGradient(0,0,0,H);
  g.addColorStop(0,'#7C3527'); g.addColorStop(0.5,'#CE9159'); g.addColorStop(1,'#93582F');
  ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
  const items=['scarab','scorp','wraith','knight','boss','thrower','splitter','healer','summoner','charger','scribe'];
  const cols=4, rows=3;
  const cw=W/cols, ch=H/rows;
  items.forEach((tp,i)=>{
    const cx=cw*(i%cols)+cw/2, cy=ch*Math.floor(i/cols)+ch*0.84;
    gShadow(ctx,cx,cy,24,0.35);
    if(tp==='scribe') drawScribe(ctx,cx,cy,1.25,1.4,{});
    else drawCreature(ctx,tp,cx,cy,1.15,1.4,{});
    ctx.fillStyle='#fff'; ctx.font='bold 12px system-ui'; ctx.textAlign='center';
    ctx.fillText(tp, cx, cy+18);
  });
}

/* ============================================================
   UI
   ============================================================ */
const el = (id)=>document.getElementById(id);
const handEl = el('hand'), bannerEl = el('banner'), b1=el('b1'), b2=el('b2');
const waveChip = el('waveChip'), scoreChip = el('scoreChip'), hpFill = el('hpFill'), hpBar = el('hpBar');
const comboChipEl = el('comboChip'), comboNEl = el('comboN'), comboLel = el('comboL');
const bossBarEl = el('bossBar'), bossFillEl = el('bossFill'), bossNameEl = el('bossName'), bossPctEl = el('bossPct');
let bossShown = false, bossK = -1, bossNameCache = '';
const titleEl = el('title'), overEl = el('over');
const tipEl = document.createElement('div'); tipEl.className='tip'; document.getElementById('app').appendChild(tipEl);

let bannerT = 0, tipT = 0, lastState = '';
const hudEl = el('hud');
const ROMAN = {2:'II',3:'III',4:'IV'};
const SHARD_COST = {scarab:0, scorp:35, wraith:60, knight:110};
let shards = +(store.get('cj.shards') || 0);
let unlocked = [];
try{ unlocked = JSON.parse(store.get('cj.unlocked') || '[]') || []; }catch(e){ unlocked = []; }
if(!Array.isArray(unlocked)) unlocked = [];
function saveProgress(){ store.set('cj.shards', String(shards)); store.set('cj.unlocked', JSON.stringify(unlocked)); }
function renderShop(){
  const row = el('shopRow');
  if(!row) return;
  row.innerHTML = '';
  if(shards <= 0){
    const hint = document.createElement('div');
    hint.className = 'shHint';
    hint.textContent = t('shardsHint');
    row.appendChild(hint);
    return;
  }
  const lbl = document.createElement('span');
  lbl.className = 'shLbl';
  lbl.textContent = '\u2726 ' + shards + ' ' + t('shards');
  row.appendChild(lbl);
  Object.keys(SHARD_COST).forEach(function(tp){
    const cost = SHARD_COST[tp];
    const owned = unlocked.indexOf(tp) >= 0;
    const can = !owned && shards >= cost;
    const b = document.createElement('button');
    b.className = 'sh' + (owned ? ' own' : (can ? ' aff' : ' no'));
    const nm = (TYPES[tp].short && (TYPES[tp].short[LANG] || TYPES[tp].short.ar)) || tp;
    const nameEl = document.createElement('span'); nameEl.className = 'shN'; nameEl.textContent = nm;
    const priceEl = document.createElement('span'); priceEl.className = 'shP';
    priceEl.textContent = owned ? '\u2713' : (cost > 0 ? '\u00b7 ' + cost : '\u00b7 ' + t('free'));
    b.appendChild(nameEl); b.appendChild(priceEl);
    b.setAttribute('title', nm + ' \u00b7 ' + (owned ? '\u2713' : cost));
    b.addEventListener('click', function(){
      if(owned) return;
      if(shards < cost){ b.classList.remove('deny'); void b.offsetWidth; b.classList.add('deny'); return; }
      shards -= cost;
      unlocked.push(tp);
      saveProgress(); renderShop();
      SFX.summon(); buzz(15);
    });
    row.appendChild(b);
  });
}
function mulberry32(a){
  return function(){
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t2 = Math.imul(a ^ a >>> 15, 1 | a);
    t2 = t2 + Math.imul(t2 ^ t2 >>> 7, 61 | t2) ^ t2;
    return ((t2 ^ t2 >>> 14) >>> 0) / 4294967296;
  };
}
function dailyKey(){
  const d = new Date();
  return d.getFullYear() + '-' + (d.getMonth()+1) + '-' + d.getDate();
}
function dailySeedOf(key){
  let h = 2166136261;
  for(let i=0;i<key.length;i++){ h ^= key.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
let dragCard = null;
function cardDown(i, ev){
  dragCard = {i:i, x0:ev.clientX, y0:ev.clientY, moved:false, node:ev.currentTarget};
  window.addEventListener('pointermove', dragMove);
  window.addEventListener('pointerup', dragUp);
  window.addEventListener('pointercancel', dragUp);
}
function dragMove(ev){
  if(!dragCard) return;
  const dx = ev.clientX-dragCard.x0, dy = ev.clientY-dragCard.y0;
  if(!dragCard.moved && Math.hypot(dx,dy) > 10){ dragCard.moved = true; dragCard.node.classList.add('dragging'); }
  if(!dragCard.moved) return;
  dragCard.node.style.transform = 'translate('+dx+'px,'+dy+'px) scale(1.08)';
  const over = document.elementFromPoint(ev.clientX, ev.clientY);
  const t = over && over.closest ? over.closest('.card') : null;
  const all = handEl.querySelectorAll('.card');
  for(let k=0;k<all.length;k++) all[k].classList.toggle('mergeTarget', all[k]===t && all[k]!==dragCard.node);
}
function dragUp(ev){
  if(!dragCard) return;
  window.removeEventListener('pointermove', dragMove);
  window.removeEventListener('pointerup', dragUp);
  window.removeEventListener('pointercancel', dragUp);
  const d = dragCard; dragCard = null;
  d.node.classList.remove('dragging'); d.node.style.transform = '';
  const all = handEl.querySelectorAll('.card');
  for(let k=0;k<all.length;k++) all[k].classList.remove('mergeTarget');
  if(!d.moved){ summon(d.i); return; }
  const over = document.elementFromPoint(ev.clientX, ev.clientY);
  const t = over && over.closest ? over.closest('.card') : null;
  if(t && t !== d.node) tryMerge(d.i, +t.dataset.idx);
}
function tryMerge(i, j){
  if(i===j || isNaN(j)) return;
  const a = G.hand[i], b = G.hand[j];
  if(!a || !b) return;
  const la = a.lv||1, lb = b.lv||1;
  if(a.type !== b.type || la !== lb || la >= 4){ SFX.hit(); return; }
  const merged = {type:a.type, rare:TYPES[a.type].rare, name:TYPES[a.type].name, short:TYPES[a.type].short, lv:la+1};
  const hi = Math.max(i,j), lo = Math.min(i,j);
  G.hand.splice(hi,1); G.hand.splice(lo,1); G.hand.splice(lo,0,merged);
  renderHand(null);
  SFX.summon(); addShake(5); buzz(20);
  burst(W/2, L.handTop-8, 20, {col:'#FFE3A8', sp1:170, life:0.7, g:120});
  burst(W/2, L.handTop-8, 12, {col:'#4FD1C5', sp1:120, life:0.6, g:60});
  floatText(W/2, L.handTop-44, 'LV '+(la+1), '#FFE3A8', 15);
}

let comboShown = -1;
function syncCombo(){
  const c = (G.state==='play' && G.combo>1) ? G.combo : 0;
  if(c !== comboShown){ comboShown = c; comboChipEl.classList.toggle('on', c>1); }
  if(c<=1) return;
  const txt = '×'+c;
  if(comboNEl.textContent !== txt) comboNEl.textContent = txt;
  comboChipEl.style.transform = 'translateX(-50%) scale('+(1 + G.comboPop*0.22).toFixed(3)+')';
}

function syncBoss(){
  let boss = null;
  for(let i=0;i<G.enemies.length;i++){ if(G.enemies[i].type==='boss'){ boss = G.enemies[i]; break; } }
  const on = !!boss;
  if(on !== bossShown){ bossShown = on; bossBarEl.classList.toggle('on', on); }
  const bad2 = el('bossAd');
  if(bad2 && !on) bad2.style.display = 'none';
  if(!on) return;
  const stag = boss.state==='stag';
  const k = stag ? 1 : clamp(boss.hp/boss.maxHp,0,1);
  if(Math.abs(k-bossK) > 0.003){ bossK = k; bossFillEl.style.transform = 'scaleX('+k+')'; }
  const nm = (stag ? (LANG==='ar'?'مسجون · ':'JAILED · ') : (LANG==='ar'?'الزعيم · ':'BOSS · ')) +
    ((TYPES.boss.short && (TYPES.boss.short[LANG]||TYPES.boss.short.ar)) || '');
  if(nm !== bossNameCache){ bossNameCache = nm; bossNameEl.textContent = nm; }
  const pct = Math.round(k*100) + '%';
  if(bossPctEl.textContent !== pct) bossPctEl.textContent = pct;
  bossBarEl.classList.toggle('stag', stag);
  const bad = el('bossAd');
  if(bad) bad.style.display = SDK.canReward() ? 'block' : 'none';
}

function syncChrome(){
  if(G.state===lastState) return;
  lastState = G.state;
  hudEl.style.opacity = G.state==='title' ? '0' : '1';
  handEl.style.opacity = G.state==='title' ? '0' : '1';

}
function showBanner(a,b){ b1.textContent=a; b2.textContent=b||''; bannerEl.classList.add('show'); bannerT=1.25; }
function showTip(txt,dur){ tipEl.textContent=txt; tipEl.style.opacity='1'; tipT=dur||3; }

function syncHUD(){
  const left = G.queue.length + G.enemies.length;
  waveChip.textContent = t('wave')+' '+G.wave + (G.state==='play' && left>0 ? ' · '+t('left')+' '+left : '');
  scoreChip.textContent = G.score;
  const k = clamp(G.player.hp/G.player.maxHp,0,1);
  hpFill.style.transform = 'scaleX('+k+')';
  hpBar.classList.toggle('low', k<0.34);
}

function hideScreen(node){
  node.classList.add('hide');
  clearTimeout(node.__t);
  node.__t = setTimeout(function(){ node.style.display='none'; }, 340);
}
function showScreen(node){
  clearTimeout(node.__t);
  node.style.display='flex';
  node.classList.remove('hide');
}

const cardArt = {};
function drawCardFace(canvas, card){
  const c = canvas.getContext('2d');
  const w = canvas.width, h = canvas.height;
  c.clearRect(0,0,w,h);
  if(cardArt[card.type]){ c.drawImage(cardArt[card.type],0,0,w,h); return; }
  c.save();
  c.beginPath(); c.rect(2,2,w-4,h-4); c.clip();
  const sky = c.createLinearGradient(0,0,0,h*0.75);
  sky.addColorStop(0,'#C9622F'); sky.addColorStop(0.55,'#E8994E'); sky.addColorStop(1,'#F6D9A6');
  c.fillStyle=sky; c.fillRect(0,0,w,h);
  c.fillStyle='rgba(255,240,200,0.9)'; c.beginPath(); c.arc(w*0.72,h*0.26,w*0.14,0,TAU); c.fill();
  c.fillStyle='#D79E68'; c.beginPath(); c.moveTo(0,h*0.66);
  for(let x=0;x<=w;x+=8) c.lineTo(x, h*0.66 + Math.sin(x/w*7.5)*5);
  c.lineTo(w,h); c.lineTo(0,h); c.closePath(); c.fill();
  const T = TYPES[card.type];
  const s = (h*0.62)/T.hgt;
  drawCreature(c, card.type, w/2, h*0.9, s, 0, {});
  const vg = c.createRadialGradient(w/2,h*0.45,w*0.2,w/2,h*0.5,w*0.85);
  vg.addColorStop(0,'rgba(0,0,0,0)'); vg.addColorStop(1,'rgba(90,40,20,0.35)');
  c.fillStyle=vg; c.fillRect(0,0,w,h);
  c.restore();
  c.strokeStyle='#B08B4F'; c.lineWidth=3; c.strokeRect(2.5,2.5,w-5,h-5);
  c.strokeStyle='rgba(176,139,79,0.5)'; c.lineWidth=1; c.strokeRect(7,7,w-14,h-14);
  c.fillStyle='#B08B4F';
  const pip=(x,y)=>{ c.beginPath(); c.arc(x,y,2.6,0,TAU); c.fill(); };
  pip(11,11); pip(w-11,11); pip(11,h-11); pip(w-11,h-11);
  const cache = document.createElement('canvas');
  cache.width=w; cache.height=h;
  cache.getContext('2d').drawImage(canvas,0,0);
  cardArt[card.type] = cache;
}

function renderHand(newCard){
  handEl.innerHTML='';
  for(let i=0;i<G.handCap;i++){
    const card = G.hand[i];
    if(!card){
      const s = document.createElement('div'); s.className='slot'; handEl.appendChild(s); continue;
    }
    const d = document.createElement('div');
    d.className = 'card' + (newCard && card === newCard ? ' pop' : ' noanim');
    d.dataset.rare = card.rare;
    const c = document.createElement('canvas'); c.width=120; c.height=170;
    drawCardFace(c, card);
    d.appendChild(c);
    const n = document.createElement('div'); n.className='cn';
    const lv = card.lv || 1;
    const base = (card.short||card.name)[LANG] || (card.short||card.name).ar;
    n.textContent = base + (lv>1 ? ' ' + (ROMAN[lv]||lv) : '');
    d.appendChild(n);
    d.dataset.idx = i;
    if(lv>1) d.dataset.lv = lv;
    d.addEventListener('pointerdown', function(ev){ ev.preventDefault(); ev.stopPropagation(); cardDown(i, ev); }, {passive:false});
    handEl.appendChild(d);
  }
}

function applyLang(){
  document.documentElement.lang = LANG;
  document.documentElement.dir = LANG==='ar' ? 'rtl' : 'ltr';
  el('logoAr').textContent = LANG==='ar' ? 'سجّان الكروت' : 'CARD JAILER';
  el('logoSub').textContent = t('sub');
  el('logoSub').style.display = t('sub') ? '' : 'none';
  el('langBtn').textContent = LANG==='ar' ? 'EN' : 'AR';
  const rules = el('rules'); rules.innerHTML='';
  ['r1','r2','r3'].forEach(function(k,i){
    const row = document.createElement('div'); row.className='rule';
    const n = document.createElement('span'); n.className='n'; n.textContent = i+1;
    const tx = document.createElement('span'); tx.textContent = t(k);
    row.appendChild(n); row.appendChild(tx); rules.appendChild(row);
  });
  el('startBtn').textContent = t('start');
  el('againBtn').textContent = t('again');
  el('overTitle').textContent = t('overTitle');
  el('ovWaveK').textContent = t('wave');
  el('ovCardsK').textContent = t('cards');
  el('ovScoreK').textContent = t('score');
  if(comboLel) comboLel.textContent = t('combo');
  el('dailyBtn').textContent = t('daily');
  renderShop();
  updateBestText();
  renderHand(null);
  syncHUD();
}
function updateBestText(){
  const b = t('best')+': '+G.best;
  el('bestTxt').textContent = b; el('ovBest').textContent = b;
}

/* ============================================================
   FLOW
   ============================================================ */
let pendingReward = false, prerollDone = false;
function reset(){
  G.enemies.length=0; G.allies.length=0; G.bolts.length=0;
  G.parts.length=0; G.texts.length=0; G.fly.length=0; G.hand.length=0; G.eProj.length=0;
  G.wave=0; G.score=0; G.captured=0; G.queue=[]; G.waveGap=0; G.combo=0; G.comboT=0;
  G.tip2=false; G.tip3=false; G.daily=null; G.allySeq=0;
  G.player.hp = G.player.maxHp; G.player.hurt=0; G.player.castCd=0; G.player.recoil=0;
  G.player.x = W/2; G.player.y = L.groundY;
  G.timeScale=1; G.slowT=0; G.shake=0;
  renderHand(null); syncHUD();
}

function startGame(){
  SFX.init();
  reset();
  G.state='play';
  hideScreen(titleEl); hideScreen(overEl);
  for(let u=0;u<unlocked.length && G.hand.length<3;u++){
    const tp = unlocked[u];
    G.hand.push({type:tp, rare:TYPES[tp].rare, name:TYPES[tp].name, short:TYPES[tp].short, lv:1});
  }
  if(G.hand.length) renderHand(null);
  if(!prerollDone){ prerollDone = true; SDK.midgame(false); }
  if(pendingReward){
    pendingReward = false;
    G.hand.push({type:'knight', rare:'rare', name:TYPES.knight.name, short:TYPES.knight.short});
    renderHand(null); syncHUD();
  }
  SDK.start();
  startWave(1);
  setTimeout(function(){ if(G.state==='play') showTip(t('tipCast'),3.4); },700);
}

function gameOver(){
  G.state='over';
  SDK.stop();
  SDK.sad('game_over');
  if(G.savedRandom){ Math.random = G.savedRandom; G.savedRandom = null; }
  const earn = Math.round(G.captured*1.5 + G.wave*4);
  if(earn>0){ shards += earn; saveProgress(); }
  if(G.daily){
    const k = 'cj.daily.' + G.daily;
    const prev = +(store.get(k) || 0);
    if(G.score > prev) store.set(k, String(G.score));
    G.daily = null;
  }
  const rb = el('rewardBtn');
  if(rb){ rb.textContent = t('rewardAd'); rb.disabled = false; rb.style.display = SDK.canReward() ? 'block' : 'none'; }
  bannerT = 0; bannerEl.classList.remove('show');
  SFX.over();
  if(G.score > G.best){ G.best = G.score; localStorage.setItem('cj.best', String(G.best)); }
  el('ovWave').textContent = G.wave;
  el('ovCards').textContent = G.captured;
  el('ovScore').textContent = G.score;
  updateBestText();
  const dk = dailyKey();
  const db = +(store.get('cj.daily.' + dk) || 0);
  el('ovBest').textContent = t('best') + ': ' + G.best + '   ·   +' + earn + ' ✦   ·   ' + t('dailyBest') + ': ' + db;
  setTimeout(function(){ showScreen(overEl); }, 420);
}

/* ============================================================
   INPUT
   ============================================================ */
let drag = null;
const TAP_SLOP = 16;          // px the finger may wander and still count as a tap
let taps = 0, tapHits = 0, tapCasts = 0;
function toWorld(e){
  const r = cv.getBoundingClientRect();
  return {x:(e.clientX-r.left)*(W/r.width), y:(e.clientY-r.top)*(H/r.height)};
}
cv.addEventListener('pointerdown', function(e){
  SFX.init();
  if(G.state!=='play') return;
  taps++;
  e.preventDefault();
  const pt = toWorld(e);
  drag = {id:e.pointerId, x:pt.x, y:pt.y, x0:pt.x, y0:pt.y, t0:performance.now(), moved:false, travel:0};
  try{ cv.setPointerCapture(e.pointerId); }catch(err){}
}, {passive:false});

cv.addEventListener('pointermove', function(e){
  if(!drag || e.pointerId!==drag.id) return;
  const pt = toWorld(e);
  const travel = Math.hypot(pt.x-drag.x0, pt.y-drag.y0);
  if(travel > drag.travel) drag.travel = travel;
  if(!drag.moved && drag.travel > TAP_SLOP) drag.moved = true;
  if(drag.moved && pt.y > L.arenaTop){
    G.player.x = clamp(G.player.x + (pt.x-drag.x), 24, W-24);
  }
  drag.x = pt.x; drag.y = pt.y;
}, {passive:false});

function endDrag(e){
  if(!drag || e.pointerId!==drag.id) return;
  const pt = toWorld(e);
  const travel = Math.hypot(pt.x-drag.x0, pt.y-drag.y0);
  const moved = drag.moved || travel > TAP_SLOP;
  drag = null;
  if(moved) return;
  handleTap(pt.x, pt.y);
}
cv.addEventListener('pointerup', endDrag);
cv.addEventListener('pointercancel', function(){ drag=null; });

let lastTap = '';
function handleTap(x,y){
  if(G.state!=='play') return;
  G.parts.push({x:x,y:y,vx:0,vy:0,life:0.34,max:0.34,r:16,col:'rgba(255,240,200,0.9)',g:0,drag:0,sq:1});
  burst(x,y,3,{col:'rgba(255,240,200,0.9)',sp1:70,life:0.22,g:0});
  let best=null, bd=1e9, anyStag=null, stagN=0, near=null;
  for(const e of G.enemies){
    if(e.state!=='stag') continue;
    stagN++; anyStag=e;
    const T = TYPES[e.type]||{hgt:70};
    const hgt = T.hgt*e.size;
    const dy = (y > e.y) ? y-e.y : (y < e.y-hgt ? e.y-hgt-y : 0);
    const d = Math.hypot(e.x-x, dy);
    const R = Math.max(hgt*0.62, 46);
    if(!near || d<R) near={d:Math.round(d), R:Math.round(R), ex:Math.round(e.x), ey:Math.round(e.y), hgt:Math.round(hgt)};
    if(d < R && d<bd){ bd=d; best=e; }
  }
  if(!best && anyStag){
    const snap = (stagN===1) ? 240 : 120;
    if(Math.hypot(anyStag.x-x, (anyStag.y-22)-y) < snap) best = anyStag;
  }
  lastTap = 'lt='+Math.round(x)+','+Math.round(y)+' stagN='+stagN+(near?(' near='+near.d+'/'+near.R):'');
  if(best){ tapHits++; capture(best); return; }
  if(y > L.arenaTop-10){ tapCasts++; castAt(x,y); }
}

/* ============================================================
   LOOP
   ============================================================ */
const DEMO = {on:false, t:0, limit:0.30};
let last = 0;
function frame(ts){
  requestAnimationFrame(frame);
  const now = ts/1000;
  let dt = last ? now-last : 0.016;
  last = now;
  dt = Math.min(dt, 0.05);
  if(GALLERY){ renderGallery(); return; }
  if(ICON){ renderIcon(); return; }
  if(SDK.isBusy()){ render(); return; }
  if(DEMO.on){
    DEMO.t += dt;
    if(DEMO.t < DEMO.limit) update(dt);
    else G.t += dt;
  } else if(G.state==='play') update(dt);
  else {
    G.t += dt; G.shake = Math.max(0,G.shake-dt*26);
    if(G.state==='title'){ updateParts(dt); }
  }
  render();
  syncBoss();
  syncCombo();
  syncChrome();
  if(bannerT>0){ bannerT-=dt; if(bannerT<=0) bannerEl.classList.remove('show'); }
  if(tipT>0){ tipT-=dt; if(tipT<=0) tipEl.style.opacity='0'; }
  if(!DEMO.on && G.state==='play' && G.wave===2 && !G.tip2 && G.enemies.length>0){ G.tip2=true; showTip(t('tipJail'),3.4); }
  if(!DEMO.on && G.state==='play' && G.wave===3 && !G.tip3 && G.hand.length>0){ G.tip3=true; showTip(t('tipSummon'),3.4); }
}

/* ---------- app icon (?icon=1, 512x512) ---------- */
let ICON = false;
function renderIcon(){
  const S = Math.min(W,H);
  ctx.setTransform(DPR,0,0,DPR,0,0);
  const bg = ctx.createRadialGradient(W*0.5,H*0.30,S*0.04,W*0.5,H*0.58,S*0.86);
  bg.addColorStop(0,'#C4693A'); bg.addColorStop(0.30,'#8A3A22');
  bg.addColorStop(0.62,'#4A1D26'); bg.addColorStop(1,'#150B14');
  ctx.fillStyle = bg; ctx.fillRect(0,0,W,H);
  ctx.globalCompositeOperation='lighter'; ctx.globalAlpha=0.42;
  ctx.drawImage(glow('rgb(255,206,150)',64), W*0.5-S*0.60, H*0.26-S*0.60, S*1.20, S*1.20);
  ctx.globalAlpha=1; ctx.globalCompositeOperation='source-over';

  const cw = S*0.62, ch = cw*1.42, cx = W*0.5, cy = H*0.52;
  const rad = cw*0.10;
  const rrect = function(x,y,w,h,r){
    ctx.beginPath(); ctx.moveTo(x+r,y);
    ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r);
    ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath();
  };
  ctx.save(); ctx.translate(cx,cy); ctx.rotate(-0.055);
  // gold frame
  ctx.shadowColor='rgba(0,0,0,.6)'; ctx.shadowBlur=cw*0.16; ctx.shadowOffsetY=cw*0.055;
  rrect(-cw/2,-ch/2,cw,ch,rad); ctx.fillStyle='#F2B441'; ctx.fill();
  ctx.shadowColor='transparent'; ctx.shadowBlur=0; ctx.shadowOffsetY=0;
  const gold = ctx.createLinearGradient(-cw/2,-ch/2,cw/2,ch/2);
  gold.addColorStop(0,'#FFE9B4'); gold.addColorStop(0.5,'#F2B441'); gold.addColorStop(1,'#C9762A');
  rrect(-cw/2,-ch/2,cw,ch,rad); ctx.fillStyle=gold; ctx.fill();
  // paper inset
  rrect(-cw/2+cw*0.052,-ch/2+cw*0.052,cw*0.896,ch*0.896,rad*0.82);
  ctx.fillStyle='#F6E7C9'; ctx.fill();
  // dark window
  const wx=-cw/2+cw*0.105, wy=-ch/2+cw*0.095, ww=cw*0.79, wh=ch*0.82;
  rrect(wx,wy,ww,wh,rad*0.70); ctx.fillStyle='#2A1418'; ctx.fill();
  ctx.save(); rrect(wx,wy,ww,wh,rad*0.70); ctx.clip();
  const win = ctx.createLinearGradient(0,wy,0,wy+wh);
  win.addColorStop(0,'#F6C88C'); win.addColorStop(0.34,'#E08B4E');
  win.addColorStop(0.68,'#B0522F'); win.addColorStop(1,'#6A2A22');
  ctx.fillStyle=win; ctx.fillRect(wx,wy,ww,wh);
  ctx.globalCompositeOperation='lighter'; ctx.globalAlpha=0.55;
  ctx.drawImage(glow('rgb(255,214,160)',64), wx-ww*0.25, wy+wh*0.02, ww*1.5, wh*0.85);
  ctx.globalAlpha=1; ctx.globalCompositeOperation='source-over';
  const kS = (wh*0.62)/TYPES.knight.hgt;
  drawCreature(ctx,'knight',-ww*0.05, wy+wh*0.94, kS, 0.55, {});
  // jail bars
  const barW = ww*0.050;
  for(let i=0;i<3;i++){
    const bx2 = wx+ww*0.28+i*ww*0.22-barW/2;
    ctx.fillStyle='rgba(31,150,141,0.80)';
    ctx.fillRect(bx2, wy-6, barW, wh+12);
    ctx.fillStyle='rgba(180,250,240,0.92)';
    ctx.fillRect(bx2+barW*0.20, wy-6, barW*0.26, wh+12);
  }
  ctx.fillStyle='rgba(31,150,141,0.50)';
  ctx.fillRect(wx-6, wy+wh*0.06, ww+12, wh*0.028);
  ctx.fillRect(wx-6, wy+wh*0.90, ww+12, wh*0.028);
  ctx.restore();
  ctx.restore();
}

/* ============================================================
   PORTAL SDK LAYER  —  one layer, four portals, zero hard deps
   Loads nothing unless the game is actually running on a portal.
   ============================================================ */
const SDK = (function(){
  const LOG = [];
  let portal = null, impl = null, ready = false, busy = false, started = false;
  let lastMid = -1e9, lastMidWave = -99, lastReward = -1e9, hooks = {reward:null}, wantStart = false;
  let gdPending = false, gdGranted = false;

  function log(kind, detail){
    const ms = (typeof performance!=='undefined' && performance.now) ? Math.round(performance.now()) : 0;
    const line = '[' + ms + 'ms] ' + kind + (detail ? ' ' + detail : '');
    LOG.push(line);
    try{ console.log(line); }catch(e){}
  }
  function safe(label, fn){
    try{ return fn(); }
    catch(e){ log('error', label + ': ' + (e && e.message ? e.message : e)); return undefined; }
  }
  const nowS = function(){ return G.t; };

  const GM_GAME_ID = '99498';        // GameMonetize game hash, fixed on purpose (not a URL param)

  const PATTERNS = [
    ['crazygames',     /(^|\.)crazygames\.(com|dev|io)$/],
    ['gamedistribution', /(^|\.)gamedistribution\.com$/],
    ['gamemonetize',   /(^|\.)gamemonetize\.(com|co)$/],
    ['gamepix',        /(^|\.)gamepix\.com$/]
  ];
  function hostOf(u){ try{ return new URL(u).hostname; }catch(e){ return ''; } }
  function detect(){
    if(window.CrazyGames && window.CrazyGames.SDK) return 'crazygames';
    if(window.gdsdk || window.GD_OPTIONS) return 'gamedistribution';
    if(window.GamePix) return 'gamepix';
    if(window.sdk && window.SDK_OPTIONS) return 'gamemonetize';
    const hosts = [location.hostname, hostOf(document.referrer)];
    for(let i=0;i<hosts.length;i++){
      const h = hosts[i]; if(!h) continue;
      for(let k=0;k<PATTERNS.length;k++){ if(PATTERNS[k][1].test(h)) return PATTERNS[k][0]; }
    }
    return null;
  }

  let busySince = 0, adLogOnce = false;
  const AD_WATCHDOG_MS = 40000;        // longer than any interstitial (30s video + load time)
  const AD_WATCHDOG_HARD_MS = 90000;   // last resort if an ad element never goes away
  function adVisible(){
    try{
      const fr = document.querySelectorAll('iframe, ins, video');
      for(let i=0;i<fr.length;i++){
        const el2 = fr[i];
        const st = getComputedStyle(el2);
        if(st.display==='none' || st.visibility==='hidden' || +st.opacity === 0) continue;
        const r = el2.getBoundingClientRect();
        if(r.width >= 120 && r.height >= 60) return true;
      }
      const all = document.querySelectorAll('[id],[class]');
      for(let i=0;i<all.length;i++){
        const el2 = all[i];
        const nm = (el2.id || '') + ' ' + (typeof el2.className === 'string' ? el2.className : '');
        if(!/(^|[\s_-])(ad|ads|advert|adslot|gpt|dfp|gamepix)([\s_-]|$)/i.test(nm)) continue;
        const st = getComputedStyle(el2);
        if(st.display==='none' || st.visibility==='hidden') continue;
        const r = el2.getBoundingClientRect();
        if(r.width >= innerWidth*0.4 && r.height >= innerHeight*0.3 && +st.zIndex >= 50) return true;
      }
    }catch(e){}
    return false;
  }
  function onAdStart(){
    busy = true; busySince = Date.now(); adLogOnce = false;
    if(SFX && SFX.setMuted) SFX.setMuted(true);
    log('ad-start');
  }
  function onAdEnd(){
    busy = false; busySince = 0;
    if(SFX && SFX.setMuted && !SFX.isMuted()) SFX.setMuted(false);
    log('ad-end');
  }
  function gdEvent(ev){
    const n = ev && ev.name; log('event', n || '?');
    if(n === 'SDK_GAME_PAUSE') onAdStart();
    else if(n === 'SDK_REWARDED_WATCH_COMPLETE'){ gdGranted = true; }
    else if(n === 'SDK_GAME_START'){
      onAdEnd();
      if(gdPending){ gdPending = false; const cb = hooks.reward; hooks.reward = null; if(cb) cb(gdGranted); }
    }
  }

  const ADAPTERS = {
    crazygames: {
      src: 'https://sdk.crazygames.com/crazygames-sdk-v3.js',
      needsClick: false,
      init: function(){
        const S = window.CrazyGames && window.CrazyGames.SDK;
        if(!S) return false;
        const go = function(){ return (S.environment === 'disabled') ? false : true; };
        if(typeof S.init === 'function'){
          return Promise.resolve(safe('init', function(){ return S.init(); })).then(go, function(){ return false; });
        }
        return go();
      },
      start: function(){ window.CrazyGames.SDK.game.gameplayStart(); },
      stop:  function(){ window.CrazyGames.SDK.game.gameplayStop(); },
      ad: function(type, cb){
        window.CrazyGames.SDK.ad.requestAd(type, {
          adStarted: onAdStart,
          adFinished: function(){ onAdEnd(); cb(true); },
          adError: function(){ onAdEnd(); cb(false); }
        });
      }
    },
    gamedistribution: {
      src: 'https://html5.api.gamedistribution.com/main.min.js',
      needsClick: true,
      before: function(){ window.GD_OPTIONS = { gameId: '', onEvent: gdEvent }; },
      init: function(){ return !!window.gdsdk; },
      start: function(){}, stop: function(){},
      ad: function(type, cb){
        const g = window.gdsdk;
        if(!g || typeof g.showAd !== 'function'){ cb(false); return; }
        if(type === 'rewarded'){
          gdPending = true; gdGranted = false; hooks.reward = cb;
          Promise.resolve(safe('showAd', function(){ return g.showAd('rewarded'); }))
            .then(function(){}, function(){ if(gdPending){ gdPending = false; hooks.reward = null; cb(false); } });
          return;
        }
        Promise.resolve(safe('showAd', function(){ return g.showAd(); }))
          .then(function(){ cb(true); }, function(){ cb(false); });
      }
    },
    gamemonetize: {
      src: 'https://api.gamemonetize.com/sdk.js',
      needsClick: true,
      before: function(){ window.SDK_OPTIONS = { gameId: GM_GAME_ID, onEvent: gdEvent }; },
      init: function(){ return !!(window.sdk); },
      start: function(){}, stop: function(){},
      ad: function(type, cb){
        if(type === 'rewarded'){ cb(false); return; }   // GameMonetize documents no rewarded API
        const g = window.sdk;
        if(!g || typeof g.showBanner !== 'function'){ cb(false); return; }
        safe('showBanner', function(){ g.showBanner(); });
        setTimeout(function(){ cb(true); }, 0);
      }
    },
    gamepix: {
      src: window.__GPX_SRC,               // defined in the document head, loaded there on GamePix
      needsClick: false,
      before: function(){ window.GamePixConfig = { lifecycle: 'manual' }; },
      init: function(){
        const Gp = window.GamePix;
        if(!Gp) return false;
        safe('gp-pause', function(){ Gp.events.on('pause', onAdStart); });
        safe('gp-resume', function(){ Gp.events.on('resume', onAdEnd); });
        safe('gp-loading', function(){ Gp.lifecycle.loading(100); });
        safe('gp-loaded', function(){ Gp.lifecycle.loaded(); });
        return true;
      },
      start: function(){ safe('gp-start', function(){ window.GamePix.lifecycle.gameStart(); }); },
      stop:  function(){},
      ad: function(type, cb){
        const Gp = window.GamePix;
        if(!Gp) { cb(false); return; }
        let done = false;
        const finish = function(ok){
          if(done) return; done = true;
          if(!ok) onAdEnd();
          cb(ok);
        };
        let pr;
        try{ pr = (type === 'rewarded') ? Gp.ads.reward() : Gp.ads.interstitial(); }
        catch(e){ log('error', 'gp-ad: ' + (e && e.message)); finish(false); return; }
        Promise.resolve(pr).then(function(r){ finish(!!(r && r.success)); }, function(){ finish(false); });
      }
    }
  };

  function inject(src, onload){
    const id = 'portal-sdk';
    if(document.getElementById(id)){ onload(); return; }
    const el2 = document.createElement('script');
    el2.id = id; el2.src = src; el2.async = true;
    el2.onload = function(){ log('script-loaded', src); onload(); };
    el2.onerror = function(){ log('script-failed', src); };
    (document.head || document.documentElement).appendChild(el2);
    setTimeout(function(){ if(!ready) log('script-timeout', src); }, 6000);
  }

  function init(){
    portal = detect();
    try{
      const qo = new URLSearchParams(location.search);
      if(qo.get('debug') && qo.get('sdk') && ADAPTERS[qo.get('sdk')]) portal = qo.get('sdk');
    }catch(e){}
    if(!portal){ log('none', 'no portal detected, running standalone'); return; }
    log('portal', portal);
    impl = ADAPTERS[portal];
    if(!impl){ portal = null; return; }
    const finish = function(){
      let ok = false;
      try{ ok = impl.init(); }catch(e){ log('error', 'init: ' + e); }
      Promise.resolve(ok).then(function(v){
        ready = !!v;
        log('ready', portal + '=' + ready);
        if(ready && wantStart && G.state === 'play'){
          wantStart = false;
          safe('start-late', function(){ impl.start(); });
          started = true;
          log('gameplay-start', 'deferred');
        }
      }, function(e){ log('error', 'init-promise: ' + e); });
    };
    if(impl.before) safe('before', impl.before);
    const already = (portal === 'crazygames') ? !!(window.CrazyGames && window.CrazyGames.SDK)
                  : (portal === 'gamedistribution') ? !!window.gdsdk
                  : (portal === 'gamepix') ? !!window.GamePix
                  : !!window.sdk;
    if(already) finish(); else inject(impl.src, finish);
  }

  return {
    init: init,
    name: function(){ return portal; },
    adVisible: adVisible,
    fakeAd: function(){ onAdStart(); },     // debug only: simulate a portal pause
    isBusy: function(){
      if(busy && busySince){
        const age = Date.now() - busySince;
        if(age > AD_WATCHDOG_MS){
          if(!adVisible()){
            log('ad-timeout', 'no ad element on screen after ' + Math.round(age/1000) + 's, releasing the pause');
            onAdEnd();
          } else if(age > AD_WATCHDOG_HARD_MS){
            log('ad-timeout-hard', 'ad element still present at ' + Math.round(age/1000) + 's, releasing anyway');
            onAdEnd();
          } else if(!adLogOnce){
            adLogOnce = true;
            log('ad-wait', 'ad element on screen at ' + Math.round(age/1000) + 's, still waiting');
          }
        }
      }
      return busy;
    },
    gameId: function(){ return GM_GAME_ID; },
    happy: function(m){
      if(portal !== 'gamepix' || !ready) return;
      safe('happy', function(){ if(window.GamePix && GamePix.happyMoment) GamePix.happyMoment(m); });
    },
    sad: function(m){
      if(portal !== 'gamepix' || !ready) return;
      safe('sad', function(){ if(window.GamePix && GamePix.sadMoment) GamePix.sadMoment(m); });
    },
    canReward: function(){ return ready && portal !== 'gamemonetize'; },
    start: function(){
      if(started) return;
      if(!ready){ wantStart = true; log('start-pending'); return; }
      started = true;
      safe('start', function(){ impl.start(); });
      log('gameplay-start');
    },
    stop: function(){
      if(!ready || !started) return;
      started = false;
      safe('stop', function(){ impl.stop(); });
      log('gameplay-stop');
    },
    midgame: function(auto){
      if(!ready || busy) return;
      if(auto && impl.needsClick) return;         // these portals only take ads on a tap
      if(nowS() - lastMid < 180) { log('midgame-skip', 'cooldown'); return; }
      if(auto){ if(G.wave - lastMidWave < 2){ log('midgame-skip', 'wave-gap ' + G.wave + '/' + lastMidWave); return; } lastMidWave = G.wave; }
      lastMid = nowS();
      safe('midgame', function(){ impl.ad('midgame', function(shown){ log('midgame-done', String(shown)); }); });
    },
    rewarded: function(cb){
      if(!ready || busy || portal === 'gamemonetize'){ cb(false); return; }
      lastReward = nowS();
      safe('rewarded', function(){ impl.ad('rewarded', function(ok){ log('rewarded-done', String(ok)); cb(ok); }); });
    },
    log: function(){ return LOG.slice(); }
  };
})();

/* ============================================================
   BOOT
   ============================================================ */
el('startBtn').addEventListener('click', function(){ SFX.init(); startGame(); });
el('dailyBtn').addEventListener('click', function(){
  SFX.init();
  const key = dailyKey();
  G.savedRandom = Math.random;
  Math.random = mulberry32(dailySeedOf(key));
  startGame();
  G.daily = key;
});
el('bossAd').addEventListener('click', function(){
  if(!SDK.canReward()) return;
  const b = el('bossAd'); b.disabled = true;
  SDK.rewarded(function(ok){
    b.disabled = false;
    if(ok){
      G.hand.push({type:'knight', rare:'rare', name:TYPES.knight.name, short:TYPES.knight.short, lv:2});
      renderHand(null); syncHUD();
      floatText(W/2, L.handTop-46, 'LV2', '#FFE3A8', 15);
      addShake(4); buzz(20);
    }
  });
});
el('againBtn').addEventListener('click', function(){ SFX.init(); SDK.midgame(false); startGame(); });
el('rewardBtn').addEventListener('click', function(){
  if(!SDK.canReward()) return;
  const b = el('rewardBtn'); b.disabled = true;
  SDK.rewarded(function(ok){ b.disabled = false; if(ok){ pendingReward = true; b.textContent = t('rewardGot'); } });
});
el('langBtn').addEventListener('click', function(){
  LANG = LANG==='ar' ? 'en' : 'ar';
  store.set('cj.lang', LANG);
  applyLang();
});
el('muteBtn').addEventListener('click', function(){
  SFX.setMuted(!SFX.isMuted());
  el('muteBtn').textContent = SFX.isMuted() ? '✕' : '♪';
});
el('muteBtn').textContent = SFX.isMuted() ? '✕' : '♪';

let rt=0;
window.addEventListener('resize', function(){
  clearTimeout(rt);
  rt = setTimeout(function(){
    resize(); G.player.y=L.groundY; G.player.x=clamp(G.player.x,24,W-24); renderHand(null);
  },120);
});
window.addEventListener('orientationchange', function(){ setTimeout(resize, 260); });
document.addEventListener('visibilitychange', function(){
  if(document.hidden){ last = 0; SDK.stop(); }
  else if(G.state==='play') SDK.start();
});
window.addEventListener('blur', function(){ SDK.stop(); });
window.addEventListener('focus', function(){ if(G.state==='play') SDK.start(); });

SDK.init();
resize();
G.player.x = W/2; G.player.y = L.groundY;
applyLang();
syncHUD();
requestAnimationFrame(frame);

/* ---------- screenshot / demo hook ---------- */
(function(){
  const q = new URLSearchParams(location.search);
  if(q.get('instant')) document.documentElement.classList.add('instant');
  if(q.get('lang')){ LANG = q.get('lang'); store.set('cj.lang', LANG); applyLang(); }
  if(q.get('debug')){
    const forceStag = q.get('forceStag')==='1';
    const forceOne = function(idx){
      let e = (idx===undefined||idx===null) ? null : G.enemies[idx|0];
      if(!e || e.state!=='walk'){ e = null; for(const x of G.enemies){ if(x.state==='walk'){ e=x; break; } } }
      if(!e) return null;
      crackEnemy(e);
      return {type:e.type, x:Math.round(e.x), y:Math.round(e.y), i:G.enemies.indexOf(e)};
    };
    window.__forceStag = function(i){ return forceOne(i); };
    window.__cj = {G:G, L:L, cv:cv, capture:capture, crackEnemy:crackEnemy, spawnEnemy:spawnEnemy,
      forceStag:forceOne,
      handleTap:handleTap, dims:function(){return {W:W,H:H};}, summon:summon, addCard:addCard,
      card:function(tp,lv){return {type:tp, rare:TYPES[tp].rare, name:TYPES[tp].name, short:TYPES[tp].short, lv:lv||1};},
      sdklog:function(){ return SDK.log(); },
      isbusy:function(){ return SDK.isBusy(); },
      advis:function(){ return SDK.adVisible(); },
      fakeAd:function(){ SDK.fakeAd(); },
      sdkname:function(){ return SDK.name(); },
      stats:function(){ let st=0; for(const e of G.enemies) if(e.state==='stag') st++;
        return {taps:taps, hits:tapHits, casts:tapCasts, cap:G.captured, hand:G.hand.length,
                en:G.enemies.length, stag:st, w:G.wave, hp:Math.round(G.player.hp), state:G.state, lt:lastTap}; }};
    const badge = document.createElement('div');
    badge.id='dbgBadge';
    badge.style.cssText='position:fixed;right:6px;top:38%;z-index:60;pointer-events:none;'+
      'font:800 13px/1.35 system-ui,-apple-system,Segoe UI,sans-serif;color:#FFE9A8;'+
      'background:rgba(18,7,5,.9);border:1px solid rgba(255,216,122,.6);border-radius:10px;'+
      'padding:8px 10px;text-align:right;white-space:pre;letter-spacing:.02em;min-width:126px;';
    document.getElementById('app').appendChild(badge);
    setInterval(function(){
      if(forceStag && G.state==='play'){
        let st0=0; for(const e of G.enemies) if(e.state==='stag') st0++;
        if(st0===0) forceOne();
      }
      const s=window.__cj.stats();
      let tapLine = 'TAP \u2014';
      for(const e of G.enemies){
        if(e.state!=='stag') continue;
        const r = cv.getBoundingClientRect();
        const T = TYPES[e.type]||{hgt:70};
        const sx = r.left + e.x*(r.width/W);
        const sy = r.top + (e.y - T.hgt*e.size*0.5)*(r.height/H);
        tapLine = 'TAP '+Math.round(sx)+','+Math.round(sy)+' ('+e.type+')';
        break;
      }
      const gmNow = (window.SDK_OPTIONS && window.SDK_OPTIONS.gameId) || '-';
      badge.innerHTML =
        '<div style="font-size:11px;color:#9BE3DA">gmId '+SDK.gameId()+'   SDK_OPTIONS '+gmNow+'</div>'+
        '<div style="font-size:26px;line-height:1;color:'+(s.stag?'#4FD1C5':'#8C7A66')+'">STAG '+s.stag+'</div>'+
        '<div style="margin-top:4px;font-size:17px;color:#FFD87A">'+tapLine+'</div>'+
        '<div style="margin-top:3px">taps '+s.taps+'   hit '+s.hits+'</div>'+
        '<div>cast '+s.casts+'   cap '+s.cap+'</div>'+
        '<div>hand '+s.hand+'   w '+s.w+'</div>'+
        '<div style="color:'+(s.hits?'#4FD1C5':'#FFD87A')+'">'+(s.lt?s.lt.replace('lt=','lt ').replace(' stagN','\nstagN'):'lt \u2014\nstagN \u2014')+'</div>';
      document.title='taps='+s.taps+' hits='+s.hits+' cast='+s.casts+' cap='+s.cap+
        ' hand='+s.hand+' en='+s.en+' stag='+s.stag+' w='+s.w+' hp='+s.hp+
        ' gmId='+SDK.gameId()+' SDK_OPTIONS='+gmNow+' portal='+SDK.name()+' '+s.lt;
    }, 250);
  }
  if(q.get('taptest')){
    const out=[];
    const peOpts=function(cx,cy,id){ return {clientX:cx, clientY:cy, pointerId:id||7, bubbles:true, cancelable:true, isPrimary:true, pointerType:'touch', button:0}; };
    const toC=function(x,y){ const r=cv.getBoundingClientRect(); return [r.left+x*(r.width/W), r.top+y*(r.height/H)]; };
    const fresh=function(){
      G.enemies.length=0;
      spawnEnemy('scarab');
      const e=G.enemies[0];
      e.x=W*0.5; e.y=L.groundY; e.size=TYPES.scarab.sc*L.scale;
      crackEnemy(e);
      return e;
    };
    const tapAt=function(x,y,label,id){
      const c=toC(x,y);
      const b={cap:G.captured,hand:G.hand.length,en:G.enemies.length,sc:G.score};
      cv.dispatchEvent(new PointerEvent('pointerdown', peOpts(c[0],c[1],id)));
      cv.dispatchEvent(new PointerEvent('pointerup',   peOpts(c[0],c[1],id)));
      out.push(label+' ['+Math.round(x)+','+Math.round(y)+'] cap '+b.cap+'->'+G.captured+' hand '+b.hand+'->'+G.hand.length+' en '+b.en+'->'+G.enemies.length+' sc '+b.sc+'->'+G.score);
    };
    try{
    startGame();
    out.push('state='+G.state+' W='+Math.round(W)+' H='+Math.round(H)+' scale='+L.scale.toFixed(2)+' groundY='+Math.round(L.groundY));
    let e=fresh(); tapAt(e.x, e.y-26, 'A center');
    e=fresh(); tapAt(e.x, e.y-52, 'B head');
    e=fresh(); tapAt(e.x+70, e.y-26, 'C miss+70');
    e=fresh(); tapAt(e.x, e.y-26, 'D center2');
    // 6px drag
    (function(){ const r=cv.getBoundingClientRect(); const e2=fresh(); const c=toC(e2.x,e2.y-26); const b={cap:G.captured,hand:G.hand.length};
      cv.dispatchEvent(new PointerEvent('pointerdown', peOpts(c[0],c[1],11)));
      cv.dispatchEvent(new PointerEvent('pointermove', {clientX:c[0]+6, clientY:c[1], pointerId:11, bubbles:true, cancelable:true, isPrimary:true, pointerType:'touch', button:0}));
      cv.dispatchEvent(new PointerEvent('pointerup', {clientX:c[0]+6, clientY:c[1], pointerId:11, bubbles:true, cancelable:true, isPrimary:true, pointerType:'touch', button:0}));
      out.push('E drag6 cap '+b.cap+'->'+G.captured+' hand '+b.hand+'->'+G.hand.length);
    })();
    (function(){ const e2=fresh(); const c=toC(e2.x,e2.y-26); const b={cap:G.captured};
      cv.dispatchEvent(new PointerEvent('pointerdown', peOpts(c[0],c[1],12)));
      cv.dispatchEvent(new PointerEvent('pointermove', {clientX:c[0]+14, clientY:c[1], pointerId:12, bubbles:true, cancelable:true, isPrimary:true, pointerType:'touch', button:0}));
      cv.dispatchEvent(new PointerEvent('pointerup', {clientX:c[0]+14, clientY:c[1], pointerId:12, bubbles:true, cancelable:true, isPrimary:true, pointerType:'touch', button:0}));
      out.push('F drag14 cap '+b.cap+'->'+G.captured);
    })();
    // enemy with a different size (knight) - big body
    G.enemies.length=0; spawnEnemy('knight'); const k=G.enemies[0]; k.x=W*0.5; k.y=L.groundY; k.size=TYPES.knight.sc*L.scale; crackEnemy(k);
    tapAt(k.x, k.y-TYPES.knight.hgt*k.size*0.55, 'G knight-mid');
    G.enemies.length=0; spawnEnemy('knight'); const k2=G.enemies[0]; k2.x=W*0.5; k2.y=L.groundY; k2.size=TYPES.knight.sc*L.scale; crackEnemy(k2);
    tapAt(k2.x, k2.y-22, 'H knight-hitcenter');
    }catch(err){ out.push('ERR '+(err&&err.message)+' @ '+((err&&err.stack||'').split('\n')[1]||'')); }
    const pre=document.createElement('pre'); pre.id='taplog'; pre.textContent=out.join('\n');
    document.getElementById('app').appendChild(pre);
    document.title='TAPT '+out.join(' || ');
    return;
  }
  if(q.get('shards')!==null){ shards = +q.get('shards')||0; if(q.get('unlock')) unlocked = q.get('unlock').split(',').filter(Boolean); renderShop(); }
  if(q.get('perf')){
    startGame();
    // heavy scene: 18 enemies, 3 allies, particles everywhere
    const kinds=['scarab','scorp','wraith','knight','boss'];
    for(let i=0;i<18;i++){
      spawnEnemy(kinds[i%kinds.length]);
      G.enemies[i].x = rr(20,W-20); G.enemies[i].y = rr(L.horizon+20, L.groundY-10);
    }
    for(let i=0;i<3;i++){ G.hand.push({type:kinds[i],rare:'rare',name:TYPES[kinds[i]].name,short:TYPES[kinds[i]].short}); }
    for(let i=0;i<3;i++) summon(0);
    for(let i=0;i<160;i++) burst(rr(0,W), rr(L.horizon,H*0.8), 1, {life:3, g:20});
    const t0=performance.now();
    for(let i=0;i<90;i++){ update(1/60); render(); ctx.getImageData(0,0,1,1); }
    const ms=(performance.now()-t0)/90;
    document.title='PERF '+ms.toFixed(2)+'ms/frame en='+G.enemies.length+' parts='+G.parts.length+' al='+G.allies.length;
    return;
  }
  if(q.get('splittest')){
    startGame(); G.state='play'; hideScreen(titleEl);
    G.enemies.length=0; G.queue=[]; G.wave=5;
    spawnEnemy('splitter');
    const before = G.enemies.length;
    const target = G.enemies[0];
    damageEnemy(target, 99999, '#fff');
    const after = G.enemies.length;
    const kids = G.enemies.filter(function(x){ return x.gen===1; }).length;
    if(q.get('debug')) document.title = 'SPLIT before='+before+' after='+after+' children='+kids+
      ' states='+G.enemies.map(function(x){return x.state;}).join(',');
    return;
  }
  if(q.get('dragtest')){
    startGame();
    G.hand = [
      {type:'knight', rare:'rare', name:TYPES.knight.name, short:TYPES.knight.short, lv:1},
      {type:'knight', rare:'rare', name:TYPES.knight.name, short:TYPES.knight.short, lv:1},
      {type:'scarab', rare:'common', name:TYPES.scarab.name, short:TYPES.scarab.short, lv:1}
    ];
    renderHand(null);
    const mode = q.get('dragtest');
    setTimeout(function(){
      const nodes = handEl.querySelectorAll('.card');
      const A = nodes[0], B = (mode === 'diff') ? nodes[2] : nodes[1];
      const ra = A.getBoundingClientRect(), rb = B.getBoundingClientRect();
      const x0 = ra.left + ra.width/2, y0 = ra.top + ra.height/2;
      const x1 = rb.left + rb.width/2, y1 = rb.top + rb.height/2;
      const steps = mode === 'fast' ? 2 : (mode === 'slow' ? 20 : 8);
      const fire = function(type, x, y, tgt){
        (tgt || window).dispatchEvent(new PointerEvent(type, {
          bubbles:true, cancelable:true, clientX:x, clientY:y,
          pointerId:1, pointerType:'touch', isPrimary:true
        }));
      };
      const before = G.hand.length, lvBefore = G.hand[0].lv || 1, alliesBefore = G.allies.length;
      fire('pointerdown', x0, y0, A);
      if(mode === 'tap'){ /* no move at all: must summon, not merge */ }
      else if(mode === 'diag'){
        for(let i=1;i<=6;i++) fire('pointermove', x0 + (x1-x0)*0.15*i/6, y0 - 26*i/6);
        for(let i=1;i<=6;i++) fire('pointermove', x0 + (x1-x0)*(0.15+0.85*i/6), y0 - 26 + 26*i/6);
      } else {
        for(let i=1;i<=steps;i++){
          const k = i/steps;
          fire('pointermove', x0 + (x1-x0)*k, y0 + (y1-y0)*k);
        }
      }
      fire('pointerup', x1, y1);
      const merged = (G.hand.length === before-1) && ((G.hand[0].lv||1) === lvBefore+1);
      const summoned = (G.hand.length === before-1) && (G.allies.length === alliesBefore+1);
      document.title = 'DRAG ' + mode + ' merged=' + merged + ' summoned=' + summoned +
        ' len=' + G.hand.length + ' lv=' + (G.hand[0].lv||1) +
        ' type=' + (G.hand[0] ? G.hand[0].type : '-');
    }, 80);
    return;
  }
  if(q.get('gallery')){ GALLERY=true; hideScreen(titleEl); return; }
  if(q.get('icon')){
    ICON = true;
    document.getElementById('hud').style.display='none';
    document.getElementById('hand').style.display='none';
    titleEl.style.display='none'; overEl.style.display='none';
    document.getElementById('banner').style.display='none';
    return;
  }
  if(q.get('auto')){
    if(q.get('daily')){ G.savedRandom = Math.random; Math.random = mulberry32(dailySeedOf(dailyKey())); }
    startGame();
    if(q.get('daily')) G.daily = dailyKey();
    const dur = parseFloat(q.get('auto'))||30;
    if(q.get('autodelay')){ setTimeout(function(){ autoRun(dur, q); }, parseFloat(q.get('autodelay'))||600); return; }
    autoRun(dur, q);
    return;
  }
  function autoRun(dur, q){
    const N = Math.round(dur*60);
    let maxEn=0, maxHand=0, cap=0, sums=0, waves=0, deaths=0;
    const trace = [];
    let lastW = 0, maxLv = 1;
    for(let i=0;i<N && G.state==='play';i++){
      if(G.wave !== lastW){ lastW = G.wave; trace.push('W'+G.wave+' hp='+Math.round(G.player.hp)); }
      for(const cc of G.hand) if((cc.lv||1)>maxLv) maxLv = cc.lv||1;
      if(i%12===0 && !q.get('passive')){
        for(let a2=0;a2<G.hand.length;a2++){
          for(let b2=a2+1;b2<G.hand.length;b2++){
            if(G.hand[a2].type===G.hand[b2].type && (G.hand[a2].lv||1)===(G.hand[b2].lv||1) && (G.hand[a2].lv||1)<4){
              tryMerge(a2,b2); a2=99; break;
            }
          }
        }
        const stag = q.get('nocap') ? null : G.enemies.find(function(e){return e.state==='stag';});
        if(stag){ capture(stag); cap++; }
        else if(!q.get('nocap') && G.hand.length>=3){ summon(0); sums++; }
        else {
          let best=null,bd=1e9;
          for(const e of G.enemies){
            if(e.state!=='walk') continue;
            const d=Math.hypot(e.x-G.player.x,e.y-G.player.y);
            if(d<bd){bd=d;best=e;}
          }
          if(best) castAt(best.x, best.y-20);
        }
      }
      update(1/60);
      maxEn=Math.max(maxEn,G.enemies.length); maxHand=Math.max(maxHand,G.hand.length);
    }
    if(q.get('debug')) document.title = 'AUTO w='+G.wave+' s='+G.score+' cap='+G.captured+' hp='+Math.round(G.player.hp)+
      ' en='+G.enemies.length+' maxEn='+maxEn+' maxHand='+maxHand+' st='+G.state+' cards='+G.hand.length+
      ' maxLv='+maxLv+' | '+trace.join(' ');
    return;
  }
  if(!q.get('demo') && !q.get('scene')) return;
  const scene = q.get('scene') || 'play';
  DEMO.on = true;
  DEMO.limit = parseFloat(q.get('demo')) || 0.30;
  G.state = 'play';
  hideScreen(titleEl);
  const mk = function(type,fx,fy,state,hpK){
    const T = TYPES[type];
    const e = {type:type,x:W*fx,y:L.horizon+(L.groundY-L.horizon)*fy,hp:T.hp,maxHp:T.hp,
      speed:T.speed,dmg:T.dmg,size:T.sc*L.scale*(W>600?1.25:1),t:1.2,seed:1,
      state:state||'walk',stag:2.4,flash:0,hitT:0,target:null};
    if(state!=='stag') e.hp = T.hp*(hpK===undefined?0.55:hpK);
    G.enemies.push(e);
    return e;
  };
  const card = function(type){
    return {type:type, rare:TYPES[type].rare, name:TYPES[type].name, short:TYPES[type].short};
  };
  const ally = function(type,fx,dy,life){
    G.allies.push({type:type,x:W*fx,y:G.player.y-(dy||4),hp:TYPES[type].hp*0.8,maxHp:TYPES[type].hp*0.85,
      speed:60,dmg:9,size:TYPES[type].sc*L.scale,t:2,atkCd:0.3,life:life||12});
  };
  const keepBanner = function(a,b){
    showBanner(a,b||'');
    if(q.get('nobanner')){ bannerT = 0; bannerEl.classList.remove('show'); return; }
    bannerT = 999; bannerEl.style.transition='none'; bannerEl.style.opacity='1';
  };

  if(scene==='cover'){
    G.wave = 8; G.score = 5240; G.captured = 26;
    playerScaleK = 1.5; coverMode = true;
    G.player.x = W*0.235;
    const b = mk('boss',0.645,0.685,'stag');
    b.size *= 1.0;
    const CW = clamp(W*0.050, 30, 88);
    coverFX = [
      {type:'scorp', w:CW, x0:W*0.290, y0:L.groundY-190, x1:W*0.500, y1:L.groundY-300, arc:66, rot:-0.40, phase:0.40},
      {type:'wraith', w:CW*0.92, x0:W*0.585, y0:L.groundY-250, x1:W*0.420, y1:L.groundY-160, arc:86, rot:0.45, phase:0.50}
    ];
    drawCardFace(document.createElement('canvas'), {type:'scorp', rare:'common'});
    const cc = document.createElement('canvas'); cc.width=120; cc.height=170;
    drawCardFace(cc, {type:'wraith', rare:'rare'});
    mk('scarab',0.455,0.93);
    mk('wraith',0.855,0.42);
    mk('scorp',0.945,0.70);
    mk('knight',0.315,0.40,'walk',0.62);
    burst(b.x, b.y-52, 20, {col:'#4FD1C5', sp1:165, life:1.9, g:60});
    burst(b.x, b.y-52, 12, {col:'#FFE3A8', sp1:125, life:1.9, g:80});
    G.bolts.push({x:W*0.40,y:L.groundY-104,vx:80,vy:-400,dmg:20,life:1.6,tgt:b,
      trail:[{x:W*0.355,y:L.groundY-72},{x:W*0.40,y:L.groundY-104}]});
    document.getElementById('hud').style.display='none';
    el('hand').style.display='none';
    const tb = el('topBtns'); if(tb) tb.style.display='none';
    const ct = document.createElement('div');
    ct.id = 'coverBrand';
    ct.style.cssText = 'position:absolute;left:0;right:0;top:5.5%;z-index:8;text-align:center;pointer-events:none;';
    ct.innerHTML = '<div class="logo" style="font-size:clamp(34px,4.6vw,92px)">'+
      (LANG==='ar'?'سجّان الكروت':'CARD JAILER')+'</div>'+
      '<div class="logoSub" style="font-size:clamp(9px,0.95vw,16px);margin-top:3px">'+
      (LANG==='ar'?'CARD JAILER':'')+'</div>';
    document.getElementById('app').appendChild(ct);
    syncHUD();
    return;
  }

  if(scene==='merge'){
    G.wave = 4; G.score = 980; G.captured = 9; G.combo = 3; G.comboT = 2.4; G.comboPop = 0.7;
    G.hand = [card('knight'),card('knight'),card('wraith'),card('boss')];
    G.hand[0].lv = 2; G.hand[1].lv = 2; G.hand[2].lv = 3;
    const stag = mk('knight',0.30,0.97,'stag');
    mk('scarab',0.14,0.70); mk('scorp',0.86,0.56); mk('wraith',0.66,0.34);
    if(L.wide){ mk('scarab',0.40,0.44); mk('wraith',0.52,0.24); mk('scorp',0.72,0.72); }
    ally('knight',0.46,4,14);
    burst(stag.x, stag.y-30, 16, {col:'#4FD1C5', sp1:150, life:1.6, g:60});
    renderHand(null); syncHUD();
    const cards = handEl.querySelectorAll('.card');
    if(cards.length>=2){
      const a = cards[0], c2 = cards[1];
      a.classList.add('dragging');
      a.style.transform = 'translate(-8px,-46px) scale(1.06)';
      c2.classList.add('mergeTarget');
    }
    bannerT = 0; bannerEl.classList.remove('show');
    return;
  }

  if(scene==='over'){
    G.wave = 7; G.captured = 23; G.score = 4820; G.best = Math.max(G.best, 4820);
    G.player.hp = 0;
    mk('knight',0.64,0.88); mk('wraith',0.26,0.70); mk('scorp',0.86,0.50);
    G.hand = [card('knight'),card('wraith'),card('scarab')];
    el('ovWave').textContent = '7';
    el('ovCards').textContent = '23';
    el('ovScore').textContent = '4820';
    updateBestText(); renderHand(null); syncHUD();
    showScreen(overEl); overEl.style.opacity = '1';
    return;
  }

  if(scene==='boss'){
    G.wave = 10; G.score = 3910; G.captured = 31;
    const b = mk('boss',0.63,0.68,'walk',0.46);
    mk('wraith',0.16,0.80); mk('scarab',0.87,0.62);
    if(L.wide){ mk('scarab',0.30,0.40); mk('scorp',0.42,0.24); mk('wraith',0.78,0.34); }
    G.hand = [card('knight'),card('wraith'),card('boss')];
    ally('knight',0.30,4,14);
    burst(b.x, b.y-52, 16, {col:'#F2B441', sp1:150, life:1.4, g:60});
    G.bolts.push({x:W*0.50,y:L.groundY-96,vx:40,vy:-340,dmg:20,life:1.4,tgt:b,
      trail:[{x:W*0.47,y:L.groundY-64},{x:W*0.50,y:L.groundY-96}]});
    floatText(b.x, b.y-96, 'x4', '#F2B441', 13);
    renderHand(null); syncHUD();
    keepBanner(t('wave')+' 10', t('boss'));
    return;
  }

  if(scene==='rare'){
    G.wave = 5; G.score = 1640; G.captured = 12;
    const st = mk('knight',0.73,0.94,'stag');
    mk('scarab',0.14,0.68); mk('wraith',0.86,0.44);
    G.hand = [card('scorp'),card('wraith'),card('knight')];
    burst(st.x, st.y-34, 18, {col:'#4FD1C5', sp1:160, life:1.6, g:60});
    burst(st.x, st.y-34, 12, {col:'#FFE3A8', sp1:120, life:1.6, g:80});
    renderHand(null); syncHUD();
    return;
  }

  G.wave = 6; G.score = 1240; G.captured = 17; G.combo = 4; G.comboT = 2.4; G.comboPop = 0.7;
  G.hand = [card('knight'),card('scarab'),card('wraith'),card('boss')];
  G.hand[0].lv = 3; G.hand[2].lv = 2;
  const stag = mk('knight',0.21,0.99,'stag');
  mk('scarab',0.10,0.74);
  mk('scorp',0.90,0.58);
  mk('wraith',0.72,0.36);
  ally('scorp',0.40,4,12);
  ally('wraith',0.62,30,11);
  if(L.wide){                       // wide screens: fill the arena so the field never looks empty
    mk('scarab',0.32,0.44); mk('scorp',0.41,0.26); mk('wraith',0.57,0.58);
    mk('knight',0.68,0.80); mk('scarab',0.80,0.24);
  }
  burst(stag.x, stag.y-30, 18, {col:'#4FD1C5', sp1:160, life:1.6, g:60});
  burst(stag.x, stag.y-30, 12, {col:'#FFE3A8', sp1:120, life:1.6, g:80});
  G.bolts.push({x:W*0.52,y:L.groundY-70,vx:60,vy:-420,dmg:15,life:1.4,tgt:stag,
    trail:[{x:W*0.50,y:L.groundY-40},{x:W*0.52,y:L.groundY-70}]});
  renderHand(null); syncHUD();
  keepBanner(t('wave')+' 6','');

})();

})();
