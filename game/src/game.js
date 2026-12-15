// Twin Panel Hunt: game state, input, timer, combo scoring and overlays.
// The two panels share one scene; the right panel carries planted
// differences (see scenes.js). Clicking either panel at a difference
// marks it on both.

import { LEVELS, STAGE_W, STAGE_H, plantDifferences } from './scenes.js';
import { paintScene } from './paint.js';

const $ = (id) => document.getElementById(id);
const canvasL = $('canvas-left');
const canvasR = $('canvas-right');
const ctxL = canvasL.getContext('2d');
const ctxR = canvasR.getContext('2d');

const PRAISE = ['Sharp eyes!', 'Got it!', 'Well spotted!', 'That one was hiding!', 'Eagle-eyed!', 'Beautiful find!'];
const KIND_LABEL = {
  recolor: 'a colour swap',
  remove: 'something missing',
  move: 'something moved',
  resize: 'a size change',
  add: 'something extra',
};

const state = {
  levelIndex: 0,
  seed: 1,
  spots: [],
  found: new Set(),
  score: 0,
  combo: 1,
  lastFindAt: 0,
  hints: 3,
  timeLeft: 0,
  timeTotal: 1,
  playing: false,
  hintSpot: null,
  hintUntil: 0,
  wrongMarks: [],
  stars: JSON.parse(localStorage.getItem('twin-panel-stars') || '{}'),
  raf: 0,
  lastTick: 0,
};

function fmtTime(sec) {
  const s = Math.max(0, Math.ceil(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function setMessage(text, cls = '') {
  const el = $('message');
  el.textContent = text;
  el.className = cls;
}

function startLevel(index, seed = 1000 + index * 7919) {
  const level = LEVELS[index];
  state.levelIndex = index;
  state.seed = seed;
  const { right, spots } = plantDifferences(level, seed);
  state.rightCast = right;
  state.spots = spots;
  state.found = new Set();
  state.combo = 1;
  state.hints = 3;
  state.hintSpot = null;
  state.wrongMarks = [];
  state.timeTotal = level.time;
  state.timeLeft = level.time;
  state.playing = true;
  state.lastFindAt = performance.now();
  $('level-name').textContent = `Level ${index + 1} · ${level.name} — ${level.tagline}`;
  $('overlay').classList.add('hidden');
  buildDots();
  setMessage(`Find ${spots.length} differences. Click either picture.`);
  draw();
  updateHud();
  cancelAnimationFrame(state.raf);
  state.lastTick = performance.now();
  state.raf = requestAnimationFrame(tick);
}

function buildDots() {
  const wrap = $('progress-dots');
  wrap.innerHTML = '';
  state.spots.forEach(() => {
    const d = document.createElement('span');
    d.className = 'dot';
    wrap.appendChild(d);
  });
}

function updateHud() {
  const total = state.spots.length;
  const found = state.found.size;
  $('found-count').textContent = `${found} / ${total}`;
  $('remaining-count').textContent = String(total - found);
  $('score').textContent = String(state.score);
  $('combo').textContent = `x${state.combo}`;
  $('timer').textContent = fmtTime(state.timeLeft);
  $('hints-left').textContent = String(state.hints);
  $('hint-btn').disabled = state.hints <= 0 || !state.playing;
  const bar = $('timer-bar');
  bar.style.width = `${Math.max(0, (state.timeLeft / state.timeTotal) * 100)}%`;
  bar.classList.toggle('low', state.timeLeft < 30);
  $('timer').parentElement.classList.toggle('danger', state.playing && state.timeLeft < 30);
  [...$('progress-dots').children].forEach((d, i) => d.classList.toggle('found', i < found));
}

function drawMarker(ctx, spot, now) {
  const pulse = 1 + Math.sin(now / 240) * 0.05;
  ctx.save();
  ctx.strokeStyle = '#06d6a0';
  ctx.lineWidth = 5;
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.arc(spot.x, spot.y, spot.r * pulse, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(spot.x, spot.y, spot.r * pulse + 4, 0, Math.PI * 2);
  ctx.stroke();
  // Check badge at the ring's top right.
  const bx = spot.x + spot.r * 0.72, by = spot.y - spot.r * 0.72;
  ctx.beginPath(); ctx.arc(bx, by, 13, 0, Math.PI * 2);
  ctx.fillStyle = '#06d6a0'; ctx.fill();
  ctx.strokeStyle = '#232946'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 3.4; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(bx - 6, by);
  ctx.lineTo(bx - 1.5, by + 5);
  ctx.lineTo(bx + 6.5, by - 5);
  ctx.stroke();
  ctx.restore();
}

function draw() {
  const level = LEVELS[state.levelIndex];
  const now = performance.now();
  paintScene(ctxL, level, level.cast);
  paintScene(ctxR, level, state.rightCast || level.cast);
  for (const i of state.found) {
    drawMarker(ctxL, state.spots[i], now);
    drawMarker(ctxR, state.spots[i], now);
  }
  // Hint: a dashed gold ring that breathes around one unfound spot.
  if (state.hintSpot !== null && now < state.hintUntil) {
    for (const ctx of [ctxL, ctxR]) {
      ctx.save();
      ctx.strokeStyle = '#ffb703';
      ctx.lineWidth = 4;
      ctx.setLineDash([10, 8]);
      ctx.lineDashOffset = -now / 40;
      ctx.beginPath();
      ctx.arc(state.hintSpot.x, state.hintSpot.y, state.hintSpot.r + 14 + Math.sin(now / 200) * 5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }
  // Wrong-click crosses fade out on the panel that was clicked.
  state.wrongMarks = state.wrongMarks.filter((m) => now - m.at < 650);
  for (const m of state.wrongMarks) {
    const ctx = m.side === 'left' ? ctxL : ctxR;
    const a = 1 - (now - m.at) / 650;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.strokeStyle = '#e63946';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    const r = 16;
    ctx.beginPath();
    ctx.moveTo(m.x - r, m.y - r); ctx.lineTo(m.x + r, m.y + r);
    ctx.moveTo(m.x + r, m.y - r); ctx.lineTo(m.x - r, m.y + r);
    ctx.stroke();
    ctx.restore();
  }
}

function tick(now) {
  if (!state.playing) return;
  const dt = Math.min(0.1, (now - state.lastTick) / 1000);
  state.lastTick = now;
  state.timeLeft -= dt;
  // Combo decays if the hunt stalls.
  if (now - state.lastFindAt > 9000 && state.combo > 1) {
    state.combo = 1;
  }
  if (state.timeLeft <= 0) {
    state.timeLeft = 0;
    updateHud();
    draw();
    endLevel(false);
    return;
  }
  updateHud();
  draw();
  state.raf = requestAnimationFrame(tick);
}

function panelPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * STAGE_W,
    y: ((event.clientY - rect.top) / rect.height) * STAGE_H,
  };
}

function handleClick(side, event) {
  if (!state.playing) return;
  const canvas = side === 'left' ? canvasL : canvasR;
  const p = panelPoint(canvas, event);
  const idx = state.spots.findIndex((s, i) =>
    !state.found.has(i) && Math.hypot(s.x - p.x, s.y - p.y) <= s.r + 6);
  if (idx >= 0) {
    state.found.add(idx);
    const now = performance.now();
    const fast = now - state.lastFindAt < 7000;
    state.combo = fast ? Math.min(8, state.combo + 1) : 1;
    state.lastFindAt = now;
    const gained = 100 * state.combo;
    state.score += gained;
    if (state.hintSpot === state.spots[idx]) state.hintSpot = null;
    const left = state.spots.length - state.found.size;
    setMessage(
      `${PRAISE[Math.floor(Math.random() * PRAISE.length)]} +${gained} (${KIND_LABEL[state.spots[idx].kind]}). ${left} to go.`,
      'good',
    );
    draw();
    updateHud();
    if (left === 0) endLevel(true);
  } else {
    state.combo = 1;
    state.timeLeft = Math.max(0, state.timeLeft - 5);
    state.score = Math.max(0, state.score - 25);
    state.wrongMarks.push({ side, x: p.x, y: p.y, at: performance.now() });
    const panel = $(side === 'left' ? 'panel-left' : 'panel-right');
    panel.classList.remove('shake');
    void panel.offsetWidth;
    panel.classList.add('shake');
    setMessage('Not a difference. −5 seconds.', 'bad');
    draw();
    updateHud();
    if (state.timeLeft <= 0) endLevel(false);
  }
}

function useHint() {
  if (!state.playing || state.hints <= 0) return;
  const unfound = state.spots.filter((_, i) => !state.found.has(i));
  if (!unfound.length) return;
  state.hints--;
  state.combo = 1;
  state.score = Math.max(0, state.score - 50);
  state.hintSpot = unfound[Math.floor(Math.random() * unfound.length)];
  state.hintUntil = performance.now() + 2600;
  setMessage('Hint ring shown. −50 points, combo reset.');
  updateHud();
  draw();
}

function starsFor(win) {
  if (!win) return 0;
  const frac = state.timeLeft / state.timeTotal;
  if (frac > 0.45) return 3;
  if (frac > 0.2) return 2;
  return 1;
}

function endLevel(win) {
  state.playing = false;
  cancelAnimationFrame(state.raf);
  const level = LEVELS[state.levelIndex];
  let stars = 0;
  if (win) {
    const bonus = Math.round(state.timeLeft) * 5;
    state.score += bonus;
    stars = starsFor(true);
    const prev = state.stars[state.levelIndex] || 0;
    if (stars > prev) {
      state.stars[state.levelIndex] = stars;
      localStorage.setItem('twin-panel-stars', JSON.stringify(state.stars));
    }
    $('overlay-title').textContent = `${level.name} cleared!`;
    $('overlay-text').textContent =
      `All ${state.spots.length} differences found with ${fmtTime(state.timeLeft)} to spare. Time bonus +${bonus}. Score ${state.score}.`;
  } else {
    const left = state.spots.length - state.found.size;
    $('overlay-title').textContent = 'Time up!';
    $('overlay-text').textContent =
      `${left} difference${left === 1 ? '' : 's'} stayed hidden in ${level.name}. The gold rings show where they were.`;
    // Reveal the misses so the player learns the hiding spots.
    state.spots.forEach((s, i) => { if (!state.found.has(i)) state.found.add(i); });
  }
  $('overlay-stars').textContent = win ? '★'.repeat(stars) + '☆'.repeat(3 - stars) : '';
  $('level-grid').innerHTML = '';
  const last = state.levelIndex >= LEVELS.length - 1;
  $('overlay-primary').textContent = win ? (last ? 'Play again' : 'Next level') : 'Try again';
  $('overlay-primary').onclick = () => {
    if (win && !last) startLevel(state.levelIndex + 1);
    else startLevel(win ? 0 : state.levelIndex, state.seed + 17);
  };
  $('overlay-secondary').textContent = 'Level map';
  $('overlay-secondary').onclick = showMap;
  draw();
  updateHud();
  $('overlay').classList.remove('hidden');
}

function showMap() {
  state.playing = false;
  cancelAnimationFrame(state.raf);
  $('overlay-title').textContent = 'Choose a scene';
  $('overlay-text').textContent = 'Six hand-built scenes. Later scenes hide more, subtler differences.';
  $('overlay-stars').textContent = '';
  const grid = $('level-grid');
  grid.innerHTML = '';
  LEVELS.forEach((level, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'level-card';
    const stars = state.stars[i] || 0;
    btn.innerHTML = `${i + 1}. ${level.name}<small>${level.diffs} differences · ${fmtTime(level.time)}</small><span class="stars">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</span>`;
    btn.onclick = () => startLevel(i);
    grid.appendChild(btn);
  });
  $('overlay-primary').textContent = 'Back to game';
  $('overlay-primary').onclick = () => startLevel(state.levelIndex, state.seed);
  $('overlay-secondary').textContent = 'Restart level';
  $('overlay-secondary').onclick = () => startLevel(state.levelIndex, state.seed + 17);
  $('overlay').classList.remove('hidden');
}

canvasL.addEventListener('click', (e) => handleClick('left', e));
canvasR.addEventListener('click', (e) => handleClick('right', e));
$('hint-btn').addEventListener('click', useHint);
$('restart-btn').addEventListener('click', () => startLevel(state.levelIndex, state.seed + 17));
$('map-btn').addEventListener('click', showMap);
document.addEventListener('keydown', (e) => {
  if (e.key === 'h' || e.key === 'H') useHint();
  if (e.key === 'r' || e.key === 'R') startLevel(state.levelIndex, state.seed + 17);
  if (e.key === 'm' || e.key === 'M') showMap();
});

// Screenshot staging: ?shot=play&level=3&found=3 freezes a mid-hunt frame
// with markers, a live counter and several differences still hiding.
const params = new URLSearchParams(location.search);
const startAt = Math.min(LEVELS.length - 1, Math.max(0, Number(params.get('level') || 0)));
startLevel(startAt, Number(params.get('seed') || 1000 + startAt * 7919));
if (params.get('shot')) {
  const want = Math.min(state.spots.length - 2, Number(params.get('found') || 3));
  for (let i = 0; i < want; i++) state.found.add(i);
  state.score = want * 200;
  state.combo = 3;
  state.timeLeft = state.timeTotal * 0.62;
  state.playing = false;
  cancelAnimationFrame(state.raf);
  if (params.get('shot') === 'map') showMap();
  if (params.get('shot') === 'hint') {
    state.hintSpot = state.spots[want];
    state.hintUntil = performance.now() + 60000;
  }
  setMessage(`${state.spots.length - want} differences still hiding. Click either picture.`, 'good');
  draw();
  updateHud();
}
