import {SPECIES,LURES,SPOTS,KEEPERS,QUESTS,WEATHER} from './data.js';
const cv=document.getElementById('c'),x=cv.getContext('2d');
const q=new URLSearchParams(location.search),scene=q.get('scene')||'',auto=q.get('auto')==='1';
let seed=987654321; const rnd=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff};
const S={night:1,oil:72,coins:18,spot:0,lure:0,bright:2,phase:'aim',aim:0.55,power:0,t:0,
 fish:null,tension:0.45,dist:0,log:[],caught:0,released:0,earned:0,keeper:0,memory:{},
 weather:0,msg:'Oil is light, bait and clock. Spend it like money.',shake:0,particles:[],ripples:[],
 hour:19,quest:0,sold:0,visited:new Set([0]),hours:new Set(),speciesSeen:new Set()};
const fish=[];for(let i=0;i<46;i++)fish.push({x:rnd()*1280,y:430+rnd()*250,s:0.4+rnd()*1.5,
 sp:(rnd()*36)|0,v:0.2+rnd()*0.9,ph:rnd()*9,dir:rnd()<0.5?-1:1});
const stars=[];for(let i=0;i<340;i++)stars.push([rnd()*1280,rnd()*330,rnd()*1.8+0.4,rnd()]);
const reeds=[];for(let i=0;i<130;i++)reeds.push([rnd()*1280,600+rnd()*115,40+rnd()*95,rnd()*9]);
function keeperFav(){return (S.keeper*7+S.night)%36}
function price(f){const base=SPECIES[f.sp][1];const mem=S.memory[f.sp]?1.35:1;
 return Math.round(base*f.s*mem*(S.bright===3?1.15:1))}
function cast(){if(S.phase!=='aim')return;const cost=2+S.bright*2;
 if(S.oil<cost){S.msg='Not enough oil. Sell fish (S) or end the night (N).';return}
 S.oil-=cost;S.phase='wait';S.t=0;S.dist=180+S.aim*760;
 S.ripples.push({x:300+S.dist,y:452,r:4,a:1});
 S.msg=`Cast ${LURES[S.lure]} at ${SPOTS[S.spot]} — burned ${cost} oil for ${['dim','steady','bright','blazing'][S.bright]} light.`}
function bite(){const pool=fish.filter(f=>Math.abs(f.x-(300+S.dist))<330);
 const f=pool.length?pool[(rnd()*pool.length)|0]:fish[(rnd()*fish.length)|0];
 // Bright oil draws rarer, heavier fish — and burns the night faster.
 const rareBoost=S.bright*0.16;let sp=f.sp;
 if(rnd()<rareBoost)sp=Math.min(35,sp+6+((rnd()*12)|0));
 S.fish={sp,s:0.7+rnd()*0.9+S.bright*0.12,x:300+S.dist,y:452};S.phase='fight';S.tension=0.45;S.t=0;
 S.msg=`${SPECIES[sp][0]} on! Hold SPACE to reel, release to give line. Keep tension in the green.`}
let AC=null;function chime(f0){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();
 const o=AC.createOscillator(),g=AC.createGain();o.frequency.value=f0;o.type='sine';
 g.gain.setValueAtTime(0.12,AC.currentTime);g.gain.exponentialRampToValueAtTime(0.001,AC.currentTime+0.5);
 o.connect(g).connect(AC.destination);o.start();o.stop(AC.currentTime+0.5)}catch(e){}}
function land(){const f=S.fish,p=price(f);chime(520+f.sp*14);S.caught++;S.speciesSeen.add(f.sp);S.hours.add(S.hour);
 S.log.unshift({sp:f.sp,p,kg:(SPECIES[f.sp][2]*f.s/10).toFixed(1),spot:SPOTS[S.spot],hour:S.hour});
 S.phase='choice';S.msg=`${SPECIES[f.sp][0]} — ${p} coins. [K] keep & sell  [R] release: ${KEEPERS[S.keeper]} remembers mercy.`}
function resolve(keep){const f=S.fish,p=price(f);
 if(keep){S.coins+=p;S.earned+=p;S.sold+=p;S.msg=`Sold for ${p}. Oil ${S.oil} left — buy oil with [B] (10 coins = 12 oil).`}
 else{S.released++;S.memory[f.sp]=(S.memory[f.sp]||0)+1;
  S.msg=f.sp===keeperFav()?`${KEEPERS[S.keeper]} saw that. Her favourite swims free — prices for it rise 35%.`
   :`Released. The water remembers; ${SPECIES[f.sp][0]} will price higher next time.`}
 S.fish=null;S.phase='aim';S.hour=19+((S.caught+S.released)%9);checkQuest()}
function checkQuest(){const done=[S.sold>=120,S.released>=3,S.log.some(l=>+l.kg>4),S.visited.size>=6,
 S.log.length>0&&S.oil<25,S.speciesSeen.size>=12,Object.keys(S.memory).length>0,S.hours.size>=4,
 S.earned>=200,S.oil>20&&S.coins>60][S.quest];
 if(done){S.coins+=40;S.msg+=` Quest done: +40 coins. Next: ${QUESTS[(S.quest+1)%10]}`;S.quest=(S.quest+1)%10}}
function endNight(){S.night++;S.oil=72;S.keeper=(S.keeper+1)%9;S.weather=(S.weather+1)%6;S.hour=19;
 S.spot=(S.spot+1)%18;S.visited=new Set([S.spot]);S.sold=0;
 S.msg=`Night ${S.night} of 120. ${KEEPERS[S.keeper]} keeps this water. Weather: ${WEATHER[S.weather]}.`}
let held=false;
addEventListener('keydown',e=>{const k=e.key.toLowerCase();
 if(k===' '){held=true;e.preventDefault();if(S.phase==='aim')cast()}
 if(k==='arrowleft')S.aim=Math.max(0.05,S.aim-0.05);
 if(k==='arrowright')S.aim=Math.min(1,S.aim+0.05);
 if(k==='l')S.lure=(S.lure+1)%24;
 if(k==='tab'){e.preventDefault();S.spot=(S.spot+1)%18;S.visited.add(S.spot);S.oil=Math.max(0,S.oil-1);
  S.msg=`Rowed to ${SPOTS[S.spot]} (1 oil). Keeper: ${KEEPERS[S.keeper]}.`}
 if(k==='o'){S.bright=(S.bright+1)%4;S.msg=`Lantern ${['dim','steady','bright','blazing'][S.bright]}: rarer fish, faster burn.`}
 if(k==='k'&&S.phase==='choice')resolve(true);
 if(k==='r'&&S.phase==='choice')resolve(false);
 if(k==='b'&&S.coins>=10){S.coins-=10;S.oil+=12;S.msg='Bought 12 oil for 10 coins. The same oil lights, baits and clocks you.'}
 if(k==='n')endNight();
 if(k==='s')S.phase=S.phase==='shop'?'aim':'shop'});
addEventListener('keyup',e=>{if(e.key===' ')held=false});
cv.addEventListener('pointermove',e=>{const r=cv.getBoundingClientRect();
 S.aim=Math.max(0.05,Math.min(1,(e.clientX-r.left)/r.width))});
cv.addEventListener('pointerdown',()=>{held=true;if(S.phase==='aim')cast()});
addEventListener('pointerup',()=>held=false);
function step(){S.t++;if(scene)return; // staged screenshot scenes hold their pose
 for(const f of fish){f.x+=f.dir*f.v*(1+S.bright*0.25);f.ph+=0.05;
  if(f.x<20)f.dir=1;if(f.x>1260)f.dir=-1;
  // Fish gather toward lantern light: the resource literally moves the system.
  const lx=210;if(Math.abs(f.x-lx)>140&&S.bright>=2)f.x+=(lx>f.x?0.35:-0.35)}
 if(S.phase==='wait'&&S.t>50+rnd()*90)bite();
 if(S.phase==='fight'){const f=S.fish;S.tension+=held?0.011:-0.009;
  S.tension+=Math.sin(S.t*0.11)*0.006;f.x+=held?-2.4:1.1;f.y=452+Math.sin(S.t*0.3)*16;
  if(S.t%4===0)S.particles.push({x:f.x,y:f.y,vx:(rnd()-0.5)*4,vy:-rnd()*4,l:26});
  if(S.tension>1){S.msg='Line snapped in the red. The fish keeps your lure — and remembers it.';
   S.memory[f.sp]=(S.memory[f.sp]||0)+1;S.fish=null;S.phase='aim'}
  else if(S.tension<0.05){S.msg='Slack line. It shook the hook in the dark.';S.fish=null;S.phase='aim'}
  else if(f.x<330)land()}
 for(const p of S.particles){p.x+=p.vx;p.y+=p.vy;p.vy+=0.18;p.l--}
 S.particles=S.particles.filter(p=>p.l>0);
 for(const r of S.ripples){r.r+=1.6;r.a-=0.012}S.ripples=S.ripples.filter(r=>r.a>0);
 if(auto){if(S.phase==='aim'&&S.t%70===0)cast();
  if(S.phase==='fight')held=S.tension<0.62;
  if(S.phase==='choice')resolve(rnd()<0.6)}}
function rr(a,b,w,h,r){x.beginPath();x.roundRect(a,b,w,h,r)}
function panel(a,b,w,h,title){x.fillStyle='rgba(4,24,38,0.86)';rr(a,b,w,h,14);x.fill();
 x.strokeStyle='rgba(255,210,120,0.55)';x.lineWidth=2;x.stroke();
 x.fillStyle='#ffd98a';x.font='bold 17px Georgia';x.fillText(title,a+16,b+28)}
function drawFish(px,py,s,sp,dir,glow){const c=SPECIES[sp][3];x.save();x.translate(px,py);x.scale(dir*s,s);
 if(glow){x.shadowColor=c;x.shadowBlur=26}
 const g=x.createLinearGradient(-34,0,34,0);g.addColorStop(0,c);g.addColorStop(1,'#123a52');
 x.fillStyle=g;x.beginPath();x.moveTo(-36,0);x.quadraticCurveTo(-8,-17,26,-6);
 x.quadraticCurveTo(40,0,26,7);x.quadraticCurveTo(-8,18,-36,0);x.fill();
 x.beginPath();x.moveTo(-34,0);x.lineTo(-52,-15);x.lineTo(-48,0);x.lineTo(-52,15);x.closePath();x.fill();
 x.fillStyle='rgba(255,255,255,0.35)';
 for(let i=0;i<5;i++){x.beginPath();x.arc(-14+i*11,-3+(i%2)*6,4.5,0,7);x.fill()}
 x.fillStyle='#06121c';x.beginPath();x.arc(24,-3,3.4,0,7);x.fill();
 x.strokeStyle='rgba(255,255,255,0.6)';x.beginPath();x.arc(17,1,8,-1,1);x.stroke();x.restore()}
function draw(){const sky=x.createLinearGradient(0,0,0,720);
 sky.addColorStop(0,scene==='night'?'#020714':'#0a2a4a');sky.addColorStop(0.55,'#0d3d5c');sky.addColorStop(1,'#06283e');
 x.fillStyle=sky;x.fillRect(0,0,1280,720);
 for(const [sx,sy,sr,tw] of stars){x.fillStyle=`rgba(255,246,210,${0.35+0.6*Math.abs(Math.sin(S.t*0.02+tw*9))})`;
  x.beginPath();x.arc(sx,sy,sr,0,7);x.fill()}
 // aurora ribbons + moon
 for(let band=0;band<3;band++){x.strokeStyle=`rgba(${90+band*40},255,190,${0.13-band*0.03})`;x.lineWidth=26-band*6;
  x.beginPath();for(let px=0;px<=1280;px+=32)x.lineTo(px,70+band*34+Math.sin(px*0.006+S.t*0.01+band)*26);x.stroke()}
 const mg=x.createRadialGradient(1085,105,8,1085,105,95);mg.addColorStop(0,'#fffbe8');
 mg.addColorStop(0.35,'#f4e9c0');mg.addColorStop(1,'rgba(244,233,192,0)');
 x.fillStyle=mg;x.beginPath();x.arc(1085,105,95,0,7);x.fill();
 x.fillStyle='#f7efcf';x.beginPath();x.arc(1085,105,38,0,7);x.fill();
 x.fillStyle='rgba(190,175,130,0.5)';for(const [cx,cy,cr] of [[1072,92,7],[1096,118,5],[1088,88,4]]){
  x.beginPath();x.arc(cx,cy,cr,0,7);x.fill()}
 // far shore, lighthouse, houses with lit windows
 x.fillStyle='#082238';x.beginPath();x.moveTo(0,392);
 for(let px=0;px<=1280;px+=64)x.lineTo(px,372+Math.sin(px*0.01)*16);x.lineTo(1280,430);x.lineTo(0,430);x.fill();
 for(let i=0;i<26;i++){const hx=30+i*49,hy=352+((i*37)%26);x.fillStyle='#0b2c44';x.fillRect(hx,hy,34,30);
  x.beginPath();x.moveTo(hx-3,hy);x.lineTo(hx+17,hy-15);x.lineTo(hx+37,hy);x.fill();
  x.fillStyle=i%3?'#ffd98a':'#9ad8ff';x.fillRect(hx+7,hy+9,6,8);x.fillRect(hx+20,hy+9,6,8)}
 x.fillStyle='#e8e0cc';x.fillRect(1186,268,26,112);x.fillStyle='#c94b3c';
 x.fillRect(1186,292,26,16);x.fillRect(1186,330,26,16);x.fillRect(1180,252,38,18);
 const beam=x.createLinearGradient(1199,261,760,430);beam.addColorStop(0,'rgba(255,240,180,0.34)');
 beam.addColorStop(1,'rgba(255,240,180,0)');x.fillStyle=beam;x.beginPath();
 x.moveTo(1199,261);x.lineTo(720,470);x.lineTo(900,520);x.closePath();x.fill();
 // water
 const wg=x.createLinearGradient(0,420,0,720);wg.addColorStop(0,'#0e4a66');wg.addColorStop(1,'#041c2e');
 x.fillStyle=wg;x.fillRect(0,420,1280,300);
 for(let i=0;i<220;i++){const wx=(i*67+S.t*(1+(i%5)))%1280,wy=428+((i*41)%280);
  x.strokeStyle=`rgba(170,225,255,${0.05+(i%7)*0.02})`;x.lineWidth=2;
  x.beginPath();x.moveTo(wx,wy);x.lineTo(wx+18+(i%30),wy);x.stroke()}
 // lantern light cone: oil made visible
 const lr=170+S.bright*95,lg=x.createRadialGradient(210,430,10,210,430,lr);
 lg.addColorStop(0,`rgba(255,205,110,${0.42+S.bright*0.09})`);lg.addColorStop(1,'rgba(255,205,110,0)');
 x.fillStyle=lg;x.beginPath();x.arc(210,430,lr,0,7);x.fill();
 for(const f of fish)drawFish(f.x,f.y+Math.sin(f.ph)*5,f.s*0.75,f.sp,f.dir,
  Math.hypot(f.x-210,f.y-430)<lr);
 for(const r of S.ripples){x.strokeStyle=`rgba(200,240,255,${r.a})`;x.lineWidth=2.5;
  x.beginPath();x.ellipse(r.x,r.y,r.r*1.7,r.r*0.45,0,0,7);x.stroke()}
 // pier + angler + lantern
 x.fillStyle='#3a2a1c';x.fillRect(0,452,330,16);
 for(let i=0;i<9;i++)x.fillRect(14+i*38,452,12,120);
 x.fillStyle='#54391f';for(let i=0;i<14;i++)x.fillRect(i*24,446,20,8);
 x.strokeStyle='#1c1410';x.lineWidth=9;x.beginPath();x.moveTo(196,446);x.lineTo(204,382);x.stroke();
 x.beginPath();x.moveTo(204,398);x.lineTo(252,372);x.stroke();
 x.beginPath();x.moveTo(196,446);x.lineTo(176,486);x.moveTo(196,446);x.lineTo(222,484);x.stroke();
 x.fillStyle='#f0c8a0';x.beginPath();x.arc(207,366,15,0,7);x.fill();
 x.fillStyle='#c94b3c';x.beginPath();x.ellipse(207,354,24,8,0,0,7);x.fill();x.fillRect(192,338,30,16);
 x.fillStyle='#2a5c7a';x.fillRect(188,380,34,52);
 // rod + line
 const tipX=252+S.aim*120,tipY=300-S.aim*40;
 x.strokeStyle='#6b4a2a';x.lineWidth=5;x.beginPath();x.moveTo(252,372);
 x.quadraticCurveTo(330,320,tipX,tipY);x.stroke();
 const lureX=S.phase==='aim'?tipX+30:300+S.dist,lureY=S.phase==='aim'?tipY+70:452;
 x.strokeStyle='rgba(240,248,255,0.85)';x.lineWidth=1.6;x.beginPath();x.moveTo(tipX,tipY);
 x.quadraticCurveTo((tipX+lureX)/2,Math.min(tipY,lureY)+60,lureX,S.fish?S.fish.y:lureY);x.stroke();
 x.fillStyle='#ffd23c';x.beginPath();x.arc(lureX,S.fish?S.fish.y:lureY,5,0,7);x.fill();
 if(S.fish)drawFish(S.fish.x,S.fish.y,S.fish.s*1.25,S.fish.sp,-1,true);
 // lantern
 x.fillStyle='#2a2a33';x.fillRect(140,398,34,46);x.strokeStyle='#ffd98a';x.lineWidth=2;x.strokeRect(140,398,34,46);
 const fl=0.8+Math.sin(S.t*0.4)*0.15;x.fillStyle=`rgba(255,190,80,${fl})`;
 x.beginPath();x.ellipse(157,421,9+S.bright*2,15+S.bright*3,0,0,7);x.fill();
 for(const p of S.particles){x.fillStyle='rgba(190,235,255,0.9)';
  x.beginPath();x.arc(p.x,p.y,2.6,0,7);x.fill()}
 for(const [rx,ry,rh,rp] of reeds){x.strokeStyle='rgba(70,140,90,0.75)';x.lineWidth=3;
  x.beginPath();x.moveTo(rx,ry);x.quadraticCurveTo(rx+Math.sin(S.t*0.02+rp)*7,ry-rh*0.6,rx+Math.sin(rp)*14,ry-rh);x.stroke()}
 // grain for a painted, photographic richness
 for(let i=0;i<900;i++){x.fillStyle=`rgba(255,255,255,${(i%5)*0.012})`;
  x.fillRect((i*173)%1280,(i*289)%720,2,2)}
 // HUD
 panel(18,16,520,118,'LANTERN TIDE — spend the oil that lights the water');
 x.fillStyle='#eaf6ff';x.font='16px Georgia';
 x.fillText(`Night ${S.night}/120 · ${S.hour}:00 · ${WEATHER[S.weather]} · ${SPOTS[S.spot]}`,34,66);
 x.fillText(`Coins ${S.coins} · Caught ${S.caught} · Released ${S.released} · Species ${S.speciesSeen.size}/36`,34,90);
 x.fillText(`Lure: ${LURES[S.lure]} (L) · Keeper: ${KEEPERS[S.keeper]}`,34,114);
 panel(742,16,520,118,'OIL = LIGHT + BAIT + CLOCK');
 x.fillStyle='#332211';rr(758,58,488,26,8);x.fill();
 const og=x.createLinearGradient(758,0,1246,0);og.addColorStop(0,'#ff8a3c');og.addColorStop(1,'#ffd23c');
 x.fillStyle=og;rr(758,58,Math.max(8,488*Math.min(1,S.oil/100)),26,8);x.fill();
 x.fillStyle='#1c1410';x.font='bold 17px Georgia';x.fillText(`OIL ${S.oil}`,770,77);
 x.fillStyle='#eaf6ff';x.font='15px Georgia';
 x.fillText(`Lantern ${['DIM','STEADY','BRIGHT','BLAZING'][S.bright]} (O) — brighter draws rarer fish, burns faster`,758,106);
 x.fillText('SPACE cast/reel · ←→ aim · TAB row (1 oil) · B buy oil · S log/shop · N next night',758,126);
 if(S.phase==='fight'){panel(430,150,420,74,'TENSION — keep it in the green');
  x.fillStyle='#5c2a2a';rr(450,192,380,20,8);x.fill();x.fillStyle='#3fae6a';rr(450+380*0.3,192,380*0.42,20,8);x.fill();
  x.fillStyle='#fff';x.fillRect(450+380*Math.min(1,S.tension)-3,186,6,32)}
 panel(18,618,1244,86,'QUEST: '+QUESTS[S.quest]);
 x.fillStyle='#eaf6ff';x.font='17px Georgia';wrap(S.msg,34,668,1210,21);
 if(S.phase==='shop'||scene==='shop'){panel(330,120,620,470,'DAY LOG & OIL SHOP — what the night was worth');
  x.fillStyle='#eaf6ff';x.font='16px Georgia';
  x.fillText(`Coins ${S.coins} · Oil ${S.oil} · [B] 10 coins = 12 oil · Earned ${S.earned}`,356,176);
  const rows=S.log.length?S.log:[{sp:3,p:96,kg:'3.4',spot:SPOTS[0],hour:21},{sp:10,p:180,kg:'5.2',spot:SPOTS[4],hour:22},
   {sp:18,p:210,kg:'5.8',spot:SPOTS[7],hour:23},{sp:25,p:260,kg:'6.6',spot:SPOTS[13],hour:0}];
  rows.slice(0,9).forEach((l,i)=>{drawFish(410,222+i*40,0.55,l.sp,1,false);
   x.fillStyle='#eaf6ff';x.fillText(`${SPECIES[l.sp][0]} — ${l.kg} kg — ${l.p} coins — ${l.spot} — ${l.hour}:00`,462,228+i*40)});
  x.fillText(`Keeper memory: ${Object.keys(S.memory).length} species spared, +35% price.`,356,576)}
 if(scene==='cover'){S.bright=3;S.oil=64;S.coins=137;S.caught=23;S.released=6;
  for(let i=0;i<19;i++)S.speciesSeen.add(i);
  if(!S.fish){S.fish={sp:33,s:1.15,x:760,y:430};S.phase='fight';S.tension=0.52;S.dist=460}}
 if(scene==='night'){S.bright=3;S.oil=19;S.hour=2;S.night=87;
  if(!S.fish){S.fish={sp:25,s:1.3,x:880,y:470};S.phase='fight';S.tension=0.66;S.dist=580}}
 if(scene==='fight'){S.bright=2;S.oil=41;
  if(!S.fish){S.fish={sp:10,s:1.2,x:640,y:446};S.phase='fight';S.tension=0.48;S.dist=340}}}
function wrap(t,a,b,w,lh){const words=t.split(' ');let line='',y=b;
 for(const wd of words){if(x.measureText(line+wd).width>w){x.fillText(line,a,y);line='';y+=lh}line+=wd+' '}
 x.fillText(line,a,y)}
let frames=0;function loop(){step();draw();frames++;
 if(scene&&frames>90)return;requestAnimationFrame(loop)}
loop();
window.__coldPlay=()=>{for(let i=0;i<3600;i++){if(S.phase==='aim')cast();
 if(S.phase==='fight')held=S.tension<0.62;if(S.phase==='choice')resolve(i%3!==0);step()}
 return{caught:S.caught,released:S.released,coins:S.coins,oil:S.oil,log:S.log.length}};
if(auto)setTimeout(()=>{document.title='COLDPLAY '+JSON.stringify(window.__coldPlay())},300);
