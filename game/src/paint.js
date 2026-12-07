import { createRandom } from './random.js';
import { shopTime } from './world.js';

// Every visible surface is a locally painted canvas: layered pigment, warm grain and cold light.
const TAU = Math.PI * 2;
const roomCache = new Map();
const COLORS = ['#552f38', '#314b49', '#6e5235', '#243e45', '#704746', '#375752'];

function path(c, points, fill, stroke, width = 1) {
  c.beginPath();
  for (let i = 0; i < points.length; i++) {
    const p = points[i];
    if (!i) c.moveTo(p[0], p[1]);
    else if (p.length === 6) c.bezierCurveTo(...p);
    else if (p.length === 4) c.quadraticCurveTo(...p);
    else c.lineTo(...p);
  }
  c.closePath();
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke(); }
}

function ellipse(c, x, y, rx, ry, fill, stroke, width = 1) {
  c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke(); }
}

function line(c, x, y, xx, yy, color, width = 1) {
  c.beginPath(); c.moveTo(x, y); c.lineTo(xx, yy);
  c.strokeStyle = color; c.lineWidth = width; c.stroke();
}

function grad(c, x, y, xx, yy, stops) {
  const g = c.createLinearGradient(x, y, xx, yy);
  stops.forEach(([at, color]) => g.addColorStop(at, color));
  return g;
}

function glow(c, x, y, radius, color, strength = 1) {
  c.save(); c.globalAlpha = strength;
  const g = c.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, color); g.addColorStop(1, 'transparent');
  c.fillStyle = g; c.fillRect(x - radius, y - radius, radius * 2, radius * 2); c.restore();
}

function wood(c, x, y, w, h, random, dark = false) {
  c.fillStyle = grad(c, x, y, x + w, y + h, [[0, dark ? '#332820' : '#6f4932'], [.28, dark ? '#523a29' : '#8e6540'], [.6, '#3b2c24'], [1, '#241d1a']]);
  c.fillRect(x, y, w, h);
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  for (let i = 0; i < h * 1.6; i++) {
    const yy = y + random() * h;
    const bend = random() * 6;
    c.beginPath(); c.moveTo(x, yy);
    c.bezierCurveTo(x + w * .3, yy - bend, x + w * .7, yy + bend, x + w, yy + random() * 3);
    c.strokeStyle = i % 4 ? 'rgba(211,164,100,.09)' : 'rgba(0,0,0,.26)';
    c.lineWidth = random() * 1.2 + .3; c.stroke();
  }
  c.restore();
  line(c, x, y + 1, x + w, y + 1, '#b58b55', 1);
  line(c, x, y + h - 2, x + w, y + h - 2, '#141b1b', 3);
}

function carvedCorner(c, x, y, flip = 1, size = 1) {
  c.save(); c.translate(x, y); c.scale(flip * size, size);
  c.strokeStyle = '#b29357'; c.lineWidth = 1.1;
  for (let i = 0; i < 3; i++) {
    c.beginPath(); c.moveTo(0, 25 + i * 4);
    c.bezierCurveTo(30, 22, 19, 1 + i * 3, 6 + i * 4, 7);
    c.bezierCurveTo(-2, 12, 14, 22, 17, 12); c.stroke();
  }
  c.restore();
}

function bookSpine(c, x, y, w, h, color, random) {
  c.save(); c.translate(x, y); c.rotate((random() - .5) * .1);
  c.fillStyle = grad(c, 0, 0, w, 0, [[0, '#141c1b'], [.12, color], [.4, color], [.8, '#171d1d'], [1, '#75604b']]);
  c.fillRect(0, -h, w, h);
  line(c, 2, -h + 2, w - 2, -h + 2, '#ae8b57', .8);
  for (const yy of [-h + 8, -h + 13, -9, -14]) line(c, 1, yy, w - 1, yy, '#c49b5b', .6);
  if (w > 10) {
    ellipse(c, w / 2, -h / 2, Math.max(1, w / 4), 6, null, '#b2945b', .7);
    for (let j = 0; j < 3; j++) line(c, 4, -h / 2 + 15 + j * 4, w - 4, -h / 2 + 15 + j * 4, '#c7ab73', .5);
  }
  for (let j = 0; j < 3; j++) line(c, random() * w, -random() * h, random() * w, -random() * h, 'rgba(216,197,151,.10)', .4);
  c.restore();
}

function bookcase(c, x, y, w, h, random) {
  wood(c, x, y, w, h, random, true);
  for (let row = 0; row < 4; row++) {
    const yy = y + 17 + row * (h - 28) / 4;
    const shelfH = (h - 28) / 4;
    c.fillStyle = grad(c, 0, yy, 0, yy + shelfH, [[0, '#08191a'], [1, '#302b23']]);
    c.fillRect(x + 12, yy, w - 24, shelfH - 6);
    let xx = x + 15;
    while (xx < x + w - 25) {
      const bw = 8 + random() * 12;
      bookSpine(c, xx, yy + shelfH - 10, bw, shelfH * (.63 + random() * .3), COLORS[Math.floor(random() * COLORS.length)], random);
      xx += bw + 2;
    }
    wood(c, x + 6, yy + shelfH - 9, w - 12, 10, random);
  }
  wood(c, x + 1, y, 10, h, random);
  wood(c, x + w - 11, y, 10, h, random);
  carvedCorner(c, x + 10, y + 2); carvedCorner(c, x + w - 10, y + 2, -1);
}

function arch(c, x, y, w, h) {
  c.beginPath(); c.moveTo(x, y + h); c.lineTo(x, y + w / 2);
  c.bezierCurveTo(x, y - w * .1, x + w, y - w * .1, x + w, y + w / 2);
  c.lineTo(x + w, y + h); c.closePath();
}

function street(c, x, y, w, h, random) {
  c.fillStyle = grad(c, x, y, x, y + h, [[0, '#1f4856'], [.55, '#3b6468'], [1, '#1a373e']]); c.fillRect(x, y, w, h);
  glow(c, x + w * .66, y + 63, 74, '#bcd9c0', .65);
  ellipse(c, x + w * .66, y + 63, 29, 29, '#dce6c8');
  ellipse(c, x + w * .64, y + 57, 5, 8, '#c1d2bc');
  ellipse(c, x + w * .73, y + 70, 4, 3, '#c1d2bc');
  for (let i = 0; i < 5; i++) {
    const bx = x - 5 + i * w / 4.3;
    const by = y + 125 + random() * 33;
    path(c, [[bx, y + h], [bx, by], [bx + 22, by - 33], [bx + 44, by], [bx + 45, y + h]], '#1a3038', '#496065');
    for (let n = 0; n < 3; n++) {
      c.fillStyle = grad(c, bx, by, bx + 18, by + 15, [[0, '#a5743d'], [1, '#e4c379']]);
      c.fillRect(bx + 8 + n % 2 * 19, by + 17 + Math.floor(n / 2) * 25, 10, 15);
      line(c, bx + 13, by + 17, bx + 13, by + 32, '#3e352a');
    }
  }
  for (let row = 0; row < 7; row++) {
    const yy = y + h - 55 + row * 9;
    for (let j = 0; j < 8; j++) ellipse(c, x + j * w / 7 + (row % 2) * 11, yy, 12 + row, 3, '#52656a', '#263f45', .5);
  }
  c.fillStyle = '#344a49'; c.fillRect(x + 12, y + 83, 3, 91);
  line(c, x + 12, y + 86, x + 63, y + 86, '#748b7b', 2);
  line(c, x + 53, y + 86, x + 53, y + 104, '#b8b18c');
  ellipse(c, x + 53, y + 116, 24, 15, '#243e3e', '#b6a477', 2);
  path(c, [[x + 45, y + 124], [x + 53, y + 103], [x + 66, y + 108], [x + 45, y + 124]], '#d1c39a');
  line(c, x + 44, y + 127, x + 59, y + 110, '#eee1b7');
  for (let i = 0; i < 7; i++) {
    const fy = y + 165 + i * 19;
    glow(c, x + (i % 3) * 70, fy, 85, '#91b7ac', .12);
  }
}

function moonWindow(c, random) {
  const x = 898, y = 70, w = 202, h = 272;
  c.save(); arch(c, x - 13, y - 8, w + 26, h + 17); c.fillStyle = '#111e20'; c.fill();
  c.strokeStyle = '#8c7950'; c.lineWidth = 7; c.stroke();
  arch(c, x, y, w, h); c.clip(); street(c, x, y, w, h, random);
  const glass = grad(c, x, y, x + w, y + h, [[0, '#9cd6d91c'], [.5, '#14383b20'], [1, '#9ac3b629']]);
  c.fillStyle = glass; c.fillRect(x, y, w, h);
  for (let i = 0; i < 26; i++) line(c, x + random() * w, y + random() * h, x + random() * w, y + random() * h, '#c9ebce08');
  c.restore();
  line(c, 999, 83, 999, 342, '#25322e', 7);
  line(c, 902, 214, 1095, 214, '#23332e', 7);
  line(c, 904, 219, 1095, 219, '#b8b999', 1);
  line(c, 1001, 82, 1001, 342, '#b1b89a', 1);
  wood(c, 882, 338, 233, 13, random);
  // Heavy velvet curtains retain individual folds, lit only along their moonward edge.
  for (const [cx, flip] of [[867, 1], [1120, -1]]) {
    c.save(); c.translate(cx, 68); c.scale(flip, 1);
    path(c, [[-14, 0], [46, 0], [33, 87, 23, 155, 4, 202], [5, 233], [-25, 300], [-18, 138], [-14, 0]], grad(c, -24, 0, 44, 0, [[0, '#281c2d'], [.35, '#5d3546'], [.65, '#321f30'], [1, '#97746b']]), '#8b6b60', .7);
    for (let i = 0; i < 6; i++) {
      c.beginPath(); c.moveTo(i * 7 - 13, 8); c.bezierCurveTo(i * 5, 80, -8 + i * 3, 160, -15 + i * 3, 250);
      c.strokeStyle = i % 2 ? '#c1977630' : '#130e2190'; c.lineWidth = 3; c.stroke();
    }
    ellipse(c, 1, 201, 19, 4, null, '#c9a465', 3); c.restore();
  }
}

function parchment(c, x, y, w, h, random) {
  path(c, [[x - 3, y + 4], [x + w, y], [x + w - 2, y + h - 5], [x + 4, y + h], [x - 3, y + 4]], grad(c, x, y, x + w, y + h, [[0, '#9b8052'], [.35, '#d1b783'], [1, '#998354']]), '#413825', 2);
  for (let i = 0; i < 90; i++) {
    c.fillStyle = '#4b3b2310'; c.fillRect(x + random() * w, y + random() * h, 1 + random() * 7, .6);
  }
}

function starChart(c, random) {
  parchment(c, 247, 95, 102, 111, random);
  ellipse(c, 298, 143, 38, 35, null, '#5d5e49', .8);
  ellipse(c, 298, 143, 28, 25, null, '#5d5e49', .6);
  const stars = [[266, 139], [283, 115], [318, 121], [326, 156], [293, 173], [277, 151]];
  stars.forEach(([x, y], i) => { const p = stars[(i + 1) % stars.length]; line(c, x, y, ...p, '#535f4c', .6); ellipse(c, x, y, 1.8, 1.8, '#314c4b'); });
  c.fillStyle = '#35483e'; c.font = '8px Georgia'; c.textAlign = 'center'; c.fillText('THORNWHISPER', 298, 192);
  for (const [x, y] of [[251, 99], [344, 99], [251, 199], [344, 199]]) ellipse(c, x, y, 2, 2, '#b8a06d', '#54432e');
}

function noticeBoard(c, random) {
  wood(c, 245, 248, 110, 91, random);
  c.fillStyle = '#514333'; c.fillRect(253, 256, 94, 74);
  parchment(c, 262, 264, 43, 51, random); parchment(c, 307, 281, 33, 42, random);
  c.fillStyle = '#483f30'; c.font = '7px Georgia'; c.textAlign = 'center'; c.fillText('LOST', 282, 276); c.fillText('SPELL', 282, 285);
  for (let i = 0; i < 4; i++) line(c, 268, 295 + i * 4, 296 - i * 2, 295 + i * 4, '#76654a', .6);
  ellipse(c, 284, 264, 2, 2, '#a95145'); ellipse(c, 325, 281, 2, 2, '#9e8f6f');
}

function staircase(c, random) {
  c.save(); arch(c, -19, 296, 116, 219); c.fillStyle = '#0c191b'; c.fill(); c.strokeStyle = '#6d543b'; c.lineWidth = 8; c.stroke(); c.clip();
  for (let i = 0; i < 10; i++) {
    const yy = 506 - i * 15;
    path(c, [[-5 + i * 6, yy], [100, yy - 4], [100, yy - 13], [i * 6, yy - 9]], '#293331', '#576159');
  }
  c.fillStyle = '#121b1ee0'; c.fillRect(0, 300, 99, 100); c.restore();
  line(c, 13, 345, 83, 415, '#b99a57', 3); line(c, 82, 345, 12, 415, '#b99a57', 3);
  ellipse(c, 49, 382, 10, 8, '#4d3f2d', '#b99a57', 2);
}

function portrait(c, freed = false) {
  c.save(); c.translate(1171, 218);
  ellipse(c, 0, 0, 72, 100, '#141f21', '#594431', 13);
  ellipse(c, 0, 0, 65, 92, grad(c, -50, -70, 50, 70, [[0, '#bc9455'], [.3, '#6a4e2f'], [.5, '#e0bc74'], [1, '#493a29']]), '#d9b573', 1.5);
  ellipse(c, 0, 0, 56, 83, '#253b3b', '#392b22', 4);
  for (let i = 0; i < 22; i++) {
    const a = i / 22 * TAU;
    ellipse(c, Math.cos(a) * 65, Math.sin(a) * 93, 3.5, 5, '#9a7848', '#d5b371', .6);
  }
  if (!freed) cat(c, 0, 30, 1.05, true);
  else { glow(c, 0, 0, 70, '#98bd9b', .2); c.fillStyle = '#8da592'; c.font = 'italic 12px Georgia'; c.textAlign = 'center'; c.fillText('Gone for milk.', 0, 10); }
  c.fillStyle = '#c2a46a'; c.font = '8px Georgia'; c.textAlign = 'center'; c.fillText('THE KEEPER', 0, 96);
  c.restore();
}

function cat(c, x, y, scale = 1, portraitCat = false) {
  c.save(); c.translate(x, y); c.scale(scale, scale);
  c.beginPath(); c.moveTo(22, 34); c.bezierCurveTo(72, 53, 57, -7, 39, 4); c.strokeStyle = '#172629'; c.lineWidth = 15; c.stroke();
  path(c, [[-31, 41], [-32, -12, -17, -39, 0, -37], [23, -36, 35, -10, 32, 42]], grad(c, -30, 0, 34, 0, [[0, '#102126'], [.5, '#3c514f'], [1, '#12282b']]), '#647064', .8);
  path(c, [[-29, -26], [-34, -67], [-13, -52], [11, -52], [31, -67], [28, -22], [13, -8], [-13, -9]], grad(c, -25, -60, 24, -9, [[0, '#57706a'], [.5, '#1b3135'], [1, '#12252b']]), '#738070', .6);
  path(c, [[-28, -57], [-25, -38], [-16, -46]], '#856e68'); path(c, [[25, -56], [15, -45], [24, -36]], '#856e68');
  for (const xx of [-14, 14]) { ellipse(c, xx, -32, 8, 4, '#b3c586'); ellipse(c, xx + 1, -32, 1.2, 4, '#0d2728'); }
  path(c, [[-4, -21], [4, -21], [0, -17]], '#bc9f88');
  line(c, 0, -16, -5, -13, '#baa690', .7); line(c, 0, -16, 5, -13, '#baa690', .7);
  for (let i = 0; i < 3; i++) { line(c, -6, -18 + i * 3, -35, -22 + i * 7, '#acba9a', .5); line(c, 6, -18 + i * 3, 35, -22 + i * 7, '#acba9a', .5); }
  if (portraitCat) { path(c, [[-25, 3], [0, 11], [25, 3], [19, 18], [0, 24], [-19, 18]], '#743d45', '#b69d66'); ellipse(c, 0, 19, 4, 6, '#bc9a50'); }
  for (let i = 0; i < 25; i++) {
    const xx = Math.sin(i * 3.4) * 25, yy = -5 + i * 1.7;
    line(c, xx, yy, xx - 2, yy + 7, '#a0ab8a14', .7);
  }
  ellipse(c, -17, 39, 11, 5, '#344846'); ellipse(c, 17, 39, 11, 5, '#344846'); c.restore();
}

function clock(c, x = 1070, y = 363, scale = 1, time = 0, heldTime = { hour: 11, minute: 47 }) {
  c.save(); c.translate(x, y); c.scale(scale, scale);
  path(c, [[-29, 123], [-27, -10], [-36, -43], [-27, -77], [0, -92], [27, -77], [36, -43], [27, -10], [29, 123]], grad(c, -34, 0, 34, 0, [[0, '#2b2923'], [.2, '#816443'], [.45, '#493b29'], [.8, '#382b22'], [1, '#af8b57']]), '#b49a68', 1.5);
  ellipse(c, 0, -45, 30, 30, '#302f29', '#b7a26a', 3);
  ellipse(c, 0, -45, 25, 25, grad(c, -20, -70, 20, -20, [[0, '#dfd2a4'], [1, '#a99e78']]));
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * TAU - Math.PI / 2;
    line(c, Math.cos(a) * 21, -45 + Math.sin(a) * 21, Math.cos(a) * 24, -45 + Math.sin(a) * 24, '#39433a', 1);
  }
  const minuteAngle = heldTime.minute / 60 * TAU - Math.PI / 2;
  const hourAngle = (heldTime.hour % 12 + heldTime.minute / 60) / 12 * TAU - Math.PI / 2;
  line(c, 0, -45, Math.cos(minuteAngle) * 21, -45 + Math.sin(minuteAngle) * 21, '#34423c', 1.8);
  line(c, 0, -45, Math.cos(hourAngle) * 15, -45 + Math.sin(hourAngle) * 15, '#34423c', 2.2);
  ellipse(c, 0, -45, 2.3, 2.3, '#5a583e');
  path(c, [[-17, 4], [-17, 90], [17, 90], [17, 4]], '#14282a', '#a78c5d');
  const swing = Math.sin(time * 2.5) * 6;
  line(c, 0, 8, swing, 67, '#c7a562', 2);
  ellipse(c, swing, 69, 10, 13, grad(c, -10, 0, 10, 0, [[0, '#68513a'], [.5, '#d4b577'], [1, '#7c6542']]), '#b89d66');
  carvedCorner(c, -19, 96, 1, .7); carvedCorner(c, 19, 96, -1, .7);
  c.restore();
}

function bottle(c, x, y, scale = 1, color = '#90b8a2', liquid = '#547c6f') {
  c.save(); c.translate(x, y); c.scale(scale, scale);
  path(c, [[-6, -40], [6, -40], [6, -26], [15, -19], [17, 16], [12, 21], [-12, 21], [-17, 16], [-15, -19], [-6, -26]], grad(c, -17, 0, 17, 0, [[0, '#142b31'], [.25, color], [.4, '#c8ead050'], [.65, '#244749'], [1, color]]), '#9abbaa', 1);
  path(c, [[-13, -6], [13, -6], [14, 14], [10, 17], [-10, 17], [-14, 14]], liquid);
  ellipse(c, 0, -6, 13, 3, color, '#b8c6a2', .4);
  line(c, -9, -16, -10, 10, '#d8edd7a0', 1.6);
  c.fillStyle = '#a18d62'; c.fillRect(-7, -43, 14, 6);
  c.fillStyle = '#d2bf93'; c.fillRect(-9, -1, 18, 12);
  c.fillStyle = '#465045'; c.font = '5px Georgia'; c.textAlign = 'center'; c.fillText('INK', 0, 7);
  c.restore();
}

function bottlesShelf(c, random) {
  wood(c, 1134, 349, 145, 108, random, true);
  c.fillStyle = '#102729'; c.fillRect(1143, 357, 128, 88);
  for (let i = 0; i < 5; i++) bottle(c, 1154 + i * 25, 396 + (i % 2) * 9, .65, ['#aa7772', '#92afa1', '#9586a3', '#bc9c68', '#739a98'][i], ['#7b3246', '#304b4e', '#53406d', '#6c5733', '#274f53'][i]);
  wood(c, 1131, 439, 149, 13, random);
  carvedCorner(c, 1138, 349, 1, .7); carvedCorner(c, 1271, 349, -1, .7);
}

function teapot(c, x = 404, y = 432, scale = 1) {
  c.save(); c.translate(x, y); c.scale(scale, scale);
  c.beginPath(); c.ellipse(25, -4, 17, 16, 0, 0, TAU); c.strokeStyle = '#789792'; c.lineWidth = 6; c.stroke();
  path(c, [[-21, 0], [-34, -5], [-40, -23], [-44, -19], [-39, 8], [-21, 12]], '#708a83', '#c9c29e');
  ellipse(c, 0, 3, 27, 21, grad(c, -26, -10, 27, 20, [[0, '#9db2a0'], [.4, '#d1caae'], [.7, '#6b8b86'], [1, '#355b5c']]), '#b8b99b');
  ellipse(c, 0, -15, 21, 5, '#527774', '#b8ba9c'); ellipse(c, 0, -21, 4, 5, '#a6b9a2');
  c.strokeStyle = '#687e64'; c.lineWidth = 1;
  for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-13 + i * 12, -5); c.quadraticCurveTo(-25 + i * 14, 5, -10 + i * 12, 15); c.stroke(); }
  ellipse(c, 0, 25, 34, 5, '#806946', '#b7a271'); c.restore();
}

function jar(c, x = 908, y = 422, count = 3, scale = 1) {
  c.save(); c.translate(x, y); c.scale(scale, scale);
  if (count) glow(c, 0, -8, 48, '#b5d879', .4);
  path(c, [[-13, -34], [13, -34], [17, -20], [16, 20], [10, 24], [-11, 24], [-17, 20], [-17, -20]], grad(c, -17, 0, 17, 0, [[0, '#476a63'], [.25, '#a7c5aa50'], [.75, '#264c4c80'], [1, '#9ab7a050']]), '#afc0a2');
  ellipse(c, 0, -34, 14, 4, '#9a8254', '#ceb97f'); line(c, -12, -24, -13, 13, '#d9e6ba80', 1.4);
  for (let i = 0; i < count; i++) { const xx = Math.sin(i * 3) * 8, yy = -13 + i * 11; glow(c, xx, yy, 9, '#d4ef91', .7); ellipse(c, xx, yy, 1.8, 1.8, '#f1f5b1'); }
  c.restore();
}

function orb(c) {
  glow(c, 455, 373, 42, '#9fbdb5', .25);
  ellipse(c, 455, 409, 25, 5, '#211f1c');
  path(c, [[434, 407], [442, 390], [468, 390], [478, 407]], '#9b8056', '#d0b075');
  const g = c.createRadialGradient(449, 364, 2, 455, 377, 25); g.addColorStop(0, '#dae8cb'); g.addColorStop(.25, '#93c2b3'); g.addColorStop(.7, '#396b72'); g.addColorStop(1, '#152f3a');
  ellipse(c, 455, 377, 25, 25, g, '#a0bba4');
  ellipse(c, 447, 367, 5, 8, '#e3e5cf6f');
  path(c, [[453, 384], [449, 374], [456, 370], [461, 379], [458, 389]], '#cee6c042');
}

function quill(c, x, y, scale = 1, angle = 0) {
  c.save(); c.translate(x, y); c.rotate(angle); c.scale(scale, scale);
  path(c, [[0, 45], [-7, 12], [-11, -19], [-4, -56], [10, -86], [18, -60], [20, -22], [11, 4], [0, 45]], grad(c, -10, -80, 18, 10, [[0, '#dce3d0'], [.5, '#a5b8ae'], [1, '#476e75']]), '#b5cabd', .7);
  line(c, 0, 50, 9, -70, '#e8ebce', 1.3);
  for (let i = 0; i < 12; i++) { const yy = -55 + i * 7; line(c, 6, yy + 5, i < 6 ? -6 : 0, yy - 8, '#5a7b7860', .6); line(c, 6, yy + 5, 17 - i * .4, yy - 10, '#eef0d080', .7); }
  c.restore();
}

function grimoire(c, x = 663, y = 387, scale = 1, open = false, writing = false) {
  c.save(); c.translate(x, y); c.scale(scale, scale);
  glow(c, 0, -10, open ? 155 : 102, '#a5d78c', open ? .6 : .35);
  if (!open) {
    path(c, [[-69, 15], [-55, -57], [45, -67], [72, -1], [61, 27], [-69, 29]], '#162e2c', '#a89a61', 2);
    path(c, [[-65, 13], [-53, -52], [43, -62], [66, -3], [55, 18]], grad(c, -50, -50, 70, 15, [[0, '#416951'], [.5, '#243e37'], [1, '#537953']]), '#b3b878', 1.5);
    for (let i = 0; i < 4; i++) line(c, -65, 17 + i * 3, 55, 22 + i * 2, '#adab78', .5);
    path(c, [[-41, -39], [32, -48], [48, -6], [-49, 3]], null, '#a4ad68', .8);
    ellipse(c, 0, -23, 19, 17, '#152d2a', '#c1c982', 1.5);
    path(c, [[0, -39], [5, -29], [16, -23], [5, -18], [0, -8], [-5, -18], [-15, -23], [-5, -29]], '#9bba73');
    path(c, [[44, -20], [73, -17], [70, -2], [47, 0]], '#90784b', '#e1c284'); ellipse(c, 60, -10, 3, 4, '#192e2b');
    carvedCorner(c, -49, -49, 1, .5); carvedCorner(c, 38, -58, -1, .5);
  } else {
    path(c, [[-128, 19], [-117, -73], [-7, -53], [8, -53], [117, -73], [130, 19], [14, 42], [-3, 39]], '#254435', '#bac58a', 3);
    path(c, [[-119, 13], [-108, -69], [-5, -50], [0, 32]], grad(c, -110, -50, 0, 30, [[0, '#d1c995'], [.7, '#e0d6ab'], [1, '#849b71']]), '#c7c88e');
    path(c, [[0, 32], [5, -50], [108, -69], [121, 13]], grad(c, 0, 0, 120, 0, [[0, '#8c9d70'], [.25, '#e6deac'], [1, '#b5c087']]), '#d6d59b');
    for (let i = 0; i < 9; i++) {
      line(c, -102, -49 + i * 7, -20, -34 + i * 7, '#5f76565f', .7);
      line(c, 20, -34 + i * 7, 102, -49 + i * 7, '#5f76565f', .7);
    }
    glow(c, 0, -20, 80, '#e3eab0', .65);
    c.save(); c.translate(-62, -30); c.transform(1, .18, -.12, 1, 0, 0);
    c.fillStyle = '#3d594b99'; c.font = 'italic 8px Georgia'; c.textAlign = 'center';
    c.fillText('Emrys Thornwhisper', 0, 0); c.restore();
  }
  if (writing) {
    c.save(); c.translate(-7, 7); c.rotate(-.1);
    c.fillStyle = grad(c, -90, 0, 90, 0, [[0, '#708883'], [.4, '#dae2c6'], [1, '#9cbaaa']]); c.fillRect(-94, -6, 188, 24);
    line(c, -91, -3, 90, -3, '#e9e6bc', .7);
    c.fillStyle = '#203f3c'; c.font = '12px Georgia'; c.textAlign = 'center'; c.fillText('Emrys Thornwhisper', 0, 11); c.restore();
  }
  c.restore();
}

function cauldron(c, x = 825, y = 426, scale = 1, time = 0, brewed = false) {
  c.save(); c.translate(x, y); c.scale(scale, scale);
  glow(c, 0, -17, 75, brewed ? '#bce59c' : '#7eab91', .28);
  ellipse(c, 0, 35, 55, 9, '#121d1dcc');
  for (const xx of [-29, 29]) path(c, [[xx - 5, 13], [xx + 4, 14], [xx + 9, 33], [xx - 8, 33]], '#1a292a', '#50635a');
  c.beginPath(); c.ellipse(-45, -8, 11, 14, 0, 0, TAU); c.strokeStyle = '#778277'; c.lineWidth = 4; c.stroke();
  c.beginPath(); c.ellipse(45, -8, 11, 14, 0, 0, TAU); c.stroke();
  path(c, [[-43, -20], [-50, 4, -36, 29, -18, 31], [16, 35, 43, 20, 45, -20]], grad(c, -45, 0, 46, 5, [[0, '#192c30'], [.2, '#526761'], [.4, '#2a4141'], [.8, '#10272b'], [1, '#89917b']]), '#88927a', 1.3);
  ellipse(c, 0, -20, 46, 16, '#111f23', '#b5b48b', 3);
  ellipse(c, 0, -21, 39, 11, grad(c, 0, -32, 0, -10, [[0, brewed ? '#cfdf9e' : '#588d79'], [1, '#1d5b50']]), '#699c7e');
  for (let i = 0; i < 7; i++) { const a = time + i * 2.1; ellipse(c, Math.sin(a) * 26, -22 + Math.cos(a * .7) * 4, 1.5 + i % 3, 1 + i % 2, '#d2df9a70'); }
  c.strokeStyle = '#b1a577'; c.lineWidth = .8;
  for (let i = 0; i < 6; i++) { const xx = -27 + i * 11; c.beginPath(); c.moveTo(xx, 3); c.quadraticCurveTo(xx + 4, 12, xx, 19); c.stroke(); }
  for (let i = 0; i < 5; i++) {
    const phase = (time * .2 + i * .23) % 1;
    c.beginPath(); c.moveTo(-14 + i * 7, -25);
    c.bezierCurveTo(-32 + Math.sin(time + i) * 8, -55, 36 - i * 7, -70, Math.sin(time + i * 2) * 22, -118);
    c.strokeStyle = `rgba(171,208,176,${.15 * (1 - phase)})`; c.lineWidth = 5 + i; c.stroke();
  }
  c.restore();
}

function morgana(c, memory = false) {
  c.save(); c.translate(533, 313);
  ellipse(c, 0, 110, 67, 12, '#0b1719a0');
  path(c, [[-43, 103], [-39, 20], [-26, -21], [-17, -30], [21, -31], [42, 9], [49, 102]], grad(c, -45, 0, 44, 0, [[0, '#172b2f'], [.3, '#52615b'], [.55, '#253e40'], [1, '#142c31']]), '#7d806b', .8);
  path(c, [[-27, -19], [-7, 17], [11, -20], [22, -20], [5, 44], [-15, 24], [-36, -7]], '#8a7861', '#b0a180', .6);
  for (let i = 0; i < 7; i++) {
    c.beginPath(); c.moveTo(-30 + i * 10, 16); c.quadraticCurveTo(-38 + i * 12, 64, -37 + i * 13, 100);
    c.strokeStyle = i % 2 ? '#8a97802b' : '#081b2b80'; c.lineWidth = 3; c.stroke();
  }
  path(c, [[-31, -23], [-39, -60], [-29, -89], [-6, -103], [22, -91], [36, -65], [29, -19]], grad(c, -35, -80, 30, -40, [[0, '#495354'], [.45, '#a8aaa0'], [1, '#3d5051']]), '#a9ac98', .6);
  path(c, [[-19, -62], [-17, -38], [-9, -24], [5, -23], [17, -40], [19, -65], [4, -77], [-12, -74]], grad(c, -18, -60, 19, -35, [[0, '#8f7c65'], [.6, '#d4b48c'], [1, '#9e8e70']]), '#bdaa83', .6);
  path(c, [[-28, -58], [-20, -89], [1, -95], [22, -80], [27, -56], [12, -74], [-5, -72], [-28, -58]], '#959e91', '#ced0af', .8);
  for (let i = 0; i < 12; i++) line(c, -23 + i * 4, -77 + Math.sin(i) * 6, -20 + i * 4, -62 + Math.cos(i) * 5, '#e3dec130', .8);
  line(c, -13, -51, -5, -52, '#384341', 1.5); line(c, 5, -52, 13, -53, '#384341', 1.5);
  ellipse(c, -9, -50, 1, 1, '#d6d5ba'); ellipse(c, 9, -51, 1, 1, '#d6d5ba');
  line(c, 1, -49, -1, -40, '#8e755d', .8);
  c.beginPath(); c.moveTo(-5, -33); c.quadraticCurveTo(2, memory ? -29 : -34, 8, -35); c.strokeStyle = '#745c4c'; c.lineWidth = 1; c.stroke();
  ellipse(c, 0, 5, 4, 6, '#b2ae69', '#d4c88a');
  path(c, [[-38, 9], [-55, 54], [-69, 61], [-66, 72], [-43, 66], [-23, 27]], '#3b5150', '#89927a', .8);
  path(c, [[35, 10], [55, 55], [71, 63], [68, 75], [45, 65], [22, 28]], '#294043', '#6d806d', .8);
  ellipse(c, -65, 66, 11, 5, '#bfa684', '#897a60'); ellipse(c, 68, 69, 11, 5, '#c5ad88', '#897a60');
  c.restore();
}

function emrys(c, time = 0) {
  c.save(); c.translate(947, 422);
  // The complete silhouette stands between the lantern and the keeper's cat.
  ellipse(c, 0, 121, 28, 5, '#0a1518aa');
  path(c, [[-14, 94], [-4, 94], [-4, 116], [-10, 121], [-23, 121], [-24, 117], [-15, 112]], '#192d30', '#879684', .7);
  path(c, [[5, 96], [14, 94], [16, 114], [20, 120], [18, 123], [4, 122], [3, 116]], '#12252d', '#6c8078', .7);
  path(c, [[-20, 103], [-17, -10], [-8, -20], [9, -19], [17, -10], [20, 102], [6, 107], [-20, 103]], grad(c, -22, 0, 23, 0, [[0, '#122b32'], [.4, '#375b5e'], [.6, '#1e3c43'], [1, '#0f2630']]), '#879684', .8);
  for (let i = 0; i < 5; i++) {
    const fold = -13 + i * 6;
    c.beginPath(); c.moveTo(fold, 12); c.bezierCurveTo(fold + 5, 42, fold - 5, 74, fold + 1, 101);
    c.strokeStyle = i % 2 ? '#77908630' : '#090f1c90'; c.lineWidth = i % 2 ? 1.2 : 2.5; c.stroke();
  }
  // One sleeve bends toward Morgana; the nearer arm falls beside the robe.
  path(c, [[-16, -11], [-20, -2], [-19, 25], [-12, 30], [-9, 23], [-12, 12], [-10, -3]], grad(c, -20, 0, -9, 0, [[0, '#122b32'], [.6, '#375b5e'], [1, '#1e3c43']]), '#879684', .7);
  path(c, [[-18, 22], [-18, -6], [-13, -13], [-9, -12], [-11, -5], [-12, 23]], '#29484b', '#779086', .6);
  ellipse(c, -12, -13, 4, 3, '#b39c7a', '#8b8060', .6);
  path(c, [[13, -10], [20, -2], [20, 24], [15, 43], [8, 40], [12, 21], [10, 4]], grad(c, 9, 0, 21, 0, [[0, '#375b5e'], [.55, '#1e3c43'], [1, '#0f2630']]), '#879684', .7);
  path(c, [[9, 40], [15, 42], [14, 48], [10, 50], [7, 46]], '#a28d70', '#8b8060', .6);
  path(c, [[-14, 34], [13, 32], [13, 37], [-14, 39]], '#6a5540', '#a28d60', .6);
  path(c, [[2, 35], [8, 34], [9, 40], [3, 40]], '#9b7951', '#c9b177', .6);
  path(c, [[-16, -18], [-7, -4], [2, 6], [13, -16], [9, -25], [-11, -26]], '#596c61', '#9da58b', .8);
  ellipse(c, -2, -40 + Math.sin(time) * .2, 15, 20, '#2b3432', '#8b8f7b', .7);
  path(c, [[-17, -46], [-20, -37], [-16, -34], [-16, -27], [-10, -23], [-7, -31], [-8, -45]], '#a28d70', '#8b8060', .5);
  path(c, [[-18, -43], [-17, -58], [-7, -64], [5, -65], [15, -54], [17, -38], [11, -24], [2, -23], [-5, -29], [-8, -44], [-13, -38]], grad(c, -18, -61, 17, -27, [[0, '#655542'], [.4, '#3c3b33'], [1, '#242f2d']]), '#8b8060', .6);
  for (let i = 0; i < 8; i++) {
    const strand = -12 + i * 3.5;
    line(c, strand, -55 - Math.sin(i) * 4, strand + 2, -36 + Math.sin(i) * 4, '#c5ae7525', .7);
  }
  line(c, -19, -34, -14, -33, '#5e5748', .7);
  c.restore();
}

function musicBox(c) {
  path(c, [[697, 451], [724, 438], [752, 448], [727, 463]], '#98704d', '#c0a66c');
  path(c, [[697, 451], [727, 463], [752, 448], [751, 468], [726, 479], [697, 468]], grad(c, 697, 451, 754, 476, [[0, '#593b32'], [.45, '#966144'], [1, '#3c3029']]), '#b49760');
  path(c, [[701, 446], [704, 417], [734, 408], [750, 442]], '#543f36', '#d0b77b', 1.5);
  path(c, [[706, 439], [709, 422], [731, 416], [742, 438]], '#213c3b', '#a18c5f');
  ellipse(c, 724, 448, 8, 3, '#baa46d'); line(c, 723, 445, 722, 429, '#c7bc8a', 1.5); ellipse(c, 722, 426, 3, 4, '#bfc2a0');
  line(c, 753, 458, 763, 457, '#bdac79', 2); line(c, 763, 457, 765, 462, '#bdac79', 2);
}

function roomBase(seed) {
  const surface = document.createElement('canvas'); surface.width = 1280; surface.height = 720;
  const c = surface.getContext('2d'), random = createRandom(seed);
  c.fillStyle = grad(c, 0, 70, 0, 560, [[0, '#122b30'], [.5, '#24433f'], [1, '#172b2d']]); c.fillRect(0, 0, 1280, 720);
  // Plaster brushwork and fine cracks survive below the lantern wash.
  for (let i = 0; i < 2600; i++) {
    const x = random() * 1280, y = random() * 550;
    line(c, x, y, x + random() * 24, y + random() * 3, i % 3 ? '#acc5a407' : '#010f1523', .4 + random());
  }
  wood(c, 0, 57, 1280, 19, random, true);
  wood(c, 365, 72, 22, 326, random, true); wood(c, 851, 74, 19, 324, random, true);
  path(c, [[375, 168], [439, 51, 763, 44, 861, 162]], null, '#7f714c', 4);
  path(c, [[385, 169], [451, 67, 762, 57, 850, 164]], null, '#c5b27b40', 1);
  bookcase(c, 15, 83, 222, 323, random); bookcase(c, 385, 106, 183, 203, random); bookcase(c, 612, 108, 235, 204, random);
  // Painted transom lettering belongs to the shop, separate from the crisp HUD above it.
  c.fillStyle = '#c0b783'; c.font = '13px Georgia'; c.textAlign = 'center'; c.fillText('INKWELL  ·  RARE BOOKS & REMEMBERED THINGS', 612, 92);
  starChart(c, random); noticeBoard(c, random); staircase(c, random); moonWindow(c, random);
  portrait(c); bottlesShelf(c, random);
  wood(c, 0, 503, 1280, 57, random, true);
  // Perspective floor boards are rubbed with blue light at their far edges.
  for (let i = -8; i < 22; i++) {
    line(c, 640 + i * 45, 489, 640 + i * 100, 560, '#a6926228', 1);
    line(c, 640 + i * 45 + 3, 489, 640 + i * 100 + 3, 560, '#020d1690', 2);
  }
  for (let i = 0; i < 5; i++) line(c, 0, 506 + i * 12, 1280, 506 + i * 12, '#baa37514');
  // Woven rug catches the feet of the apprentice and the changing light.
  path(c, [[398, 504], [884, 504], [990, 560], [318, 560]], '#4b3037', '#9c7954', 2);
  for (let i = 0; i < 27; i++) line(c, 347 + i * 23, 551, 417 + i * 17, 510, '#bd95721c', 2);
  for (let i = 0; i < 7; i++) { const yy = 511 + i * 6; line(c, 410 - i * 10, yy, 878 + i * 10, yy, '#ab815725', .8); }
  // Cabinet beneath the window, and a worn writing counter in the warm centre.
  wood(c, 1114, 459, 165, 53, random, true);
  for (let i = 0; i < 3; i++) { c.strokeStyle = '#9f805148'; c.strokeRect(1124 + i * 50, 467, 40, 34); }
  wood(c, 354, 417, 610, 92, random, true);
  for (let i = 0; i < 5; i++) {
    const xx = 367 + i * 116;
    c.fillStyle = '#13262755'; c.fillRect(xx, 436, 101, 61); c.strokeStyle = '#b4955c55'; c.strokeRect(xx, 436, 101, 61);
    carvedCorner(c, xx + 3, 439, 1, .5); carvedCorner(c, xx + 98, 439, -1, .5);
  }
  wood(c, 349, 406, 625, 21, random);
  path(c, [[349, 406], [369, 385], [944, 385], [974, 406]], grad(c, 0, 386, 0, 406, [[0, '#a17b4b'], [1, '#58442f']]), '#c5a571');
  for (let i = 0; i < 80; i++) { const x = 370 + random() * 570; line(c, x, 389 + random() * 16, x + 15 + random() * 25, 390 + random() * 15, '#201c1b35', .5); }
  // The drawer is slightly proud of the carved counter front, with a real keyhole.
  wood(c, 466, 450, 91, 43, random);
  c.strokeStyle = '#bb9a62'; c.strokeRect(470, 454, 83, 35);
  ellipse(c, 511, 469, 6, 5, '#987748', '#d7bc7d'); ellipse(c, 511, 468, 1.4, 1.7, '#222a27'); line(c, 511, 470, 511, 473, '#222a27', 2);
  for (let i = 0; i < 3; i++) {
    wood(c, 137 + i * 12, 440 - i * 13, 113 - i * 5, 14, random);
    for (let j = 0; j < 6; j++) line(c, 141 + i * 12, 444 - i * 13 + j, 245 + i * 8, 444 - i * 13 + j, '#c8b58730', .5);
  }
  // Brass key rack, each key different in tooth and age.
  wood(c, 318, 341, 51, 12, random, true);
  for (let i = 0; i < 3; i++) { const xx = 328 + i * 13; ellipse(c, xx, 357, 4, 5, null, '#bea064', 1.4); line(c, xx, 362, xx, 380 + i * 3, '#c2a86e', 1.5); line(c, xx, 378 + i * 3, xx + 5, 378 + i * 3, '#c2a86e', 2); }
  // Pedestal carved like a hand holding up an unwilling book.
  path(c, [[619, 440], [630, 414], [629, 382], [701, 382], [698, 413], [710, 440]], grad(c, 615, 0, 714, 0, [[0, '#202d2a'], [.5, '#6b6c4b'], [1, '#1b302c']]), '#a7a274');
  ellipse(c, 663, 441, 52, 7, '#253a2d', '#9d9d66');
  orb(c); teapot(c); jar(c, 908, 422, 0); musicBox(c);
  ellipse(c, 1160, 506, 39, 7, '#647d72', '#bfc4a1', 2); ellipse(c, 1160, 503, 30, 5, '#d4d4b6', '#899c87');
  // Light is spatial: a cold wedge from the right, amber pools at the counter.
  path(c, [[942, 197], [1098, 267], [817, 555], [380, 555]], grad(c, 1010, 235, 597, 540, [[0, '#b3d7c722'], [1, '#97c9cb02']]));
  glow(c, 655, 319, 304, '#c89b51', .15); glow(c, 428, 387, 142, '#e0a34c', .13);
  // Edge vignette deepens the room without leaving a black HUD-sized void.
  c.fillStyle = grad(c, 0, 0, 1280, 0, [[0, '#06151a65'], [.12, 'transparent'], [.85, 'transparent'], [1, '#05121a45']]); c.fillRect(0, 60, 1280, 500);
  return surface;
}

function candle(c, x, y, time, scale = 1) {
  c.save(); c.translate(x, y); c.scale(scale, scale);
  const flutter = Math.sin(time * 7 + x) * 1.2;
  glow(c, 0, -31, 47, '#ffcb70', .24);
  path(c, [[-5, -24], [-4, 11], [4, 11], [5, -24]], grad(c, -5, 0, 5, 0, [[0, '#c3ad7a'], [.5, '#f1ddb0'], [1, '#998963']]), '#dbc794', .5);
  for (let i = 0; i < 3; i++) { line(c, -3 + i * 3, -20, -3 + i * 3, -8 + i * 3, '#f8e5b7', 1); ellipse(c, -3 + i * 3, -8 + i * 3, 1.5, 2, '#e4d2a0'); }
  ellipse(c, 0, 12, 12, 3, '#a48345', '#d6b86e');
  path(c, [[0, -25], [-6, -32], [flutter, -48], [6, -32]], '#df9e43');
  path(c, [[0, -26], [-3, -31], [flutter, -42], [3, -31]], '#fff1b1');
  line(c, 0, -24, 0, -28, '#483d29'); c.restore();
}

function floatingBook(c, x, y, time, color = '#723c47') {
  c.save(); c.translate(x, y + Math.sin(time * .9 + x) * 4); c.rotate(Math.sin(time * .4 + x) * .06);
  path(c, [[-28, -10], [0, -5], [28, -10], [27, 8], [0, 14], [-27, 8]], '#a89c75', '#d5caa1');
  for (let i = 0; i < 4; i++) { line(c, -26, -6 + i * 3, 0, -1 + i * 3, '#5e655040', .7); line(c, 0, -1 + i * 3, 26, -6 + i * 3, '#5e655040', .7); }
  path(c, [[-31, 9], [0, 17], [31, 9], [29, 13], [0, 21], [-30, 13]], color, '#c0a778'); c.restore();
}

function exterior(c, time, seed) {
  const random = createRandom(seed + 71);
  street(c, 0, 5, 1280, 715, random);
  c.fillStyle = '#142c30c9'; c.fillRect(0, 0, 1280, 720);
  glow(c, 986, 121, 195, '#a1c8bc', .5);
  ellipse(c, 986, 121, 56, 56, '#cbdcc4');
  ellipse(c, 971, 109, 11, 16, '#b8cbb8'); ellipse(c, 1001, 136, 9, 6, '#b8cbb8');
  path(c, [[120, 653], [142, 95], [414, 52], [749, 104], [842, 651]], grad(c, 140, 100, 850, 600, [[0, '#46544b'], [.3, '#293c38'], [1, '#142a2d']]), '#6c7560', 2);
  wood(c, 136, 98, 22, 558, random, true); wood(c, 722, 111, 22, 540, random, true);
  wood(c, 149, 193, 584, 19, random); wood(c, 131, 566, 617, 24, random);
  c.save(); arch(c, 207, 233, 185, 329); c.clip();
  c.fillStyle = grad(c, 0, 233, 0, 566, [[0, '#d1ad65'], [1, '#766648']]); c.fillRect(200, 230, 195, 340);
  bookcase(c, 216, 259, 164, 281, random); glow(c, 307, 425, 170, '#f6cc77', .6);
  c.restore(); arch(c, 207, 233, 185, 329); c.strokeStyle = '#ad9466'; c.lineWidth = 9; c.stroke();
  line(c, 299, 246, 299, 563, '#2c3b32', 7); line(c, 210, 394, 388, 394, '#2c3b32', 7);
  c.save(); arch(c, 442, 228, 198, 334); c.fillStyle = '#112b2b'; c.fill(); c.strokeStyle = '#ab9062'; c.lineWidth = 8; c.stroke();
  c.fillStyle = '#a2916250'; c.fillRect(468, 305, 146, 176);
  for (let i = 0; i < 7; i++) line(c, 467 + i * 24, 307, 467 + i * 24, 481, '#bdaf7d40');
  line(c, 541, 230, 541, 562, '#354b40', 7); ellipse(c, 583, 470, 5, 5, '#c2ad6f');
  c.restore();
  wood(c, 172, 123, 528, 61, random);
  c.fillStyle = '#d8c591'; c.font = '25px Georgia'; c.textAlign = 'center'; c.fillText('THE INKBOUND BOOKSHOP', 436, 162);
  c.fillStyle = '#d0bd89'; c.font = '11px Georgia'; c.fillText('RARE BOOKS   ·   REMEMBERED THINGS', 436, 204);
  line(c, 742, 206, 873, 206, '#9ba079', 5); line(c, 850, 205, 850, 241, '#c6b687', 2);
  ellipse(c, 850, 292, 65, 52, '#243d39', '#b3a16b', 4);
  quill(c, 847, 300, .63, .5);
  line(c, 797, 350, 890, 350, '#d2b877', 2);
  c.fillStyle = '#c9bb8b'; c.font = '13px Georgia'; c.fillText('OPEN TILL MIDNIGHT', 851, 374);
  glow(c, 306, 529, 210, '#d5ad65', .23);
  for (let i = 0; i < 12; i++) {
    const xx = 950 + Math.sin(i * 3.17) * 220 + Math.sin(time * .12 + i) * 12;
    glow(c, xx, 520 + i * 11, 110, '#a1b9af', .08);
  }
  c.fillStyle = grad(c, 0, 0, 0, 720, [[0, '#081c2240'], [.45, 'transparent'], [1, '#081b2199']]); c.fillRect(0, 0, 1280, 720);
}

export function paintScene(c, state, time = 0, seed = 1) {
  if (state.mode === 'title') { exterior(c, time, seed); return; }
  if (!roomCache.has(seed)) roomCache.set(seed, roomBase(seed));
  c.drawImage(roomCache.get(seed), 0, 0);
  const flags = state.flags ?? {};
  if (flags.freed) portrait(c, true);
  clock(c, 1070, 363, 1, time, shopTime(state));
  morgana(c, flags.memory);
  candle(c, 599, 193 + Math.sin(time) * 3, time, .87);
  candle(c, 660, 166 + Math.sin(time + 1) * 4, time, 1);
  candle(c, 724, 200 + Math.sin(time + 2) * 4, time, .8);
  candle(c, 392, 369, time, .73);
  floatingBook(c, 201, 387, time); floatingBook(c, 757, 128, time, '#3c6262');
  grimoire(c, 663, 387, 1, flags.opened);
  cauldron(c, 825, 426, 1, time, flags.trueInk);
  jar(c, 908, 422, (state.fireflies ?? []).length);
  if (flags.freed) cat(c, 995, 497, .73);
  // Motelike particles occupy the beam, never a uniform screen-space snow effect.
  for (let i = 0; i < 65; i++) {
    const xx = 560 + (Math.sin(i * 12.7) + 1) * 245 + Math.sin(time * .15 + i) * 7;
    const yy = 140 + ((i * 37.2 + time * (2 + i % 3)) % 390);
    ellipse(c, xx, yy, .5 + i % 3 * .28, .5 + i % 3 * .28, `rgba(218,225,182,${.12 + i % 5 * .04})`);
  }
  const caught = state.fireflies ?? [];
  [[135, 180], [932, 270], [1045, 185]].forEach(([x, y], i) => {
    if (caught.includes(i) || caught.includes(String(i))) return;
    const xx = x + Math.sin(time * 1.7 + i) * 2, yy = y + Math.cos(time * 1.3 + i) * 2;
    glow(c, xx, yy, 13, '#cde98d', .5); ellipse(c, xx, yy, 2, 2, '#eaf7ab');
  });
  emrys(c, time);
}

export function paintDetail(c, state, view, time = 0, seed = 1) {
  paintScene(c, state, time, seed);
  c.fillStyle = '#0b2025d9'; c.fillRect(0, 60, 1280, 490);
  const random = createRandom(seed + 19);
  glow(c, 660, 320, 480, '#82976b', .16);
  // The same grained table and object painters are enlarged for readable, tactile close views.
  wood(c, 120, 455, 1040, 95, random);
  path(c, [[120, 455], [237, 379], [1040, 379], [1160, 455]], grad(c, 0, 379, 0, 455, [[0, '#3f4030'], [1, '#8f744a']]), '#bcaa72');
  for (let i = 0; i < 65; i++) { const y = 383 + random() * 68; line(c, 210, y, 1090, y + 6, '#1a25232a', .5 + random()); }
  if (view === 'cauldron') {
    cauldron(c, 663, 392, 3.5, time, state.flags?.trueInk || state.brew?.length > 1);
    bottle(c, 334, 377, 2.15, '#bedbc7', '#79a587');
    bottle(c, 955, 400, 1.6, '#9baf9c', '#183f3c');
    // Place the entire silver feather above the bowl, clear of the recipe panel.
    c.save(); c.translate(-104, -48);
    quill(c, 861, 287, 1.65, .42);
    c.restore();
    parchment(c, 160, 133, 208, 110, random);
    c.fillStyle = '#3d5544'; c.font = '16px Georgia'; c.textAlign = 'center';
    c.fillText('The ink remembers its order.', 264, 159); c.font = '14px Georgia';
    c.fillText('Moonlight · keeper’s ink · silver', 264, 188); c.fillText('One minute before midnight.', 264, 215);
    candle(c, 1043, 265, time, 1.5);
  } else if (view === 'clock') {
    clock(c, 641, 327, 2.55, time, shopTime(state));
    parchment(c, 850, 158, 251, 229, random);
    c.fillStyle = '#374d42'; c.font = '19px Georgia'; c.textAlign = 'center'; c.fillText('The last star falls', 977, 218);
    c.fillText('at one minute', 977, 251); c.fillText('to midnight.', 977, 284);
    c.font = '15px Georgia'; c.fillText('THORNWHISPER', 977, 344);
    candle(c, 313, 356, time, 1.5);
  } else {
    grimoire(c, 658, 327, 2.65, state.flags?.opened || view === 'writing', true);
    quill(c, 986, 284, 1.5, .46);
    bottle(c, 265, 380, 1.7, '#c7d4aa', '#68936a');
    glow(c, 660, 272, 180, '#d9e9ad', .18);
    c.fillStyle = '#c8d3a3'; c.font = 'italic 17px Georgia'; c.textAlign = 'center'; c.fillText('A name is a promise the world must keep.', 653, 149);
  }
}
