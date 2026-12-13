// LANTERN TIDE renderer: the oil state IS the picture — the lantern's
// light radius on the water shrinks as the night burns down, rare fish
// gather inside the light, and the tension band is drawn over the lake.
import { COUNTS, KEEPERS, LURES, SPECIES, SPOTS } from './data.js';
import { lightRadius } from './state.js';

let grainSeed = 11;
function grain() { grainSeed = (grainSeed * 48271) % 2147483647; return grainSeed / 2147483647; }

export function draw(ctx, s, view, t) {
  grainSeed = 11;
  night(ctx, t);
  if (view === 'campaign') return spotsView(ctx, s, t);
  if (view === 'codex') return speciesView(ctx, s, t);
  header(ctx, s);
  lake(ctx, s, t);
  boat(ctx, s, t);
  if (s.phase === 'fight' || s.phase === 'caught') tensionBand(ctx, s, t);
  sidePanel(ctx, s);
  footer(ctx, s);
  vignette(ctx);
}
function night(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, 720);
  g.addColorStop(0, '#071a30'); g.addColorStop(0.42, '#0a2c47'); g.addColorStop(0.62, '#06203a'); g.addColorStop(1, '#03101f');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, 720);
  for (let i = 0; i < 220; i++) { // stars
    ctx.fillStyle = `rgba(255,255,240,${0.25 + grain() * 0.7})`;
    const sz = grain() < 0.08 ? 2.6 : 1.4;
    ctx.fillRect(grain() * 1280, grain() * 300, sz, sz);
  }
  const mg = ctx.createRadialGradient(1086, 86, 6, 1086, 86, 170);
  mg.addColorStop(0, 'rgba(255,246,210,.95)'); mg.addColorStop(0.16, 'rgba(255,236,180,.32)'); mg.addColorStop(1, 'rgba(255,236,180,0)');
  ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(1086, 86, 170, 0, 7); ctx.fill();
  ctx.fillStyle = '#fff6d8'; ctx.beginPath(); ctx.arc(1086, 86, 34, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(190,175,130,.45)';
  [[1074,74,8],[1100,98,6],[1082,104,5]].forEach(([x,y,r]) => { ctx.beginPath(); ctx.arc(x,y,r,0,7); ctx.fill(); });
  // reed shoreline + distant lanterns of other boats
  ctx.fillStyle = '#04182a';
  ctx.beginPath(); ctx.moveTo(0, 330);
  for (let x = 0; x <= 1280; x += 64) ctx.lineTo(x, 318 + grain() * 26);
  ctx.lineTo(1280, 360); ctx.lineTo(0, 360); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(90,160,110,.8)'; ctx.lineWidth = 2.2;
  for (let i = 0; i < 90; i++) {
    const x = grain() * 1280, h = 22 + grain() * 42;
    ctx.beginPath(); ctx.moveTo(x, 344); ctx.quadraticCurveTo(x + 4, 344 - h * 0.6, x + (grain() * 14 - 7), 344 - h); ctx.stroke();
  }
  for (let i = 0; i < 9; i++) {
    const x = 60 + grain() * 1160, y = 322 + grain() * 18;
    const lg = ctx.createRadialGradient(x, y, 1, x, y, 26);
    lg.addColorStop(0, 'rgba(255,205,110,.95)'); lg.addColorStop(1, 'rgba(255,205,110,0)');
    ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(x, y, 26, 0, 7); ctx.fill();
  }
}
function header(ctx, s) {
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fff3d6'; ctx.font = '900 44px system-ui, sans-serif';
  ctx.fillText('LANTERN TIDE', 36, 44);
  ctx.fillStyle = '#ffd166'; ctx.font = '700 19px system-ui, sans-serif';
  ctx.fillText('burn the oil that lights the water', 368, 46);
  ctx.fillStyle = '#bfe0f2'; ctx.font = '600 15.5px system-ui, sans-serif';
  ctx.fillText(`Night ${s.spec.n} of ${COUNTS.nights} · ${SPOTS[s.spot]} · ${s.spec.moon} moon · ${s.spec.weather} · goal ${s.spec.goal} coins`, 38, 82);
}
function lake(ctx, s, t) {
  // water body with moon path + lantern light pool (radius = oil state)
  const wg = ctx.createLinearGradient(0, 340, 0, 720);
  wg.addColorStop(0, '#0b3552'); wg.addColorStop(0.5, '#07263e'); wg.addColorStop(1, '#04182a');
  ctx.fillStyle = wg; ctx.fillRect(0, 340, 1280, 380);
  for (let i = 0; i < 340; i++) { // wave sparkles, denser in moon path
    const x = grain() * 1280, y = 348 + grain() * 350;
    const moon = Math.abs(x - 1086) < 90;
    ctx.fillStyle = moon ? `rgba(255,240,200,${0.14 + grain() * 0.4})` : `rgba(150,215,250,${0.06 + grain() * 0.22})`;
    ctx.fillRect(x, y, 8 + grain() * 26, 2);
  }
  const lx = 330, ly = 470, R = lightRadius(s);
  const pool = ctx.createRadialGradient(lx, ly, 10, lx, ly, R);
  pool.addColorStop(0, 'rgba(255,205,110,.52)'); pool.addColorStop(0.55, 'rgba(255,180,80,.20)'); pool.addColorStop(1, 'rgba(255,180,80,0)');
  ctx.fillStyle = pool;
  ctx.save(); ctx.translate(lx, ly); ctx.scale(1, 0.42); ctx.beginPath(); ctx.arc(0, 0, R, 0, 7); ctx.fill(); ctx.restore();
  ctx.strokeStyle = 'rgba(255,205,110,.4)'; ctx.lineWidth = 2; ctx.setLineDash([7, 8]);
  ctx.save(); ctx.translate(lx, ly); ctx.scale(1, 0.42); ctx.beginPath(); ctx.arc(0, 0, R * 0.97, 0, 7); ctx.stroke(); ctx.restore();
  ctx.setLineDash([]);
  ctx.fillStyle = '#ffe9bd'; ctx.font = '800 13px system-ui';
  ctx.fillText(`light radius ${Math.round(R)} — brighter = rarer fish, faster oil burn`, lx - 175, ly + R * 0.42 + 2);
  // fish silhouettes inside the light, more + rarer when bright
  const n = 7 + Math.round(R / 36);
  for (let i = 0; i < n; i++) {
    const a = grain() * Math.PI * 2, rr = Math.sqrt(grain()) * R * 0.88;
    const x = lx + Math.cos(a) * rr, y = ly + Math.sin(a) * rr * 0.4 + Math.sin(t * 2 + i) * 2;
    const sp = SPECIES[Math.floor(grain() * SPECIES.length)];
    drawFish(ctx, x, y, 13 + grain() * 22, sp[4], grain() < 0.5 ? 1 : -1, 0.5 + grain() * 0.5);
  }
  // bobber + line when cast/fighting
  if (s.phase !== 'ready') {
    const bx = lx + 230 + Math.sin(t * 3) * 6, by = ly + 26 + Math.cos(t * 4) * 4;
    ctx.strokeStyle = 'rgba(240,250,255,.75)'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(lx + 66, ly - 118);
    ctx.quadraticCurveTo(lx + 170, ly - 60, bx, by); ctx.stroke();
    ctx.fillStyle = '#ef476f'; ctx.beginPath(); ctx.arc(bx, by, 7, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(bx, by - 3, 7, Math.PI, 0); ctx.fill();
    ctx.strokeStyle = 'rgba(200,240,255,.6)'; ctx.lineWidth = 2;
    for (let k = 1; k <= 3; k++) { ctx.beginPath(); ctx.ellipse(bx, by + 4, 12 * k + Math.sin(t * 5) * 3, 4 * k, 0, 0, 7); ctx.stroke(); }
    if (s.fish) drawFish(ctx, bx - 8, by + 26, 34 + s.fish.fight * 3, s.fish.colour, -1, 0.95);
  }
  for (const f of s.fx) {
    ctx.strokeStyle = `rgba(200,240,255,${1 - f.t})`; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(lx + 222, ly + 34, 16 + f.t * (f.big ? 70 : 40), 6 + f.t * 18, 0, 0, 7); ctx.stroke();
  }
}
function drawFish(ctx, x, y, len, colour, dir, alpha) {
  ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1); ctx.globalAlpha = alpha;
  ctx.fillStyle = colour;
  ctx.beginPath(); ctx.ellipse(0, 0, len / 2, len / 5.2, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-len / 2, 0); ctx.lineTo(-len * 0.78, -len / 4.4); ctx.lineTo(-len * 0.78, len / 4.4); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-2, -len / 5.4); ctx.lineTo(len / 6, -len / 2.6); ctx.lineTo(len / 3.4, -len / 6); ctx.closePath(); ctx.fill();
  ctx.globalAlpha = 1; ctx.fillStyle = '#04121e';
  ctx.beginPath(); ctx.arc(len / 3.2, -len / 16, Math.max(1.6, len / 16), 0, 7); ctx.fill();
  ctx.restore();
}
function boat(ctx, s, t) {
  const x = 330, y = 470 + Math.sin(t * 1.7) * 3;
  // hull reflection
  ctx.fillStyle = 'rgba(255,190,100,.14)';
  ctx.beginPath(); ctx.ellipse(x, y + 42, 118, 13, 0, 0, 7); ctx.fill();
  // hull
  const hg = ctx.createLinearGradient(x, y, x, y + 44);
  hg.addColorStop(0, '#7a4a2b'); hg.addColorStop(1, '#4a2c17');
  ctx.fillStyle = hg; ctx.beginPath();
  ctx.moveTo(x - 118, y); ctx.lineTo(x + 124, y); ctx.quadraticCurveTo(x + 96, y + 42, x + 40, y + 46);
  ctx.lineTo(x - 56, y + 46); ctx.quadraticCurveTo(x - 104, y + 38, x - 118, y); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,220,170,.5)'; ctx.lineWidth = 2;
  for (let i = 1; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(x - 112 + i * 8, y + i * 11); ctx.lineTo(x + 116 - i * 10, y + i * 11); ctx.stroke(); }
  ctx.fillStyle = '#96603a'; ctx.fillRect(x - 122, y - 8, 250, 10);
  // fisher silhouette with hat + rod
  ctx.fillStyle = '#b23a48';
  ctx.beginPath(); ctx.moveTo(x - 26, y - 6); ctx.quadraticCurveTo(x - 30, y - 52, x - 12, y - 62);
  ctx.lineTo(x + 14, y - 62); ctx.quadraticCurveTo(x + 30, y - 50, x + 26, y - 6); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f2c9a0'; ctx.beginPath(); ctx.arc(x, y - 74, 13, 0, 7); ctx.fill();
  ctx.fillStyle = '#e9c46a'; ctx.beginPath(); ctx.ellipse(x, y - 84, 27, 7, -0.08, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(x, y - 86, 14, Math.PI, 0); ctx.fill();
  ctx.strokeStyle = '#12283d'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x + 16, y - 48); ctx.lineTo(x + 52, y - 34); ctx.stroke();
  ctx.strokeStyle = '#d9c7a7'; ctx.lineWidth = 3.6;
  ctx.beginPath(); ctx.moveTo(x + 30, y - 30); ctx.quadraticCurveTo(x + 70, y - 96, x + 66, y - 118); ctx.stroke();
  // the lantern: flame size = oil
  const flick = 1 + Math.sin(t * 11) * 0.08;
  const flame = (7 + s.oil * 0.16) * flick;
  ctx.strokeStyle = '#3a2a18'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x - 84, y - 6); ctx.lineTo(x - 84, y - 66); ctx.quadraticCurveTo(x - 84, y - 84, x - 62, y - 84); ctx.stroke();
  const lg = ctx.createRadialGradient(x - 58, y - 66, 2, x - 58, y - 66, 66);
  lg.addColorStop(0, 'rgba(255,230,170,.95)'); lg.addColorStop(0.35, 'rgba(255,190,90,.4)'); lg.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(x - 58, y - 66, 66, 0, 7); ctx.fill();
  ctx.fillStyle = '#2b1d10'; roundRect(ctx, x - 72, y - 88, 28, 40, 5); ctx.fill();
  ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.ellipse(x - 58, y - 66, flame * 0.55, flame, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#fff3d6'; ctx.beginPath(); ctx.ellipse(x - 58, y - 63, flame * 0.26, flame * 0.55, 0, 0, 7); ctx.fill();
  // catch basket + released-fish hearts
  ctx.fillStyle = '#8a5a33'; ctx.beginPath();
  ctx.moveTo(x - 52, y - 4); ctx.lineTo(x - 14, y - 4); ctx.lineTo(x - 20, y + 18); ctx.lineTo(x - 46, y + 18); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffe9bd'; ctx.font = '800 13px system-ui'; ctx.textAlign = 'center';
  ctx.fillText(`kept ${s.kept}`, x - 33, y - 14); ctx.textAlign = 'left';
}
function tensionBand(ctx, s, t) {
  const x = 150, y = 168, w = 560;
  ctx.fillStyle = 'rgba(4,20,34,.88)'; roundRect(ctx, x - 16, y - 40, w + 32, 92, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(255,205,110,.4)'; ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.font = '900 19px system-ui';
  ctx.fillText(s.phase === 'caught' ? `Landed: ${s.fish.name} — keep (K) or release (R)?`
    : `Fighting ${s.fish.name} — keep tension in the green band`, x, y - 18);
  ctx.fillStyle = '#5b2333'; roundRect(ctx, x, y, w, 26, 8); ctx.fill();
  ctx.fillStyle = '#2e7d4f'; ctx.fillRect(x + w * 0.34, y, w * 0.44, 26);
  ctx.fillStyle = '#ffd166'; ctx.fillRect(x + w * 0.44, y, w * 0.24, 26);
  const tx = x + Math.max(0, Math.min(1, s.tension)) * w;
  ctx.fillStyle = '#fff'; ctx.beginPath();
  ctx.moveTo(tx - 9, y - 8); ctx.lineTo(tx + 9, y - 8); ctx.lineTo(tx, y + 4); ctx.fill();
  ctx.fillRect(tx - 2.5, y, 5, 26);
  ctx.fillStyle = '#bfe0f2'; ctx.font = '700 12.5px system-ui';
  ctx.fillText('slack = hook shakes free', x, y + 42);
  ctx.textAlign = 'right'; ctx.fillText('tight = line snaps', x + w, y + 42); ctx.textAlign = 'left';
}
function sidePanel(ctx, s) {
  const x = 928;
  ctx.fillStyle = 'rgba(4,20,34,.9)'; roundRect(ctx, x, 104, 316, 520, 16); ctx.fill();
  ctx.strokeStyle = 'rgba(255,205,110,.35)'; ctx.lineWidth = 1.5; ctx.stroke();
  // oil gauge: light + bait + clock in one bar
  ctx.fillStyle = '#ffe9bd'; ctx.font = '800 13px system-ui';
  ctx.fillText('LAMP OIL — light, bait and clock', x + 18, 128);
  ctx.fillStyle = '#2b1d10'; roundRect(ctx, x + 18, 140, 280, 36, 9); ctx.fill();
  const og = ctx.createLinearGradient(x, 0, x + 300, 0);
  og.addColorStop(0, '#e76f51'); og.addColorStop(0.5, '#f4a261'); og.addColorStop(1, '#ffd166');
  ctx.fillStyle = og; roundRect(ctx, x + 18, 140, 280 * (s.oil / s.maxOil), 36, 9); ctx.fill();
  ctx.fillStyle = '#1d1206'; ctx.font = '900 23px system-ui';
  ctx.fillText(`OIL ${Math.round(s.oil)}`, x + 30, 159);
  ctx.fillStyle = '#ffe9bd'; ctx.font = '700 13px system-ui'; ctx.textAlign = 'right';
  ctx.fillText(`coins ${s.coins} / goal ${s.spec.goal}`, x + 286, 159); ctx.textAlign = 'left';
  ctx.fillStyle = '#eaf7ff'; ctx.font = '700 15px system-ui';
  ctx.fillText(`Lure: ${LURES[s.lure][0]} (brightness ${LURES[s.lure][2]})`, x + 18, 202);
  ctx.fillText(`Caught ${s.caught} · kept ${s.kept} · released ${s.released} · lost ${s.escaped}`, x + 18, 226);
  ctx.fillStyle = '#ffd166'; ctx.font = '800 13px system-ui';
  ctx.fillText('KEEPERS REMEMBER MERCY (+35% prices)', x + 18, 256);
  KEEPERS.forEach(([name], i) => {
    const y = 276 + i * 24;
    ctx.fillStyle = i === s.spot % KEEPERS.length ? '#fff' : '#bfe0f2';
    ctx.font = '700 13.5px system-ui'; ctx.fillText(name, x + 18, y);
    for (let h = 0; h < Math.min(8, s.keeperMemory[i]); h++) {
      ctx.fillStyle = '#ef476f'; heart(ctx, x + 218 + h * 17, y - 4, 6);
    }
    if (!s.keeperMemory[i]) { ctx.fillStyle = 'rgba(160,200,225,.5)'; ctx.fillText('—', x + 218, y); }
  });
  ctx.fillStyle = '#ffd166'; ctx.font = '800 13px system-ui'; ctx.fillText('NIGHT LOG', x + 18, 512);
  ctx.fillStyle = '#cdeffb'; ctx.font = '600 12.5px system-ui';
  s.log.slice(-5).forEach((line, i) => ctx.fillText(truncate(line, 47), x + 18, 534 + i * 17));
}
function footer(ctx, s) {
  ctx.fillStyle = 'rgba(4,20,34,.88)'; roundRect(ctx, 36, 640, 864, 56, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(255,205,110,.3)'; ctx.stroke();
  ctx.fillStyle = '#fff3d6'; ctx.font = '800 16px system-ui';
  ctx.fillText(s.over ? `Night over (${s.over}): ${s.coins} coins, ${s.released} releases remembered.`
    : `Bright water draws rare fish but burns oil fast · releasing rare fish raises every price · ${COUNTS.species} species, ${COUNTS.lures} lures, ${COUNTS.spots} spots`, 56, 668);
}
function spotsView(ctx, s, t) {
  header(ctx, s);
  ctx.fillStyle = '#fff3d6'; ctx.font = '900 32px system-ui';
  ctx.fillText(`${COUNTS.nights} nights · ${COUNTS.spots} spots · ${COUNTS.keepers} keepers who remember mercy`, 48, 128);
  SPOTS.forEach((name, i) => {
    const col = i % 6, row = Math.floor(i / 6);
    const x = 48 + col * 202, y = 156 + row * 152;
    const g = ctx.createLinearGradient(x, y, x, y + 132);
    g.addColorStop(0, ['#14507a', '#7a4a2b', '#1d5f6e'][i % 3]); g.addColorStop(1, '#04182a');
    ctx.fillStyle = g; roundRect(ctx, x, y, 188, 132, 14); ctx.fill();
    ctx.strokeStyle = i === s.spot ? '#ffd166' : 'rgba(255,205,110,.3)'; ctx.lineWidth = i === s.spot ? 3 : 1.2; ctx.stroke();
    const lg = ctx.createRadialGradient(x + 94, y + 52, 2, x + 94, y + 52, 52);
    lg.addColorStop(0, 'rgba(255,220,150,.95)'); lg.addColorStop(1, 'rgba(255,220,150,0)');
    ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(x + 94, y + 52, 52, 0, 7); ctx.fill();
    for (let k = 0; k < 12; k++) { ctx.fillStyle = `rgba(190,235,255,${0.12 + grain() * 0.3})`;
      ctx.fillRect(x + 12 + grain() * 164, y + 66 + grain() * 34, 16, 2.4); }
    drawFish(ctx, x + 60 + grain() * 70, y + 78, 30, SPECIES[i % SPECIES.length][4], 1, 0.9);
    ctx.fillStyle = '#ffd166'; ctx.font = '900 13px system-ui'; ctx.fillText(`SPOT ${i + 1}`, x + 14, y + 20);
    ctx.fillStyle = '#fff'; ctx.font = '800 16px system-ui'; wrap(ctx, name, x + 14, y + 112, 164, 18);
  });
  ctx.fillStyle = '#ffe9bd'; ctx.font = '700 15.5px system-ui';
  ctx.fillText(`Keepers: ${KEEPERS.map(k => k[0]).join(' · ')}`, 48, 648);
  vignette(ctx);
}
function speciesView(ctx, s, t) {
  header(ctx, s);
  ctx.fillStyle = '#fff3d6'; ctx.font = '900 32px system-ui';
  ctx.fillText(`${COUNTS.species} species · ${COUNTS.lures} lures — rarity follows your lantern light`, 48, 126);
  SPECIES.forEach(([name, rarity, price, , colour], i) => {
    const col = i % 9, row = Math.floor(i / 9);
    const x = 48 + col * 133, y = 146 + row * 118;
    ctx.fillStyle = 'rgba(6,32,51,.92)'; roundRect(ctx, x, y, 123, 108, 12); ctx.fill();
    ctx.strokeStyle = rarity >= 5 ? '#ffd166' : 'rgba(140,210,240,.28)'; ctx.lineWidth = rarity >= 5 ? 2.4 : 1.1; ctx.stroke();
    drawFish(ctx, x + 62, y + 34, 62, colour, 1, 0.96);
    ctx.fillStyle = '#ffd166'; ctx.font = '900 12px system-ui';
    ctx.fillText('★'.repeat(rarity), x + 10, y + 64);
    ctx.fillStyle = '#fff'; ctx.font = '800 12.5px system-ui'; wrap(ctx, name, x + 10, y + 82, 106, 14);
    ctx.fillStyle = '#9fd4ea'; ctx.font = '700 11.5px system-ui'; ctx.fillText(`${price} coins`, x + 10, y + 100);
  });
  ctx.fillStyle = '#ffe9bd'; ctx.font = '700 15.5px system-ui';
  ctx.fillText('Release a rare fish and every keeper raises your prices — mercy is the best lure in the game.', 48, 652);
  vignette(ctx);
}
function heart(ctx, x, y, r) {
  ctx.beginPath();
  ctx.moveTo(x, y + r);
  ctx.bezierCurveTo(x - r * 1.6, y - r * 0.4, x - r * 0.7, y - r * 1.5, x, y - r * 0.5);
  ctx.bezierCurveTo(x + r * 0.7, y - r * 1.5, x + r * 1.6, y - r * 0.4, x, y + r);
  ctx.fill();
}
function vignette(ctx) {
  const g = ctx.createRadialGradient(640, 360, 420, 640, 360, 860);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.42)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, 720);
}
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function truncate(s, n) { return s.length > n ? s.slice(0, n - 1) + '…' : s; }
function wrap(ctx, text, x, y, maxW, lh) {
  const words = text.split(' '); let line = '', yy = y;
  for (const w of words) {
    if (ctx.measureText(line + w).width > maxW && line) { ctx.fillText(line, x, yy); yy += lh; line = ''; }
    line += w + ' ';
  }
  ctx.fillText(line.trim(), x, yy);
}
