// Procedural painter: every object in a scene is drawn with canvas paths,
// no images. Flat shapes, soft outlines and a shared light direction keep
// both panels in one cheerful storybook style.

import { STAGE_W, STAGE_H } from './scenes.js';

function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function tri(ctx, x1, y1, x2, y2, x3, y3, fill) {
  ctx.beginPath();
  ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

function rect(ctx, x, y, w, h, fill, r = 4) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const clamp = (v) => Math.max(0, Math.min(255, v));
  const r = clamp((n >> 16) + amt), g = clamp(((n >> 8) & 255) + amt), b = clamp((n & 255) + amt);
  return `rgb(${r},${g},${b})`;
}

export function paintBackdrop(ctx, level) {
  const grad = ctx.createLinearGradient(0, 0, 0, STAGE_H);
  grad.addColorStop(0, level.sky[0]);
  grad.addColorStop(0.55, level.sky[1]);
  grad.addColorStop(1, level.sky[2]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);

  // Rolling far hills behind everything, tinted from the ground colour.
  ctx.fillStyle = shade(level.ground.startsWith('#') ? level.ground : '#888888', 42);
  ctx.globalAlpha = 0.45;
  ctx.beginPath();
  ctx.moveTo(0, level.groundY);
  for (let x = 0; x <= STAGE_W; x += 40) {
    ctx.lineTo(x, level.groundY - 46 - Math.sin(x / 90) * 26);
  }
  ctx.lineTo(STAGE_W, level.groundY);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;

  // Ground band with a soft top edge.
  ctx.fillStyle = level.ground;
  ctx.beginPath();
  ctx.moveTo(0, level.groundY + 14);
  for (let x = 0; x <= STAGE_W; x += 32) ctx.lineTo(x, level.groundY + Math.sin(x / 70) * 7);
  ctx.lineTo(STAGE_W, STAGE_H);
  ctx.lineTo(0, STAGE_H);
  ctx.closePath();
  ctx.fill();

  if (level.groundKind === 'sea') {
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    for (let i = 0; i < 9; i++) {
      const y = level.groundY + 34 + i * 16;
      const off = (i % 3) * 70;
      for (let x = 30 + off; x < STAGE_W - 40; x += 150) {
        ctx.beginPath();
        ctx.arc(x, y, 16, Math.PI * 1.08, Math.PI * 1.72);
        ctx.stroke();
      }
    }
  }
  if (level.groundKind === 'snow' || level.groundKind === 'dunes') {
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    for (let i = 0; i < 26; i++) {
      const x = (i * 97) % STAGE_W, y = level.groundY + 22 + ((i * 53) % 110);
      ellipse(ctx, x, y, 14, 3.5, 'rgba(255,255,255,0.45)');
    }
  }
}

const PAINTERS = {
  sun(ctx, o) {
    ctx.strokeStyle = o.color;
    ctx.lineWidth = 5; ctx.lineCap = 'round';
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(o.x + Math.cos(a) * o.s * 1.18, o.y + Math.sin(a) * o.s * 1.18);
      ctx.lineTo(o.x + Math.cos(a) * o.s * 1.5, o.y + Math.sin(a) * o.s * 1.5);
      ctx.stroke();
    }
    circle(ctx, o.x, o.y, o.s, o.color);
    circle(ctx, o.x - o.s * 0.3, o.y - o.s * 0.1, o.s * 0.09, '#8a5a00');
    circle(ctx, o.x + o.s * 0.3, o.y - o.s * 0.1, o.s * 0.09, '#8a5a00');
    ctx.strokeStyle = '#8a5a00'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(o.x, o.y + o.s * 0.12, o.s * 0.42, 0.25, Math.PI - 0.25); ctx.stroke();
  },
  moon(ctx, o) {
    circle(ctx, o.x, o.y, o.s, o.color);
    circle(ctx, o.x + o.s * 0.42, o.y - o.s * 0.24, o.s * 0.82, '#2b2d5c');
    circle(ctx, o.x - o.s * 0.42, o.y + o.s * 0.3, o.s * 0.12, '#e8d98a');
  },
  cloud(ctx, o) {
    ellipse(ctx, o.x, o.y, o.s * 1.5, o.s * 0.62, o.color);
    circle(ctx, o.x - o.s * 0.7, o.y - o.s * 0.3, o.s * 0.62, o.color);
    circle(ctx, o.x + o.s * 0.25, o.y - o.s * 0.52, o.s * 0.78, o.color);
    circle(ctx, o.x + o.s * 0.95, o.y - o.s * 0.18, o.s * 0.5, o.color);
  },
  star(ctx, o) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? o.s : o.s * 0.45;
      const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
      const x = o.x + Math.cos(a) * r, y = o.y + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = o.color;
    ctx.fill();
  },
  bird(ctx, o) {
    ctx.strokeStyle = o.color;
    ctx.lineWidth = Math.max(2.5, o.s * 0.22);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(o.x - o.s * 0.55, o.y, o.s * 0.58, Math.PI * 1.15, Math.PI * 1.95);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(o.x + o.s * 0.55, o.y, o.s * 0.58, Math.PI * 1.05, Math.PI * 1.85);
    ctx.stroke();
  },
  mountain(ctx, o) {
    tri(ctx, o.x - o.s, o.y + o.s * 0.9, o.x, o.y - o.s, o.x + o.s, o.y + o.s * 0.9, o.color);
    tri(ctx, o.x - o.s * 0.3, o.y - o.s * 0.42, o.x, o.y - o.s, o.x + o.s * 0.3, o.y - o.s * 0.42, '#ffffff');
    tri(ctx, o.x, o.y - o.s, o.x + o.s, o.y + o.s * 0.9, o.x + o.s * 0.25, o.y + o.s * 0.9, shade(o.color, -22));
  },
  pyramid(ctx, o) {
    tri(ctx, o.x - o.s, o.y + o.s * 0.8, o.x, o.y - o.s * 0.85, o.x + o.s, o.y + o.s * 0.8, o.color);
    tri(ctx, o.x, o.y - o.s * 0.85, o.x + o.s, o.y + o.s * 0.8, o.x + o.s * 0.2, o.y + o.s * 0.8, shade(o.color, -30));
    rect(ctx, o.x - o.s * 0.12, o.y + o.s * 0.34, o.s * 0.24, o.s * 0.46, '#7a4a1f', 3);
  },
  pine(ctx, o) {
    rect(ctx, o.x - o.s * 0.09, o.y + o.s * 0.55, o.s * 0.18, o.s * 0.5, '#6d4c2f', 3);
    for (let i = 0; i < 3; i++) {
      const w = o.s * (1.05 - i * 0.24), top = o.y - o.s * (0.15 + i * 0.52);
      tri(ctx, o.x - w / 2, top + o.s * 0.72, o.x, top, o.x + w / 2, top + o.s * 0.72, shade(o.color, i * 12));
    }
  },
  tree(ctx, o) {
    rect(ctx, o.x - o.s * 0.1, o.y + o.s * 0.3, o.s * 0.2, o.s * 0.75, '#7a4a2b', 3);
    circle(ctx, o.x, o.y - o.s * 0.25, o.s * 0.72, o.color);
    circle(ctx, o.x - o.s * 0.55, o.y + o.s * 0.12, o.s * 0.5, shade(o.color, 14));
    circle(ctx, o.x + o.s * 0.55, o.y + o.s * 0.12, o.s * 0.5, shade(o.color, -12));
    circle(ctx, o.x - o.s * 0.3, o.y - o.s * 0.3, o.s * 0.1, '#e63946');
    circle(ctx, o.x + o.s * 0.34, o.y - o.s * 0.05, o.s * 0.1, '#e63946');
    circle(ctx, o.x + o.s * 0.05, o.y + o.s * 0.28, o.s * 0.1, '#e63946');
  },
  palm(ctx, o) {
    ctx.strokeStyle = '#8d6e63';
    ctx.lineWidth = o.s * 0.16; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(o.x, o.y + o.s * 0.95);
    ctx.quadraticCurveTo(o.x + o.s * 0.3, o.y, o.x + o.s * 0.52, o.y - o.s * 0.72);
    ctx.stroke();
    const tx = o.x + o.s * 0.52, ty = o.y - o.s * 0.72;
    ctx.strokeStyle = o.color;
    ctx.lineWidth = o.s * 0.13;
    for (const a of [-2.7, -2.1, -1.5, -0.9, -0.3]) {
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.quadraticCurveTo(tx + Math.cos(a) * o.s * 0.7, ty + Math.sin(a) * o.s * 0.7 - o.s * 0.22,
        tx + Math.cos(a) * o.s * 1.05, ty + Math.sin(a) * o.s * 0.85 + o.s * 0.18);
      ctx.stroke();
    }
    circle(ctx, tx - 5, ty + 7, o.s * 0.13, '#6d4c2f');
    circle(ctx, tx + 6, ty + 8, o.s * 0.13, '#6d4c2f');
  },
  house(ctx, o) {
    rect(ctx, o.x - o.s * 0.75, o.y - o.s * 0.15, o.s * 1.5, o.s * 1.15, shade(o.color, 38), 4);
    tri(ctx, o.x - o.s * 0.92, o.y - o.s * 0.12, o.x, o.y - o.s * 0.95, o.x + o.s * 0.92, o.y - o.s * 0.12, o.color);
    rect(ctx, o.x - o.s * 0.17, o.y + o.s * 0.34, o.s * 0.34, o.s * 0.66, '#5d4037', 6);
    circle(ctx, o.x + o.s * 0.09, o.y + o.s * 0.68, 3, '#ffd166');
    rect(ctx, o.x - o.s * 0.58, o.y + o.s * 0.14, o.s * 0.34, o.s * 0.34, '#fff3b0', 3);
    rect(ctx, o.x + o.s * 0.26, o.y + o.s * 0.14, o.s * 0.34, o.s * 0.34, '#fff3b0', 3);
    rect(ctx, o.x + o.s * 0.38, o.y - o.s * 0.86, o.s * 0.24, o.s * 0.5, '#8d6e63', 2);
  },
  lighthouse(ctx, o) {
    tri(ctx, o.x - o.s * 0.42, o.y + o.s * 1.5, o.x - o.s * 0.26, o.y - o.s * 0.9, o.x + o.s * 0.26, o.y - o.s * 0.9, '#ffffff');
    tri(ctx, o.x + o.s * 0.26, o.y - o.s * 0.9, o.x + o.s * 0.42, o.y + o.s * 1.5, o.x - o.s * 0.42, o.y + o.s * 1.5, '#f1faee');
    for (const t of [0.05, 0.62, 1.18]) {
      const w = o.s * (0.3 + t * 0.1);
      rect(ctx, o.x - w, o.y - o.s * 0.55 + t * o.s, w * 2, o.s * 0.34, o.color, 2);
    }
    rect(ctx, o.x - o.s * 0.34, o.y - o.s * 1.28, o.s * 0.68, o.s * 0.42, '#264653', 3);
    circle(ctx, o.x, o.y - o.s * 1.07, o.s * 0.17, '#ffe66d');
    tri(ctx, o.x - o.s * 0.44, o.y - o.s * 1.28, o.x, o.y - o.s * 1.72, o.x + o.s * 0.44, o.y - o.s * 1.28, o.color);
    rect(ctx, o.x - o.s * 0.13, o.y + o.s * 1.02, o.s * 0.26, o.s * 0.48, '#264653', 5);
  },
  boat(ctx, o) {
    ctx.strokeStyle = '#5d4037';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(o.x, o.y - o.s * 1.25); ctx.lineTo(o.x, o.y + o.s * 0.1); ctx.stroke();
    tri(ctx, o.x + 4, o.y - o.s * 1.22, o.x + 4, o.y - o.s * 0.08, o.x + o.s * 0.78, o.y - o.s * 0.08, '#ffffff');
    tri(ctx, o.x - 4, o.y - o.s * 1.05, o.x - 4, o.y - o.s * 0.08, o.x - o.s * 0.58, o.y - o.s * 0.08, shade(o.color, 46));
    ctx.beginPath();
    ctx.moveTo(o.x - o.s * 0.95, o.y);
    ctx.lineTo(o.x + o.s * 0.95, o.y);
    ctx.lineTo(o.x + o.s * 0.62, o.y + o.s * 0.52);
    ctx.lineTo(o.x - o.s * 0.62, o.y + o.s * 0.52);
    ctx.closePath();
    ctx.fillStyle = o.color;
    ctx.fill();
    rect(ctx, o.x - o.s * 0.95, o.y - 5, o.s * 1.9, 9, shade(o.color, -34), 4);
    circle(ctx, o.x, o.y + o.s * 0.27, o.s * 0.12, '#ffffff');
  },
  stall(ctx, o) {
    rect(ctx, o.x - o.s * 0.8, o.y + o.s * 0.1, o.s * 1.6, o.s * 0.85, '#a9744f', 4);
    for (let i = 0; i < 5; i++) {
      const x = o.x - o.s * 0.95 + i * o.s * 0.38;
      rect(ctx, x, o.y - o.s * 0.78, o.s * 0.38, o.s * 0.62, i % 2 ? '#ffffff' : o.color, 3);
    }
    tri(ctx, o.x - o.s * 1.02, o.y - o.s * 0.78, o.x, o.y - o.s * 1.18, o.x + o.s * 1.02, o.y - o.s * 0.78, shade(o.color, -18));
    for (let i = 0; i < 4; i++) circle(ctx, o.x - o.s * 0.55 + i * o.s * 0.37, o.y + o.s * 0.34, o.s * 0.15, ['#ffb703', '#e63946', '#90be6d', '#f4845f'][i]);
    rect(ctx, o.x - o.s * 0.85, o.y + o.s * 0.52, o.s * 1.7, o.s * 0.16, '#7a4a2b', 3);
  },
  tent(ctx, o) {
    tri(ctx, o.x - o.s, o.y + o.s * 0.75, o.x, o.y - o.s * 0.8, o.x + o.s, o.y + o.s * 0.75, o.color);
    tri(ctx, o.x, o.y - o.s * 0.8, o.x + o.s, o.y + o.s * 0.75, o.x + o.s * 0.3, o.y + o.s * 0.75, shade(o.color, -26));
    tri(ctx, o.x - o.s * 0.3, o.y + o.s * 0.75, o.x, o.y - o.s * 0.1, o.x + o.s * 0.3, o.y + o.s * 0.75, '#4a3226');
    ctx.strokeStyle = '#5d4037'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(o.x, o.y - o.s * 0.8); ctx.lineTo(o.x, o.y - o.s * 1.12); ctx.stroke();
    tri(ctx, o.x, o.y - o.s * 1.12, o.x, o.y - o.s * 0.88, o.x + o.s * 0.34, o.y - o.s, '#ffd166');
  },
  fire(ctx, o) {
    rect(ctx, o.x - o.s * 0.85, o.y + o.s * 0.42, o.s * 1.7, o.s * 0.3, '#6d4c2f', 8);
    tri(ctx, o.x - o.s * 0.55, o.y + o.s * 0.5, o.x, o.y - o.s * 0.95, o.x + o.s * 0.55, o.y + o.s * 0.5, o.color);
    tri(ctx, o.x - o.s * 0.34, o.y + o.s * 0.5, o.x + o.s * 0.08, o.y - o.s * 0.45, o.x + o.s * 0.36, o.y + o.s * 0.5, '#ffd166');
    tri(ctx, o.x - o.s * 0.16, o.y + o.s * 0.5, o.x, o.y - o.s * 0.05, o.x + o.s * 0.18, o.y + o.s * 0.5, '#fff3b0');
    circle(ctx, o.x - o.s * 0.4, o.y - o.s * 0.7, 3.5, '#ffb703');
    circle(ctx, o.x + o.s * 0.42, o.y - o.s * 0.95, 3, '#ffb703');
  },
  log(ctx, o) {
    rect(ctx, o.x - o.s, o.y - o.s * 0.28, o.s * 2, o.s * 0.56, o.color, o.s * 0.28);
    circle(ctx, o.x - o.s * 0.82, o.y, o.s * 0.24, '#d7b899');
    circle(ctx, o.x - o.s * 0.82, o.y, o.s * 0.12, '#b08968');
  },
  mushroom(ctx, o) {
    rect(ctx, o.x - o.s * 0.28, o.y, o.s * 0.56, o.s * 0.85, '#fff1d6', 6);
    ctx.beginPath();
    ctx.arc(o.x, o.y + o.s * 0.08, o.s * 0.85, Math.PI, 0);
    ctx.closePath();
    ctx.fillStyle = o.color;
    ctx.fill();
    circle(ctx, o.x - o.s * 0.36, o.y - o.s * 0.34, o.s * 0.14, '#ffffff');
    circle(ctx, o.x + o.s * 0.3, o.y - o.s * 0.5, o.s * 0.11, '#ffffff');
    circle(ctx, o.x + o.s * 0.05, o.y - o.s * 0.16, o.s * 0.1, '#ffffff');
  },
  owl(ctx, o) {
    ellipse(ctx, o.x, o.y, o.s * 0.72, o.s * 0.92, o.color);
    circle(ctx, o.x - o.s * 0.3, o.y - o.s * 0.34, o.s * 0.3, '#fff1d6');
    circle(ctx, o.x + o.s * 0.3, o.y - o.s * 0.34, o.s * 0.3, '#fff1d6');
    circle(ctx, o.x - o.s * 0.3, o.y - o.s * 0.34, o.s * 0.13, '#263238');
    circle(ctx, o.x + o.s * 0.3, o.y - o.s * 0.34, o.s * 0.13, '#263238');
    tri(ctx, o.x - o.s * 0.14, o.y - o.s * 0.08, o.x + o.s * 0.14, o.y - o.s * 0.08, o.x, o.y + o.s * 0.16, '#ffb703');
    ellipse(ctx, o.x, o.y + o.s * 0.48, o.s * 0.42, o.s * 0.4, shade(o.color, 34));
  },
  cat(ctx, o) {
    ellipse(ctx, o.x, o.y + o.s * 0.34, o.s * 0.78, o.s * 0.52, o.color);
    circle(ctx, o.x - o.s * 0.52, o.y - o.s * 0.28, o.s * 0.5, o.color);
    tri(ctx, o.x - o.s * 0.95, o.y - o.s * 0.62, o.x - o.s * 0.78, o.y - o.s * 1.12, o.x - o.s * 0.42, o.y - o.s * 0.72, o.color);
    tri(ctx, o.x - o.s * 0.42, o.y - o.s * 0.72, o.x - o.s * 0.16, o.y - o.s * 1.1, o.x - o.s * 0.08, o.y - o.s * 0.58, o.color);
    circle(ctx, o.x - o.s * 0.66, o.y - o.s * 0.32, o.s * 0.09, '#263238');
    circle(ctx, o.x - o.s * 0.36, o.y - o.s * 0.32, o.s * 0.09, '#263238');
    ctx.strokeStyle = o.color; ctx.lineWidth = o.s * 0.2; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(o.x + o.s * 0.72, o.y + o.s * 0.3);
    ctx.quadraticCurveTo(o.x + o.s * 1.25, o.y, o.x + o.s * 1.1, o.y - o.s * 0.72);
    ctx.stroke();
  },
  camel(ctx, o) {
    ellipse(ctx, o.x, o.y, o.s * 1.05, o.s * 0.58, o.color);
    circle(ctx, o.x - o.s * 0.25, o.y - o.s * 0.52, o.s * 0.42, o.color);
    circle(ctx, o.x + o.s * 0.38, o.y - o.s * 0.48, o.s * 0.38, shade(o.color, -12));
    ctx.strokeStyle = o.color; ctx.lineWidth = o.s * 0.34; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(o.x + o.s * 0.88, o.y - o.s * 0.2);
    ctx.quadraticCurveTo(o.x + o.s * 1.3, o.y - o.s * 0.8, o.x + o.s * 1.42, o.y - o.s * 1.15);
    ctx.stroke();
    ellipse(ctx, o.x + o.s * 1.55, o.y - o.s * 1.18, o.s * 0.34, o.s * 0.24, o.color);
    circle(ctx, o.x + o.s * 1.5, o.y - o.s * 1.26, o.s * 0.07, '#263238');
    ctx.lineWidth = o.s * 0.2;
    for (const dx of [-0.72, -0.4, 0.45, 0.78]) {
      ctx.beginPath();
      ctx.moveTo(o.x + o.s * dx, o.y + o.s * 0.42);
      ctx.lineTo(o.x + o.s * dx, o.y + o.s * 1.25);
      ctx.stroke();
    }
    rect(ctx, o.x - o.s * 0.42, o.y - o.s * 0.78, o.s * 0.8, o.s * 0.34, '#e63946', 5);
  },
  cactus(ctx, o) {
    rect(ctx, o.x - o.s * 0.26, o.y - o.s, o.s * 0.52, o.s * 2, o.color, o.s * 0.26);
    rect(ctx, o.x - o.s * 0.78, o.y - o.s * 0.42, o.s * 0.36, o.s * 0.85, shade(o.color, 10), o.s * 0.18);
    rect(ctx, o.x - o.s * 0.78, o.y - o.s * 0.05, o.s * 0.6, o.s * 0.34, shade(o.color, 10), o.s * 0.17);
    rect(ctx, o.x + o.s * 0.44, o.y - o.s * 0.72, o.s * 0.36, o.s * 0.95, shade(o.color, -10), o.s * 0.18);
    rect(ctx, o.x + o.s * 0.14, o.y - o.s * 0.28, o.s * 0.66, o.s * 0.34, shade(o.color, -10), o.s * 0.17);
    circle(ctx, o.x, o.y - o.s * 1.08, o.s * 0.17, '#ef476f');
  },
  pond(ctx, o) {
    ellipse(ctx, o.x, o.y, o.s * 1.5, o.s * 0.42, o.color);
    ellipse(ctx, o.x - o.s * 0.4, o.y - 4, o.s * 0.7, o.s * 0.16, 'rgba(255,255,255,0.55)');
    circle(ctx, o.x + o.s * 0.62, o.y + 2, o.s * 0.2, '#40916c');
    circle(ctx, o.x + o.s * 0.62, o.y - 3, o.s * 0.1, '#ef476f');
  },
  snowman(ctx, o) {
    circle(ctx, o.x, o.y + o.s * 0.55, o.s * 0.78, o.color);
    circle(ctx, o.x, o.y - o.s * 0.42, o.s * 0.52, o.color);
    rect(ctx, o.x - o.s * 0.55, o.y - o.s * 1.02, o.s * 1.1, o.s * 0.16, '#263238', 4);
    rect(ctx, o.x - o.s * 0.36, o.y - o.s * 1.5, o.s * 0.72, o.s * 0.55, '#263238', 4);
    tri(ctx, o.x, o.y - o.s * 0.42, o.x, o.y - o.s * 0.26, o.x + o.s * 0.62, o.y - o.s * 0.34, '#f4845f');
    circle(ctx, o.x - o.s * 0.18, o.y - o.s * 0.56, o.s * 0.07, '#263238');
    circle(ctx, o.x + o.s * 0.16, o.y - o.s * 0.56, o.s * 0.07, '#263238');
    circle(ctx, o.x, o.y + o.s * 0.34, o.s * 0.09, '#263238');
    circle(ctx, o.x, o.y + o.s * 0.62, o.s * 0.09, '#263238');
    rect(ctx, o.x - o.s * 0.5, o.y - o.s * 0.02, o.s, o.s * 0.24, '#e63946', 6);
    ctx.strokeStyle = '#6d4c2f'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(o.x - o.s * 0.62, o.y + o.s * 0.3); ctx.lineTo(o.x - o.s * 1.25, o.y - o.s * 0.25); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(o.x + o.s * 0.62, o.y + o.s * 0.3); ctx.lineTo(o.x + o.s * 1.25, o.y - o.s * 0.4); ctx.stroke();
  },
  ferris(ctx, o) {
    ctx.strokeStyle = '#8ecae6'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(o.x, o.y); ctx.lineTo(o.x - o.s * 0.55, o.y + o.s * 1.25); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(o.x, o.y); ctx.lineTo(o.x + o.s * 0.55, o.y + o.s * 1.25); ctx.stroke();
    ctx.strokeStyle = o.color; ctx.lineWidth = 6;
    circle(ctx, o.x, o.y, o.s, 'rgba(0,0,0,0)');
    ctx.beginPath(); ctx.arc(o.x, o.y, o.s, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(o.x, o.y, o.s * 0.68, 0, Math.PI * 2);
    ctx.strokeStyle = shade(o.color, 40); ctx.lineWidth = 3; ctx.stroke();
    const cabColors = ['#ffd166', '#06d6a0', '#118ab2', '#ef476f', '#f4845f', '#ffd166', '#06d6a0', '#118ab2'];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.4;
      const cx = o.x + Math.cos(a) * o.s, cy = o.y + Math.sin(a) * o.s;
      ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(o.x, o.y); ctx.lineTo(cx, cy); ctx.stroke();
      rect(ctx, cx - 15, cy - 4, 30, 26, cabColors[i], 7);
      circle(ctx, cx, cy + 8, 4, '#ffffff');
    }
    circle(ctx, o.x, o.y, 13, '#ffd166');
    circle(ctx, o.x, o.y, 6, '#e63946');
  },
  balloon(ctx, o) {
    ellipse(ctx, o.x, o.y - o.s * 0.4, o.s * 0.78, o.s * 0.95, o.color);
    ellipse(ctx, o.x - o.s * 0.28, o.y - o.s * 0.72, o.s * 0.24, o.s * 0.4, 'rgba(255,255,255,0.5)');
    tri(ctx, o.x - o.s * 0.18, o.y + o.s * 0.5, o.x + o.s * 0.18, o.y + o.s * 0.5, o.x, o.y + o.s * 0.78, shade(o.color, -30));
    ctx.strokeStyle = 'rgba(38,50,56,0.7)'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(o.x, o.y + o.s * 0.78);
    ctx.quadraticCurveTo(o.x + o.s * 0.4, o.y + o.s * 1.3, o.x - o.s * 0.1, o.y + o.s * 1.85);
    ctx.stroke();
  },
  lamp(ctx, o) {
    rect(ctx, o.x - 3, o.y - o.s * 0.6, 6, o.s * 1.6, '#343a40', 3);
    circle(ctx, o.x, o.y - o.s * 0.85, o.s * 0.42, 'rgba(255,209,102,0.35)');
    circle(ctx, o.x, o.y - o.s * 0.85, o.s * 0.27, '#ffd166');
    tri(ctx, o.x - o.s * 0.42, o.y - o.s * 1.02, o.x, o.y - o.s * 1.42, o.x + o.s * 0.42, o.y - o.s * 1.02, o.color === '#ffeeb0' ? '#343a40' : o.color);
    rect(ctx, o.x - o.s * 0.34, o.y + o.s * 0.95, o.s * 0.68, 7, '#343a40', 3);
  },
  flag(ctx, o) {
    rect(ctx, o.x - 2, o.y - o.s, 4, o.s * 2, '#5d4037', 2);
    ctx.beginPath();
    ctx.moveTo(o.x + 2, o.y - o.s);
    ctx.quadraticCurveTo(o.x + o.s * 0.9, o.y - o.s * 0.86, o.x + o.s * 1.5, o.y - o.s * 0.62);
    ctx.quadraticCurveTo(o.x + o.s * 0.85, o.y - o.s * 0.42, o.x + 2, o.y - o.s * 0.34);
    ctx.closePath();
    ctx.fillStyle = o.color;
    ctx.fill();
  },
  flower(ctx, o) {
    ctx.strokeStyle = '#2d6a4f'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(o.x, o.y + o.s * 1.4); ctx.lineTo(o.x, o.y + o.s * 0.3); ctx.stroke();
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
      circle(ctx, o.x + Math.cos(a) * o.s * 0.55, o.y + Math.sin(a) * o.s * 0.55, o.s * 0.48, o.color);
    }
    circle(ctx, o.x, o.y, o.s * 0.42, '#ffd166');
  },
  buoy(ctx, o) {
    tri(ctx, o.x - o.s * 0.7, o.y + o.s * 0.7, o.x, o.y - o.s, o.x + o.s * 0.7, o.y + o.s * 0.7, o.color);
    rect(ctx, o.x - o.s * 0.5, o.y - o.s * 0.12, o.s, o.s * 0.34, '#ffffff', 3);
    circle(ctx, o.x, o.y - o.s * 1.08, o.s * 0.22, '#ffd166');
    ellipse(ctx, o.x, o.y + o.s * 0.85, o.s * 1.05, o.s * 0.24, 'rgba(255,255,255,0.5)');
  },
};

export function paintScene(ctx, level, cast) {
  paintBackdrop(ctx, level);
  // Paint back-to-front by baseline so nearer objects overlap naturally.
  const ordered = [...cast].filter((o) => !o.hidden).sort((a, b) => (a.y + a.s) - (b.y + b.s));
  for (const o of ordered) {
    const painter = PAINTERS[o.kind];
    if (painter) painter(ctx, o);
  }
  // Vignette to seat the picture in its frame.
  const v = ctx.createRadialGradient(STAGE_W / 2, STAGE_H / 2, STAGE_H * 0.42, STAGE_W / 2, STAGE_H / 2, STAGE_H * 0.95);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(20,16,40,0.16)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
}
