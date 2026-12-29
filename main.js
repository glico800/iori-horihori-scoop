{
// ===== ここを かえると あそびかたが かわる =====
const POO_LAP = 3;          // 何周目に サメが こっそり ぷ〜っとするか
const LAPS = 10;            // 何周で キャンプファイヤーになるか
const THIEF_EVERY = [3, 6]; // どろぼうが 走ってくる間隔（秒）
const ORANG_EVERY = [9, 18];// オランウータンが 空から落ちてくる間隔（秒）
const DIG = .62;            // 1回ほるのにかかる秒数

const $ = id => document.getElementById(id), cv = $('cv'), stage = $('stage');
let g = cv.getContext('2d');
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, INK = '#3b2a33', TAU = Math.PI * 2;
const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0];
const mix = (a, b, t) => a + (b - a) * t, lim = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = t => { t = lim(t); return t * t * (3 - 2 * t); }, sin = Math.sin, cos = Math.cos;

// ================= 音 =================
let ac, out, mute = false; const buf = {};
function audioOn() {
  try {
    if (ac) { ac.resume(); return; }
    ac = new (window.AudioContext || window.webkitAudioContext)(); try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}   // マナーモードでも鳴るように
   
    out = ac.createDynamicsCompressor(); const v = ac.createGain(); v.gain.value = .75; out.connect(v); v.connect(ac.destination); out.master = v;
    for (const k in VOICE) { const b = Uint8Array.from(atob(VOICE[k]), c => c.charCodeAt(0)).buffer; ac.decodeAudioData(b, d => buf[k] = d, () => {}); }
    const n = buf.noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  } catch (e) { ac = null; }
}
function play(name, rate = 1, vol = .7, at = 0) {
  if (!ac || mute || !buf[name]) return;
  const s = ac.createBufferSource(), v = ac.createGain(); s.buffer = buf[name]; s.playbackRate.value = rate; v.gain.value = vol; s.connect(v); v.connect(out); s.start(ac.currentTime + at);
}
function hiss(type, f0, f1, len, vol, at = 0) {      // ザクッ・バシャーンなどの ざらざらした音
  if (!ac || mute || !buf.noise) return;
  const t = ac.currentTime + at, s = ac.createBufferSource(), f = ac.createBiquadFilter(), v = ac.createGain();
  s.buffer = buf.noise; s.loop = true; f.type = type; f.Q.value = 1.1; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + len);
  v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(.001, t + len); s.connect(f); f.connect(v); v.connect(out); s.start(t, Math.random() * .5); s.stop(t + len);
}
function tone(type, f0, f1, len, vol, at = 0) {
  if (!ac || mute) return;
  const t = ac.currentTime + at, o = ac.createOscillator(), v = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len);
  v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(v); v.connect(out); o.start(t); o.stop(t + len);
}
const zaku = () => { hiss('bandpass', 2600, 900, .11, .55); hiss('bandpass', 1500, 500, .16, .5, .09); };
const boom = () => { tone('sine', 150, 38, .5, .9); hiss('lowpass', 1800, 120, .5, .7); tone('triangle', 300, 1200, .7, .18, .1); };
const splash = () => hiss('bandpass', 900, 2600, .45, .3);
const thud = () => { tone('sine', 110, 40, .3, .9); hiss('lowpass', 500, 90, .2, .5); };
const fart = () => {                     // ぷ〜〜っ
  if (!ac || mute) return; const t = ac.currentTime, o = ac.createOscillator(), l = ac.createOscillator(), lg = ac.createGain(), f = ac.createBiquadFilter(), v = ac.createGain();
  o.type = 'sawtooth'; o.frequency.setValueAtTime(105, t); o.frequency.linearRampToValueAtTime(150, t + .35); o.frequency.linearRampToValueAtTime(70, t + 1.05); l.type = 'square'; l.frequency.value = 27; lg.gain.value = 24; l.connect(lg); lg.connect(o.frequency);
  f.type = 'lowpass'; f.frequency.value = 900; v.gain.setValueAtTime(.001, t); v.gain.linearRampToValueAtTime(.5, t + .05); v.gain.setValueAtTime(.5, t + .8); v.gain.exponentialRampToValueAtTime(.001, t + 1.1); o.connect(f); f.connect(v); v.connect(out); o.start(t); l.start(t); o.stop(t + 1.1); l.stop(t + 1.1);
};
const scream = n => { for (let i = 0; i < n; i++) play('gya', rnd(.82, 1.45), n > 1 ? .33 : .7, i * .07); };

// ================= 形 =================
let W, H, S, dpr, bgYard, bgSea, bgNight;
const oval = (x, y, a, b, c, line, r = 0) => { g.beginPath(); g.ellipse(x, y, a, b, r, 0, TAU); if (c) { g.fillStyle = c; g.fill(); } if (line) g.stroke(); };
const box = (x, y, w, h, r, c, line) => { g.beginPath(); g.roundRect(x, y, w, h, r); if (c) { g.fillStyle = c; g.fill(); } if (line) g.stroke(); };
const poly = (c, line, ...p) => { g.beginPath(); p.forEach(([x, y]) => g.lineTo(x, y)); g.closePath(); if (c) { g.fillStyle = c; g.fill(); } if (line) g.stroke(); };
const limb = (x, y, a, len, w, c) => { const X = x + sin(a) * len, Y = y + cos(a) * len; for (const [k, q] of [[INK, w + .05], [c, w]]) { g.strokeStyle = k; g.lineWidth = q; g.beginPath(); g.moveTo(x, y); g.lineTo(X, Y); g.stroke(); } g.strokeStyle = INK; g.lineWidth = .03; return [X, Y]; };
const at = (x, y, s, f, rot = 0, flip = 1) => { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s * flip, s); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = .03; f(); g.restore(); };

function salmon(grilled) {                 // サケ。長さ1、右むき
  g.lineWidth = .035; const a = grilled ? '#c8703c' : '#8fa3b8', b = grilled ? '#e8965a' : '#ff9d88';
  poly(a, true, [-.36, 0], [-.6, -.17], [-.53, 0], [-.6, .17]); poly(a, true, [-.02, -.15], [.1, -.27], [.16, -.13]);
  oval(0, 0, .43, .17, b, false); g.save(); g.beginPath(); g.ellipse(0, 0, .43, .17, 0, 0, TAU); g.clip(); g.fillStyle = a; g.beginPath(); g.ellipse(0, -.12, .5, .14, 0, 0, TAU); g.fill();
  if (grilled) { g.strokeStyle = '#7d3f22'; g.lineWidth = .04; g.beginPath(); for (const x of [-.2, -.02, .16]) { g.moveTo(x - .05, .12); g.lineTo(x + .05, -.12); } g.stroke(); g.strokeStyle = INK; g.lineWidth = .035; }
  g.restore(); oval(0, 0, .43, .17, null, true); g.beginPath(); g.arc(.2, 0, .13, -1, 1); g.stroke(); oval(.32, -.04, .035, .035, '#fff'); oval(.325, -.04, .02, .02, INK);
}
function shovel() { g.lineWidth = .075; g.beginPath(); g.moveTo(0, -.32); g.lineTo(0, .28); g.stroke(); g.strokeStyle = '#c98b4e'; g.lineWidth = .035; g.beginPath(); g.moveTo(0, -.32); g.lineTo(0, .28); g.stroke(); g.strokeStyle = INK; g.lineWidth = .025; box(-.08, -.37, .16, .06, .03, '#d8362f', true); g.beginPath(); g.moveTo(-.09, .24); g.lineTo(.09, .24); g.lineTo(.09, .4); g.quadraticCurveTo(0, .55, -.09, .4); g.closePath(); g.fillStyle = '#c9d3dc'; g.fill(); g.stroke(); }

// 人。足もとが (0,0)、せの高さが1。うでと足の かたむきは 0=ま下
function person(w, p = {}) {
  const { aL = -.35, aR = .35, lL = -.12, lR = .12, mood = 'ok', prop, propR = 0 } = p, sk = w.skin || '#ffd9b8';
  if (!p.wet) { for (const [x, a] of [[-.08, lL], [.08, lR]]) { const [X, Y] = limb(x, -.26, a, .22, .1, w.pants); oval(X + .025, Y + .015, .075, .045, w.shoe || '#5a4650', true); } }
  const back = limb(-.15, -.51, aL, .26, .085, w.sleeve || w.shirt); oval(...back, .05, .05, sk, true);
  box(-.19, -.6, .38, .37, .11, w.shirt, true);
  if (w.stripe) { g.save(); g.beginPath(); g.roundRect(-.185, -.595, .37, .36, .11); g.clip(); g.fillStyle = w.stripe; for (const y of [-.54, -.42, -.3]) g.fillRect(-.2, y, .4, .055); g.restore(); }
  if (w.badge) oval(.09, -.48, .035, .035, '#ffd23f', true);
  if (w.apron) box(-.11, -.52, .22, .3, .04, w.apron, true);
  // 頭
  if (w.hair === 'long') box(-.25, -.95, .5, .42, .2, w.hairC, true);
  oval(-.215, -.76, .045, .05, sk, true); oval(.215, -.76, .045, .05, sk, true); oval(0, -.78, .215, .205, sk, true);
  g.save(); g.beginPath(); g.ellipse(0, -.78, .21, .2, 0, 0, TAU); g.clip(); g.fillStyle = w.hairC;
  if (w.hair === 'short' || w.hair === 'bun') { g.beginPath(); g.ellipse(-.02, -.99, .3, .15, .08, 0, TAU); g.fill(); }
  if (w.hair === 'long') { g.beginPath(); g.ellipse(-.1, -.98, .22, .16, -.3, 0, TAU); g.ellipse(.14, -.98, .18, .14, .4, 0, TAU); g.fill(); }
  if (w.hair === 'bald') { g.fillRect(-.22, -.84, .055, .14); g.fillRect(.165, -.84, .055, .14); }
  if (w.mask) { g.fillStyle = w.mask; g.fillRect(-.3, -.86, .6, .13); }
  g.restore();
  if (w.hair === 'bun') oval(0, -1.02, .09, .08, w.hairC, true);
  g.lineWidth = .026; g.fillStyle = INK;
  const ey = -.79;
  if (mood === 'scared') { for (const d of [-.08, .1]) { oval(d, ey, .045, .055, '#fff', true); oval(d + .01, ey, .014, .018, INK); } oval(.01, -.66, .05, .062, '#a02b3a', true); }
  else if (mood === 'out') { g.beginPath(); for (const d of [-.08, .1]) { g.moveTo(d - .03, ey - .03); g.lineTo(d + .03, ey + .03); g.moveTo(d + .03, ey - .03); g.lineTo(d - .03, ey + .03); } g.stroke(); oval(.01, -.67, .045, .03, '#a02b3a', true); }
  else if (mood === 'sleep' || mood === 'yum') { g.beginPath(); for (const d of [-.08, .1]) { g.moveTo(d - .035, ey); g.quadraticCurveTo(d, ey + (mood === 'yum' ? -.05 : .04), d + .035, ey); } g.stroke(); if (mood === 'yum') oval(.01, -.68, .035 + .015 * sin(time * 12), .025 + .014 * sin(time * 12), '#a02b3a', true); else oval(.01, -.68, .018, .018, INK); }
  else if (mood === 'sad') { oval(-.08, ey, .02, .028, INK); oval(.1, ey, .02, .028, INK); g.beginPath(); g.arc(.01, -.63, .045, Math.PI + .4, -.4); g.stroke(); oval(.13, ey + .07, .02, .03, '#6cc4f0', true); }
  else { oval(-.08, ey, .023, .032, w.mask ? '#fff' : INK); oval(.1, ey, .023, .032, w.mask ? '#fff' : INK); g.beginPath(); g.arc(.01, -.72, .05, .25, Math.PI - .25); g.stroke(); }
  oval(-.14, -.71, .03, .02, 'rgba(255,110,110,.5)'); oval(.16, -.71, .03, .02, 'rgba(255,110,110,.5)');
  if (w.beard) { g.beginPath(); g.ellipse(.01, -.735, .07, .025, 0, 0, TAU); g.fillStyle = w.beard; g.fill(); g.stroke(); }
  if (w.glass) { oval(-.08, ey, .055, .05, null, true); oval(.1, ey, .055, .05, null, true); g.beginPath(); g.moveTo(-.025, ey); g.lineTo(.045, ey); g.stroke(); }
  if (w.hat === 'cap') { g.beginPath(); g.moveTo(-.2, -.87); g.bezierCurveTo(-.2, -1.09, .2, -1.09, .2, -.87); g.closePath(); g.fillStyle = w.hatC; g.fill(); g.stroke(); box(.05, -.91, .27, .055, .03, w.hatC, true); }
  if (w.hat === 'straw') { oval(0, -.9, .36, .07, w.hatC, true); g.beginPath(); g.moveTo(-.18, -.91); g.bezierCurveTo(-.18, -1.12, .18, -1.12, .18, -.91); g.closePath(); g.fillStyle = w.hatC; g.fill(); g.stroke(); g.fillStyle = '#d8362f'; g.fillRect(-.17, -.955, .34, .045); }
  if (w.hat === 'knit') { g.beginPath(); g.moveTo(-.215, -.85); g.bezierCurveTo(-.23, -1.12, .23, -1.12, .215, -.85); g.closePath(); g.fillStyle = w.hatC; g.fill(); g.stroke(); box(-.235, -.905, .47, .07, .035, w.hatC, true); }
  if (w.hat === 'police') { g.beginPath(); g.moveTo(-.2, -.88); g.lineTo(-.26, -1.02); g.quadraticCurveTo(0, -1.13, .26, -1.02); g.lineTo(.2, -.88); g.closePath(); g.fillStyle = '#2d4f9e'; g.fill(); g.stroke(); box(-.2, -.92, .47, .05, .025, '#1d2f63', true); oval(.02, -.99, .035, .035, '#ffd23f', true); }
  if (w.hat === 'nurse') { box(-.13, -1.03, .26, .11, .03, '#fff', true); g.fillStyle = '#d8362f'; g.fillRect(-.012, -1.01, .024, .07); g.fillRect(-.036, -.987, .072, .024); }
  // 手前のうで
  const hand = limb(.15, -.51, aR, .26, .085, w.sleeve || w.shirt);
  if (prop) { g.save(); g.translate(...hand); g.rotate(propR); g.lineWidth = .03; prop(); g.restore(); g.lineWidth = .03; g.strokeStyle = INK; }
  oval(...hand, .05, .05, sk, true);
}
// 全員おとな（最後に おさけを飲むから）
const CREW = [
  { shirt: '#fffdf5', pants: '#3f6fb5', hair: 'short', hairC: '#4a342c', hat: 'cap', hatC: '#d8362f', main: true },
  { shirt: '#ff8fb0', pants: '#7a5aa8', hair: 'long', hairC: '#8a5232' },
  { shirt: '#6cbf6a', pants: '#8a6a48', hair: 'bald', hairC: '#d9d9de', beard: '#e8e8ec', glass: true },
  { shirt: '#ffc62e', pants: '#3f6fb5', hair: 'short', hairC: '#2f2a35', beard: '#2f2a35', skin: '#e9b98f' },
  { shirt: '#9a7fe0', pants: '#4a4a6a', hair: 'bun', hairC: '#b9b4bd', glass: true },
  { shirt: '#3fb8c4', pants: '#a55a3a', hair: 'short', hairC: '#c9843a', hat: 'straw', hatC: '#f1cd7c' }
];
// 町の人たち（みんな おとな）。ぶっとぶときに 出てくる
const TOWN = Array.from({ length: 32 }, (_, i) => ({ shirt: pick(['#ff8fb0', '#6cbf6a', '#ffc62e', '#9a7fe0', '#3fb8c4', '#ff8a5a', '#fffdf5', '#4f82d8']), pants: pick(['#3f6fb5', '#7a5aa8', '#8a6a48', '#4a4a6a']), skin: pick(['#ffd9b8', '#ffd9b8', '#e9b98f', '#c98f66']), hair: ['short', 'long', 'bald', 'bun'][i % 4], hairC: pick(['#4a342c', '#2f2a35', '#8a5232', '#c9843a', '#b9b4bd']), glass: i % 5 === 0, beard: i % 7 === 2 ? '#4a342c' : null, hat: i % 6 === 1 ? 'cap' : i % 6 === 4 ? 'straw' : null, hatC: i % 6 === 4 ? '#f1cd7c' : pick(['#d8362f', '#3f8ef0', '#3fae72']) }));
const COP = { shirt: '#4f82d8', pants: '#1d2f63', hair: 'short', hairC: '#2f2a35', hat: 'police', badge: true };
const NURSE = { shirt: '#ffffff', pants: '#ffffff', hair: 'bun', hairC: '#6a4030', hat: 'nurse', apron: '#ffd9e4' };
const crook = () => ({ shirt: '#fffdf5', stripe: pick(['#3b2a33', '#7a3fa0', '#c2412f', '#2f7a4a']), pants: '#5a5566', hair: 'none', hairC: '#333', hat: 'knit', hatC: pick(['#4a5a4a', '#5b4a7a', '#4a4550']), mask: '#3b2a33' });

function orang(o = {}) {                   // オランウータン。おしりが (0,0)
  const c = '#e2763a', d = '#c55c26', { up = 0, mood } = o;
  oval(-.17, -.05, .15, .08, d, true); oval(.17, -.05, .15, .08, d, true);
  const a = limb(-.24, -.5, mix(-.5, -2.7, up), .42, .11, c), b = limb(.24, -.5, mix(.5, 2.7, up), .42, .11, c); oval(...a, .07, .07, '#7d4a3a', true); oval(...b, .07, .07, '#7d4a3a', true);
  oval(0, -.32, .3, .32, c, true); oval(0, -.27, .17, .19, '#f2a468'); oval(0, -.74, .27, .25, c, true); for (const x of [-.08, 0, .08]) { g.beginPath(); g.moveTo(x, -.97); g.lineTo(x * 1.7, -1.08); g.stroke(); }
  oval(-.17, -.72, .09, .16, '#8d5a48', false); oval(.17, -.72, .09, .16, '#8d5a48', false); oval(0, -.77, .16, .11, '#efb48c'); oval(0, -.63, .14, .1, '#efb48c', true);
  if (mood === 'dizzy') { g.lineWidth = .025; g.beginPath(); for (const x of [-.07, .07]) { g.moveTo(x - .03, -.81); g.lineTo(x + .03, -.75); g.moveTo(x + .03, -.81); g.lineTo(x - .03, -.75); } g.stroke(); oval(0, -.62, .05, .04, '#a02b3a', true); }
  else if (mood === 'sleep') { g.beginPath(); g.moveTo(-.1, -.78); g.lineTo(-.04, -.78); g.moveTo(.04, -.78); g.lineTo(.1, -.78); g.stroke(); }
  else { oval(-.07, -.78, .025, .03, INK); oval(.07, -.78, .025, .03, INK); g.beginPath(); g.arc(0, -.66, .07, .2, Math.PI - .2); g.stroke(); }
}
function shark(open) {                     // 立ちあがって 口をあける サメ。水面が (0,0)
  poly('#6f8fb0', true, [-.42, -.25], [-.85, .02], [-.4, .06]);
  poly('#6f8fb0', true, [.42, -.25], [.85 + .05 * sin(time * 10), -.35 + .12 * sin(time * 10)], [.4, .06]);
  g.beginPath(); g.moveTo(-.5, .5); g.bezierCurveTo(-.6, -.6, -.3, -1.15, 0, -1.3); g.bezierCurveTo(.3, -1.15, .6, -.6, .5, .5); g.closePath(); g.fillStyle = '#7fa1c4'; g.fill(); g.stroke();
  g.save(); g.clip(); oval(0, .05, .36, .62, '#f4f8fb'); g.restore();
  const h = .06 + .25 * open; g.beginPath(); g.ellipse(0, -.52, .33, h, 0, 0, TAU); g.fillStyle = '#b8374a'; g.fill(); g.stroke();
  g.save(); g.clip(); oval(0, -.52 + h * .75, .2, h * .5, '#ff8f9d'); g.fillStyle = '#fff'; for (let i = -4; i < 5; i++) { g.beginPath(); g.moveTo(i * .08 - .04, -.54 - h); g.lineTo(i * .08 + .04, -.54 - h); g.lineTo(i * .08, -.54 - h * .45); g.fill(); } g.restore();
  oval(-.2, -.88, .055, .07, '#fff', true); oval(.2, -.88, .055, .07, '#fff', true); oval(-.19, -.88, .03, .042, INK); oval(.19, -.88, .03, .042, INK); oval(-.32, -.72, .06, .035, 'rgba(255,120,140,.55)'); oval(.32, -.72, .06, .035, 'rgba(255,120,140,.55)');
}
function octo() { for (let i = 0; i < 5; i++) { const x = (i - 2) * .11, w = sin(time * 9 + i) * .05; for (const [c, q] of [[INK, .13], ['#ff6f7d', .08]]) { g.strokeStyle = c; g.lineWidth = q; g.beginPath(); g.moveTo(x, -.1); g.quadraticCurveTo(x * 1.6, .02, x * 1.9 + w, .1); g.stroke(); } } g.strokeStyle = INK; g.lineWidth = .035; oval(0, -.25, .27, .25, '#ff6f7d', true); oval(-.09, -.25, .045, .055, '#fff', true); oval(.09, -.25, .045, .055, '#fff', true); oval(-.085, -.24, .02, .028, INK); oval(.095, -.24, .02, .028, INK); oval(0, -.13, .045, .035, '#d8434f', true); }
function castle(fire) {                    // 砂の城（ロケットにもなる）
  if (fire) for (const [c, q] of [['#ff8a1f', 1], ['#ffe14d', .55]]) { g.beginPath(); g.moveTo(-.28 * q, 0); g.quadraticCurveTo(-.2 * q, .4 * q, 0, (.85 + .2 * sin(time * 40)) * q); g.quadraticCurveTo(.2 * q, .4 * q, .28 * q, 0); g.closePath(); g.fillStyle = c; g.fill(); }
  const c = '#ecc27a', d = '#d9a95c'; box(-.42, -.34, .84, .36, .03, c, true); for (const x of [-.42, .22]) { box(x, -.62, .2, .64, .02, c, true); poly(d, true, [x - .04, -.6], [x + .1, -.84], [x + .24, -.6]); }
  box(-.14, -.72, .28, .4, .02, c, true); poly('#d8362f', true, [0, -1.1], [.2, -1.02], [0, -.94]); g.beginPath(); g.moveTo(0, -.72); g.lineTo(0, -1.1); g.stroke(); g.beginPath(); g.moveTo(-.1, .02); g.lineTo(-.1, -.14); g.arc(0, -.14, .1, Math.PI, 0); g.lineTo(.1, .02); g.closePath(); g.fillStyle = '#8a6238'; g.fill(); g.stroke(); oval(-.045, -.53, .02, .03, INK); oval(.045, -.53, .02, .03, INK);
}
function ufo() { oval(0, -.16, .24, .24, '#c4f2ff', true); oval(0, -.17, .1, .11, '#8fe06a', true); oval(-.035, -.19, .025, .035, INK); oval(.035, -.19, .025, .035, INK); oval(0, 0, .55, .16, '#b9a5f0', true); for (let i = -2; i < 3; i++) oval(i * .2, .03 - Math.abs(i) * .015, .04, .04, (i + Math.floor(time * 5)) % 2 ? '#ffe14d' : '#ff7fb0', true); }
function poo() { g.lineWidth = .05; const c = '#a8703f'; oval(0, -.12, .42, .17, c, true); oval(0, -.33, .31, .15, c, true); oval(0, -.52, .2, .12, c, true); g.beginPath(); g.moveTo(-.12, -.58); g.quadraticCurveTo(-.02, -.7, .08, -.84); g.quadraticCurveTo(.17, -.68, .12, -.56); g.closePath(); g.fillStyle = c; g.fill(); g.stroke(); oval(-.11, -.33, .05, .065, '#fff'); oval(.11, -.33, .05, .065, '#fff'); oval(-.1, -.32, .025, .035, INK); oval(.12, -.32, .025, .035, INK); g.beginPath(); g.arc(0, -.2, .1, .2, Math.PI - .2); g.stroke(); }
function whale() { g.beginPath(); g.moveTo(-.6, .5); g.bezierCurveTo(-.75, -.4, -.2, -.62, .15, -.5); g.bezierCurveTo(.55, -.4, .65, 0, .6, .5); g.closePath(); g.fillStyle = '#4a78c8'; g.fill(); g.stroke(); oval(.02, .32, .5, .2, '#eaf3fb'); oval(-.3, -.05, .045, .06, INK); oval(.3, -.05, .045, .06, INK); g.beginPath(); g.arc(0, .02, .15, .3, Math.PI - .3); g.stroke(); oval(-.4, .06, .06, .035, 'rgba(255,150,170,.6)'); oval(.4, .06, .06, .035, 'rgba(255,150,170,.6)'); }
function melon() { oval(0, 0, .5, .5, '#5fbf58', true); g.save(); g.clip(); g.strokeStyle = '#2c7a3b'; g.lineWidth = .08; for (const x of [-.34, -.12, .12, .34]) { g.beginPath(); g.moveTo(x * .4, -.5); g.bezierCurveTo(x * 2 + .08, -.2, x * 1.4 - .08, .2, x * .4, .5); g.stroke(); } g.restore(); g.strokeStyle = INK; g.lineWidth = .03; oval(-.13, -.05, .04, .055, INK); oval(.13, -.05, .04, .055, INK); g.beginPath(); g.arc(0, .06, .09, .2, Math.PI - .2); g.stroke(); }

function bubble(text, x, y, px, spiky) {
  g.save(); g.font = `${px}px "Mochiy Pop One",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  const w = g.measureText(text).width / 2 + px * .75, h = px * (spiky ? 1.05 : .95), m = w * (spiky ? 1.22 : 1) + 8, cx = lim(x, m, Math.max(m, W - m)); g.translate(cx, y - h - px * .7);
  const tail = lim(x - cx, -w * .6, w * .6), shape = () => { g.beginPath(); if (spiky) for (let i = 0; i < 32; i++) { const a = i / 32 * TAU, q = i % 2 ? 1 : 1.22; g.lineTo(cos(a) * w * q, sin(a) * h * q); } else g.ellipse(0, 0, w, h, 0, 0, TAU); g.closePath(); g.moveTo(tail + px * .4, h * .7); g.lineTo(x - cx, h + px * .7); g.lineTo(tail - px * .4, h * .7); g.closePath(); };
  g.strokeStyle = INK; g.lineWidth = px * .22; shape(); g.stroke(); shape(); g.fillStyle = '#fff'; g.fill(); g.fillStyle = spiky ? '#d3202f' : INK; g.fillText(text, 0, px * .04); g.restore();
}

// ================= 景色（1回だけ描く） =================
function paint(f) { const c = document.createElement('canvas'); c.width = W * dpr; c.height = H * dpr; const keep = g; g = c.getContext('2d'); g.scale(dpr, dpr); f(); g = keep; return c; }
const grad = (y0, y1, a, b) => { const q = g.createLinearGradient(0, y0, 0, y1); q.addColorStop(0, a); q.addColorStop(1, b); return q; };
function cloudAt(x, y, s) { for (const [c, d] of [['#d5ebf5', .12], ['#fff', 0]]) for (const [dx, dy, r] of [[-1, .1, .5], [-.3, -.2, .7], [.5, -.1, .6], [1.1, .12, .42]]) oval(x + dx * s, y + (dy + d) * s, r * s, r * s * .78, c); }
function treeAt(x, y, s) { g.fillStyle = '#8a5a3a'; g.fillRect(x - s * .08, y - s * .5, s * .16, s * .53); for (const [c, k] of [['#3f9650', 0], ['#5fb562', -.08]]) for (const [dx, dy, a] of [[-.27, -.6, .32], [.27, -.6, .32], [0, -.92, .38]]) oval(x + (dx + k) * s, y + (dy + k) * s, a * s * (k ? .75 : 1), a * s * (k ? .75 : 1), c); }
function yard() {
  g.fillStyle = grad(0, H * .5, '#6fc8f0', '#dbf4fb'); g.fillRect(0, 0, W, H); cloudAt(W * .2, H * .24, S * .06); cloudAt(W * .86, H * .19, S * .07);
  const b = H * .485, w = S * .62, h = S * .3, x = W * .52;
  treeAt(W * .06, b, S * .26); treeAt(W * .96, b, S * .23);
  g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = S * .007;                // 家
  g.fillStyle = '#ffeed2'; g.fillRect(x - w / 2, b - h, w, h); g.fillStyle = '#f0d6ae'; g.fillRect(x - w / 2, b - h * .1, w, h * .1);
  poly('#d95f4a', true, [x - w * .58, b - h * .95], [x - w * .38, b - h * 1.62], [x + w * .38, b - h * 1.62], [x + w * .58, b - h * .95]);
  g.strokeStyle = 'rgba(120,40,30,.35)'; g.lineWidth = S * .005; for (const k of [.2, .42, .64, .86]) { g.beginPath(); g.moveTo(x - w * (.58 - .2 * k), b - h * (.95 + .67 * k)); g.lineTo(x + w * (.58 - .2 * k), b - h * (.95 + .67 * k)); g.stroke(); }
  g.strokeStyle = INK; g.lineWidth = S * .006; box(x + w * .16, b - h * .72, w * .24, h * .4, S * .008, '#a9e0f2', true); g.beginPath(); g.moveTo(x + w * .28, b - h * .72); g.lineTo(x + w * .28, b - h * .32); g.stroke();
  box(x - w * .4, b - h * .72, w * .46, h * .72, S * .006, '#bfe9f5', true); g.beginPath(); g.moveTo(x - w * .17, b - h * .72); g.lineTo(x - w * .17, b); g.stroke(); g.fillStyle = 'rgba(255,255,255,.6)'; for (const k of [-.36, -.12]) poly('rgba(255,255,255,.6)', false, [x + w * k, b - h * .1], [x + w * (k + .1), b - h * .65], [x + w * (k + .15), b - h * .65], [x + w * (k + .05), b - h * .1]);
  box(x - w * .45, b - h * .05, w * .56, h * .1, S * .006, '#c98b4e', true);
  g.fillStyle = grad(b, H, '#a5dc72', '#5cb14c'); g.fillRect(0, b + S * .006, W, H);
  g.fillStyle = '#e8cf9c'; g.beginPath(); g.ellipse(W * .5, H * .57, W * .75, H * .036, 0, 0, TAU); g.fill();   // どろぼうの とおり道
  for (let i = 0; i < 40; i++) { const px = i * .618 % 1 * W, d = i * .377 % 1, y = H * (.63 + d * .36), s = S * mix(.007, .014, d); if (i % 4) { g.strokeStyle = '#47963c'; g.lineWidth = s * .5; g.lineCap = 'round'; g.beginPath(); for (const k of [-1, 0, 1]) { g.moveTo(px, y); g.lineTo(px + k * s, y - s * 1.8); } g.stroke(); } else { for (let k = 0; k < 5; k++) oval(px + cos(k * 1.257) * s, y + sin(k * 1.257) * s * .8, s * .6, s * .5, i % 8 ? '#fff' : '#ff9ec4'); oval(px, y, s * .5, s * .4, '#ffd23f'); } }
}
function sea() {
  g.fillStyle = grad(0, H * .4, '#4fb8ee', '#d5f3fb'); g.fillRect(0, 0, W, H); oval(W * .8, H * .2, S * .1, S * .1, '#ffe89a'); oval(W * .8, H * .2, S * .075, S * .075, '#ffd23f'); cloudAt(W * .22, H * .26, S * .07); cloudAt(W * .6, H * .33, S * .045);
  g.fillStyle = '#6fbf7c'; g.beginPath(); g.ellipse(W * .1, H * .405, W * .26, H * .045, 0, 0, TAU); g.fill();
  g.fillStyle = grad(H * .4, H * .76, '#1f86cf', '#4fd0de'); g.fillRect(0, H * .4, W, H);
  g.fillStyle = '#fff'; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W + 8; x += 8) g.lineTo(x, H * .752 + sin(x / W * 9) * H * .008); g.lineTo(W, H); g.fill();
  g.fillStyle = grad(H * .76, H, '#ffe9ad', '#f2cc82'); g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W + 8; x += 8) g.lineTo(x, H * .766 + sin(x / W * 9 + .3) * H * .008); g.lineTo(W, H); g.fill();
  g.strokeStyle = INK; g.lineWidth = S * .006; g.lineJoin = 'round'; const px = W * .9, py = H * .93, r = S * .14;   // パラソル
  g.lineWidth = S * .012; g.beginPath(); g.moveTo(px, py); g.lineTo(px - r * .12, py - r * 1.2); g.stroke(); g.lineWidth = S * .006;
  for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(px - r * .16, py - r * 1.75); g.quadraticCurveTo(px - r * 1.1 + i * r * .55, py - r * 1.55, px - r * 1.05 + i * r * .5, py - r * .95); g.quadraticCurveTo(px - r * .8 + i * r * .5, py - r * 1.1, px - r * .55 + i * r * .5, py - r * .95); g.quadraticCurveTo(px - r * .55 + i * r * .55, py - r * 1.55, px - r * .16, py - r * 1.75); g.fillStyle = i % 2 ? '#fffdf5' : '#ff6f61'; g.fill(); g.stroke(); }
  at(W * .07, H * .965, S * .07, () => { poly('#ff8a3c', true, [0, -.5], [.15, -.12], [.5, -.12], [.22, .1], [.33, .45], [0, .24], [-.33, .45], [-.22, .1], [-.5, -.12], [-.15, -.12]); });
}
function resize() {
  W = stage.clientWidth; H = stage.clientHeight; if (!W || !H) return;
  S = Math.min(Math.sqrt(W * H), W * 1.35); dpr = Math.min(devicePixelRatio || 1, 2); cv.width = W * dpr; cv.height = H * dpr;
  bgYard = paint(yard); bgSea = paint(sea);
  bgNight = paint(() => { g.drawImage(bgYard, 0, 0, W, H); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#4a5caa'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; for (let i = 0; i < 60; i++) oval(i * .618 % 1 * W, i * .377 % 1 * H * .22, S * .003, S * .003, '#fff6cf'); oval(W * .14, H * .19, S * .055, S * .055, '#ffe98f'); });
}

// ================= あそびの ながれ =================
let scene = 'title', t = 0, time = 0, laps = 0, fish = 0, sayTimer, wipe = 0;
let crew = [], chosen = null, thief = null, thiefIn = 2, ape = null, apeIn = 8, digT = 0, strokes = 0, flying = [], pile = [], bits = [], cues = {}, ev = null, evBag = [];
const once = (k, f) => { if (!cues[k]) { cues[k] = true; f(); } };
function say(text, ms = 1600) { clearTimeout(sayTimer); $('say').innerHTML = ''; if (!text) return; const e = document.createElement('span'); e.textContent = text; $('say').append(e); if (ms) sayTimer = setTimeout(() => say(''), ms); }
function hud() { $('lap').textContent = laps; $('fish').textContent = fish; }
function to(s) { scene = s; ev = null; t = 0; cues = {}; bits = []; wipe = 1; }
// 立つ場所（画面に対する割合）
const HOME = [[.5, .87], [.17, .72], [.83, .72], [.15, .93], [.86, .93], [.5, .69]];
const POOL = [[.46, .6], [.18, .53], [.8, .53], [.2, .685], [.8, .68], [.52, .485],
  [.13, .9], [.49, .9], [.7, .84], [.8, .965], [.4, .96], [.1, .81]];             // 6番から先は 砂浜
const BEACH = 12, CASTLE = [.31, .9];     // 6・7番は砂の城づくり、8〜11番は くつろぐ人
for (let n = 0; POOL.length < 6 + TOWN.length && n < 9000; n++) { const p = [rnd(.05, .95), rnd(.435, .73)]; if (POOL.every((q, i) => Math.hypot((p[0] - q[0]) * (i < 6 ? 1 : 1.25), (p[1] - q[1]) * 2.1) > (i < 6 ? .15 : .12) * (n < 5000 ? 1 : .8))) POOL.push(p); }
const FIRE = [[.5, .67], [.24, .72], [.76, .72], [.13, .86], [.87, .86], [.5, .965]];
const big = i => i > 5 && i < BEACH ? S * .19 : i > 5 ? S * mix(.1, .16, (POOL[i][1] - .43) / .3) : S * (i ? .2 : .27);

function toYard(back) {
  to('yard'); chosen = null; thief = null; thiefIn = rnd(1, 2.6); digT = 0; flying = [];
  crew = CREW.map((w, i) => ({ w, i, x: HOME[i][0] * W, y: HOME[i][1] * H, in: back ? .2 + i * .09 : 0 }));
}
function blast(c) {
  chosen = c; to('blast'); boom(); wipe = 0; thief = null;
  for (const p of crew) { const d = p === c ? 0 : (p.x < c.x ? -1 : 1); p.x0 = p.x; p.y0 = p.y; p.vx = d * rnd(.25, .6) * W; p.vy = -rnd(1.35, 1.7) * H; p.vr = (d || 1) * rnd(7, 12); p.wait = p === c ? .75 : rnd(0, .12); }
  for (let i = 6; i < POOL.length; i++) {  // 町じゅうから 飛んでくる
    const from = i % 3, x = from === 0 ? rnd(.05, .95) * W : from === 1 ? -S * .1 : W + S * .1, y = from ? rnd(.6, 1) * H : H * 1.12;
    crew.push({ w: TOWN[i - 6], i, x, y, x0: x, y0: H * 2, vx: (from === 0 ? rnd(-.25, .25) : from === 1 ? rnd(.2, .7) : -rnd(.2, .7)) * W, vy: -rnd(1.35, 1.75) * H, vr: rnd(-11, 11), wait: rnd(.25, 1.3) });
  }
  scream(3);
  puff(c.x, c.y - S * .1, ['#ffe14d', '#ff9426', '#fff'], 30, .8); say('まちじゅう ぶっとべー！！', 2000);
}
function toSea() { to('sea'); chosen = null; crew.forEach((c, i) => { c.wait = .1 + (i < 6 ? i * .16 : (i % 14) * .1); c.in = false; }); }
const pooLap = () => laps === POO_LAP - 1;
function startShark(c) { say(''); chosen = c; to('shark'); wipe = 0; tone('sine', 700, 1300, .2, .3); }
const EVENTS = {                          // 海で なにが おきるか わからない しかけ
  rocket: ['すなの しろが ロケット！？', () => { hiss('lowpass', 400, 1800, 1.6, .6, .4); tone('sawtooth', 70, 260, 1.5, .15, .4); }],
  whale: ['クジラが ドーン！', () => { boom(); hiss('bandpass', 1200, 3200, 1.8, .4, .6); }],
  octo: ['あたまに タコ！？', () => { for (let i = 0; i < 7; i++) tone('sine', 300 + i * 50, 140, .16, .3, .45 + i * .09); }],
  ufo: ['UFOが きた！', () => { for (let i = 0; i < 8; i++) tone('sine', i % 2 ? 700 : 480, i % 2 ? 480 : 700, .4, .16, i * .4); }],
  melon: ['でっかい スイカ！', () => { hiss('lowpass', 260, 160, 3, .6); }]
};
function startEvent() {
  if (!evBag.length) evBag = Object.keys(EVENTS).sort(() => Math.random() - .5);
  const k = evBag.pop(); ev = { k, t: 0, c: crew[1 + Math.random() * 5 | 0] }; say(EVENTS[k][0], 2200); EVENTS[k][1]();
}
function eventStep(dt) {
  if (!ev) return; ev.t += dt; const e = ev;
  if (e.k === 'whale') { if (e.t > .5 && !e.a) { e.a = 1; crew.forEach(c => c.hop = 1); } if (e.t > .6 && e.t < 2.7) for (let i = 0; i < 3; i++) if (bits.length < 190) bits.push({ x: W * .3 + rnd(-.01, .01) * S, y: H * .31, vx: rnd(-.32, .32) * S, vy: -rnd(.4, .62) * S, c: pick(['#fff', '#bff0fa', '#7fd6f5']), a: 0, r: S * rnd(.006, .014) }); }
  if (e.k === 'melon') for (const c of crew) if (c.i > 5 && c.i < BEACH && !c.hop && Math.abs(POOL[c.i][0] * W - melonX()) < S * .14) { c.hop = 1; tone('sine', 300, 700, .15, .2); }
  if (e.k === 'rocket') { if (e.t < 1.6) puff(CASTLE[0] * W, CASTLE[1] * H - rocketY(), ['#fff', '#f2dcae'], 2, .2); if (e.t > 3.3 && !e.a) { e.a = 1; thud(); puff(CASTLE[0] * W, CASTLE[1] * H, ['#ecc27a', '#fff'], 14, .35); } }
  if (e.t > 3.6) ev = null;
}
const melonX = () => mix(-S * .2, W + S * .2, lim((ev.t - .2) / 3.2));
const rocketY = () => !ev || ev.k !== 'rocket' ? 0 : ev.t < .5 ? 0 : ev.t < 2.6 ? (ev.t - .5) ** 2 * H * .55 : (1 - lim((ev.t - 2.6) / .7) ** 2) * H * 1.1;
function catchThief() { say(''); play('gya', 1.1, .8); to('globe'); thief = { w: thief.w }; }
// ギフトボックス：どろぼうを つかまえたときと、10しゅう できたときに もらえる
const GIFTS = [
  { name: 'くるまの おもちゃ！', n: 1, k: 'car' }, { name: 'ロボットの おもちゃ！', n: 1, k: 'robot' }, { name: 'くまの ぬいぐるみ！', n: 1, k: 'bear' }, { name: 'つみき！', n: 6, k: 'block' }, { name: 'きょうりゅうの おもちゃ！', n: 1, k: 'dino' },
  { name: 'おとなに ビール 10ぽん！', n: 10, k: 'beer' }, { name: 'スイカ 3こ！', n: 3, k: 'melon' }
];
let gift = null, giftBag = [];
function toGift(next) {
  to('gift'); thief = null; ape = null; if (!giftBag.length) giftBag = [...GIFTS].sort(() => Math.random() - .5);
  gift = { ...giftBag.pop(), next, open: -1 }; say(next === 'fire' ? '10しゅう！ プレゼント！' : 'うまく できた！ プレゼント！', 1900);
}
function openGift() {
  if (gift.open >= 0 || t < .9) return; gift.open = 0; tone('square', 300, 900, .12, .12); [523, 659, 784, 1047].forEach((f, i) => tone('triangle', f, f, .3, .3, .1 + i * .1));
  puff(W / 2, H * .62, ['#ff5a4f', '#ffe14d', '#3b8df0', '#3fbf6a', '#ff7fb0', '#fff'], 60, 1.1); say(gift.name, 3000);
}
function endGift() { if (gift.next === 'fire') { to('fire'); thief = null; ape = null; } else toYard(false); }
function lapDone() { laps++; hud(); if (laps >= LAPS) toGift('fire'); else { toYard(true); say(`${laps}しゅう！`, 1200); } }

function puff(x, y, cols, n, p) { for (let i = 0; i < n && bits.length < 200; i++) { const a = rnd(0, TAU); bits.push({ x, y, vx: cos(a) * rnd(.2, 1) * S * p, vy: sin(a) * rnd(.2, 1) * S * p - S * p * .5, c: pick(cols), a: 0, r: S * rnd(.007, .018) }); } }
function dropApe(x, y) { ape = { x, floor: y, y: -S * .1, vy: 0, st: 'fall', t: 0, r: 0 }; }
function apeStep(dt) {
  if (!ape) { if ((scene === 'yard' || scene === 'sea' && !pooLap()) && (apeIn -= dt) <= 0) { apeIn = rnd(...ORANG_EVERY); dropApe(rnd(.25, .75) * W, H * (scene === 'sea' ? .87 : .79)); } return; }
  const a = ape; a.t += dt;
  if (a.st === 'fall') { a.vy += S * 2.6 * dt; a.y += a.vy * dt; a.r += dt * 6; if (a.y >= a.floor) { a.y = a.floor; a.st = 'land'; a.t = 0; a.r = 0; thud(); puff(a.x, a.y, ['#f2e2bb', '#fff'], 16, .4); crew.forEach(c => c.hop = 1); say('オランウータン！？', 1300); } }
  else if (a.st === 'land' && a.t > 3.6 && scene !== 'fire') { a.st = 'jump'; a.vy = -S * 2.3; tone('sine', 300, 900, .3, .25); }
  else if (a.st === 'jump') { a.y += a.vy * dt; a.r += dt * 8; if (a.y < -S * .3) ape = null; }
}

function step(dt) {
  t += dt; time += dt; wipe = Math.max(0, wipe - dt * 2.6);
  for (const b of bits) { b.a += dt * 1.5; b.vy += S * 1.2 * dt; b.x += b.vx * dt; b.y += b.vy * dt; } bits = bits.filter(b => b.a < 1);
  for (const c of crew) c.hop = Math.max(0, (c.hop || 0) - dt * 2.8);
  for (const f of flying) { f.vy += S * 2 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.r += f.vr * dt; if (f.vy > 0 && f.y > f.floor && !f.d) { f.d = true; pile.push({ x: f.x / W, y: f.floor / H, r: rnd(-.5, .5), f: f.vx < 0 ? -1 : 1 }); if (pile.length > 34) pile.shift(); } } flying = flying.filter(f => !f.d);
  if (scene !== 'title') apeStep(dt);

  if (scene === 'yard' || scene === 'title') {
    digT += dt / DIG;
    if (digT >= 1) {
      digT -= 1; strokes++; const c = crew[0];
      if (scene === 'yard' && t > 1) {
        zaku(); const hx = c.x + big(0) * .52, hy = c.y - S * .01; puff(hx, hy, ['#8a5a36', '#a9713f'], 6, .22);
        for (let n = Math.random() < .2 ? 5 : pick([1, 2, 2]); n--;) { fish++; hud(); flying.push({ x: hx, y: hy, vx: rnd(-.62, .5) * S, vy: -rnd(.75, 1.05) * S, r: rnd(0, 6), vr: rnd(-9, 9), floor: H * rnd(.78, .97) }); }
      }
    }
    if (scene === 'title') return;
    if (!thief && (thiefIn -= dt) <= 0) thief = { w: crook(), x: -S * .15, y: H * .575 };
    if (thief) { thief.x += S * .5 * dt; if (thief.x > W + S * .2) { thief = null; thiefIn = rnd(...THIEF_EVERY); } }
  } else if (scene === 'blast') {
    for (const p of crew) if (t > p.wait) { if (p === chosen) once('self', () => { boom(); puff(p.x, p.y, ['#ffe14d', '#fff'], 14, .5); }); p.vy += H * .9 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot = (p.rot || 0) + p.vr * dt; }
    if (t > 2.6) { crew.forEach(p => p.rot = 0); toSea(); }
  } else if (scene === 'sea') {
    crew.forEach((c, i) => { if (!c.in && t > c.wait + .55) { c.in = true; if (i < 6) splash(); puff(POOL[i][0] * W, POOL[i][1] * H, ['#fff', '#bff0fa'], i < 6 ? 10 : 4, .35); } });
    if (t > 1.8) once('hint', () => { if (laps < 2) say('うみを タッチ！', 2200); });
    eventStep(dt);
    if (pooLap()) {                        // みんなの うしろで こっそり…
      if (t > 2.2) once('sneak', () => say('ん？ うしろに だれか いる…', 1500));
      if (t > 3.7) once('fart', () => { fart(); say('ぷ〜〜〜っ', 1150); });
      if (t > 3.7 && t < 4.7 && Math.random() < dt * 22) bits.push({ x: W * .3 + S * .1, y: H * .405, vx: rnd(.1, .4) * S, vy: -rnd(.2, .45) * S, c: pick(['#d9e07a', '#f0eda0', '#c3d46a']), a: 0, r: S * rnd(.012, .026) });
      if (t > 4.9) once('plop', () => { tone('sine', 500, 160, .18, .4); say('うんち しちゃった！', 1400); });
      if (t > 6.6) once('see', () => { crew[5].hop = 1; tone('sine', 500, 900, .15, .25); });              // きづいた人が ごみしょりの人に でんわ
      if (t > 8) once('call', () => { tone('sine', 1300, 1290, .12, .15); tone('sine', 1600, 1590, .12, .15, .14); play('moshi', 1, .9, .4); });
      if (t > 10.4) once('boat', () => hiss('lowpass', 300, 240, 1.4, .4));
      if (t > 12.1) once('kuse', () => { play('kuse', 1, 1); crew.forEach(c => c.hop = 1); });
      if (t > 13) once('run', () => { hiss('lowpass', 260, 700, 1.2, .5); say('にげちゃった！', 1500); });
    }
    if (t > (pooLap() ? 15.5 : 9) && !ev) startShark(crew[Math.random() * 6 | 0]);   // タッチしなくても サメは来る
  } else if (scene === 'shark') {
    if (t > 1.7) once('halo', () => play('halo', 1, .9));
    if (t > 2.75) once('gya', () => { scream(8); say('ギャー！！', 1300); });
    if (t > 3 && Math.random() < dt * 16) { const c = pick(crew); puff(poolX(c) , POOL[c.i][1] * H, ['#fff', '#bff0fa'], 3, .25); }
    if (t > 3) once('sp', () => { splash(); hiss('bandpass', 700, 1500, 1.4, .25); });
    if (t > 5) lapDone();
  } else if (scene === 'globe') {
    for (const k of [.9, 2.7, 4.5]) if (t > k) once('m' + k, () => play('mate', rnd(.95, 1.05), .85));
    if (t > 6.6) once('fall', () => { thud(); say('つかれて バタン！', 1500); });
    if (t > 8.6) { to('hospital'); say('びょういん', 2400); tone('sine', 880, 870, .15, .15, .5); tone('sine', 880, 870, .15, .15, 1.3); tone('sine', 880, 870, .15, .15, 2.1); }
  } else if (scene === 'hospital') { if (t > 3.2) { to('jail'); say('けいむしょ', 2600); } }
  else if (scene === 'jail') {
    if (t > .75) once('bars', () => { thud(); tone('square', 420, 210, .25, .12); });
    if (t > 1.6) once('back', () => { fish++; hud(); tone('sine', 660, 990, .25, .25); say('サケ 1ぽん かえってきた！', 1700); });
    if (t > 3.8) toGift('yard');
  } else if (scene === 'gift') {
    if (t > .55) once('land', thud); if (t > 2) once('hint', () => { if (gift.open < 0) say('はこを タッチ！', 0); });
    if (t > 6) openGift(); if (gift.open >= 0 && (gift.open += dt) > 3.6) endGift();
  } else if (scene === 'fire') {
    if (t < 26 && Math.random() < dt * 9) hiss('bandpass', rnd(900, 3000), 700, .05, .16);
    const cue = (s, k, msg, f) => { if (t > s) once(k, () => { say(msg, 2600); f && f(); }); };
    cue(.4, 'a', 'キャンプファイヤー！'); cue(5, 'b', 'サケを やいて たべる！'); cue(11, 'c', 'おさけで かんぱーい！', () => { tone('sine', 1500, 1480, .5, .2, 1); tone('sine', 1900, 1880, .5, .15, 1.05); }); cue(16, 'd', 'ばんごはんも たべる！'); cue(21.5, 'e', 'おやすみなさい…');
    if (t > 3.2) once('ape', () => dropApe(W * .3, H * .935));
    if (t > 25) once('end', () => $('again').hidden = false);
  }
}
const poolX = c => POOL[c.i][0] * W - (scene === 'shark' && t > 3 ? ((t - 3) ** 2 * .55 + (t - 3) * .12) * W * (1 + c.i * .05) : 0);

// ================= 描く =================
function digger(c, k) {                    // ほっている人
  const s = big(c.i), ph = c.i ? (time / DIG * .8 + c.i * .37) % 1 : digT, down = ph < .45 ? ease(ph / .45) : 1 - ease((ph - .45) / .55), dir = c.i && c.x > W * .6 ? -1 : 1, hop = sin((c.hop || 0) * Math.PI) * s * .25;
  const enter = c.in ? 1 - ease((t - c.in) / .7) : 0, x = c.x - enter * W * 1.1, run = enter > .02 ? time * 16 : 0;
  g.fillStyle = 'rgba(40,60,20,.18)'; g.beginPath(); g.ellipse(x, c.y, s * .3, s * .06, 0, 0, TAU); g.fill();
  if (!enter) { oval(x + dir * s * .52, c.y + s * .02, s * .24, s * .085, '#a9713f'); oval(x + dir * s * .52, c.y + s * .03, s * .18, s * .055, '#4a2f24'); if (!c.i) { oval(x + s * .84, c.y - s * .01, s * .16, s * .1, '#a9713f'); oval(x + s * .84, c.y - s * .04, s * .1, s * .07, '#bd8450'); } }
  at(x, c.y - hop - Math.abs(sin(run)) * s * .08, s, () => person(c.w, run ? { lL: sin(run) * .9, lR: -sin(run) * .9, aL: -sin(run), aR: 1.4 } : { aL: .5 + down * .45, aR: .75 + (1 - down) * .85, lL: -.2, lR: .2, mood: c.hop ? 'scared' : 'ok', prop: shovel, propR: mix(-1.15, -.3, down) }), enter ? 0 : down * .07, dir);
}
function swimmer(c) {
  const s = big(c.i) * 1.05, [px, py] = POOL[c.i], fall = lim((t - (c.wait || 0)) / .55), y0 = py * H, flee = scene === 'shark' && t > 3;
  let x = poolX(c), y = y0 + sin(time * 2 + c.i * 1.7) * s * .03;
  if (scene === 'sea' && fall < 1) { at(mix(px + .25, px, fall) * W, mix(-S * .2, y0, fall * fall), s, () => { g.translate(0, .5); person(c.w, { aL: -2.4, aR: 2.4, lL: -.5, lR: .5, mood: 'scared' }); }, fall * 9); return; }
  const me = c === chosen, seen = scene === 'shark' && t > 2.45, turn = me && seen;
  const lift = ev && ev.k === 'ufo' && ev.c === c ? S * .3 * ease((ev.t - .9) * 1.6) * (1 - ease((ev.t - 2.7) * 2)) : 0;
  if (c.i > 5 && c.i < BEACH) {            // 砂浜の人
    const h2 = sin((c.hop || 0) * Math.PI) * s * .25, relax = c.i > 7 && !seen && !c.hop, run = sin(time * 18 + c.i);
    if (c.i > 7) { g.save(); g.translate(POOL[c.i][0] * W, y0); g.strokeStyle = INK; g.lineWidth = S * .005; box(-s * .62, -s * .09, s * 1.24, s * .2, s * .04, ['#ff9ec4', '#8fd0f5', '#ffe08a', '#a8e0a0'][c.i - 8], true); g.restore(); }
    else { g.fillStyle = 'rgba(120,80,20,.18)'; g.beginPath(); g.ellipse(x, y0, s * .28, s * .05, 0, 0, TAU); g.fill(); }
    at(x, y0 - h2 - lift - (flee ? Math.abs(run) * s * .1 : 0), s, () => {
      if (relax) { g.translate(0, -.1); g.rotate(-Math.PI / 2 + .06); g.translate(0, .5); person(c.w, { aL: -2.6, aR: .3 + .15 * sin(time * 2 + c.i), mood: c.i % 2 ? 'sleep' : 'ok' }); }
      else person(c.w, seen ? { aL: -2.5 + run * .4, aR: 2.5 - run * .4, lL: flee ? run : -.1, lR: flee ? -run : .1, mood: 'scared' } : c.hop || lift ? { aL: -2.5, aR: 2.5, mood: 'scared' } : { aL: .6, aR: 1.1 + .4 * sin(time * 6 + c.i), prop: () => { g.scale(.5, .5); shovel(); }, propR: -.4 });
    }, 0, (c.i === 7 && !flee) || flee || (c.i > 7 && c.i % 2) ? -1 : 1);
    return;
  }
  const wave = sin(time * 5 + c.i * 2), pose = seen ? (flee ? { aL: -2 + sin(time * 20 + c.i) * .9, aR: 2 + cos(time * 20 + c.i) * .9 } : { aL: -2.7, aR: 2.7 }) : c.i % 3 === 0 ? { aL: -2.3 + wave * .35, aR: 2.3 + wave * .35 } : c.i % 3 === 1 ? { aL: -1.3 + wave * .5, aR: 1.3 - wave * .5 } : { aL: -.8, aR: 2.5 + wave * .4 };
  const hop = sin((c.hop || 0) * Math.PI) * s * .2, sink = .36;
  g.save(); g.beginPath(); g.rect(-W, -H, W * 3, y + H + s * .02 + (lift ? H : 0)); g.clip();
  at(x, y + s * sink - hop - lift, s, () => person(c.w, { ...pose, wet: !lift, mood: seen || lift ? 'scared' : 'ok' }), flee ? -.18 : 0, turn || flee ? -1 : 1); g.restore();
  if (ev && ev.k === 'octo') {             // 頭に タコ
    const d = ev.t - .1 - (c.i % 7) * .09, k = lim(d / .4), off = ease((ev.t - 3) * 2.5); if (d > 0) at(x + off * S * .1, mix(-S * .2, y + s * sink - s * .95, k * k) - off * (1 - off) * S * .5 + off * S * .15, s * .8 * (1 - off * .9), octo);
  }
  g.strokeStyle = '#fff'; g.lineWidth = S * .007; g.lineCap = 'round'; g.beginPath(); g.ellipse(x, y + s * .02, s * (.27 + .03 * wave), s * .055, 0, .1, Math.PI - .1); g.stroke();
  if (me && scene === 'shark') {           // うきわ
    const k = ease(t / .85), rx = mix(W + S * .3, x, k), ry = mix(H * .2, y - s * .03, k) - sin(k * Math.PI) * H * .12;
    g.save(); g.translate(rx, ry); g.rotate((1 - k) * 12); g.lineCap = 'butt';
    const from = k < 1 ? 0 : -.12, end = k < 1 ? TAU : Math.PI + .12, a = s * .33, b = s * mix(.33, .11, k);
    for (const [c2, w2] of [[INK, .15], ['#fffdf5', .11]]) { g.strokeStyle = c2; g.lineWidth = s * w2; g.beginPath(); g.ellipse(0, 0, a, b, 0, from, end); g.stroke(); }
    g.strokeStyle = '#ff5a4f'; for (let i = 0; i < 6; i++) { const q = i * TAU / 6; if (k < 1 || q < Math.PI) { g.beginPath(); g.ellipse(0, 0, a, b, 0, q + .1, q + .62); g.stroke(); } } g.restore();
  }
  if (turn && t < 3) at(x + s * .1, y - s * .85, s * .5, () => { g.fillStyle = '#ffe14d'; box(-.07, -.45, .14, .32, .06, '#ffe14d', true); oval(0, -.03, .07, .07, '#ffe14d', true); });
}
function drawSea() {
  g.drawImage(bgSea, 0, 0, W, H);
  g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = S * .006; g.lineCap = 'round';
  for (let i = 0; i < 16; i++) { const y = H * (.43 + i * .019), x = (i * .618 % 1) * W + sin(time + i) * S * .03, q = S * mix(.03, .06, i / 16); g.beginPath(); g.moveTo(x - q, y); g.quadraticCurveTo(x - q / 2, y - q * .25, x, y); g.quadraticCurveTo(x + q / 2, y + q * .25, x + q, y); g.stroke(); }
  const sh = scene === 'shark', cx = chosen ? POOL[chosen.i][0] * W : 0, cy = chosen ? POOL[chosen.i][1] * H : 0;
  const drawFin = (x, y, s) => { at(x, y, s, () => poly('#6f8fb0', true, [-.4, 0], [.1, -.75], [.2, -.72], [.4, 0])); oval(x, y, s * .5, s * .06, 'rgba(255,255,255,.75)'); };
  const list = crew.map(c => ({ y: POOL[c.i][1] * H, f: () => swimmer(c) }));
  if (sh) {
    if (t < 1.45) { const k = ease(t / 1.45); list.push({ y: H * .45, f: () => drawFin(mix(-S * .2, cx, k), mix(H * .45, cy - S * .03, k), S * .13) }); }
    else { const up = ease((t - 1.45) * 3.2) * (1 - ease((t - 4.5) * 2.5)), s = S * .25, y = cy - S * .035, x = lim(cx + S * .12, s * .6, W - s * .6); list.push({ y: cy - 1, f: () => { g.save(); g.beginPath(); g.rect(0, -H, W, H + y); g.clip(); at(x, y + s * 1.5 * (1 - up), s, () => shark(t > 1.7 ? (t < 2.7 ? .55 + .45 * Math.abs(sin(t * 6)) : .25) : 0)); g.restore(); oval(x, y, s * .66, s * .07, 'rgba(255,255,255,.8)'); } }); if (up > .9 && t < 2.75) list.push({ y: H * 2, f: () => bubble('ハロー！', x, y - s * 1.32, S * .055) }); }
  } else { const k = (time * .1) % 1.4 - .2; list.push({ y: H * .44, f: () => drawFin(k * W, H * .445, S * .055) }); }
  { const y = rocketY(), shake = ev && ev.k === 'rocket' && ev.t < .5 ? sin(time * 60) * S * .006 : 0; list.push({ y: CASTLE[1] * H - 3 + (y ? H : 0), f: () => at(CASTLE[0] * W + shake, CASTLE[1] * H - y, S * .19, () => castle(ev && ev.k === 'rocket' && ev.t > .3 && ev.t < 2.6)) }); }
  if (pooLap()) {
    const x = W * .3, k = ease((t - 2.2) * 2) * (1 - ease((t - 6) * 2)), push = t > 3.7 && t < 4.7;
    if (scene === 'sea' && k > 0) list.push({ y: 0, f: () => { const s = S * .19; g.save(); g.beginPath(); g.rect(0, 0, W, H * .43); g.clip(); at(x + (push ? sin(time * 45) * s * .025 : 0), H * .43 + s * 1.45 * (1 - k), s, () => shark(push ? .12 : 0), push ? -.1 : 0); g.restore(); oval(x, H * .43, s * .6 * k, s * .06, 'rgba(255,255,255,.8)'); } });
    if (scene === 'shark' || t > 4.9) { const q = scene === 'shark' ? 1 : lim((t - 4.9) / .6); list.push({ y: 1, f: () => { const px = mix(x + S * .1, W * .67, q), py = H * .425 - sin(q * Math.PI) * S * .2; at(px, py, S * .15, poo, q < 1 ? q * TAU : sin(time * 2.4) * .12); if (q === 1) oval(px, H * .428, S * .08, S * .009, 'rgba(255,255,255,.85)'); } }); }
  }
  if (pooLap() && scene === 'sea' && t > 6.6) {
    const [cx, cy] = [POOL[5][0] * W, POOL[5][1] * H], top = cy - S * .17, px = S * .042;
    if (t < 7.9) list.push({ y: H * 2, f: () => bubble('うんちだ！', cx, top, px, true) }); else if (t < 10.3) list.push({ y: H * 2, f: () => { bubble('もしもし？ ごみしょりの ひと？', cx, top, px); at(cx + S * .062, cy - S * .075, S * .05, () => { box(-.22, -.5, .44, 1, .1, '#4a4a6a', true); box(-.14, -.38, .28, .55, .03, '#a9e0f2', true); }, .3); } });
    if (t > 10.3) { const inn = ease((t - 10.3) / 1.6), run = Math.max(0, t - 13), z = S * .19, bx = mix(W + z, W * .86, inn) + run * run * W * .9, by = H * .432 + sin(time * 3) * S * .004, stink = t > 12;
      list.push({ y: 2, f: () => { at(bx, by - z * .02, z, () => person({ shirt: '#ff9426', pants: '#3f6fb5', hair: 'short', hairC: '#4a342c', hat: 'cap', hatC: '#3fae72' }, { wet: true, mood: stink ? 'scared' : 'ok', aL: stink ? -2.5 : -.5, aR: stink ? 2.5 : 1.9 }), 0, -1); at(bx, by, z, () => { g.beginPath(); g.moveTo(-.68, -.36); g.lineTo(.68, -.36); g.quadraticCurveTo(.6, .02, .4, .04); g.lineTo(-.4, .04); g.quadraticCurveTo(-.6, .02, -.68, -.36); g.closePath(); g.fillStyle = '#5b8fd6'; g.fill(); g.stroke(); g.fillStyle = '#fff'; g.fillRect(-.6, -.3, 1.2, .07); }); oval(bx, by + z * .03, z * .7, z * .05, 'rgba(255,255,255,.8)'); } });
      if (t > 12.1 && t < 13.6) list.push({ y: H * 2, f: () => bubble('くっせー！！', bx, by - z * 1.05, px, true) }); }
    if (t > 11) list.push({ y: 1.5, f: () => { g.strokeStyle = '#a9b84a'; g.lineWidth = S * .008; g.lineCap = 'round'; for (let i = -1; i < 2; i++) { g.beginPath(); for (let j = 0; j < 9; j++) g.lineTo(W * .67 + i * S * .035 + sin(j * .9 + time * 5 + i) * S * .008, H * .43 - S * .14 - j * S * .008); g.stroke(); } } });
  }
  if (ev && ev.k === 'whale') { const k = ease(ev.t * 2.2) * (1 - ease((ev.t - 2.9) * 2)); list.push({ y: 0, f: () => { g.save(); g.beginPath(); g.rect(0, 0, W, H * .43); g.clip(); at(W * .3, H * .43 + S * .34 * (1 - k) - S * .05, S * .34, whale); g.restore(); oval(W * .3, H * .43, S * .24 * k, S * .015, 'rgba(255,255,255,.8)'); } }); }
  if (ev && ev.k === 'melon') list.push({ y: H * .93, f: () => at(melonX(), H * .885 - Math.abs(sin(ev.t * 6)) * S * .03, S * .25, melon, ev.t * 6) });
  if (ev && ev.k === 'ufo') { const a = POOL[ev.c.i], k = ease(ev.t * 1.3), q = ease((ev.t - 3) * 1.8), ux = mix(-S * .3, a[0] * W, k) + q * W * 1.2, uy = Math.max(a[1] * H - S * .56, H * .3) - q * S * .3 + sin(time * 4) * S * .008; list.push({ y: H * 2, f: () => { if (ev.t > .8 && ev.t < 3) { g.globalAlpha = .45; poly('#fff6a0', false, [ux - S * .05, uy], [ux + S * .05, uy], [ux + S * .13, a[1] * H], [ux - S * .13, a[1] * H]); g.globalAlpha = 1; } at(ux, uy, S * .3, ufo); } }); }
  if (scene === 'sea' && t > 1.7) {        // ビーチボールで あそぶ
    const q = (t - 1.7) * .8, i = Math.floor(q), a = POOL[[0, 1, 5, 2, 4, 3][i % 6]], b = POOL[[0, 1, 5, 2, 4, 3][(i + 1) % 6]], k = q - i, r = S * .042;
    list.push({ y: H * 1.5, f: () => { g.save(); g.translate(mix(a[0], b[0], k) * W, mix(a[1], b[1], k) * H - S * .23 - sin(k * Math.PI) * S * .2); g.rotate(t * 5); ['#ff5a4f', '#fff', '#3b8df0', '#ffd23f', '#fff', '#3fbf6a'].forEach((c, j) => { g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, r, j * TAU / 6, (j + 1) * TAU / 6); g.fillStyle = c; g.fill(); }); g.strokeStyle = INK; g.lineWidth = S * .006; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); g.restore(); } });
  }
  list.sort((a, b) => a.y - b.y).forEach(o => o.f());
}
function drawApe() { if (!ape) return; const a = ape, s = S * .25, land = a.st === 'land', q = land ? Math.max(0, 1 - a.t * 3) * .3 * cos(a.t * 20) : 0; if (land) { g.fillStyle = 'rgba(40,40,20,.18)'; g.beginPath(); g.ellipse(a.x, a.y, s * .4, s * .07, 0, 0, TAU); g.fill(); }
  g.save(); g.translate(a.x, a.y); g.scale(1 + q, 1 - q); at(0, 0, s, () => { if (a.r) { g.translate(0, -.45); g.rotate(a.r); g.translate(0, .45); } orang({ up: land ? (a.t > .9 && scene !== 'fire' ? .5 + .5 * sin(a.t * 9) : 0) : 1, mood: scene === 'fire' && t > 21.5 ? 'sleep' : !land || a.t < .9 ? 'dizzy' : '' }); }); g.restore(); }

function drawGlobe() {
  g.fillStyle = grad(0, H, '#1c2566', '#5a3f94'); g.fillRect(0, 0, W, H);
  for (let i = 0; i < 70; i++) oval(i * .618 % 1 * W, i * .377 % 1 * H, S * (.002 + i % 3 * .0014), S * (.002 + i % 3 * .0014), '#fff3c4');
  at(W * .84, H * .82, S * .1, () => { oval(0, 0, .5, .5, '#ffdf8a', true); oval(-.15, -.12, .1, .08, '#ecc063'); oval(.17, .13, .13, .1, '#ecc063'); });
  const R = Math.min(W * .4, H * .27), cx = W / 2, cy = H * .62, run = lim(t / 6.4), rot = -TAU * (run < .85 ? run * 1.06 : .901 + (1 - ((1 - run) / .15) ** 2) * .099);
  oval(cx, cy, R * 1.1, R * 1.1, 'rgba(140,210,255,.18)');
  g.save(); g.translate(cx, cy); g.rotate(rot); g.scale(R, R); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = .02;
  const rim = (a, f) => { g.save(); g.rotate(a); g.translate(0, -.985); g.scale(.3, .3); g.lineWidth = .06; f(); g.restore(); };   // ふちに立つ もの
  const tree = c => { box(-.05, -.3, .1, .32, .02, '#8a5a3a', true); oval(0, -.5, .24, .28, c, true); };
  rim(.75, () => tree('#4fae52')); rim(1.05, () => { box(-.25, -.42, .5, .44, .02, '#ffeed2', true); poly('#d95f4a', true, [-.33, -.4], [0, -.75], [.33, -.4]); });
  rim(1.75, () => poly('#f1cd7c', true, [-.55, .03], [0, -.75], [.55, .03])); rim(2.35, () => { poly('#8ea4c4', true, [-.7, .05], [0, -1.05], [.7, .05]); poly('#fff', true, [-.23, -.7], [0, -1.05], [.23, -.7], [.08, -.6], [-.05, -.72]); });
  rim(3.1, () => { for (const [x, h] of [[-.35, .7], [0, 1.05], [.33, .55]]) { box(x - .15, -h, .3, h + .04, .02, '#c9b8e6', true); g.fillStyle = '#ffe98f'; for (let y = .15; y < h - .1; y += .2) g.fillRect(x - .07, -h + y, .14, .09); } });
  rim(3.95, () => { tree('#3f9650'); g.translate(.4, 0); tree('#62b866'); }); rim(4.6, () => { g.lineWidth = .1; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(.12, -.4, .04, -.75); g.stroke(); for (const a of [-2.2, -1.1, .1, 1]) oval(.04 + cos(a) * .22, -.75 + sin(a) * .1, .24, .08, '#4fae52', true, a * .4); }); rim(5.4, () => { g.translate(0, -.32); oval(0, 0, .42, .32, '#fff', true); box(-.2, -.02, .4, .34, .16, '#5a5566', true); });
  oval(0, 0, 1, 1, '#3f9fe6', true); g.save(); g.beginPath(); g.arc(0, 0, .99, 0, TAU); g.clip(); g.fillStyle = '#7ecb62';
  for (const [x, y, a, b, r] of [[-.5, -.55, .5, .32, .5], [-.3, -.2, .22, .3, .2], [.55, -.45, .42, .5, -.4], [.6, .35, .3, .45, .3], [-.55, .5, .5, .3, -.5], [.05, .75, .35, .3, 0], [.05, -.9, .5, .2, 0]]) { g.beginPath(); g.ellipse(x, y, a, b, r, 0, TAU); g.fill(); }
  oval(.1, .1, .28, .08, 'rgba(255,255,255,.75)', false, .4); oval(-.65, .05, .24, .07, 'rgba(255,255,255,.75)', false, -.3); g.restore(); oval(0, 0, 1, 1, null, true); g.restore();
  // 走る人
  const s = S * .2, on = (a, f, r = 0) => { g.save(); g.translate(cx, cy); g.rotate(a); at(0, -R, s, f, r); g.restore(); }, ph = time * 15, slow = t > 5.4, down = ease((t - 6.4) * 4);
  on(.24, () => person(thief.w, { lL: down ? -.2 : sin(ph) * .95, lR: down ? .2 : -sin(ph) * .95, aL: down ? -2.2 : -sin(ph), aR: down ? 2 : 2.4, mood: down ? 'out' : slow || t < 1.3 ? 'scared' : 'sad', prop: () => { g.scale(.5, .5); salmon(); } }), down * -1.5);
  on(down ? -.24 : -.44 + .06 * sin(time * 2), () => person(COP, down ? { aL: -.4, aR: 2.6 } : { lL: sin(ph + 1) * .95, lR: -sin(ph + 1) * .95, aL: -sin(ph + 1), aR: 1.7 }));
  const say1 = (a, txt, sp, px) => bubble(txt, cx + sin(a) * (R + s * 1.12), cy - cos(a) * (R + s * 1.12), px, sp);
  if (t < 1.2) say1(.24, 'ギャー！', true, S * .055); else if (!down && [.9, 2.7, 4.5].some(k => t > k && t < k + 1.05)) say1(-.4, 'まてー！', false, S * .05); else if (slow && !down) say1(.24, 'ハァ ハァ…', false, S * .042);
  g.font = `${S * .042}px "Mochiy Pop One",sans-serif`; g.textAlign = 'center'; g.fillStyle = '#fff'; g.fillText(run < 1 ? `ちきゅう ${Math.round(run * 100)}%` : 'ちきゅう 1しゅう！', cx, H * .95);
}
function drawHospital() {
  g.fillStyle = '#d5f0ec'; g.fillRect(0, 0, W, H); g.fillStyle = '#bfe4de'; for (let x = 0; x < W; x += S * .16) g.fillRect(x, 0, S * .08, H * .66); g.fillStyle = '#f6f1e4'; g.fillRect(0, H * .66, W, H); g.fillStyle = '#8fc9c0'; g.fillRect(0, H * .65, W, H * .014);
  g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = S * .007; box(W * .5 - S * .1, H * .24, S * .2, S * .2, S * .03, '#fff', true); g.fillStyle = '#e2434a'; g.fillRect(W * .5 - S * .022, H * .24 + S * .035, S * .044, S * .13); g.fillRect(W * .5 - S * .065, H * .24 + S * .078, S * .13, S * .044);
  const b = S * .5, x = W * .43, y = H * .78;
  at(Math.min(x + b * .75, W - S * .1), y + b * .1, S * .31, () => person(NURSE, { aL: -.4, aR: .8 + .5 * sin(time * 4) }), 0, -1);
  at(x, y, b, () => { g.lineWidth = .014; for (const q of [-.5, .5]) box(q - .02, -.36, .04, .4, .015, '#b9c6cc', true); box(-.5, -.2, 1, .1, .03, '#fff', true); box(-.47, -.29, .24, .1, .045, '#fff', true); });
  g.save(); g.translate(x - b * .36, y - b * .255); g.rotate(-Math.PI / 2 + .12); g.translate(0, S * .2); at(0, 0, S * .27, () => person({ ...thief.w }, { mood: 'out', aL: -.2, aR: .2 })); g.restore();
  at(x, y, b, () => { g.lineWidth = .014; box(-.2, -.36, .69, .2, .07, '#8fc4f0', true); box(-.2, -.36, .12, .2, .05, '#fff', true); });
  at(x - b * .6, y - b * .02, S * .32, () => { g.lineWidth = .05; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -1.25); g.lineTo(.22, -1.25); g.stroke(); g.lineWidth = .025; box(.13, -1.2, .19, .28, .05, '#c4ecf5', true); g.beginPath(); g.moveTo(.22, -.92); g.quadraticCurveTo(.25, -.6, .5, -.62); g.stroke(); });
}
function drawJail() {
  g.fillStyle = '#a7a2b8'; g.fillRect(0, 0, W, H); g.strokeStyle = '#8f8aa3'; g.lineWidth = S * .006; const bw = S * .17, bh = S * .08; g.beginPath(); for (let r = 0; r * bh < H * .8; r++) { g.moveTo(0, r * bh); g.lineTo(W, r * bh); for (let x = (r % 2) * bw / 2; x < W; x += bw) { g.moveTo(x, r * bh); g.lineTo(x, (r + 1) * bh); } } g.stroke();
  g.fillStyle = '#77728c'; g.fillRect(0, H * .8, W, H); g.strokeStyle = INK; g.lineWidth = S * .008; box(W * .36 - S * .09, H * .27, S * .18, S * .13, S * .01, '#6cc4f0', true); g.beginPath(); for (const k of [-.045, 0, .045]) { g.moveTo(W * .36 + S * k, H * .27); g.lineTo(W * .36 + S * k, H * .27 + S * .13); } g.stroke();
  at(W * .36, H * .82, S * .37, () => person(thief.w, { mood: 'sad', aL: -1.9, aR: 1.9 }));
  const k = ease(t * 1.5), x0 = mix(-W * .75, 0, k), w = W * .72; g.lineCap = 'butt';
  for (const [c, q] of [[INK, .034], ['#d5d9e4', .02]]) { g.strokeStyle = c; g.lineWidth = S * q; g.beginPath(); for (let i = 0; i <= 6; i++) { g.moveTo(x0 + w * i / 6, H * .2); g.lineTo(x0 + w * i / 6, H * .86); } for (const y of [.24, .84]) { g.moveTo(x0, H * y); g.lineTo(x0 + w, H * y); } g.stroke(); }
  at(W * .84, H * .89, S * .37, () => person(COP, { aL: -.3, aR: 2.5 + .1 * sin(time * 6), prop: () => { g.scale(.6, .6); salmon(); }, propR: -.3 }), 0, -1);
}
const TOYS = {
  car() { box(-.5, -.3, 1, .24, .09, '#f0473c', true); g.beginPath(); g.moveTo(-.3, -.3); g.lineTo(-.2, -.54); g.lineTo(.18, -.54); g.lineTo(.32, -.3); g.closePath(); g.fillStyle = '#c4ecf5'; g.fill(); g.stroke(); g.beginPath(); g.moveTo(0, -.54); g.lineTo(0, -.3); g.stroke(); oval(.44, -.2, .04, .04, '#ffe14d', true); for (const x of [-.27, .27]) { oval(x, -.07, .13, .13, '#4a4550', true); oval(x, -.07, .05, .05, '#fff'); } },
  robot() { box(-.26, -.62, .52, .4, .06, '#6cb8ee', true); for (const x of [-.15, .15]) box(x - .07, -.22, .14, .22, .03, '#8d98a8', true); for (const d of [-1, 1]) { limb(d * .26, -.54, d * (.9 + .4 * sin(time * 6)), .24, .07, '#8d98a8'); } box(-.2, -.95, .4, .3, .06, '#c9d3dc', true); g.beginPath(); g.moveTo(0, -.95); g.lineTo(0, -1.05); g.stroke(); oval(0, -1.08, .045, .045, '#f0473c', true); oval(-.08, -.82, .04, .04, '#ffe14d', true); oval(.08, -.82, .04, .04, '#ffe14d', true); box(-.09, -.74, .18, .04, .01, '#fff', true); for (const [x, c] of [[-.12, '#f0473c'], [0, '#ffe14d'], [.12, '#3fbf6a']]) oval(x, -.42, .04, .04, c, true); },
  bear() { const c = '#c98b52'; for (const d of [-1, 1]) { oval(d * .2, -.08, .13, .1, c, true); oval(d * .3, -.38, .09, .15, c, true, -d * .6); oval(d * .2, -.95, .1, .1, c, true); oval(d * .2, -.95, .05, .05, '#f0c89a'); } oval(0, -.32, .26, .28, c, true); oval(0, -.3, .15, .17, '#f0c89a'); oval(0, -.75, .27, .24, c, true); oval(0, -.68, .12, .09, '#f0c89a', true); oval(0, -.71, .04, .03, INK); oval(-.1, -.79, .025, .03, INK); oval(.1, -.79, .025, .03, INK); poly('#f0473c', true, [0, -.52], [-.15, -.6], [-.15, -.44]); poly('#f0473c', true, [0, -.52], [.15, -.6], [.15, -.44]); },
  block(i) { const c = ['#f0473c', '#ffce3a', '#3b8df0', '#3fbf6a', '#ff8fb0', '#9a62e6'][i % 6]; if (i % 3 === 2) poly(c, true, [-.4, 0], [0, -.75], [.4, 0]); else { box(-.38, -.76, .76, .76, .06, c, true); if (i % 3) oval(0, -.38, .2, .2, '#fff', true); else poly('#fff', true, [0, -.6], [.18, -.38], [0, -.16], [-.18, -.38]); } },
  dino() { const c = '#5fbf6a'; poly('#ffb52e', true, [-.38, -.4], [-.3, -.68], [-.17, -.52], [-.05, -.82], [.05, -.6]); g.beginPath(); g.moveTo(-.68, -.12); g.quadraticCurveTo(-.4, -.16, -.3, -.42); g.quadraticCurveTo(-.08, -.66, .06, -.62); g.lineTo(.08, -.86); g.quadraticCurveTo(.12, -1.02, .34, -1); g.quadraticCurveTo(.56, -.94, .5, -.78); g.quadraticCurveTo(.4, -.7, .28, -.7); g.quadraticCurveTo(.34, -.3, .16, -.14); g.lineTo(.16, 0); g.lineTo(0, 0); g.lineTo(-.02, -.12); g.lineTo(-.14, -.1); g.lineTo(-.14, 0); g.lineTo(-.3, 0); g.lineTo(-.32, -.14); g.quadraticCurveTo(-.5, -.04, -.68, -.12); g.closePath(); g.fillStyle = c; g.fill(); g.stroke(); oval(.27, -.88, .035, .045, INK); g.beginPath(); g.moveTo(.36, -.79); g.quadraticCurveTo(.43, -.79, .48, -.83); g.stroke(); limb(.25, -.45, 1.1, .12, .05, c); },
  beer() { box(-.17, -.6, .34, .6, .07, '#a8622e', true); g.beginPath(); g.moveTo(-.16, -.56); g.quadraticCurveTo(-.08, -.68, -.07, -.86); g.lineTo(.07, -.86); g.quadraticCurveTo(.08, -.68, .16, -.56); g.fillStyle = '#a8622e'; g.fill(); g.stroke(); box(-.085, -.95, .17, .1, .02, '#ffd23f', true); box(-.17, -.46, .34, .28, .01, '#fffdf5', true); oval(0, -.32, .08, .08, '#ffc62e', true); g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(-.12, -.6, .045, .1); },
  melon() { g.translate(0, -.42); g.scale(.84, .84); melon(); }
};
function drawGift() {
  g.fillStyle = '#ff9f5a'; g.fillRect(0, 0, W, H); const cx = W / 2, cy = H * .62; g.fillStyle = '#ffb877';
  for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + (calm ? 0 : time * .15); g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, W + H, a, a + TAU / 24); g.fill(); }
  const s = S * .42, k = lim(t / .55), y0 = H * .86, y = mix(-s, y0, k * k), o = gift.open, sq = t > .55 ? Math.max(0, 1 - (t - .55) * 3) * .16 : 0, wig = o < 0 && t > 1.2 && !calm ? sin(time * 26) * .03 * lim(sin(time * 3) * 3) : 0;
  g.fillStyle = 'rgba(120,50,10,.22)'; g.beginPath(); g.ellipse(cx, y0, s * .62 * k, s * .09 * k, 0, 0, TAU); g.fill();
  if (o >= 0) { const n = gift.n, e = ease(o * 2.2), pw = n === 1 ? S * .38 : n === 3 ? S * .2 : n === 6 ? S * .17 : S * .2, per = n === 10 ? 5 : n === 1 ? 1 : 3, rowsN = Math.ceil(n / per);
    for (let i = 0; i < n; i++) { const row = i / per | 0, col = i % per - (per - 1) / 2, gx = n === 10 ? pw * .62 : pw * 1.15, ty = y0 - s * .98 - (rowsN - 1 - row) * pw * 1.08; at(mix(cx, cx + col * gx, e), mix(y0 - s * .4, ty, e) - sin(e * Math.PI) * S * .12 - Math.abs(sin(time * 4 + i * .6)) * S * .012, pw * mix(.3, 1, e), () => TOYS[gift.k](i)); } }
  at(cx, y, s, () => { g.scale(1 + sq, 1 - sq); box(-.46, -.72, .92, .72, .03, '#3fa8d8', true); box(-.1, -.72, .2, .72, 0, '#ffe14d', true); g.fillStyle = 'rgba(30,40,110,.12)'; g.fillRect(.24, -.7, .205, .68);
    if (o < .7) { const f = Math.max(0, o); g.save(); g.translate(f * 1.6, -.72 - f * 3 + f * f * 2); g.rotate(f * 5); box(-.52, -.2, 1.04, .22, .03, '#5cc0ea', true); box(-.1, -.2, .2, .22, 0, '#ffe14d', true); for (const d of [-1, 1]) { g.beginPath(); g.moveTo(0, -.22); g.bezierCurveTo(d * .12, -.52, d * .42, -.44, d * .3, -.27); g.quadraticCurveTo(d * .2, -.19, 0, -.22); g.fillStyle = '#ff5a4f'; g.fill(); g.stroke(); } oval(0, -.24, .06, .06, '#ff5a4f', true); g.restore(); }
  }, wig);
}
function drawFire() {
  g.drawImage(bgNight, 0, 0, W, H); const fx = W / 2, fy = H * .84, bed = t > 21.5, low = bed ? .55 : 1, gl = g.createRadialGradient(fx, fy, 0, fx, fy, S * .62); gl.addColorStop(0, `rgba(255,190,80,${.55 * low})`); gl.addColorStop(1, 'rgba(255,170,60,0)'); g.fillStyle = gl; g.fillRect(0, 0, W, H);
  const phase = t < 5 ? 0 : t < 11 ? 1 : t < 16 ? 2 : t < 21.5 ? 3 : 4, list = [{ y: fy, f: () => {
    at(fx, fy, S * .3, () => { for (const r of [-.35, .35]) { g.save(); g.rotate(r); box(-.36, -.06, .72, .12, .05, '#8a5a3a', true); g.restore(); }
      for (const [c, q, o] of [['#ff6a2b', 1, 0], ['#ffb52e', .68, 1], ['#ffe98f', .38, 2]]) { const f = q * low, a = sin(time * 9 + o) * .05; g.beginPath(); g.moveTo(-.3 * f, -.04); g.bezierCurveTo(-.42 * f, -.4 * f, -.1 * f, -.5 * f, a, -1.05 * f); g.bezierCurveTo(.12 * f, -.55 * f, .42 * f, -.4 * f, .3 * f, -.04); g.closePath(); g.fillStyle = c; g.fill(); } });
    if (phase < 2) for (let i = 0; i < 4; i++) at(fx + (i - 1.5) * S * .115, fy - S * .1 + Math.abs(i - 1.5) * S * .03, S * .15, () => { g.rotate(-Math.PI / 2); g.lineWidth = .05; g.beginPath(); g.moveTo(-.95, 0); g.lineTo(.5, 0); g.stroke(); salmon(t > 2.5); });
  } }];
  CREW.forEach((w, i) => { const x = FIRE[i][0] * W, y = FIRE[i][1] * H, s = S * .215, side = x > W * .55 ? -1 : 1, b = sin(time * 4 + i);
    list.push({ y, f: () => {
      if (bed) { at(x, y, s, () => { g.translate(0, -.12); g.rotate(-Math.PI / 2 + .1); g.translate(0, .2); person(w, { mood: 'sleep', aL: -.2, aR: .2 }); }, 0, side); at(x, y, s, () => { box(-.4, -.34, .84, .4, .12, ['#e2574c', '#4f82d8', '#3fae72', '#8f6fd8', '#e89a3c', '#3fa8b8'][i], true); }, 0, side);
        const k = (time * .5 + i * .3) % 1; g.globalAlpha = 1 - k; g.font = `${S * (.03 + k * .025)}px "Mochiy Pop One",sans-serif`; g.textAlign = 'center'; g.fillStyle = '#fff'; g.fillText('Z', x + side * -s * .2 + k * S * .05, y - s * .7 - k * S * .08); g.globalAlpha = 1; return; }
      const cup = () => { box(-.05, -.13, .11, .13, .025, '#fff', true); g.fillStyle = '#ffd98a'; g.fillRect(-.03, -.1, .07, .03); }, bowl = () => { oval(.03, -.08, .1, .07, '#fff', true); g.beginPath(); g.arc(.03, -.07, .12, 0, Math.PI); g.closePath(); g.fillStyle = '#d8362f'; g.fill(); g.stroke(); }, meal = () => { g.scale(.45, .45); g.rotate(-Math.PI / 2); g.beginPath(); g.moveTo(-.8, 0); g.lineTo(.4, 0); g.stroke(); g.translate(.25, 0); salmon(true); };
      const pose = [{ aL: -2.5 + b * .3, aR: 2.5 + b * .3 }, { aL: -.5, aR: 1.9 + b * .25, prop: meal, mood: 'yum' }, { aL: -.5, aR: t < 13 ? 2.5 : 2 + b * .35, prop: cup, mood: t < 13 ? 'ok' : 'yum' }, { aL: .9, aR: 1.5 + b * .2, prop: bowl, mood: 'yum' }][phase];
      g.fillStyle = 'rgba(10,20,20,.25)'; g.beginPath(); g.ellipse(x, y, s * .3, s * .06, 0, 0, TAU); g.fill(); at(x, y - (phase ? 0 : Math.abs(b) * s * .08), s, () => person(w, pose), 0, side); } }); });
  if (ape) list.push({ y: ape.floor - 1, f: drawApe });
  list.sort((a, b) => a.y - b.y).forEach(o => o.f());
  g.fillStyle = `rgba(20,24,70,${bed ? .22 : .06})`; g.fillRect(0, 0, W, H);
}
function draw() {
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (scene === 'yard' || scene === 'title' || scene === 'blast') {
    g.drawImage(bgYard, 0, 0, W, H);
    if (thief && scene === 'yard') { const ph = time * 15; at(thief.x, thief.y - Math.abs(sin(ph)) * S * .012, S * .2, () => person(thief.w, { lL: sin(ph) * .95, lR: -sin(ph) * .95, aL: -sin(ph), aR: 2.4, prop: () => { g.scale(.6, .6); salmon(); } }), .08); }
    const list = pile.map(p => ({ y: p.y * H - 2, f: () => at(p.x * W, p.y * H, S * .1, salmon, p.r, p.f) }));
    for (const c of crew) list.push({ y: c.y0 ?? c.y, f: () => { if (c.i > 5 && t < c.wait) return; if (scene === 'blast' && t > c.wait) at(c.x, c.y - big(c.i) * .5, big(c.i), () => { g.translate(0, .5); person(c.w, { aL: -2.5, aR: 2.5, lL: -.6, lR: .6, mood: 'scared' }); }, c.rot || 0); else digger(c); } });
    if (ape) list.push({ y: ape.floor, f: drawApe });
    list.sort((a, b) => a.y - b.y).forEach(o => o.f());
    for (const f of flying) at(f.x, f.y, S * .11, salmon, f.r);
    if (scene === 'title') { g.fillStyle = 'rgba(40,90,140,.28)'; g.fillRect(0, 0, W, H); }
  } else if (scene === 'sea' || scene === 'shark') { drawSea(); drawApe(); }
  else if (scene === 'globe') drawGlobe(); else if (scene === 'hospital') drawHospital(); else if (scene === 'jail') drawJail(); else if (scene === 'gift') drawGift(); else drawFire();
  for (const b of bits) { g.globalAlpha = 1 - b.a; oval(b.x, b.y, b.r, b.r, b.c); } g.globalAlpha = 1;
  if (wipe > 0 && !calm) { g.fillStyle = '#fffdf5'; g.beginPath(); g.rect(0, 0, W, H); g.arc(W / 2, H / 2, Math.hypot(W, H) * .52 * ease(1 - wipe), 0, TAU, true); g.fill(); }
}

// ================= タッチ =================
function tap(x, y) {
  if (ape && ape.st === 'land' && Math.hypot(x - ape.x, y - (ape.y - S * .12)) < S * .13 && scene !== 'fire') { ape.t = 99; return; }
  const near = (list, pos, r) => { let b = null, d = r; for (const c of list) { const [px, py] = pos(c), q = Math.hypot(x - px, y - py); if (q < d) { d = q; b = c; } } return b; };
  if (scene === 'gift') return openGift();
  if (scene === 'yard' && t > .9) {
    if (thief && Math.abs(x - thief.x) < S * .13 && y > thief.y - S * .25 && y < thief.y + S * .03) return catchThief();
    const c = near(crew, c => [c.x, c.y - big(c.i) * .5], S * .17); if (c) blast(c);
  } else if (scene === 'sea' && t > 1.7) { const c = near(crew, c => [POOL[c.i][0] * W, POOL[c.i][1] * H - S * .08], S * .17); if (!ev && !(pooLap() && t < 14.8)) { if (c && (c.i < 6 || c.i >= BEACH) && Math.random() < .45) startShark(c); else startEvent(); } }
}
stage.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; const q = cv.getBoundingClientRect(); tap(e.clientX - q.left, e.clientY - q.top); });
function begin() { audioOn(); laps = 0; fish = 0; pile = []; ape = null; apeIn = rnd(6, 11); hud(); $('title').hidden = true; $('again').hidden = true; $('hud').hidden = false; toYard(false); say('ひとか どろぼうを タッチ！', 2600); }
$('go').addEventListener('click', begin); $('more').addEventListener('click', begin);
// 電話やアプリの切りかえで 音が止まっても、つぎのタッチで もどす
for (const n of ['pointerdown', 'pointerup', 'touchend', 'click']) addEventListener(n, () => { if (ac && ac.state !== 'running') ac.resume().catch(() => {}); }, true);
$('mute').addEventListener('click', () => { mute = !mute; $('mute').setAttribute('aria-pressed', mute); $('mute').setAttribute('aria-label', mute ? 'おとを だす' : 'おとを けす'); if (out) out.master.gain.value = mute ? 0 : .75; });

let prev = 0;
function loop(now) { const dt = Math.min(.05, (now - prev) / 1000 || 0); prev = now; if (W && H) { step(dt); draw(); } requestAnimationFrame(loop); }
resize(); crew = CREW.map((w, i) => ({ w, i, x: HOME[i][0] * W, y: HOME[i][1] * H }));
const stageRO = new ResizeObserver(() => { const a = W, b = H; resize(); for (const c of crew) { c.x *= W / a; c.y *= H / b; if (c.y0) c.y0 *= H / b; } if (ape) { ape.x *= W / a; ape.floor *= H / b; if (ape.st === 'land') ape.y = ape.floor; } if (thief?.y) thief.y = H * .575; }); stageRO.observe(stage);
requestAnimationFrame(loop);
}
