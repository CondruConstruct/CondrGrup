// Pen study, in drawing units. Each seed is rasterized once, independent of zoom.
const studies = new Map();
const W = 480,
  H = 390,
  BASE = 380;
const ink = '#ddd3c1';

function generator(seed) {
  let s = (seed | 0) ^ 0x53ac9f17 || 1;
  return () => {
    s = Math.imul(s ^ (s >>> 15), 0x2c1b3c6d);
    s = Math.imul(s ^ (s >>> 12), 0x297a2d39);
    return ((s ^= s >>> 15) >>> 0) / 4294967296;
  };
}

let nibs;
function leafStudies() {
  if (nibs) return nibs;
  const rand = generator(417);
  nibs = document.createElement('canvas');
  nibs.width = nibs.height = 8 * 72;
  const g = nibs.getContext('2d');
  g.strokeStyle = ink;
  g.lineCap = 'round';
  for (let i = 0; i < 64; i++) {
    const tilt = (rand() - 0.5) * 1.3;
    const count = 15 + rand() * 30;
    g.lineWidth = 0.98 + rand() * 1.16;
    g.beginPath();
    for (let k = 0; k < count; k++) {
      const a = rand() * Math.PI * 2,
        r = Math.sqrt(rand()) * 26;
      const dx = r * Math.cos(a),
        dy = r * Math.sin(a) * 0.71;
      const x = (i % 8) * 72 + 36 + dx,
        y = Math.floor(i / 8) * 72 + 36 + dy + dx * tilt;
      const length = 0.9 + rand() * 3.6;
      g.moveTo(x, y);
      g.lineTo(x + length * (rand() - 0.5) * 1.6, y + length * (rand() * 1.2 - 0.1));
    }
    g.stroke();
  }
  return nibs;
}

function drawStudy(seed) {
  const rand = generator(seed);
  const jitter = (a) => (rand() * 2 - 1) * a;
  const paper = document.createElement('canvas');
  paper.width = W * 2;
  paper.height = H * 2;
  const g = paper.getContext('2d');
  g.translate(W, BASE * 2);
  g.scale((rand() < 0.5 ? -2 : 2) * (0.89 + rand() * 0.16), -2);
  g.strokeStyle = ink;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  function stroke(width, strength) {
    g.lineWidth = width;
    g.globalAlpha = strength;
    g.stroke();
  }

  // Broken, tapered contours. The second, lighter outline suggests bark.
  function limb(points, width, strength) {
    const path = [];
    for (let i = 1; i < points.length; i++) {
      const [x, y] = points[i - 1],
        [u, v] = points[i];
      const count = Math.ceil(Math.hypot(u - x, v - y) / 5);
      for (let j = 0; j < count; j++) {
        const t = j / count;
        path.push([x + (u - x) * t + jitter(0.55), y + (v - y) * t + jitter(0.5)]);
      }
    }
    path.push(points.at(-1));
    for (const side of width > 2 ? [-1, 1, 0] : [0]) {
      g.beginPath();
      path.forEach(([x, y], i) => {
        const [u, v] = path[i + 1] || path[i - 1];
        const r =
          (side * width * Math.pow(1 - i / (path.length - 1), 1.35)) / Math.max(1, Math.hypot(u - x, v - y));
        g.lineTo(x + (v - y) * r, y - (u - x) * r);
      });
      stroke(side ? 0.76 : Math.min(width, 1.1), strength * (side === 0 && width > 2 ? 0.33 : 1));
    }
  }

  // Reuse small sprays of nib marks to keep first paint inexpensive.
  const sprays = leafStudies();
  function leaves(x, y, radius) {
    for (let i = 0; i < 3; i++) {
      const u = x + jitter(radius),
        v = y + jitter(radius * 0.65);
      const n = Math.floor(rand() * 64);
      const size = radius * 2.7;
      g.globalAlpha = 0.23 + rand() * 0.44;
      g.drawImage(
        sprays,
        (n % 8) * 72,
        Math.floor(n / 8) * 72,
        72,
        72,
        u - size / 2,
        v - size / 2,
        size,
        size
      );
    }
  }

  // The irregular scaffolding describes mature limbs with a few low, lateral
  // boughs and competing leaders. Forks start at actual points on the parent.
  const drift = jitter(12);
  const trunk = [
    [0, 0],
    [1, 17],
    [-2, 49],
    [0, 75],
    [-4, 99],
    [3, 126],
    [1, 152],
    [9, 180],
    [-3, 216],
    [1, 252],
    [-9, 292],
  ];
  trunk.forEach((p) => {
    p[0] += (drift * p[1]) / 250 + jitter(1.6);
  });
  limb(trunk, 6.4, 0.85);
  for (let i = 0; i < 6; i++) {
    const offset = jitter(5);
    limb(
      trunk
        .slice(0, 3 + Math.floor(rand() * 4))
        .map(([x, y]) => [x + offset * (1 - y / 200), y + rand() * 4]),
      0.48,
      0.39
    );
  }

  const arms = [
    [3, -48, 136, -92, 150, -146, 151],
    [4, 35, 130, 94, 141, 149, 174],
    [5, -34, 157, -78, 193, -153, 213],
    [6, 56, 205, 115, 213, 142, 235],
    [5, -15, 184, -64, 233, -114, 266],
    [7, 29, 237, 68, 267, 109, 287],
    [7, -24, 237, -40, 276, -68, 304],
    [8, 10, 263, 42, 297, 65, 317],
    [9, -15, 284, -24, 309, -19, 331],
    [6, 15, 193, 62, 204, 92, 237],
    [6, -28, 180, -38, 208, -58, 244],
  ];
  for (const [root, ax, ay, bx, by, cx, cy] of arms) {
    const end = [cx + drift + jitter(12), cy + jitter(9)];
    const arm = [
      trunk[root],
      [ax + drift + jitter(10), ay + jitter(8)],
      [bx + drift + jitter(10), by + jitter(8)],
      end,
    ];
    limb(arm, 2.3 + rand() * 1.7, 0.72);
    leaves(...end, 11);
    for (let j = 0; j < 10; j++) {
      const t = 0.54 + j * 0.263;
      const m = Math.min(2, Math.floor(t));
      const [x, y] = arm[m].map((p, k) => p + (arm[m + 1][k] - p) * (t - m));
      const side = j % 2 ? 1 : -1;
      const angle = Math.atan2(end[1] - y, end[0] - x) + side * (0.46 + rand() * 0.94);
      const reach = 17 + rand() * 31;
      const ex = Math.max(-191, Math.min(191, x + Math.cos(angle) * reach));
      const ey = Math.min(332, y + Math.sin(angle) * reach + 7);
      const mx = (x + ex) * 0.5 + jitter(5),
        my = (y + ey) * 0.5 + jitter(6);
      limb(
        [
          [x, y],
          [mx, my],
          [ex, ey],
        ],
        0.55 + rand() * 0.46,
        0.44 + rand() * 0.22
      );
      for (let k = 0; k < 4; k++) {
        const q = rand();
        const tx = mx + (ex - mx) * q,
          ty = my + (ey - my) * q;
        const u = Math.max(-195, Math.min(195, tx + jitter(20)));
        const v = Math.min(341, ty + 5 + jitter(14));
        limb(
          [
            [tx, ty],
            [(tx + u) / 2 + jitter(3), (ty + v) / 2 + jitter(3)],
            [u, v],
          ],
          0.48,
          0.46
        );
        if (rand() > 0.12) leaves(u, v, 6 + rand() * 8);
      }
    }
  }
  return paper;
}

export function tree(ctx, x, y, height, seed, opacity = 1) {
  if (!(height > 0 && opacity > 0)) return;
  if (!studies.has(seed)) {
    if (studies.size >= 12) studies.delete(studies.keys().next().value);
    studies.set(seed, drawStudy(seed));
  }
  const scale = height / 360;
  ctx.save();
  ctx.globalAlpha *= Math.min(opacity, 1);
  ctx.drawImage(studies.get(seed), x - (W * scale) / 2, y - BASE * scale, W * scale, H * scale);
  ctx.restore();
}
