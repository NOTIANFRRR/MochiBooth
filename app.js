/* Mochi Booth – online photobooth. Everything runs in the browser; nothing is uploaded. */
const $ = s => document.querySelector(s);
const sleep = ms => new Promise((res, rej) => { setTimeout(() => state.cancel ? rej('cancel') : res(), ms); });
const EMOJI_FONT = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",serif';
const ROUND = '"M PLUS Rounded 1c", system-ui, sans-serif';
const POP = '"Mochiy Pop One", "M PLUS Rounded 1c", sans-serif';
const BROWN = '#5b4a3f';

/* ---------- hand-drawn UI icons (match the brown-outline pastel look) ---------- */
const ICONS = {
  camera: '<rect x="3" y="7" width="18" height="13" rx="4" fill="#ffb7c9"/><path d="M8 7l1.5-3h5L16 7" fill="#fff"/><circle cx="12" cy="13.5" r="3.5" fill="#cfe8ff"/>',
  crayon: '<path d="M5 19l2-6L16 4l4 4-9 9z" fill="#ffb7c9"/><path d="M5 19l2-6 4 4z" fill="#fff1b8"/><path d="M14 6l4 4"/>',
  dango: '<path d="M4 20L20 4"/><circle cx="8.5" cy="15.5" r="3" fill="#d7f5d0"/><circle cx="12" cy="12" r="3" fill="#fff"/><circle cx="15.5" cy="8.5" r="3" fill="#ffb7c9"/>',
  flip: '<path d="M5 10a7 7 0 0 1 12-4l2 2"/><path d="M19 4v4h-4"/><path d="M19 14a7 7 0 0 1-12 4l-2-2"/><path d="M5 20v-4h4"/>',
  mirror: '<ellipse cx="12" cy="10" rx="6" ry="7" fill="#cfe8ff"/><path d="M12 17v4M9 21h6"/><path d="M9.5 8l2-2M10 11l4-4" stroke="#fff"/>',
  picture: '<rect x="3" y="4" width="18" height="16" rx="4" fill="#fff1b8"/><path d="M3.5 17l4.5-5 4 4 3-3 5 5"/><circle cx="16" cy="8.5" r="1.8" fill="#ffb7c9"/>',
  move: '<path d="M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3"/>',
  eraser: '<path d="M4 15l9-9 6 6-7 7H8z" fill="#ffb7c9"/><path d="M8.5 10.5l6 6"/><path d="M13 19h7"/>',
  undo: '<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>',
  trash: '<path d="M6 7l1 13h10l1-13" fill="#cfe8ff"/><path d="M4 7h16M9 7V4h6v3M10 11v5M14 11v5"/>',
  plus: '<circle cx="12" cy="12" r="9" fill="#d7f5d0"/><path d="M12 8v8M8 12h8"/>',
  minus: '<circle cx="12" cy="12" r="9" fill="#ffb7c9"/><path d="M8 12h8"/>',
  rotl: '<path d="M4 4v5h5"/><path d="M4.6 9A8 8 0 1 1 6 17"/>',
  rotr: '<path d="M20 4v5h-5"/><path d="M19.4 9A8 8 0 1 0 18 17"/>',
  download: '<path d="M12 4v11M7 10l5 5 5-5"/><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/>',
  share: '<path d="M8.3 10.8l7.4-3.6M8.3 13.2l7.4 3.6"/><circle cx="6" cy="12" r="2.6" fill="#ffb7c9"/><circle cx="18" cy="6" r="2.6" fill="#cfe8ff"/><circle cx="18" cy="18" r="2.6" fill="#fff1b8"/>',
  print: '<path d="M7 9V3h10v6"/><rect x="3" y="9" width="18" height="8" rx="3" fill="#cfe8ff"/><rect x="7" y="14" width="10" height="7" rx="1" fill="#fff"/>',
  dice: '<rect x="4" y="4" width="16" height="16" rx="4" fill="#fff"/><g fill="#5b4a3f" stroke="none"><circle cx="8.5" cy="8.5" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="15.5" cy="15.5" r="1.5"/></g>',
  drop: '<path d="M12 3C9 8 6 11 6 15a6 6 0 0 0 12 0c0-4-3-7-6-12z" fill="#cfe8ff"/><path d="M9.5 15a2.5 2.5 0 0 0 2.5 2.5" stroke="#fff"/>',
  check: '<circle cx="12" cy="12" r="9" fill="#d7f5d0"/><path d="M8 12.5l3 3 5-6"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="4" fill="#fff"/><path d="M3 10h18M8 3v4M16 3v4"/><circle cx="12" cy="15" r="1.6" fill="#f48aa6"/>',
};
const icon = n => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="#5b4a3f" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n]}</svg>`;
function applyIcons(root = document) { root.querySelectorAll('[data-icon]').forEach(el => el.outerHTML = icon(el.dataset.icon)); }

/* ---------- original mascot: a squishy sakura mochi ---------- */
function drawMochi(x, cx, cy, S, mood = 'happy') {
  x.save(); x.translate(cx, cy); x.lineCap = x.lineJoin = 'round';
  const lw = S * .045, w = S * .5, h = S * .4;
  x.lineWidth = lw; x.strokeStyle = BROWN;
  // squishy body
  x.beginPath(); x.moveTo(-w, h * .55);
  x.bezierCurveTo(-w * 1.08, -h * 1.05, w * 1.08, -h * 1.05, w, h * .55);
  x.quadraticCurveTo(0, h * .9, -w, h * .55); x.closePath();
  x.fillStyle = '#fffdf7'; x.fill(); x.stroke();
  // little sakura on its head
  const fx = w * .38, fy = -h * .72, pr = S * .055;
  x.fillStyle = '#ffb7c9'; x.lineWidth = lw * .6;
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 - Math.PI / 2; x.beginPath(); x.arc(fx + Math.cos(a) * pr, fy + Math.sin(a) * pr, pr * .75, 0, 7); x.fill(); x.stroke(); }
  x.fillStyle = '#ffe07a'; x.beginPath(); x.arc(fx, fy, pr * .5, 0, 7); x.fill();
  // blush
  x.fillStyle = 'rgba(255,140,165,.65)';
  [-1, 1].forEach(sd => { x.beginPath(); x.ellipse(sd * w * .58, h * .22, S * .085, S * .045, 0, 0, 7); x.fill(); });
  // face
  const ey = -h * .02, ex = w * .33; x.lineWidth = lw * .8; x.fillStyle = BROWN;
  const dots = r => [-1, 1].forEach(sd => { x.beginPath(); x.arc(sd * ex, ey, r, 0, 7); x.fill(); });
  const mouthW = () => { x.beginPath(); x.moveTo(-S * .05, h * .16); x.quadraticCurveTo(-S * .025, h * .27, 0, h * .16); x.quadraticCurveTo(S * .025, h * .27, S * .05, h * .16); x.stroke(); };
  if (mood === 'happy') { [-1, 1].forEach(sd => { x.beginPath(); x.arc(sd * ex, ey + S * .03, S * .045, Math.PI * 1.15, Math.PI * 1.85); x.stroke(); }); mouthW(); }
  else if (mood === 'normal') { dots(S * .035); mouthW(); }
  else if (mood === 'wow') { dots(S * .045); x.beginPath(); x.ellipse(0, h * .22, S * .04, S * .055, 0, 0, 7); x.fill(); }
  else if (mood === 'cry') {
    dots(S * .04); x.fillStyle = '#9ad6ff';
    [-1, 1].forEach(sd => { x.beginPath(); x.moveTo(sd * ex - S * .025, ey + S * .04); x.quadraticCurveTo(sd * ex, h * .9, sd * ex + S * .025, ey + S * .04); x.fill(); });
    x.fillStyle = BROWN; x.beginPath(); x.moveTo(-S * .06, h * .25); x.quadraticCurveTo(-S * .03, h * .12, 0, h * .25); x.quadraticCurveTo(S * .03, h * .12, S * .06, h * .25); x.stroke();
  } else if (mood === 'sleepy') {
    [-1, 1].forEach(sd => { x.beginPath(); x.moveTo(sd * ex - S * .04, ey + S * .01); x.lineTo(sd * ex + S * .04, ey + S * .01); x.stroke(); });
    x.beginPath(); x.ellipse(0, h * .2, S * .025, S * .02, 0, 0, 7); x.fill();
    x.font = `${S * .16}px ${POP}`; x.fillText('z', w * .75, -h * .75); x.font = `${S * .11}px ${POP}`; x.fillText('z', w * .98, -h * 1.05);
  } else if (mood === 'love') {
    x.fillStyle = '#f4708f';
    [-1, 1].forEach(sd => { const hx = sd * ex, hy = ey, r = S * .03; x.beginPath(); x.moveTo(hx, hy + r * 1.6); x.bezierCurveTo(hx - r * 2.4, hy, hx - r, hy - r * 1.8, hx, hy - r * .4); x.bezierCurveTo(hx + r, hy - r * 1.8, hx + r * 2.4, hy, hx, hy + r * 1.6); x.fill(); });
    x.fillStyle = BROWN; mouthW();
  }
  x.restore();
}
const mochiCache = {};
function mochiURL(mood) {
  if (!mochiCache[mood]) { const c = document.createElement('canvas'); c.width = c.height = 220; drawMochi(c.getContext('2d'), 110, 125, 190, mood); mochiCache[mood] = c.toDataURL(); }
  return mochiCache[mood];
}
const MOODS = ['happy', 'love', 'wow', 'cry', 'sleepy', 'normal'];

/* ---------- data ---------- */
const LAYOUTS = [
  { id: 'strip4', name: 'Classic strip', n: 4, cols: 1, ratio: 4 / 3 },
  { id: 'strip3', name: 'Mini strip', n: 3, cols: 1, ratio: 4 / 3 },
  { id: 'grid4', name: 'Square four', n: 4, cols: 2, ratio: 1 },
  { id: 'post6', name: 'Party six', n: 6, cols: 2, ratio: 4 / 3 },
  { id: 'duo', name: 'Duo', n: 2, cols: 2, ratio: 3 / 4 },
  { id: 'polaroid', name: 'Polaroid', n: 1, cols: 1, ratio: 1, foot: 190 },
];
const FILTERS = [
  { id: 'none', name: 'Natural', css: 'none' },
  { id: 'soft', name: 'Soft', css: 'brightness(1.08) contrast(.92) saturate(1.1)', fx: ['glow'] },
  { id: 'peach', name: 'Peach milk', css: 'saturate(1.15) brightness(1.08) contrast(.95)', fx: ['peach', 'glow'] },
  { id: 'pastel', name: 'Pastel', css: 'saturate(.75) brightness(1.15) contrast(.85)', fx: ['glow'] },
  { id: 'ramune', name: 'Ramune', css: 'saturate(.9) hue-rotate(-12deg) brightness(1.1)', fx: ['ramune'] },
  { id: 'dreamy', name: 'Dreamy', css: 'brightness(1.12) contrast(.9) saturate(1.2) blur(.5px)', fx: ['glow'] },
  { id: 'film', name: 'Film', css: 'contrast(1.05) saturate(.85) sepia(.18)', fx: ['grain', 'vignette'] },
  { id: 'oldphoto', name: 'Old photo', css: 'sepia(.45) contrast(1.05) saturate(1.2)', fx: ['grain', 'vignette', 'leak'] },
  { id: 'bw', name: 'B&W booth', css: 'grayscale(1) contrast(1.2) brightness(1.05)', fx: ['grain', 'vignette'] },
  { id: 'cam', name: 'Camcorder', css: 'saturate(1.4) contrast(1.1)', fx: ['scan', 'vignette'] },
  { id: 'crayon', name: 'Crayon pop', css: 'contrast(1.3) saturate(1.5)', fx: ['grain'] },
  { id: 'strawberry', name: 'Strawberry milk', css: 'saturate(1.1) brightness(1.1) contrast(.92)', fx: ['strawberry', 'glow'] },
  { id: 'lavender', name: 'Lavender haze', css: 'saturate(.85) brightness(1.08) contrast(.9)', fx: ['lavender', 'glow'] },
  { id: 'mint', name: 'Mint soda', css: 'saturate(.9) brightness(1.08)', fx: ['mint'] },
  { id: 'honey', name: 'Honey toast', css: 'sepia(.25) saturate(1.3) brightness(1.06)', fx: ['honey', 'vignette'] },
  { id: 'cotton', name: 'Cotton candy', css: 'saturate(1.1) brightness(1.08)', fx: ['cotton'] },
  { id: 'faded', name: 'Faded', css: 'contrast(.8) brightness(1.1) saturate(.7)', fx: ['fade', 'grain'] },
  { id: 'instant', name: 'Instant cam', css: 'contrast(1.1) saturate(1.15) sepia(.1) brightness(1.05)', fx: ['instant', 'vignette'] },
  { id: 'night', name: 'Night market', css: 'contrast(1.2) saturate(1.3) hue-rotate(-8deg) brightness(.95)', fx: ['neon', 'vignette'] },
  { id: 'prism', name: 'Prism', css: 'saturate(1.2) brightness(1.05)', fx: ['prism'] },
  { id: 'duo', name: 'Duotone', css: 'none', fx: ['duotone'] },
  { id: 'pencil', name: 'Pencil', css: 'grayscale(1) contrast(1.6) brightness(1.15)', fx: ['paper'] },
  { id: 'comic', name: 'Comic', css: 'contrast(1.3) saturate(1.4)', fx: ['posterize', 'dots'] },
  { id: 'pixel', name: '8-bit', css: 'saturate(1.3) contrast(1.1)', fx: ['pixel', 'posterize'] },
];
const PROPS = [
  { id: 'buddy', name: 'Mochi buddy', items: [{ m: 'happy', x: .86, y: .84, s: .28 }] },
  { id: 'twins', name: 'Mochi twins', items: [{ m: 'wow', x: .13, y: .86, s: .24 }, { m: 'love', x: .87, y: .86, s: .24 }] },
  { id: 'sweat', name: '💦 Panic', items: [{ e: '💦', x: .78, y: .22, s: .12 }, { e: '❗', x: .2, y: .18, s: .1, r: -.2 }] },
  { id: 'clouds', name: '☁️ Clouds', items: [{ e: '☁️', x: .15, y: .1, s: .16 }, { e: '☁️', x: .82, y: .08, s: .13 }] },
  { id: 'dango', name: '🍡 Dango', items: [{ e: '🍡', x: .1, y: .85, s: .14, r: -.5 }, { e: '🍙', x: .9, y: .87, s: .12 }] },
  { id: 'petals', name: '🌸 Petals', items: [{ e: '🌸', x: .08, y: .14, s: .08 }, { e: '🌸', x: .9, y: .3, s: .06 }, { e: '🌸', x: .14, y: .7, s: .05 }, { e: '🌸', x: .88, y: .8, s: .08 }] },
  { id: 'sparkle', name: '✨ Sparkles', items: [{ e: '✨', x: .12, y: .3, s: .08 }, { e: '✨', x: .88, y: .25, s: .1 }, { e: '⭐', x: .85, y: .75, s: .06 }, { e: '✨', x: .15, y: .78, s: .07 }] },
  { id: 'snow', name: '❄️ Snow', items: [{ e: '❄️', x: .1, y: .1, s: .07 }, { e: '❄️', x: .9, y: .2, s: .06 }, { e: '❄️', x: .82, y: .9, s: .07 }, { e: '☃️', x: .1, y: .86, s: .14 }] },
];
const STICKER_PACKS = {
  'Mochi': MOODS.map(m => 'm:' + m),
  'Snacks': ['🍙', '🍡', '🍮', '🍓', '🍰', '🧁', '🍵', '🍜', '🍩', '🥟', '🍪', '🍑'],
  'Nature': ['☁️', '🌸', '🍀', '⭐', '🌙', '🌈', '☀️', '🌷', '🐾', '☔', '🍂', '❄️'],
  'Feels': ['💦', '💢', '❗', '❓', '💤', '✨', '💕', '😭', '🥺', '🫧', '🎶', '💫'],
  'Words': ['yay!', 'waaah', 'huh?', 'so tiny', 'teehee', 'uwaa', 'ehehe', 'so cute', 'snack time', 'we did it!'],
};
const TAG_COLORS = ['#ffd6e0', '#cfe8ff', '#fff1b8', '#d7f5d0', '#e8dcff', '#ffe0c2'];
const DARES = ['Do your tiny-creature panic face 😱', 'Cry dramatically like you dropped your snack 😭', 'Hold up an imaginary rice ball 🍙', 'Squish your own cheeks 🫠', 'Look at the camera like a confused little animal ❓', 'Celebrate like you just passed an exam 🎉', 'Everyone huddle into one tiny blob', 'Pretend it’s raining and you forgot your umbrella ☔', 'Point at whoever ate the last snack 👀', 'Fall asleep sitting up 💤', 'Act shy, hide half your face 🙈', 'Everyone do the same dance pose 🎶', 'Make a heart with your hands 🫶', 'Pretend you saw something scary behind the camera', 'Do the most dramatic gasp ever 😮', 'Pose like you’re in a tiny band 🎤', 'Hug the person next to you 🤗', 'Make the silliest face you can'];
const VIBES = [
  { name: 'Picnic Day', filter: 'peach', frame: 'picnic', caption: 'picnic day!', props: ['dango'], stickers: ['🍙', 'm:happy', 'yay!'] },
  { name: 'Rainy Window', filter: 'ramune', frame: 'clouds', caption: 'rainy day buddies', props: ['clouds'], stickers: ['☔', 'm:cry', 'waaah'] },
  { name: 'Pudding Party', filter: 'soft', frame: 'pudding', caption: 'pudding party ♡', props: ['buddy'], stickers: ['🍮', '🍮', 'teehee'] },
  { name: 'Star Night', filter: 'film', frame: 'stars', caption: 'under the same stars', props: ['sparkle'], stickers: ['🌙', '⭐', 'm:sleepy'] },
  { name: 'Matcha Café', filter: 'pastel', frame: 'matcha', caption: 'matcha date', props: [], stickers: ['🍵', '🍡', 'm:love'] },
  { name: 'Diary Doodle', filter: 'bw', frame: 'notebook', caption: 'our little diary', props: ['sweat'], stickers: ['❗', 'm:wow', 'huh?'] },
  { name: 'Sakura Walk', filter: 'dreamy', frame: 'sakura', caption: 'blooming together', props: ['petals'], stickers: ['🌸', 'm:happy', 'so cute'] },
  { name: 'Cozy Winter', filter: 'film', frame: 'cream', caption: 'merry & cozy', props: ['snow'], stickers: ['❄️', '🍵', 'm:sleepy'] },
  { name: 'Mochi Gang', filter: 'pastel', frame: 'mochi', caption: 'we are the mochi gang', props: ['twins'], stickers: ['m:love', 'so tiny', '💕'] },
];

/* ---------- frame painters ---------- */
function fill(x, W, H, c) { x.fillStyle = c; x.fillRect(0, 0, W, H); }
function pattern(x, W, H, e, size, step, alpha) {
  x.save(); x.globalAlpha = alpha; x.font = `${size}px ${EMOJI_FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle';
  for (let yy = 0, r = 0; yy < H + step; yy += step, r++) for (let xx = (r % 2) * step / 2; xx < W + step; xx += step) x.fillText(e, xx, yy);
  x.restore();
}
function cloud(x, cx, cy, r) { x.beginPath(); [[0, 0, 1], [-.9, .2, .7], [.9, .2, .75], [-.4, -.5, .7], [.45, -.45, .65]].forEach(([dx, dy, k]) => { x.moveTo(cx + dx * r + k * r, cy + dy * r); x.arc(cx + dx * r, cy + dy * r, k * r, 0, 7); }); x.fill(); }
const FRAMES = [
  { id: 'clouds', name: 'Sky', paint: (x, W, H) => { fill(x, W, H, '#cfe8ff'); x.fillStyle = 'rgba(255,255,255,.85)'; for (let j = 40, r = 0; j < H + 60; j += 150, r++) for (let i = (r % 2) * 110; i < W + 100; i += 220) cloud(x, i, j, 26); } },
  { id: 'cream', name: 'Cream', paint: (x, W, H) => { fill(x, W, H, '#fff6e3'); x.fillStyle = 'rgba(91,74,63,.14)'; for (let j = 0; j < H; j += 24) for (let i = (j / 24 % 2) * 12; i < W; i += 24) { x.beginPath(); x.arc(i, j, 2.5, 0, 7); x.fill(); } } },
  { id: 'sakura', name: 'Sakura', paint: (x, W, H) => { fill(x, W, H, '#ffe1ea'); pattern(x, W, H, '🌸', 30, 96, .4); } },
  { id: 'pudding', name: 'Pudding', paint: (x, W, H) => { fill(x, W, H, '#fff1b8'); pattern(x, W, H, '🍮', 30, 100, .4); } },
  { id: 'picnic', name: 'Picnic', paint: (x, W, H) => { fill(x, W, H, '#fff'); x.fillStyle = 'rgba(244,138,166,.35)'; for (let i = 0; i < W; i += 40) x.fillRect(i, 0, 20, H); for (let j = 0; j < H; j += 40) x.fillRect(0, j, W, 20); } },
  { id: 'matcha', name: 'Matcha', paint: (x, W, H) => { fill(x, W, H, '#d7ecc4'); pattern(x, W, H, '🍵', 26, 100, .35); } },
  { id: 'mochi', name: 'Mochi', paint: (x, W, H) => { fill(x, W, H, '#efe4ff'); x.save(); x.globalAlpha = .55; for (let j = 50, r = 0; j < H + 60; j += 130, r++) for (let i = 50 + (r % 2) * 70; i < W + 60; i += 140) drawMochi(x, i, j, 60, MOODS[(i + j) % 5]); x.restore(); } },
  { id: 'checker', name: 'Checker', paint: (x, W, H) => { const s = 44; for (let i = 0; i * s < W; i++) for (let j = 0; j * s < H; j++) { x.fillStyle = (i + j) % 2 ? '#cfe8ff' : '#fffdf7'; x.fillRect(i * s, j * s, s, s); } } },
  { id: 'notebook', name: 'Diary', paint: (x, W, H) => { fill(x, W, H, '#fffdf6'); x.fillStyle = 'rgba(120,170,230,.4)'; for (let j = 30; j < H; j += 34) x.fillRect(0, j, W, 2); x.fillStyle = 'rgba(244,112,143,.5)'; x.fillRect(26, 0, 3, H); } },
  { id: 'stars', name: 'Night', dark: true, paint: (x, W, H) => { fill(x, W, H, '#2e3366'); pattern(x, W, H, '⭐', 18, 80, .55); } },
  { id: 'cocoa', name: 'Cocoa', dark: true, paint: (x, W, H) => { fill(x, W, H, '#6b5244'); x.fillStyle = 'rgba(255,255,255,.12)'; for (let j = 0; j < H; j += 30) for (let i = (j / 30 % 2) * 15; i < W; i += 30) { x.beginPath(); x.arc(i, j, 4, 0, 7); x.fill(); } } },
];
function rr(x, X, Y, w, h, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); }

/* ---------- effects ---------- */
const noise = (() => { const c = document.createElement('canvas'); c.width = c.height = 160; const x = c.getContext('2d'); const d = x.createImageData(160, 160); for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } x.putImageData(d, 0, 0); return c; })();
const tint = (x, W, H, c, mode) => { x.save(); x.globalCompositeOperation = mode; x.fillStyle = c; x.fillRect(0, 0, W, H); x.restore(); };
const FX = {
  vignette(x, W, H) { const g = x.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .35, W / 2, H / 2, Math.max(W, H) * .75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(40,20,10,.45)'); x.fillStyle = g; x.fillRect(0, 0, W, H); },
  grain(x, W, H) { x.save(); x.globalAlpha = .1; x.globalCompositeOperation = 'overlay'; x.fillStyle = x.createPattern(noise, 'repeat'); x.fillRect(0, 0, W, H); x.restore(); },
  scan(x, W, H) { x.fillStyle = 'rgba(0,0,0,.14)'; for (let y = 0; y < H; y += 5) x.fillRect(0, y, W, 2); },
  leak(x, W, H) { x.save(); x.globalCompositeOperation = 'screen'; const g = x.createLinearGradient(0, 0, W, 0); g.addColorStop(0, 'rgba(255,150,60,.45)'); g.addColorStop(.35, 'rgba(255,100,120,.1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H); x.restore(); },
  peach: (x, W, H) => tint(x, W, H, 'rgba(255,180,160,.4)', 'soft-light'),
  ramune: (x, W, H) => tint(x, W, H, 'rgba(150,210,255,.45)', 'soft-light'),
  strawberry: (x, W, H) => tint(x, W, H, 'rgba(255,150,180,.45)', 'soft-light'),
  lavender: (x, W, H) => tint(x, W, H, 'rgba(190,160,255,.5)', 'soft-light'),
  mint: (x, W, H) => tint(x, W, H, 'rgba(150,240,210,.45)', 'soft-light'),
  honey: (x, W, H) => tint(x, W, H, 'rgba(255,200,100,.35)', 'overlay'),
  instant: (x, W, H) => tint(x, W, H, 'rgba(255,225,190,.4)', 'soft-light'),
  fade: (x, W, H) => tint(x, W, H, 'rgb(55,45,55)', 'screen'),
  paper: (x, W, H) => { tint(x, W, H, 'rgb(255,243,225)', 'multiply'); FX.grain(x, W, H); },
  cotton(x, W, H) { x.save(); x.globalCompositeOperation = 'soft-light'; const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, 'rgba(255,150,200,.7)'); g.addColorStop(1, 'rgba(140,200,255,.7)'); x.fillStyle = g; x.fillRect(0, 0, W, H); x.restore(); },
  neon(x, W, H) { x.save(); x.globalCompositeOperation = 'screen'; const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(255,60,160,.3)'); g.addColorStop(.5, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(60,200,255,.3)'); x.fillStyle = g; x.fillRect(0, 0, W, H); x.restore(); },
  prism(x, W, H) { x.save(); x.globalCompositeOperation = 'soft-light'; const g = x.createLinearGradient(0, 0, W, 0); ['#ff8fa8', '#ffd38f', '#fff38f', '#9fefb0', '#8fd0ff', '#c49fff'].forEach((c, i) => g.addColorStop(i / 5, c)); x.globalAlpha = .55; x.fillStyle = g; x.fillRect(0, 0, W, H); x.restore(); },
  duotone(x, W, H) { const d = x.getImageData(0, 0, W, H), a = d.data; for (let i = 0; i < a.length; i += 4) { const l = (a[i] * .3 + a[i + 1] * .59 + a[i + 2] * .11) / 255; a[i] = 80 + 175 * l; a[i + 1] = 62 + 128 * l; a[i + 2] = 120 + 85 * l; } x.putImageData(d, 0, 0); },
  posterize(x, W, H) { const d = x.getImageData(0, 0, W, H), a = d.data, st = 255 / 4; for (let i = 0; i < a.length; i += 4) { a[i] = Math.round(a[i] / st) * st; a[i + 1] = Math.round(a[i + 1] / st) * st; a[i + 2] = Math.round(a[i + 2] / st) * st; } x.putImageData(d, 0, 0); },
  pixel(x, W, H) { const s = document.createElement('canvas'); s.width = Math.ceil(W / 14); s.height = Math.ceil(H / 14); s.getContext('2d').drawImage(x.canvas, 0, 0, s.width, s.height); x.save(); x.imageSmoothingEnabled = false; x.clearRect(0, 0, W, H); x.drawImage(s, 0, 0, W, H); x.restore(); },
  dots(x, W, H) { x.save(); x.globalCompositeOperation = 'multiply'; x.fillStyle = 'rgba(60,40,40,.18)'; for (let j = 0; j < H; j += 9) for (let i = (j / 9 % 2) * 4.5; i < W; i += 9) { x.beginPath(); x.arc(i, j, 2.2, 0, 7); x.fill(); } x.restore(); },
  glow(x, W, H) { x.save(); x.globalCompositeOperation = 'screen'; const g = x.createRadialGradient(W / 2, H * .4, 0, W / 2, H * .4, W * .7); g.addColorStop(0, 'rgba(255,255,255,.22)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H); x.restore(); },
};

/* ---------- state ---------- */
const state = {
  layout: 'strip4', filter: 'soft', frame: 'clouds', props: new Set(), timer: 3, mirror: true, facing: 'user',
  dare: false, date: true, shots: [], filtered: [], stickers: [], sel: -1, mode: 'move', eraser: false,
  busy: false, cancel: false, stage: 'shoot', pack: 'Mochi',
};
const layout = () => LAYOUTS.find(l => l.id === state.layout);
const filter = () => FILTERS.find(f => f.id === state.filter);
const frame = () => FRAMES.find(f => f.id === state.frame);
const propItems = () => [...state.props].flatMap(id => PROPS.find(p => p.id === id).items);

/* ---------- camera ---------- */
const video = $('#video'); let stream = null;
async function startCam() {
  if (stream) stream.getTracks().forEach(t => t.stop());
  try {
    stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: state.facing, width: { ideal: 1280 }, height: { ideal: 960 } }, audio: false });
    video.srcObject = stream; $('#camMsg').style.display = 'none';
  } catch (e) {
    $('#camMsgTxt').textContent = window.isSecureContext ? 'Camera is blocked or not found. Allow it in your browser, then try again' : 'The camera needs a secure (https) page.';
    $('#camMsg').style.display = 'flex';
  }
}
function updateLiveLook() {
  document.documentElement.style.setProperty('--ratio', `${layout().ratio}`);
  video.style.filter = filter().css;
  video.style.transform = state.mirror ? 'scaleX(-1)' : '';
  $('#props').innerHTML = propItems().map(p => {
    const pos = `left:${p.x * 100}%;top:${p.y * 100}%;transform:translate(-50%,-50%) rotate(${p.r || 0}rad)`;
    return p.m ? `<div class="prop" style="${pos};width:${p.s * 100}cqw"><img src="${mochiURL(p.m)}" alt=""></div>`
      : `<div class="prop" style="${pos};font-size:${p.s * 100}cqw">${p.e}</div>`;
  }).join('');
}

/* ---------- capture ---------- */
function drawCover(x, src, sw, sh, dw, dh, mirror) {
  const s = Math.max(dw / sw, dh / sh), cw = dw / s, ch = dh / s;
  x.save(); if (mirror) { x.translate(dw, 0); x.scale(-1, 1); }
  x.drawImage(src, (sw - cw) / 2, (sh - ch) / 2, cw, ch, 0, 0, dw, dh); x.restore();
}
function drawProps(x, W, H) {
  x.textAlign = 'center'; x.textBaseline = 'middle';
  propItems().forEach(p => {
    x.save(); x.translate(p.x * W, p.y * H); x.rotate(p.r || 0);
    if (p.m) drawMochi(x, 0, p.s * W * .05, p.s * W * .86, p.m);
    else { x.font = `${p.s * W}px ${EMOJI_FONT}`; x.fillText(p.e, 0, 0); }
    x.restore();
  });
}
function makeShot(src, sw, sh, mirror) {
  const W = 900, H = Math.round(W / layout().ratio), c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d'); drawCover(x, src, sw, sh, W, H, mirror); drawProps(x, W, H); return c;
}
function applyFilter(raw) {
  const f = filter(), c = document.createElement('canvas'); c.width = raw.width; c.height = raw.height;
  const x = c.getContext('2d'); x.filter = f.css; x.drawImage(raw, 0, 0); x.filter = 'none';
  (f.fx || []).forEach(n => FX[n](x, c.width, c.height)); return c;
}
function refreshFiltered(i) {
  const idx = i == null ? state.shots.map((_, k) => k) : [i];
  idx.forEach(k => { state.filtered[k] = state.shots[k] ? applyFilter(state.shots[k]) : null; });
}

/* ---------- sounds ---------- */
let actx;
function ac() { return actx = actx || new (window.AudioContext || window.webkitAudioContext)(); }
function tone(freq, dur, type = 'sine', vol = .15) {
  try {
    const a = ac(), o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(vol, a.currentTime); g.gain.exponentialRampToValueAtTime(.001, a.currentTime + dur);
    o.connect(g).connect(a.destination); o.start(); o.stop(a.currentTime + dur);
  } catch { }
}
function boing() { try { const a = ac(), o = a.createOscillator(), g = a.createGain(); o.frequency.setValueAtTime(300, a.currentTime); o.frequency.exponentialRampToValueAtTime(900, a.currentTime + .12); g.gain.setValueAtTime(.15, a.currentTime); g.gain.exponentialRampToValueAtTime(.001, a.currentTime + .2); o.connect(g).connect(a.destination); o.start(); o.stop(a.currentTime + .2); } catch { } }
function shutterSound() {
  try {
    const a = ac(), n = a.sampleRate * .12, b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3;
    const s = a.createBufferSource(); s.buffer = b; const g = a.createGain(); g.gain.value = .5; s.connect(g).connect(a.destination); s.start();
  } catch { }
}

/* ---------- sequence ---------- */
function setBadge(t) { $('#badge').textContent = t; }
function filledCount() { return state.shots.slice(0, layout().n).filter(Boolean).length; }
async function runSequence(targets) {
  if (state.busy) { state.cancel = true; return; }
  if (!video.videoWidth) { toast('The camera isn’t on. Use Upload instead!'); return; }
  state.busy = true; state.cancel = false; $('#shutter').classList.add('stop');
  const cnt = $('#count'), dare = $('#dare');
  try {
    for (let k = 0; k < targets.length; k++) {
      const i = targets[k]; renderTray(i); setBadge(`${i + 1} / ${layout().n}`);
      if (state.dare) { dare.textContent = '💦 ' + DARES[Math.floor(Math.random() * DARES.length)]; dare.style.display = 'block'; boing(); await sleep(1800); }
      for (let t = state.timer; t > 0; t--) {
        cnt.textContent = t; cnt.classList.remove('pop'); void cnt.offsetWidth; cnt.classList.add('pop');
        tone(t === 1 ? 1046 : 784, .15); await sleep(1000);
      }
      cnt.textContent = ''; dare.style.display = 'none';
      state.shots[i] = makeShot(video, video.videoWidth, video.videoHeight, state.mirror); refreshFiltered(i);
      const fl = $('#flash'); fl.classList.remove('go'); void fl.offsetWidth; fl.classList.add('go'); shutterSound();
      renderTray(); render();
      if (k < targets.length - 1) await sleep(900);
    }
    if (filledCount() === layout().n) { confetti(); setTimeout(() => setStage('edit'), 600); }
  } catch (e) { if (e !== 'cancel') console.error(e); }
  finally {
    state.busy = false; state.cancel = false; cnt.textContent = ''; dare.style.display = 'none';
    $('#shutter').classList.remove('stop'); renderTray(); setBadge(`${filledCount()} / ${layout().n}`);
  }
}
function shoot() {
  const n = layout().n;
  if (filledCount() === n) { state.shots = []; state.filtered = []; }
  const empties = []; for (let i = 0; i < n; i++) if (!state.shots[i]) empties.push(i);
  runSequence(empties);
}

/* ---------- tray ---------- */
function renderTray(cur = -1) {
  const tray = $('#tray'); tray.innerHTML = '';
  for (let i = 0; i < layout().n; i++) {
    const b = document.createElement('button'); b.className = 'slot' + (i === cur ? ' cur' : ''); b.title = state.shots[i] ? 'Click to retake' : 'Empty';
    if (state.filtered[i]) b.appendChild(state.filtered[i].cloneNode()).getContext('2d').drawImage(state.filtered[i], 0, 0);
    else b.innerHTML = `<span>${i + 1}</span>`;
    b.onclick = () => { if (!state.busy) runSequence([i]); };
    tray.appendChild(b);
  }
}

/* ---------- composition ---------- */
const out = $('#out'), octx = out.getContext('2d');
let doodle = document.createElement('canvas'), dctx = doodle.getContext('2d');
let geo = {};
function computeGeo() {
  const L = layout(), sw = 520, sh = Math.round(sw / L.ratio), pad = 46, gap = 30, foot = L.foot || 160;
  const rows = Math.ceil(L.n / L.cols);
  const W = pad * 2 + L.cols * sw + (L.cols - 1) * gap, H = pad * 2 + rows * sh + (rows - 1) * gap + foot;
  return { L, sw, sh, pad, gap, foot, rows, W, H };
}
function render(exporting = false) {
  geo = computeGeo(); const { L, sw, sh, pad, gap, W, H } = geo;
  if (out.width !== W || out.height !== H) {
    out.width = W; out.height = H;
    const nd = document.createElement('canvas'); nd.width = W; nd.height = H; nd.getContext('2d').drawImage(doodle, 0, 0); doodle = nd; dctx = nd.getContext('2d');
  }
  const x = octx, F = frame();
  x.clearRect(0, 0, W, H); x.save(); F.paint(x, W, H); x.restore();
  for (let i = 0; i < L.n; i++) {
    const c = i % L.cols, r = Math.floor(i / L.cols), X = pad + c * (sw + gap), Y = pad + r * (sh + gap);
    // sticker-style photo card: chunky outline + offset shadow
    x.fillStyle = BROWN; rr(x, X - 2, Y - 2, sw + 20, sh + 20, 18); x.fill();
    x.fillStyle = '#fff'; x.strokeStyle = BROWN; x.lineWidth = 5; rr(x, X - 9, Y - 9, sw + 18, sh + 18, 16); x.fill(); x.stroke();
    x.save(); rr(x, X, Y, sw, sh, 10); x.clip();
    const img = state.filtered[i];
    if (img) drawCover2(x, img, X, Y, sw, sh);
    else { x.fillStyle = '#f6efe3'; x.fillRect(X, Y, sw, sh); x.globalAlpha = .5; drawMochi(x, X + sw / 2, Y + sh / 2, Math.min(sw, sh) * .4, 'sleepy'); }
    x.restore();
  }
  // footer text
  const ink = F.dark ? '#fff' : BROWN;
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = ink;
  const cap = $('#caption').value.trim(), names = $('#names').value.trim(), lines = [];
  if (cap) lines.push({ t: cap, f: `${L.n === 1 ? 48 : 42}px ${POP}`, h: 66 });
  if (names) lines.push({ t: names, f: `800 26px ${ROUND}`, h: 36 });
  if (state.date) lines.push({ t: new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }).toLowerCase(), f: `700 22px ${ROUND}`, h: 30, a: .7 });
  let y = H - geo.foot + 10 + (geo.foot - 10 - lines.reduce((a, l) => a + l.h, 0)) / 2;
  lines.forEach(l => { x.save(); x.font = l.f; x.globalAlpha = l.a || 1; x.fillText(l.t, W / 2, y + l.h / 2, W - 60); x.restore(); y += l.h; });
  x.drawImage(doodle, 0, 0);
  state.stickers.forEach((s, i) => drawSticker(x, s, !exporting && i === state.sel));
}
function drawCover2(x, img, X, Y, w, h) {
  const s = Math.max(w / img.width, h / img.height), cw = w / s, ch = h / s;
  x.drawImage(img, (img.width - cw) / 2, (img.height - ch) / 2, cw, ch, X, Y, w, h);
}
function drawSticker(x, s, selected) {
  x.save(); x.translate(s.x, s.y); x.rotate(s.r); x.textAlign = 'center'; x.textBaseline = 'middle';
  if (s.k === 'm') { drawMochi(x, 0, s.s * .05, s.s, s.t); s.w = s.s * 1.1; s.h = s.s * .95; }
  else if (s.k === 'e') { x.font = `${s.s}px ${EMOJI_FONT}`; x.fillText(s.t, 0, s.s * .05); s.w = s.h = s.s * 1.15; }
  else {
    x.font = `800 ${s.s}px ${ROUND}`; const tw = x.measureText(s.t).width; s.w = tw + s.s * 1.1; s.h = s.s * 1.6;
    x.fillStyle = BROWN; rr(x, -s.w / 2 + 5, -s.h / 2 + 5, s.w, s.h, s.h / 2); x.fill();
    x.fillStyle = s.col; x.lineWidth = 5; x.strokeStyle = BROWN; rr(x, -s.w / 2, -s.h / 2, s.w, s.h, s.h / 2); x.fill(); x.stroke();
    x.fillStyle = BROWN; x.fillText(s.t, 0, s.s * .06);
  }
  if (selected) { x.setLineDash([10, 8]); x.lineWidth = 4; x.strokeStyle = '#f48aa6'; x.strokeRect(-s.w / 2 - 8, -s.h / 2 - 8, s.w + 16, s.h + 16); }
  x.restore();
}
const stickerKind = t => t.startsWith('m:') ? 'm' : /[a-z]/i.test(t) ? 'tag' : 'e';
function addSticker(t, opts = {}) {
  const k = stickerKind(t);
  const s = { t: k === 'm' ? t.slice(2) : t, k, s: k === 'm' ? 170 : k === 'e' ? 120 : 50, r: (Math.random() - .5) * .5, col: TAG_COLORS[Math.floor(Math.random() * TAG_COLORS.length)],
    x: opts.x ?? geo.W / 2 + (Math.random() - .5) * geo.W * .4, y: opts.y ?? geo.H / 2 + (Math.random() - .5) * geo.H * .4 };
  state.stickers.push(s); state.sel = state.stickers.length - 1; boing();
  if (state.stage !== 'edit') setStage('edit');
  setMode('move'); render();
}

/* ---------- pointer: stickers + doodles ---------- */
function pt(e) { const r = out.getBoundingClientRect(); return { x: (e.clientX - r.left) * out.width / r.width, y: (e.clientY - r.top) * out.height / r.height }; }
function hit(p) {
  for (let i = state.stickers.length - 1; i >= 0; i--) {
    const s = state.stickers[i], dx = p.x - s.x, dy = p.y - s.y, c = Math.cos(-s.r), sn = Math.sin(-s.r);
    const lx = dx * c - dy * sn, ly = dx * sn + dy * c;
    if (Math.abs(lx) <= (s.w || 0) / 2 + 10 && Math.abs(ly) <= (s.h || 0) / 2 + 10) return i;
  }
  return -1;
}
let drag = null, undoStack = [];
out.addEventListener('pointerdown', e => {
  out.setPointerCapture(e.pointerId); const p = pt(e);
  if (state.mode === 'draw') {
    undoStack.push(dctx.getImageData(0, 0, doodle.width, doodle.height)); if (undoStack.length > 15) undoStack.shift();
    drag = { draw: true, last: p }; stroke(p, p); render(); return;
  }
  state.sel = hit(p);
  if (state.sel >= 0) { const s = state.stickers.splice(state.sel, 1)[0]; state.stickers.push(s); state.sel = state.stickers.length - 1; drag = { ox: p.x - s.x, oy: p.y - s.y }; }
  render();
});
out.addEventListener('pointermove', e => {
  if (!drag) return; const p = pt(e);
  if (drag.draw) { stroke(drag.last, p); drag.last = p; render(); return; }
  const s = state.stickers[state.sel]; s.x = p.x - drag.ox; s.y = p.y - drag.oy; render();
});
['pointerup', 'pointercancel'].forEach(ev => out.addEventListener(ev, () => drag = null));
out.addEventListener('wheel', e => { const s = state.stickers[state.sel]; if (!s || state.mode !== 'move') return; e.preventDefault(); s.s = Math.max(20, Math.min(500, s.s * (e.deltaY < 0 ? 1.08 : .92))); render(); }, { passive: false });
function stroke(a, b) {
  dctx.save(); dctx.lineCap = dctx.lineJoin = 'round'; dctx.lineWidth = +$('#penSize').value * 1.6;
  dctx.globalCompositeOperation = state.eraser ? 'destination-out' : 'source-over'; dctx.strokeStyle = $('#pen').value;
  dctx.beginPath(); dctx.moveTo(a.x, a.y); dctx.lineTo(b.x + .01, b.y); dctx.stroke(); dctx.restore();
}
function stickerAction(a) {
  const s = state.stickers[state.sel]; if (!s) return toast('Tap a sticker first');
  if (a === 'bigger') s.s *= 1.15; if (a === 'smaller') s.s = Math.max(20, s.s / 1.15);
  if (a === 'rl') s.r -= .2; if (a === 'rr') s.r += .2;
  if (a === 'del') { state.stickers.splice(state.sel, 1); state.sel = -1; }
  render();
}
document.addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT') return;
  if (e.code === 'Space' && state.stage === 'shoot') { e.preventDefault(); shoot(); }
  if ((e.key === 'Delete' || e.key === 'Backspace') && state.sel >= 0) stickerAction('del');
});
function setMode(m) { state.mode = m; $('#mMove').classList.toggle('on', m === 'move'); $('#mDraw').classList.toggle('on', m === 'draw'); out.classList.toggle('draw', m === 'draw'); if (m === 'draw') { state.sel = -1; render(); } }

/* ---------- UI builders ---------- */
function chips(container, list, isOn, onClick, label = i => i.name) {
  const el = $(container); el.innerHTML = '';
  list.forEach(item => { const b = document.createElement('button'); b.className = 'chip' + (isOn(item) ? ' on' : ''); b.textContent = label(item); b.onclick = () => onClick(item); el.appendChild(b); });
}
function buildLayouts() {
  const el = $('#layouts'); el.innerHTML = '';
  LAYOUTS.forEach(L => {
    const b = document.createElement('button'); b.className = 'lay' + (L.id === state.layout ? ' on' : '');
    b.innerHTML = `<i style="grid-template-columns:repeat(${L.cols},1fr);width:${L.cols * 17}px">${`<b style="aspect-ratio:${L.ratio}"></b>`.repeat(L.n)}</i>${L.name}`;
    b.onclick = () => { if (state.busy) return; state.layout = L.id; state.shots = state.shots.map(s => s && reshape(s, L.ratio)); refreshFiltered(); buildLayouts(); updateLiveLook(); renderTray(); setBadge(`${filledCount()} / ${L.n}`); render(); };
    el.appendChild(b);
  });
}
function reshape(c, ratio) {
  const W = 900, H = Math.round(W / ratio); if (c.height === H) return c;
  const n = document.createElement('canvas'); n.width = W; n.height = H; drawCover(n.getContext('2d'), c, c.width, c.height, W, H, false); return n;
}
function buildFilters() { chips('#filters', FILTERS, f => f.id === state.filter, f => { state.filter = f.id; refreshFiltered(); buildFilters(); updateLiveLook(); renderTray(); render(); }); }
function buildProps() { chips('#propChips', PROPS, p => state.props.has(p.id), p => { state.props.has(p.id) ? state.props.delete(p.id) : state.props.add(p.id); buildProps(); updateLiveLook(); }); }
function buildFrames() {
  const el = $('#frames'); el.innerHTML = '';
  FRAMES.forEach(F => {
    const b = document.createElement('button'); b.className = 'frame' + (F.id === state.frame ? ' on' : ''); b.title = F.name;
    const c = document.createElement('canvas'); c.width = 200; c.height = 280; F.paint(c.getContext('2d'), 200, 280); b.appendChild(c);
    b.onclick = () => { state.frame = F.id; buildFrames(); render(); }; el.appendChild(b);
  });
}
function buildStickers() {
  chips('#packs', Object.keys(STICKER_PACKS).map(name => ({ name })), p => p.name === state.pack, p => { state.pack = p.name; buildStickers(); });
  const el = $('#stickers'); el.innerHTML = '';
  STICKER_PACKS[state.pack].forEach((t, i) => {
    const b = document.createElement('button'), k = stickerKind(t);
    b.className = 'stk' + (k === 'tag' ? ' tag' : '');
    if (k === 'm') b.innerHTML = `<img src="${mochiURL(t.slice(2))}" alt="${t.slice(2)} mochi">`;
    else b.textContent = t;
    if (k === 'tag') b.style.background = TAG_COLORS[i % TAG_COLORS.length];
    b.onclick = () => addSticker(t); el.appendChild(b);
  });
}
function buildTimers() {
  const el = $('#timers'); el.innerHTML = '';
  [3, 5, 10].forEach(t => { const b = document.createElement('button'); b.className = 'chip' + (t === state.timer ? ' on' : ''); b.textContent = t + 's'; b.onclick = () => { state.timer = t; buildTimers(); }; el.appendChild(b); });
}
function setStage(s) {
  state.stage = s;
  document.querySelectorAll('.tab').forEach(t => t.classList.toggle('on', t.dataset.stage === s));
  $('#shootStage').style.display = s === 'shoot' ? 'contents' : 'none';
  const ed = $('#editStage'); ed.classList.remove('hide'); ed.style.display = s === 'edit' ? 'flex' : 'none';
  if (s === 'edit') render();
}

/* ---------- mood roulette ---------- */
function roulette() {
  const v = VIBES[Math.floor(Math.random() * VIBES.length)];
  state.filter = v.filter; state.frame = v.frame; state.props = new Set(v.props); $('#caption').value = v.caption;
  refreshFiltered(); buildFilters(); buildFrames(); buildProps(); updateLiveLook(); renderTray();
  if (filledCount()) { geo = computeGeo(); v.stickers.forEach(t => addSticker(t)); state.sel = -1; }
  render(); toast(`🎲 Today's mood: ${v.name}`); tone(523, .1); setTimeout(() => tone(784, .2), 120);
}

/* ---------- export / gallery ---------- */
function exportURL(type = 'image/png', q) { render(true); const u = out.toDataURL(type, q); render(); return u; }
function fileName() { return `mochibooth-${new Date().toISOString().slice(0, 10)}.png`; }
function download(url, name = fileName()) { const a = document.createElement('a'); a.href = url; a.download = name; a.click(); }
async function share() {
  render(true); const blob = await new Promise(r => out.toBlob(r, 'image/png')); render();
  const file = new File([blob], fileName(), { type: 'image/png' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file], title: 'Mochi Booth', text: $('#caption').value }); } catch { } }
  else { download(URL.createObjectURL(blob)); toast('Sharing isn’t supported here, so it downloaded instead'); }
}
function openDone() {
  if (!filledCount()) return toast('Take some photos first 📷');
  const mobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
  $('#saveHint').textContent = mobile ? 'Pick “Save Image” in the menu that pops up to save it to your device. Nothing gets uploaded anywhere.' : 'It saves to this device’s Downloads folder. Nothing gets uploaded anywhere.';
  $('#donePreview').src = exportURL(); $('#doneModal').classList.add('on'); boing();
}
const closeDone = () => $('#doneModal').classList.remove('on');
async function saveToPhone() {
  render(true); const blob = await new Promise(r => out.toBlob(r, 'image/png')); render();
  const file = new File([blob], fileName(), { type: 'image/png' });
  if (/Android|iPhone|iPad|iPod/i.test(navigator.userAgent) && navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file] }); closeDone(); confetti(); } catch { }
    return;
  }
  download(URL.createObjectURL(blob)); closeDone(); confetti(); toast('Saved! 🍡');
}

/* ---------- fun bits ---------- */
let toastT;
function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 2200); }
function confetti() {
  const c = $('#confetti'), x = c.getContext('2d'); c.width = innerWidth; c.height = innerHeight;
  const cols = ['#ffb7c9', '#cfe8ff', '#fff1b8', '#d7f5d0', '#e8dcff'];
  const ps = Array.from({ length: 120 }, () => ({ x: Math.random() * c.width, y: -20 - Math.random() * c.height * .5, vx: (Math.random() - .5) * 3, vy: 2 + Math.random() * 3, s: 8 + Math.random() * 10, c: cols[Math.floor(Math.random() * cols.length)] }));
  let f = 0;
  (function tick() {
    x.clearRect(0, 0, c.width, c.height); x.lineWidth = 2; x.strokeStyle = BROWN;
    ps.forEach(p => { p.x += p.vx + Math.sin((f + p.s) / 15); p.y += p.vy; x.fillStyle = p.c; x.beginPath(); x.arc(p.x, p.y, p.s / 2, 0, 7); x.fill(); x.stroke(); });
    if (++f < 200) requestAnimationFrame(tick); else x.clearRect(0, 0, c.width, c.height);
  })();
}

/* ---------- uploads ---------- */
$('#file').onchange = async e => {
  for (const f of e.target.files) {
    const n = layout().n; let i = -1; for (let k = 0; k < n; k++) if (!state.shots[k]) { i = k; break; }
    if (i < 0) { toast('All slots are full. Tap a thumbnail to retake'); break; }
    const img = new Image(); img.src = URL.createObjectURL(f); await img.decode();
    state.shots[i] = makeShot(img, img.naturalWidth, img.naturalHeight, false); refreshFiltered(i);
  }
  e.target.value = ''; renderTray(); setBadge(`${filledCount()} / ${layout().n}`); render();
  if (filledCount() === layout().n) { confetti(); setStage('edit'); }
};

/* ---------- wire up ---------- */
$('#shutter').onclick = shoot;
$('#uploadBtn').onclick = () => $('#file').click();
$('#retryCam').onclick = startCam;
$('#flipCam').onclick = () => { state.facing = state.facing === 'user' ? 'environment' : 'user'; state.mirror = state.facing === 'user'; $('#mirror').classList.toggle('on', state.mirror); updateLiveLook(); startCam(); };
$('#mirror').onclick = () => { state.mirror = !state.mirror; $('#mirror').classList.toggle('on', state.mirror); updateLiveLook(); };
$('#dareToggle').onclick = () => { state.dare = !state.dare; $('#dareToggle').classList.toggle('on', state.dare); toast(state.dare ? '💦 Dare mode on! Follow the prompts' : 'Dare mode off'); };
$('#dateToggle').onclick = () => { state.date = !state.date; $('#dateToggle').classList.toggle('on', state.date); render(); };
$('#roulette').onclick = roulette;
['#caption', '#names'].forEach(s => $(s).addEventListener('input', () => render()));
document.querySelectorAll('.tab').forEach(t => t.onclick = () => setStage(t.dataset.stage));
document.querySelectorAll('[data-st]').forEach(b => b.onclick = () => stickerAction(b.dataset.st));
$('#mMove').onclick = () => setMode('move');
$('#mDraw').onclick = () => setMode('draw');
$('#eraser').onclick = () => { state.eraser = !state.eraser; $('#eraser').classList.toggle('on', state.eraser); setMode('draw'); };
$('#undo').onclick = () => { const d = undoStack.pop(); if (d) { dctx.putImageData(d, 0, 0); render(); } };
$('#clearDoodle').onclick = () => { undoStack.push(dctx.getImageData(0, 0, doodle.width, doodle.height)); dctx.clearRect(0, 0, doodle.width, doodle.height); render(); };
$('#share').onclick = share;
$('#finish').onclick = openDone;
$('#saveYes').onclick = saveToPhone;
$('#saveNo').onclick = () => { closeDone(); toast('Okay, not saved'); };
$('#keepEditing').onclick = closeDone;
$('#doneModal').onclick = e => { if (e.target.id === 'doneModal') closeDone(); };
$('#print').onclick = () => { const img = $('#printImg'); img.onload = () => { window.print(); img.onload = null; }; img.src = exportURL(); };
$('#reset').onclick = () => { if (!confirm('Clear photos, stickers and doodles?')) return; state.shots = []; state.filtered = []; state.stickers = []; state.sel = -1; dctx.clearRect(0, 0, doodle.width, doodle.height); undoStack = []; renderTray(); setBadge(`0 / ${layout().n}`); setStage('shoot'); };
applyIcons();
document.querySelectorAll('.mochiImg').forEach(i => i.src = mochiURL(i.dataset.mood));

buildLayouts(); buildFilters(); buildProps(); buildFrames(); buildStickers(); buildTimers();
updateLiveLook(); renderTray(); setBadge(`0 / ${layout().n}`); render(); startCam();
document.fonts && document.fonts.ready.then(() => { buildFrames(); render(); });
