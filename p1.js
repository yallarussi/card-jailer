(function(){
'use strict';
/* ============================================================
   CARD JAILER / سجّان الكروت  —  single file, zero assets
   ============================================================ */

const I18N = {
  ar: {
    title:'سجّان الكروت', sub:'CARD JAILER',
    r1:'دوس على العدو يرمي عليه سهم نور',
    r2:'لما يتشقّق، دوس عليه بسرعة تسجنه في كارت',
    r3:'دوس على الكارت ينزل يقاتل معاك',
    start:'ابدأ', again:'تاني', wave:'الموجة', score:'نقاط', cards:'كروت',
    overTitle:'خلصت', best:'أعلى نتيجة',
    tipCast:'دوس على أي عدو · اسحب تتحرك', tipJail:'دوس على المتشقّق قبل ما يتهد',
    tipSummon:'دوس على كارت في إيدك ينزل يحارب',
    boss:'زعيم', jailed:'مسجون', crumbled:'هرب', left:'باقي',
    rewardAd:'شوف إعلان · كارت نادر', rewardGot:'الكارت النادر جاهز للمرة الجاية', combo:'كومبو', daily:'تحدي اليوم', dailyBest:'أفضل تحدي', shards:'شظايا', shardsHint:'اجمع شظايا من اللعب تفتح كروت', free:'مجانا',
  },
  en: {
    title:'CARD JAILER', sub:'',
    r1:'Tap an enemy to fire a bolt of light',
    r2:'When it cracks, tap it fast to jail it in a card',
    r3:'Tap a card to summon it and fight beside you',
    start:'START', again:'AGAIN', wave:'WAVE', score:'SCORE', cards:'CARDS',
    overTitle:'OVERRUN', best:'BEST',
    tipCast:'Tap an enemy · drag to move', tipJail:'Tap a cracked one before it crumbles',
    tipSummon:'Tap a card to summon it',
    boss:'BOSS', jailed:'JAILED', crumbled:'ESCAPED', left:'LEFT',
    rewardAd:'WATCH AD · RARE CARD', rewardGot:'RARE CARD READY NEXT RUN', combo:'COMBO', daily:'DAILY CHALLENGE', dailyBest:'DAILY BEST', shards:'SHARDS', shardsHint:'Collect shards while you play to unlock cards', free:'FREE',
  }
};
const store = {
  get(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } },
  set(k,v){ try{ localStorage.setItem(k,v); }catch(e){} }
};
let LANG = store.get('cj.lang') || 'en';   // English is the default; Arabic is a user choice
const t = (k) => (I18N[LANG] && I18N[LANG][k] !== undefined) ? I18N[LANG][k] : (I18N.en[k] || k);

const clamp=(v,a,b)=>v<a?a:(v>b?b:v);
const lerp=(a,b,k)=>a+(b-a)*k;
const TAU=Math.PI*2;
const rr=(a,b)=>a+Math.random()*(b-a);
const pick=(arr)=>arr[(Math.random()*arr.length)|0];

const P = {
  turq:'#4FD1C5', turqD:'#1B6E67', gold:'#F2B441', ember:'#FF8A3D',
  blood:'#B33A22', cream:'#F6E7C9'
};

/* ---------- canvas ---------- */
const cv = document.getElementById('cv');
const ctx = cv.getContext('2d', {alpha:false, desynchronized:true});
let W=360, H=640, DPR=1;
const L = {top:64, arenaTop:64, arenaBot:560, groundY:500, handTop:560, horizon:300, scale:1};

function resize(){
  DPR = Math.min(2, window.devicePixelRatio || 1);
  W = cv.clientWidth || window.innerWidth;
  H = cv.clientHeight || window.innerHeight;
  cv.width = Math.max(1, Math.round(W*DPR));
  cv.height = Math.max(1, Math.round(H*DPR));
  ctx.setTransform(DPR,0,0,DPR,0,0);
  layout(); buildBG();
}
function layout(){
  const wide = W > H*1.05;              // landscape / desktop: same layout, wider arena
  L.wide = wide;
  const handH = clamp(H*(wide?0.175:0.148), 76, wide?136:114);
  L.top = clamp(H*(wide?0.085:0.10), 52, 76);
  L.arenaTop = L.top;
  L.handTop = H - handH - 4;
  L.arenaBot = L.handTop;
  L.groundY = L.arenaBot - clamp(H*(wide?0.062:0.05), 24, 48);
  L.horizon = L.arenaTop + (L.groundY - L.arenaTop)*(wide?0.30:0.40);
  L.scale = clamp(Math.min(W*0.95, H*0.70)/340, 0.92, 1.55);
  const cw = Math.round(clamp(Math.min((W-46)/6.5, (handH-6)/1.42), 44, 96));
  document.documentElement.style.setProperty('--cw', cw+'px');
  document.documentElement.style.setProperty('--ch', Math.round(cw*1.42)+'px');
}

/* ---------- glow sprite cache ---------- */
const glows = {};
function glow(color, size){
  const key = color+'|'+size;
  if(glows[key]) return glows[key];
  const c = document.createElement('canvas');
  c.width = c.height = size*2;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(size,size,0,size,size,size);
  gr.addColorStop(0, color);
  gr.addColorStop(0.35, color.replace('rgb','rgba').replace(')',',0.55)'));
  gr.addColorStop(0.7, color.replace('rgb','rgba').replace(')',',0.14)'));
  gr.addColorStop(1,'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(0,0,size*2,size*2);
  glows[key]=c; return c;
}
function blob(x,y,r,color,alpha){
  ctx.globalAlpha = alpha===undefined?1:alpha;
  ctx.drawImage(glow(color,64), x-r, y-r, r*2, r*2);
  ctx.globalAlpha = 1;
}

/* ---------- background (pre-rendered once) ---------- */
let bgCanvas = null;
let seed = 4242;
function sr(){ seed = (seed*16807)%2147483647; return seed/2147483647; }

function buildBG(){
  const c = document.createElement('canvas');
  c.width = Math.max(1,Math.round(W*DPR)); c.height = Math.max(1,Math.round(H*DPR));
  const g = c.getContext('2d');
  g.setTransform(DPR,0,0,DPR,0,0);
  seed = 4242;
  const hz = L.horizon;
  const sunX = W*0.70, sunY = hz - Math.max(26, H*0.055), sunR = Math.max(26, Math.min(W*0.115, H*0.075));

  // ---- sky
  const sky = g.createLinearGradient(0,0,0,hz+6);
  sky.addColorStop(0,'#180D22'); sky.addColorStop(0.22,'#3E1D2C');
  sky.addColorStop(0.46,'#7C3527'); sky.addColorStop(0.68,'#C4653A');
  sky.addColorStop(0.86,'#E89A55'); sky.addColorStop(1,'#F8C98A');
  g.fillStyle = sky; g.fillRect(0,0,W,hz+8);

  // ---- stars in the upper dusk band
  for(let i=0;i<54;i++){
    const sy = sr()*hz*0.46, sx = sr()*W;
    const fade = 1 - sy/(hz*0.46);
    const a = 0.05 + sr()*0.40*fade;
    const r = sr()>0.86 ? 1.7 : 0.95;
    g.fillStyle = 'rgba(255,238,214,'+a.toFixed(3)+')';
    g.beginPath(); g.arc(sx,sy,r,0,TAU); g.fill();
  }

  // ---- sun
  const halo = g.createRadialGradient(sunX,sunY,0,sunX,sunY,sunR*5.4);
  halo.addColorStop(0,'rgba(255,232,180,0.55)'); halo.addColorStop(0.18,'rgba(255,196,124,0.30)');
  halo.addColorStop(0.45,'rgba(255,160,90,0.11)'); halo.addColorStop(1,'rgba(255,150,80,0)');
  g.fillStyle = halo; g.fillRect(0,0,W,hz+8);
  g.fillStyle = '#FFE9B4'; g.beginPath(); g.arc(sunX,sunY,sunR,0,TAU); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.45)'; g.beginPath(); g.arc(sunX-sunR*0.10,sunY-sunR*0.12,sunR*0.7,0,TAU); g.fill();

  // ---- haze bands
  for(let i=0;i<6;i++){
    const y = hz - 4 - i*(hz*0.10);
    g.fillStyle = 'rgba(255,205,155,'+(0.045 - i*0.006)+')';
    g.fillRect(0,y,W,hz*0.10);
  }
  const hl = g.createLinearGradient(0,hz-14,0,hz+10);
  hl.addColorStop(0,'rgba(255,214,160,0)'); hl.addColorStop(0.6,'rgba(255,222,170,0.35)'); hl.addColorStop(1,'rgba(255,214,160,0)');
  g.fillStyle = hl; g.fillRect(0,hz-14,W,24);

  // ---- dust veils drifting across the sky
  for(let i=0;i<5;i++){
    const vy = hz*(0.34+i*0.13), vh = Math.max(10, hz*0.10);
    const vg = g.createLinearGradient(0,vy-vh,0,vy+vh);
    vg.addColorStop(0,'rgba(255,186,138,0)');
    vg.addColorStop(0.5,'rgba(255,182,132,'+(0.055+i*0.008).toFixed(3)+')');
    vg.addColorStop(1,'rgba(255,186,138,0)');
    g.fillStyle = vg; g.fillRect(0,vy-vh,W,vh*2);
  }

  // ---- far mountains
  g.beginPath(); g.moveTo(0,hz+2);
  for(let x=0;x<=W;x+=10){
    const y = hz - 8 - Math.abs(Math.sin(x/W*Math.PI*1.7+1.2))*16 - Math.sin(x/W*Math.PI*4.1)*5;
    g.lineTo(x,y);
  }
  g.lineTo(W,hz+8); g.lineTo(0,hz+8); g.closePath();
  g.fillStyle='rgba(214,140,96,0.40)'; g.fill();

  // ---- mid dunes
  const dune=(baseY,amp,freq,phase,col)=>{
    g.beginPath(); g.moveTo(0,hz+40);
    for(let x=0;x<=W;x+=6){
      const y = baseY + Math.sin((x/W)*Math.PI*freq+phase)*amp + Math.sin((x/W)*Math.PI*freq*2.3+phase*1.7)*amp*0.3;
      g.lineTo(x,y);
    }
    g.lineTo(W,H); g.lineTo(0,H); g.closePath(); g.fillStyle=col; g.fill();
  };
  dune(hz-6, 9, 1.5, 0.4, 'rgba(190,110,68,0.60)');
  dune(hz+3, 11, 2.2, 2.1, 'rgba(166,90,54,0.80)');

  // ---- skyline unit: sized off H, positioned off W, so wide screens never stretch it
  const U = clamp(H*0.055, 16, 46);

  // ---- far city (hazy, sits behind the near ruins)
  g.save();
  g.translate(0,hz+3);
  g.fillStyle = 'rgba(150,84,58,0.46)';
  const farN = Math.max(16, Math.round(W/(U*1.1)));
  for(let i=0;i<farN;i++){
    const fx = (i/farN)*W*1.04 - W*0.02 + sr()*4;
    const fw = U*(0.16+sr()*0.34), fh = U*(0.30+sr()*0.85);
    g.fillRect(fx,-fh,fw,fh+6);
    if(sr()>0.74){ g.beginPath(); g.arc(fx+fw/2,-fh,fw*0.44,Math.PI,TAU); g.fill(); }
    if(sr()>0.88){ g.fillRect(fx+fw*0.4,-fh-U*0.26,Math.max(1.6,fw*0.16),U*0.28); }
  }
  g.restore();

  // ---- near ruins silhouette
  g.save();
  g.translate(0,hz+5);
  g.fillStyle = '#5E321C';
  g.fillRect(-4,-4,W*0.44,7);
  g.fillRect(W*0.70,-4,W*0.37,7);
  const tower=(x,w,h)=>{
    g.fillRect(x,-h,w,h+7);
    for(let i=0;i<3;i++) g.fillRect(x-2+i*w/3, -h-U*0.14, w/6, U*0.16);
  };
  tower(W*0.02, U*0.80, U*1.30); tower(W*0.13, U*0.58, U*0.85);
  tower(W*0.23, U*0.46, U*1.10);
  tower(W*0.79, U*0.70, U*1.05); tower(W*0.89, U*0.52, U*0.65);
  tower(W*0.945, U*0.40, U*0.85);
  // big dome + drum
  g.beginPath(); g.arc(W*0.35, -U*0.46, U*0.52, Math.PI, TAU); g.fill();
  g.fillRect(W*0.35-U*0.52, -U*0.46, U*1.04, U*0.62);
  g.fillRect(W*0.35-U*0.62, -U*0.10, U*1.24, U*0.22);
  // aqueduct
  g.fillRect(W*0.44,-U*0.72,W*0.31,U*0.10);
  for(let i=0;i<5;i++){
    const ax = W*0.45 + i*W*0.058;
    g.fillRect(ax, -U*0.72, U*0.30, U*0.88);
    g.fillRect(ax-U*0.11, -U*0.82, U*0.52, U*0.13);
  }
  // tall spire
  g.beginPath(); g.moveTo(W*0.725,4); g.lineTo(W*0.738,-U*1.18); g.lineTo(W*0.751,4); g.closePath(); g.fill();
  g.strokeStyle='#5A2E1A'; g.lineWidth=Math.max(2, U*0.058); g.lineCap='round';
  const px=W*0.665, ph2=U*0.70;
  g.beginPath(); g.moveTo(px,5); g.quadraticCurveTo(px+U*0.10,-ph2*0.55,px+U*0.05,-ph2); g.stroke();
  for(let i=0;i<6;i++){
    const a=-Math.PI/2 + (i-2.5)*0.5;
    g.beginPath(); g.moveTo(px+U*0.05,-ph2);
    g.quadraticCurveTo(px+U*0.05+Math.cos(a)*U*0.24, -ph2+Math.sin(a)*U*0.24,
                       px+U*0.05+Math.cos(a)*U*0.42, -ph2+Math.sin(a)*U*0.42);
    g.stroke();
  }
  g.restore();

  // ---- sand
  const gnd = g.createLinearGradient(0,hz,0,H);
  gnd.addColorStop(0,'#DFA972'); gnd.addColorStop(0.22,'#CE9159');
  gnd.addColorStop(0.55,'#B67847'); gnd.addColorStop(0.82,'#93582F'); gnd.addColorStop(1,'#6E3F22');
  g.fillStyle = gnd; g.fillRect(0,hz,W,H-hz);

  const streak = g.createLinearGradient(0,hz,0,H);
  streak.addColorStop(0,'rgba(255,224,175,0.13)'); streak.addColorStop(0.55,'rgba(255,196,130,0.04)'); streak.addColorStop(1,'rgba(255,190,120,0)');
  g.fillStyle = streak;
  g.beginPath(); g.moveTo(sunX-W*0.10,hz); g.lineTo(sunX+W*0.10,hz);
  g.lineTo(sunX+W*0.34,H); g.lineTo(sunX-W*0.30,H); g.closePath(); g.fill();

  for(let i=0;i<4;i++){
    const y = hz + (H-hz)*(0.16+i*0.20);
    g.beginPath(); g.moveTo(0,y);
    for(let x=0;x<=W;x+=10){
      g.lineTo(x, y + Math.sin(x/W*Math.PI*(1.4+i*0.4)+i*2.2)*(4+i*3));
    }
    g.strokeStyle='rgba(120,64,34,'+(0.10+i*0.04)+')'; g.lineWidth=1.5+i; g.stroke();
  }

  for(let i=0;i<30;i++){
    const y = hz + sr()*(H-hz);
    const len = 24 + sr()*W*0.55;
    const x = sr()*W;
    g.strokeStyle = 'rgba(96,48,26,'+(0.03+sr()*0.05)+')';
    g.lineWidth = 1 + sr()*3;
    g.beginPath(); g.moveTo(x,y); g.lineTo(x+len, y+len*0.11); g.stroke();
  }
  for(let i=0;i<520;i++){
    const y = hz + sr()*(H-hz);
    const a = 0.02+sr()*0.07;
    g.fillStyle = sr()>0.5 ? 'rgba(255,235,205,'+a+')' : 'rgba(80,38,18,'+a+')';
    g.fillRect(sr()*W, y, 1+sr()*2, 1+sr()*1.5);
  }
  for(let i=0;i<14;i++){
    const x = sr()*W, y = hz + (H-hz)*(0.2+sr()*0.75);
    const r = 1.4+sr()*3.6;
    g.fillStyle='rgba(84,44,24,0.28)';
    g.beginPath(); g.ellipse(x,y,r*1.7,r*0.55,0,0,TAU); g.fill();
  }

  // ---- mid-ground props so the sand is not bare
  const py = hz + (H-hz)*0.30;
  const prop = function(px2, ph, pw, kind){
    g.fillStyle='rgba(74,34,16,0.15)';
    g.beginPath(); g.ellipse(px2-pw*0.55, py+2, pw*1.6, pw*0.44, 0, 0, TAU); g.fill();
    if(kind==='pillar'){
      g.fillStyle='rgba(96,50,26,0.26)';
      g.fillRect(px2, py-ph, pw, ph);
      g.fillRect(px2-pw*0.16, py-ph-pw*0.34, pw*1.32, pw*0.34);
      g.fillStyle='rgba(150,90,52,0.20)';
      g.fillRect(px2, py-ph, pw*0.34, ph);
    } else {
      g.fillStyle='rgba(88,44,22,0.24)';
      g.beginPath(); g.ellipse(px2, py-pw*0.18, pw, pw*0.52, 0, 0, TAU); g.fill();
      g.fillStyle='rgba(150,90,52,0.18)';
      g.beginPath(); g.ellipse(px2-pw*0.2, py-pw*0.36, pw*0.5, pw*0.26, 0, 0, TAU); g.fill();
    }
  };
  prop(W*0.07, U*1.55, U*0.28, 'pillar');
  prop(W*0.94, U*1.15, U*0.25, 'pillar');
  prop(W*0.40, U*0.26, U*0.26, 'rock');
  prop(W*0.60, U*0.21, U*0.21, 'rock');
  prop(W*0.84, U*0.18, U*0.18, 'rock');
  for(let i=0;i<6;i++){
    const sx2 = W*(0.12+i*0.15) + sr()*10, sh2 = 7+sr()*7;
    g.strokeStyle='rgba(88,44,22,0.24)'; g.lineWidth=1.2; g.lineCap='round';
    for(let k=0;k<4;k++){
      const a2 = -Math.PI/2 + (k-1.5)*0.42;
      g.beginPath(); g.moveTo(sx2, py);
      g.lineTo(sx2+Math.cos(a2)*sh2, py+Math.sin(a2)*sh2);
      g.stroke();
    }
  }

  const bd = g.createLinearGradient(0,H*0.72,0,H);
  bd.addColorStop(0,'rgba(50,22,10,0)'); bd.addColorStop(1,'rgba(40,16,8,0.55)');
  g.fillStyle=bd; g.fillRect(0,H*0.72,W,H*0.28);

  const vig = g.createRadialGradient(W*0.5,H*0.46,Math.min(W,H)*0.30,W*0.5,H*0.5,Math.max(W,H)*0.80);
  vig.addColorStop(0,'rgba(0,0,0,0)'); vig.addColorStop(1,'rgba(28,10,14,0.55)');
  g.fillStyle = vig; g.fillRect(0,0,W,H);

  bgCanvas = c;
}
