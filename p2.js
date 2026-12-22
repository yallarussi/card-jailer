
/* ============================================================
   ART — everything drawn with paths, nothing loaded
   local space: feet at (0,0), +y down, +x = facing right
   ============================================================ */
const OUT = 'rgba(52,22,10,0.62)';

function gShadow(c,x,y,rx,a){
  c.save(); c.translate(x,y); c.transform(1,0,-0.72,0.26,0,0);
  c.fillStyle='rgba(74,34,14,'+(a||0.34)+')';
  c.beginPath(); c.arc(0,0,rx,0,TAU); c.fill(); c.restore();
}
function limb(c,x1,y1,x2,y2,w,col){
  c.strokeStyle=col; c.lineWidth=w; c.lineCap='round';
  c.beginPath(); c.moveTo(x1,y1); c.lineTo(x2,y2); c.stroke();
}
function eyes(c,x,y,dx,col,r){
  c.fillStyle=col;
  c.beginPath(); c.arc(x-dx,y,r,0,TAU); c.fill();
  c.beginPath(); c.arc(x+dx,y,r,0,TAU); c.fill();
}
function outline(c,w,col){ c.strokeStyle=col||OUT; c.lineWidth=w||1.6; c.stroke(); }

/* ---------------- the player: sand scribe ---------------- */
function drawScribe(c,x,y,s,tm,o){
  o=o||{};
  c.save(); c.translate(x,y); c.scale(s,s);
  const bob = Math.sin(tm*2.2)*1.3;
  const sway = Math.sin(tm*1.5)*2.0;
  const rec = o.recoil||0;
  c.translate(0,bob);

  // long shadow
  c.save(); c.transform(1,0,-1.05,0.30,0,0);
  c.fillStyle='rgba(64,28,12,0.36)';
  c.beginPath(); c.ellipse(-10,0,23,8,0,0,TAU); c.fill(); c.restore();

  // soft aura so he reads against the sand
  c.save(); c.globalAlpha=0.5;
  c.drawImage(glow('rgb(255,214,150)',64), -34,-92,68,110);
  c.restore();

  // back scarf
  c.fillStyle='#2C9E94';
  c.beginPath(); c.moveTo(-6,-64);
  c.quadraticCurveTo(-26,-58+sway*2,-30,-40+sway*2);
  c.quadraticCurveTo(-20,-46,-6,-56); c.closePath(); c.fill();

  // robe
  const rg = c.createLinearGradient(-18,-60,18,0);
  rg.addColorStop(0,'#FFF8E4'); rg.addColorStop(0.5,'#F0DCB4'); rg.addColorStop(1,'#C9A472');
  c.beginPath();
  c.moveTo(-13,-60); c.lineTo(13,-60);
  c.bezierCurveTo(18,-40, 18,-18, 23+sway, 1);
  c.quadraticCurveTo(0, 5, -23+sway*0.8, 1);
  c.bezierCurveTo(-18,-18, -17,-40, -13,-60);
  c.closePath(); c.fillStyle=rg; c.fill(); outline(c,1.8);
  // shadow side
  c.save(); c.globalAlpha=0.30; c.fillStyle='#8A5A30';
  c.beginPath(); c.moveTo(7,-58); c.bezierCurveTo(13,-36,15,-16,22+sway,1);
  c.quadraticCurveTo(13,3,9+sway,1); c.bezierCurveTo(8,-18,6,-38,5,-58);
  c.closePath(); c.fill(); c.restore();
  // hem trim
  c.strokeStyle=P.turq; c.lineWidth=2.4;
  c.beginPath(); c.moveTo(-23+sway*0.8,0); c.quadraticCurveTo(0,4,23+sway,0); c.stroke();

  // sash
  c.fillStyle=P.turq;
  c.beginPath(); c.moveTo(-14,-40); c.lineTo(14,-37); c.lineTo(14,-30); c.lineTo(-14,-33); c.closePath();
  c.fill(); outline(c,1.2,'rgba(20,70,66,0.5)');
  c.fillStyle='#2C9E94';
  c.beginPath(); c.moveTo(7,-33); c.bezierCurveTo(12,-24,9,-14,15,-7+sway); c.lineTo(7,-8+sway);
  c.bezierCurveTo(3,-18,5,-25,3,-33); c.closePath(); c.fill();

  // shoulder mantle
  c.fillStyle='#FFF8E4';
  c.beginPath(); c.moveTo(-14,-60); c.quadraticCurveTo(0,-67,14,-60);
  c.quadraticCurveTo(6,-54,0,-53); c.quadraticCurveTo(-6,-54,-14,-60); c.fill(); outline(c,1.4);

  // casting arm with a fan of cards
  const armA = -0.55 + rec*0.85;
  c.save(); c.translate(10,-53); c.rotate(armA);
  limb(c,0,0,14,5,5.5,'#F0DCB4');
  c.strokeStyle=OUT; c.lineWidth=1.2; c.beginPath(); c.moveTo(0,0); c.lineTo(14,5); c.stroke();
  c.fillStyle='#F8EED6'; c.strokeStyle='#B08B4F'; c.lineWidth=1;
  for(let i=0;i<3;i++){
    c.save(); c.translate(15,5); c.rotate(-0.4+i*0.32);
    c.beginPath(); c.rect(0,-8,6,10.5); c.fill(); c.stroke(); c.restore();
  }
  c.restore();

  // head
  c.fillStyle='#D9B98A';
  c.beginPath(); c.arc(0,-68,7.4,0,TAU); c.fill();
  // face shadow
  c.fillStyle='rgba(46,20,8,0.62)';
  c.beginPath(); c.arc(0,-67.5,6.4,0.1,Math.PI-0.1); c.fill();
  // eyes
  c.save(); c.globalAlpha=0.95; c.fillStyle='#FFD98A';
  c.beginPath(); c.arc(-2.7,-69,1.5,0,TAU); c.fill();
  c.beginPath(); c.arc(2.7,-69,1.5,0,TAU); c.fill(); c.restore();

  // hat
  const brim = c.createLinearGradient(0,-80,0,-70);
  brim.addColorStop(0,'#F7DFAC'); brim.addColorStop(1,'#C08F52');
  c.fillStyle=brim;
  c.beginPath(); c.ellipse(0,-74,23,5.2,0,0,TAU); c.fill(); outline(c,1.6);
  c.fillStyle='#B07E46';
  c.beginPath(); c.ellipse(0,-73.4,23,3.8,0,Math.PI,TAU); c.fill();
  c.fillStyle='#EFD39B';
  c.beginPath(); c.moveTo(-8.5,-74); c.lineTo(-7,-86); c.lineTo(7,-86); c.lineTo(8.5,-74);
  c.closePath(); c.fill(); outline(c,1.4);
  c.fillStyle=P.turq; c.fillRect(-8.6,-78,17.2,3);
  c.fillStyle='#F2B441'; c.beginPath(); c.arc(0,-77.5,1.8,0,TAU); c.fill();

  c.restore();
}

/* ---------------- shared bits ---------------- */
function leg2(c,x0,y0,kx,ky,fx,fy,w,col){
  c.strokeStyle=col; c.lineWidth=w; c.lineCap='round'; c.lineJoin='round';
  c.beginPath(); c.moveTo(x0,y0); c.lineTo(kx,ky); c.lineTo(fx,fy); c.stroke();
}
function rim(c,x,y,r,a0,a1,col,w){
  c.strokeStyle=col; c.lineWidth=w||2; c.lineCap='round';
  c.beginPath(); c.arc(x,y,r,a0,a1); c.stroke();
}

/* ---------------- scarab ---------------- */
function drawScarab(c,tm,o){
  const st=tm*7, ally=!!o.ally;
  const col=ally?'#2E9A90':'#D2603A';
  const dark=ally?'#0B3B36':'#3E1507';
  const lite=ally?'#9AF0E6':'#FFA96B';
  for(let i=0;i<3;i++){
    const ph=Math.sin(st+i*1.2)*3;
    leg2(c,-9+i*4,-24,-17+i*4,-17+ph,-19+i*4,-1+ph*0.4,3,dark);
    leg2(c, 9-i*4,-24, 17-i*4,-17-ph, 19-i*4,-1-ph*0.4,3,dark);
  }
  const g=c.createLinearGradient(-8,-38,10,-8);
  g.addColorStop(0,lite); g.addColorStop(0.5,col); g.addColorStop(1,dark);
  c.fillStyle=g;
  c.beginPath(); c.ellipse(0,-26,16,15,0,0,TAU); c.fill(); outline(c,2.2);
  c.strokeStyle='rgba(35,12,4,0.55)'; c.lineWidth=1.6;
  c.beginPath(); c.moveTo(0,-40.5); c.lineTo(0,-11.5); c.stroke();
  c.beginPath(); c.ellipse(-7.5,-26,6.5,10,0,0,TAU); c.stroke();
  c.beginPath(); c.ellipse(7.5,-26,6.5,10,0,0,TAU); c.stroke();
  rim(c,0,-26,15,-2.5,-0.5,'rgba(255,232,190,0.7)',2.6);
  c.fillStyle=dark;
  c.beginPath(); c.ellipse(0,-42,9,7,0,0,TAU); c.fill(); outline(c,1.6);
  c.fillStyle=lite;
  c.beginPath(); c.moveTo(-4,-47); c.lineTo(0,-58); c.lineTo(4,-47); c.closePath(); c.fill(); outline(c,1.2);
  eyes(c,0,-42,3.6,ally?'#CFFCF7':'#FFD98A',1.9);
}

/* ---------------- scorpion ---------------- */
function drawScorp(c,tm,o){
  const ally=!!o.ally;
  const col=ally?'#2E9A90':'#C4502B';
  const dark=ally?'#0A3A35':'#380F04';
  const lite=ally?'#9AF0E6':'#F5915E';
  const st=tm*6;
  for(let i=0;i<4;i++){
    const ph=Math.sin(st+i)*3;
    leg2(c,-7+i*3.4,-22,-15+i*4,-14+ph,-17+i*4,-1,2.8,dark);
    leg2(c, 7-i*3.4,-22, 15-i*4,-14-ph, 17-i*4,-1,2.8,dark);
  }
  c.lineCap='round';
  c.strokeStyle=dark; c.lineWidth=8;
  c.beginPath(); c.moveTo(-10,-28); c.quadraticCurveTo(-30,-36,-29,-53); c.stroke();
  c.beginPath(); c.moveTo(-29,-53); c.quadraticCurveTo(-25,-66,-11,-62); c.stroke();
  c.strokeStyle=col; c.lineWidth=5.4;
  c.beginPath(); c.moveTo(-10,-28); c.quadraticCurveTo(-30,-36,-29,-53); c.stroke();
  c.beginPath(); c.moveTo(-29,-53); c.quadraticCurveTo(-25,-66,-11,-62); c.stroke();
  c.fillStyle=lite;
  c.beginPath(); c.moveTo(-12,-63); c.lineTo(0,-60); c.lineTo(-11,-56); c.closePath(); c.fill(); outline(c,1.2);
  const g=c.createLinearGradient(-6,-40,12,-14);
  g.addColorStop(0,lite); g.addColorStop(0.5,col); g.addColorStop(1,dark);
  c.fillStyle=g;
  c.beginPath(); c.ellipse(0,-26,15,12.5,0,0,TAU); c.fill(); outline(c,2.2);
  rim(c,0,-26,14,-2.4,-0.6,'rgba(255,232,190,0.6)',2.4);
  c.fillStyle=dark;
  c.beginPath(); c.ellipse(4,-36,8,6.5,0,0,TAU); c.fill(); outline(c,1.3);
  const claw=(sx,sy,ax,ay)=>{
    c.strokeStyle=dark; c.lineWidth=5;
    c.beginPath(); c.moveTo(sx,sy); c.lineTo(ax,ay); c.stroke();
    c.fillStyle=col;
    c.beginPath(); c.ellipse(ax+3,ay-2,7,4.4,-0.5,0,TAU); c.fill(); outline(c,1.4);
    c.strokeStyle=dark; c.lineWidth=2.4;
    c.beginPath(); c.moveTo(ax+1,ay-4); c.lineTo(ax+8,ay-8); c.stroke();
  };
  claw(10,-31,19,-38);
  claw(10,-21,19,-13);
  eyes(c,5,-37,2.8,ally?'#CFFCF7':'#FFD98A',1.5);
}

/* ---------------- wraith ---------------- */
function drawWraith(c,tm,o){
  const ally=!!o.ally;
  const fl=Math.sin(tm*2.4)*2.8;
  const glowC=ally?'rgba(150,240,230,0.85)':'rgba(120,215,205,0.75)';
  c.save(); c.translate(0,fl);
  const g=c.createLinearGradient(0,-56,0,4);
  g.addColorStop(0,'rgba(24,86,80,0.95)');
  g.addColorStop(0.55,'rgba(28,96,90,0.80)');
  g.addColorStop(1,'rgba(26,90,84,0)');
  c.fillStyle=g;
  c.beginPath();
  c.moveTo(-15,-46);
  c.quadraticCurveTo(-21,-22,-14,2);
  for(let i=0;i<4;i++){
    const x=-14+i*9.3, wob=Math.sin(tm*4+i)*4;
    c.quadraticCurveTo(x+4.6, 7+wob, x+9.3, 0);
  }
  c.quadraticCurveTo(21,-22,15,-46);
  c.closePath(); c.fill();
  c.strokeStyle=glowC; c.lineWidth=1.4;
  for(let i=0;i<3;i++){
    const x=-9+i*9, wob=Math.sin(tm*4+i*1.3)*4;
    c.beginPath(); c.moveTo(x,-30); c.quadraticCurveTo(x-2,-12,x+1,2+wob); c.stroke();
  }
  c.fillStyle='#0E3B37';
  c.beginPath();
  c.moveTo(0,-72); c.quadraticCurveTo(-18,-60,-16,-44);
  c.quadraticCurveTo(0,-36,16,-44); c.quadraticCurveTo(18,-60,0,-72);
  c.closePath(); c.fill(); outline(c,1.8);
  c.strokeStyle=glowC; c.lineWidth=1.6;
  c.beginPath(); c.moveTo(0,-71); c.quadraticCurveTo(-17,-60,-15.5,-45); c.stroke();
  c.fillStyle='rgba(2,12,12,0.95)';
  c.beginPath(); c.ellipse(0,-52,9,8,0,0,TAU); c.fill();
  eyes(c,0,-53,3.6,'#B9FFF7',2);
  c.strokeStyle=glowC; c.lineWidth=2.6; c.lineCap='round';
  const aw=Math.sin(tm*3)*4;
  c.beginPath(); c.moveTo(-14,-40); c.quadraticCurveTo(-26,-36+aw,-30,-22+aw); c.stroke();
  c.beginPath(); c.moveTo(14,-40); c.quadraticCurveTo(26,-36-aw,30,-22-aw); c.stroke();
  c.restore();
}

/* ---------------- dune knight ---------------- */
function drawKnight(c,tm,o){
  const ally=!!o.ally;
  const st=Math.sin(tm*4.6)*2.6;
  const col=ally?'#2E9A90':'#C4702B';
  const dark=ally?'#0A3C37':'#2E1204';
  const lite=ally?'#9AF0E6':'#F4B369';
  const crest=ally?'#BFF7F1':'#E2703A';
  // spear behind, vertical
  c.strokeStyle=dark; c.lineWidth=3.4; c.lineCap='round';
  c.beginPath(); c.moveTo(18,-84); c.lineTo(18,-8); c.stroke();
  c.fillStyle=lite;
  c.beginPath(); c.moveTo(18,-92); c.lineTo(23,-80); c.lineTo(13,-80); c.closePath(); c.fill(); outline(c,1.2);
  // legs
  leg2(c,-8,-32,-11,-17+st,-10,-1,8.5,dark);
  leg2(c, 8,-32, 11,-17-st, 10,-1,8.5,dark);
  c.fillStyle=lite;
  c.beginPath(); c.ellipse(-10,-2,7.5,3.6,0,0,TAU); c.fill();
  c.beginPath(); c.ellipse(10,-2,7.5,3.6,0,0,TAU); c.fill();
  // torso
  const g=c.createLinearGradient(-16,-62,16,-30);
  g.addColorStop(0,lite); g.addColorStop(0.5,col); g.addColorStop(1,dark);
  c.fillStyle=g;
  c.beginPath();
  c.moveTo(-15,-58); c.lineTo(15,-58); c.lineTo(11,-31); c.lineTo(-11,-31);
  c.closePath(); c.fill(); outline(c,2.2);
  c.strokeStyle='rgba(30,10,4,0.5)'; c.lineWidth=1.6;
  c.beginPath(); c.moveTo(-11,-50); c.lineTo(11,-50); c.stroke();
  c.fillStyle='rgba(255,200,120,0.9)';
  c.beginPath(); c.arc(0,-43,3.2,0,TAU); c.fill();
  // pauldrons
  c.fillStyle=lite;
  c.beginPath(); c.moveTo(-15,-58); c.lineTo(-25,-52); c.lineTo(-14,-44); c.closePath(); c.fill(); outline(c,1.6);
  c.beginPath(); c.moveTo(15,-58); c.lineTo(25,-52); c.lineTo(14,-44); c.closePath(); c.fill(); outline(c,1.6);
  // belt
  c.fillStyle=dark; c.fillRect(-12,-34,24,4.5);
  // neck + helmet
  c.fillStyle=dark; c.fillRect(-4.5,-64,9,6);
  c.beginPath(); c.moveTo(-8.5,-63); c.lineTo(8.5,-63); c.lineTo(7,-76); c.lineTo(0,-80); c.lineTo(-7,-76);
  c.closePath(); c.fill(); outline(c,1.8);
  // visor
  c.fillStyle='#FFD98A'; c.fillRect(-6,-72,12,2.8);
  c.fillStyle=dark; c.fillRect(-1,-72,2,2.8);
  // crest fin, swept back
  c.fillStyle=crest;
  c.beginPath(); c.moveTo(-1,-78); c.quadraticCurveTo(-9,-90,-3,-96);
  c.quadraticCurveTo(3,-88,4,-78); c.closePath(); c.fill(); outline(c,1.2);
  // shield, held to the side
  c.save(); c.translate(-19,-46); c.rotate(-0.06);
  c.fillStyle=ally?'#1E6F69':'#7E3D14';
  c.beginPath();
  if(c.roundRect) c.roundRect(-9,-16,18,32,4); else c.rect(-9,-16,18,32);
  c.fill(); outline(c,1.9,lite);
  c.fillStyle=lite; c.beginPath(); c.arc(0,-2,4.2,0,TAU); c.fill();
  c.strokeStyle='rgba(30,10,4,0.35)'; c.lineWidth=1.1;
  c.beginPath(); c.moveTo(-9,-9); c.lineTo(9,-9); c.stroke();
  c.beginPath(); c.moveTo(-9,5); c.lineTo(9,5); c.stroke();
  c.restore();
  // gripping arm
  leg2(c,10,-52,16,-48,18,-40,5,dark);
}

/* ---------------- colossus ---------------- */
function drawBoss(c,tm,o){
  const ally=!!o.ally;
  const st=Math.sin(tm*3)*3.4;
  const col=ally?'#2E9A90':'#A8402A';
  const dark=ally?'#062F2B':'#1E0702';
  const lite=ally?'#9AF0E6':'#E8804A';
  // legs
  leg2(c,-13,-44,-17,-23+st,-15,-1,13,dark);
  leg2(c, 13,-44, 17,-23-st, 15,-1,13,dark);
  c.fillStyle=lite;
  c.beginPath(); c.ellipse(-15,-2,9,4,0,0,TAU); c.fill();
  c.beginPath(); c.ellipse(15,-2,9,4,0,0,TAU); c.fill();
  // torso: armored V
  const g=c.createLinearGradient(-26,-88,26,-40);
  g.addColorStop(0,lite); g.addColorStop(0.5,col); g.addColorStop(1,dark);
  c.fillStyle=g;
  c.beginPath();
  c.moveTo(-22,-84); c.lineTo(22,-84); c.lineTo(15,-42); c.lineTo(0,-36); c.lineTo(-15,-42);
  c.closePath(); c.fill(); outline(c,2.4);
  // chest sigil
  c.strokeStyle='rgba(255,225,175,0.6)'; c.lineWidth=2.2;
  c.beginPath(); c.moveTo(-11,-76); c.lineTo(0,-62); c.lineTo(11,-76); c.stroke();
  c.beginPath(); c.arc(0,-54,8,0,Math.PI); c.stroke();
  c.fillStyle='rgba(255,140,60,0.85)';
  c.beginPath(); c.arc(0,-54,3.2,0,TAU); c.fill();
  // pauldrons with spikes
  c.fillStyle=lite;
  c.beginPath(); c.moveTo(-22,-84); c.lineTo(-36,-92); c.lineTo(-34,-70); c.lineTo(-20,-66); c.closePath();
  c.fill(); outline(c,1.8);
  c.beginPath(); c.moveTo(22,-84); c.lineTo(36,-92); c.lineTo(34,-70); c.lineTo(20,-66); c.closePath();
  c.fill(); outline(c,1.8);
  // arms + fists
  c.strokeStyle=dark; c.lineWidth=9; c.lineCap='round';
  c.beginPath(); c.moveTo(-28,-70); c.lineTo(-30,-52); c.stroke();
  c.beginPath(); c.moveTo(28,-70); c.lineTo(30,-52); c.stroke();
  c.fillStyle=dark;
  c.beginPath(); c.arc(-30,-44+st*0.4,10,0,TAU); c.fill();
  c.beginPath(); c.arc(30,-44-st*0.4,10,0,TAU); c.fill();
  // neck + head
  c.fillStyle=dark; c.fillRect(-6,-92,12,9);
  c.beginPath(); c.ellipse(0,-96,11,10,0,0,TAU); c.fill(); outline(c,1.8);
  // horns
  c.strokeStyle=dark; c.lineWidth=6.5;
  c.beginPath(); c.moveTo(-9,-102); c.quadraticCurveTo(-24,-112,-12,-120); c.stroke();
  c.beginPath(); c.moveTo(9,-102); c.quadraticCurveTo(24,-112,12,-120); c.stroke();
  eyes(c,0,-97,4.4,ally?'#CFFCF7':'#FF8A3D',2.5);
  // jaw
  c.fillStyle=dark;
  c.beginPath(); c.moveTo(-7,-91); c.lineTo(7,-91); c.lineTo(0,-85); c.closePath(); c.fill();
}

/* ---------------- thrower: ranged, keeps its distance ---------------- */
function drawThrower(c,tm,o){
  const ally=!!o.ally, st=Math.sin(tm*3.2);
  const col=ally?'#2E9A90':'#C9772F', dark=ally?'#0A3A35':'#3A1A08', lite=ally?'#9AF0E6':'#FFD08A';
  const g=c.createLinearGradient(0,-62,0,-4);
  g.addColorStop(0,lite); g.addColorStop(0.55,col); g.addColorStop(1,dark);
  c.fillStyle=g;
  c.beginPath(); c.moveTo(-12,-5); c.quadraticCurveTo(-15,-38,-8,-54);
  c.lineTo(8,-54); c.quadraticCurveTo(15,-38,12,-5); c.closePath(); c.fill(); outline(c,2.2);
  c.fillStyle=dark;
  c.beginPath(); c.moveTo(-11,-52); c.quadraticCurveTo(0,-72,11,-52); c.closePath(); c.fill(); outline(c,1.8);
  eyes(c,0,-56,4.2,'#FFB86B',2.2);
  c.strokeStyle=dark; c.lineWidth=4; c.lineCap='round';
  c.beginPath(); c.moveTo(9,-42); c.quadraticCurveTo(19,-48+st*3,21,-58+st*4); c.stroke();
  c.fillStyle=lite; c.beginPath(); c.arc(22,-60+st*4,3.6,0,TAU); c.fill(); outline(c,1.2);
  c.fillStyle='rgba(79,209,197,0.85)'; c.fillRect(-11,-28,22,3.6);
}

/* ---------------- splitter: cracks into two smaller selves ---------------- */
function drawSplitter(c,tm,o){
  const ally=!!o.ally, st=Math.sin(tm*4.5);
  const col=ally?'#2E9A90':'#B85A3A', dark=ally?'#0A3A35':'#3A1206', lite=ally?'#9AF0E6':'#FFB07A';
  for(let i=0;i<3;i++){
    const ph=Math.sin(st+i*1.4)*2.5;
    leg2(c,-8+i*4,-20,-15+i*4,-12+ph,-17+i*4,0+ph*0.4,2.6,dark);
    leg2(c, 8-i*4,-20, 15-i*4,-12-ph, 17-i*4,0-ph*0.4,2.6,dark);
  }
  const g=c.createLinearGradient(-14,-52,14,-10);
  g.addColorStop(0,lite); g.addColorStop(0.5,col); g.addColorStop(1,dark);
  c.fillStyle=g;
  c.beginPath(); c.ellipse(0,-32,17,20+st*0.8,0,0,TAU); c.fill(); outline(c,2.2);
  c.strokeStyle='rgba(255,240,205,0.85)'; c.lineWidth=1.8;
  c.beginPath(); c.moveTo(0,-52); c.lineTo(-5,-36); c.lineTo(4,-30); c.lineTo(-2,-14); c.stroke();
  eyes(c,0,-36,5.5,ally?'#CFFCF7':'#FFD98A',2.4);
}

/* ---------------- healer: keeps the wave alive ---------------- */
function drawHealer(c,tm,o){
  const ally=!!o.ally, bob=Math.sin(tm*2.4)*2;
  const col=ally?'#2E9A90':'#5E7F5A', dark=ally?'#0A3A35':'#22301F', lite=ally?'#9AF0E6':'#B6F0A8';
  const g=c.createLinearGradient(0,-60,0,-4);
  g.addColorStop(0,lite); g.addColorStop(0.55,col); g.addColorStop(1,dark);
  c.fillStyle=g;
  c.beginPath(); c.moveTo(-12,-5); c.quadraticCurveTo(-16,-36,-7,-52);
  c.lineTo(7,-52); c.quadraticCurveTo(16,-36,12,-5); c.closePath(); c.fill(); outline(c,2.2);
  c.fillStyle=dark;
  c.beginPath(); c.moveTo(-10,-50); c.quadraticCurveTo(0,-68,10,-50); c.closePath(); c.fill(); outline(c,1.8);
  eyes(c,0,-54,4,'#CFFCF7',2);
  c.globalAlpha=0.35; c.drawImage(glow('rgb(123,227,160)',64), -14,-92+bob, 28,28); c.globalAlpha=1;
  c.fillStyle=lite; c.beginPath(); c.arc(0,-78+bob,5,0,TAU); c.fill(); outline(c,1.2);
  c.strokeStyle=dark; c.lineWidth=1.6;
  c.beginPath(); c.moveTo(0,-73+bob); c.lineTo(0,-56); c.stroke();
}

/* ---------------- boss: sandcaller (summons) ---------------- */
function drawSummoner(c,tm,o){
  const ally=!!o.ally, st=Math.sin(tm*1.8);
  const col=ally?'#2E9A90':'#8A5AC0', dark=ally?'#0A3A35':'#2A1440', lite=ally?'#9AF0E6':'#D9B6FF';
  const gold=ally?'#4FD1C5':'#F2B441';
  // outer robe
  const g=c.createLinearGradient(-30,-110,30,-4);
  g.addColorStop(0,lite); g.addColorStop(0.45,col); g.addColorStop(1,dark);
  c.fillStyle=g;
  c.beginPath(); c.moveTo(-30,-6); c.quadraticCurveTo(-34,-64,-16,-96);
  c.lineTo(16,-96); c.quadraticCurveTo(34,-64,30,-6); c.closePath(); c.fill(); outline(c,2.8);
  // inner panel
  c.fillStyle=dark; c.globalAlpha=0.55;
  c.beginPath(); c.moveTo(-11,-8); c.lineTo(-6,-92); c.lineTo(6,-92); c.lineTo(11,-8); c.closePath(); c.fill();
  c.globalAlpha=1;
  // belt
  c.fillStyle=gold; c.fillRect(-24,-40,48,7); outline(c,1.4);
  c.fillStyle=gold; c.beginPath(); c.arc(0,-36.5,5,0,TAU); c.fill(); outline(c,1.2);
  // shoulders
  c.fillStyle=dark;
  c.beginPath(); c.ellipse(-18,-88,10,7,-0.3,0,TAU); c.fill(); outline(c,1.8);
  c.beginPath(); c.ellipse(18,-88,10,7,0.3,0,TAU); c.fill(); outline(c,1.8);
  // hood + hidden face
  c.fillStyle=dark;
  c.beginPath(); c.moveTo(-21,-92); c.quadraticCurveTo(0,-134,21,-92); c.closePath(); c.fill(); outline(c,2.4);
  c.fillStyle='#0B0710';
  c.beginPath(); c.ellipse(0,-99,12,11,0,0,TAU); c.fill();
  eyes(c,0,-100,5.6,'#C77BFF',3.2);
  // arms
  c.strokeStyle=dark; c.lineWidth=7; c.lineCap='round';
  c.beginPath(); c.moveTo(-18,-84); c.quadraticCurveTo(-28,-70,-24,-56); c.stroke();
  c.beginPath(); c.moveTo(18,-84); c.quadraticCurveTo(30,-76,32,-64); c.stroke();
  // staff
  c.strokeStyle=dark; c.lineWidth=6;
  c.beginPath(); c.moveTo(33,-2); c.lineTo(36,-104); c.stroke();
  c.strokeStyle=gold; c.lineWidth=3;
  c.beginPath(); c.arc(37,-112+st*2,10,0,TAU); c.stroke();
  c.globalAlpha=0.45; c.drawImage(glow('rgb(199,123,255)',64), 16,-134+st*2, 42,42); c.globalAlpha=1;
  c.fillStyle=lite; c.beginPath(); c.arc(37,-112+st*2,3.4,0,TAU); c.fill();
}

/* ---------------- boss: charger (line charge) ---------------- */
function drawCharger(c,tm,o){
  const ally=!!o.ally, st=Math.sin(tm*3.4);
  const col=ally?'#2E9A90':'#A8432A', dark=ally?'#0A3A35':'#341006', lite=ally?'#9AF0E6':'#FF9E6B';
  const steel=ally?'#BFF6EF':'#F0C08A';
  // heavy legs
  c.strokeStyle=dark; c.lineWidth=11; c.lineCap='round';
  c.beginPath(); c.moveTo(-14,-24); c.lineTo(-19+st*2,0); c.stroke();
  c.beginPath(); c.moveTo(14,-24); c.lineTo(19-st*2,0); c.stroke();
  c.fillStyle=dark;
  c.beginPath(); c.ellipse(-19+st*2,-1,9,5,0,0,TAU); c.fill();
  c.beginPath(); c.ellipse(19-st*2,-1,9,5,0,0,TAU); c.fill();
  // body
  const g=c.createLinearGradient(0,-104,0,-6);
  g.addColorStop(0,lite); g.addColorStop(0.55,col); g.addColorStop(1,dark);
  c.fillStyle=g;
  c.beginPath(); c.ellipse(0,-48,31,36,0,0,TAU); c.fill(); outline(c,2.8);
  // chest plate
  c.fillStyle=steel; c.globalAlpha=0.9;
  c.beginPath(); c.moveTo(-20,-70); c.lineTo(20,-70); c.lineTo(14,-30); c.lineTo(-14,-30); c.closePath();
  c.fill(); outline(c,2);
  c.globalAlpha=1;
  c.fillStyle=dark;
  for(let i=0;i<3;i++){ c.beginPath(); c.arc(-12+i*12,-60,1.9,0,TAU); c.fill(); }
  // head
  c.fillStyle=dark;
  c.beginPath(); c.ellipse(0,-90,21,18,0,0,TAU); c.fill(); outline(c,2.4);
  // big horns
  c.strokeStyle=dark; c.lineWidth=9; c.lineCap='round';
  c.beginPath(); c.moveTo(-15,-98); c.quadraticCurveTo(-30,-124,-18,-132); c.stroke();
  c.beginPath(); c.moveTo(15,-98); c.quadraticCurveTo(30,-124,18,-132); c.stroke();
  c.strokeStyle=lite; c.lineWidth=3;
  c.beginPath(); c.moveTo(-15,-98); c.quadraticCurveTo(-29,-122,-18,-130); c.stroke();
  c.beginPath(); c.moveTo(15,-98); c.quadraticCurveTo(29,-122,18,-130); c.stroke();
  eyes(c,0,-90,7.5,'#FFD98A',3.4);
  // ground tell + charge glow
  if(o.charging){
    c.globalAlpha=0.55; c.drawImage(glow('rgb(255,120,70)',64), -40,-104, 80,120); c.globalAlpha=1;
    c.strokeStyle='rgba(255,120,70,0.65)'; c.lineWidth=2.2; c.setLineDash([6,5]);
    c.beginPath(); c.moveTo(0,-2); c.lineTo(0,4); c.stroke(); c.setLineDash([]);
  }
}

const DRAW = {scarab:drawScarab, scorp:drawScorp, wraith:drawWraith, knight:drawKnight, boss:drawBoss,
  thrower:drawThrower, splitter:drawSplitter, healer:drawHealer, summoner:drawSummoner, charger:drawCharger};

function drawCreature(c,type,x,y,s,tm,o){
  o=o||{};
  c.save(); c.translate(x,y); c.scale(s,s);
  if(o.ally){
    c.save(); c.globalAlpha=0.26; c.fillStyle='#4FD1C5';
    c.beginPath(); c.ellipse(0,-34,26,44,0,0,TAU); c.fill(); c.restore();
  }
  DRAW[type](c,tm,o);
  if(o.ghost){
    // cracks so a broken enemy reads as breakable, not invisible
    c.strokeStyle='rgba(255,240,205,0.85)'; c.lineWidth=1.6; c.lineCap='round';
    const h = (TYPES[type]?TYPES[type].hgt:60)*0.6;
    c.beginPath(); c.moveTo(-6,-h*0.85); c.lineTo(2,-h*0.55); c.lineTo(-4,-h*0.35); c.lineTo(4,-h*0.1); c.stroke();
    c.beginPath(); c.moveTo(8,-h*0.75); c.lineTo(3,-h*0.5); c.stroke();
  }
  c.restore();
}
