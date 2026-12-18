import { tree } from './trees.js';
import { ease } from './building.js';

// Project the dimension chains and trees in the camera used by the solid model.
export function drafting(back, front) {
  const land = back.getContext('2d'),
    pen = front.getContext('2d');
  const ink = '#e6dfd0',
    ochre = '#dbb68a';
  function line(c, a, b, alpha = 0.4, width = 0.7, color = ink, dash = []) {
    c.strokeStyle = color;
    c.globalAlpha = alpha;
    c.lineWidth = width;
    c.setLineDash(dash);
    c.beginPath();
    c.moveTo(...a);
    c.lineTo(...b);
    c.stroke();
  }
  function label(c, str, x, y, size, alpha = 0.85, angle = 0, color = ochre) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.fillStyle = color;
    c.globalAlpha = alpha;
    c.font = size + 'px "DM Mono", monospace';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(str, 0, 0);
    c.restore();
  }
  function circle(c, a, r, alpha = 0.6) {
    c.setLineDash([]);
    c.globalAlpha = alpha;
    c.strokeStyle = ochre;
    c.lineWidth = 0.72;
    c.beginPath();
    c.arc(...a, r, 0, Math.PI * 2);
    c.stroke();
  }
  function chain(c, p, a, b, str, size) {
    const [x, y] = p(...a),
      [u, v] = p(...b),
      ang = Math.atan2(v - y, u - x);
    const l = Math.hypot(u - x, v - y);
    c.save();
    c.translate(x, y);
    c.rotate(ang);
    line(c, [-13, 0], [l + 13, 0], 0.59, 0.8, ochre);
    for (const k of [0, l]) line(c, [k - 3, 4], [k + 3, -4], 0.85, 0.95, ochre);
    label(c, str, l * (str === '16 200' ? 0.64 : 0.5), -size, size);
    c.restore();
  }
  return (w, h, p, t, mobile, dpr) => {
    for (const c of [land, pen]) {
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.globalAlpha = 1;
      c.clearRect(0, 0, w, h);
    }
    if (t > 0.88) return;
    const scale = mobile ? 0.76 : Math.min(1.2, w / 1300),
      size = Math.max(8, 11 * scale);
    const origin = p(0, 0, 0);
    const f = 1 - ease(0.02, 0.226, t),
      approach = 1 - ease(0.42, 0.8, t);
    const a = land.canvas.style;
    a.opacity = 1 - ease(0.76, 0.877, t);
    pen.canvas.style.opacity = f;
    land.save();
    // Ground survey and setting-out axes.
    for (let x = -24; x <= 24; x += 2)
      for (let z = -22; z < 19; z += 2) {
        const [u, v] = p(x, 0, z);
        const alpha =
          0.25 *
          Math.max(0, 1 - Math.hypot((u - origin[0]) / (w * 0.5), (v - origin[1]) / (h * 0.62))) *
          approach;
        if (alpha < 0.035) continue;
        line(land, [u - 2.7, v], [u + 2.7, v], alpha);
        line(land, [u, v - 2.7], [u, v + 2.7], alpha);
      }
    for (const x of [-8.1, -2.65, 2.65, 8.1])
      line(land, p(x, 0, -17), p(x, 0, 14), 0.22, 0.65, ink, [9, 6, 2, 6]);
    for (const z of [-5.25, 0, 5.25]) line(land, p(-17, 0, z), p(16, 0, z), 0.25, 0.68, ink, [9, 6, 2, 6]);
    for (const [x, z] of [
      [-8.1, -5.25],
      [-8.1, 5.25],
      [8.1, 5.25],
      [8.1, -5.25],
    ]) {
      line(land, p(x, -2, z), p(x, 13.1, z), 0.285 * f, 0.7, ochre);
      const [u, v] = p(x, 0, z);
      circle(land, [u, v], 3, 0.6 * f);
    }
    // Landscaping elevations sit behind the linework.
    land.globalAlpha = 1;
    for (const [x, z, y, seed, alpha] of [
      [-10.6, -0.3, 8.15, 5, 0.65],
      [8.88, -5.7, 8.7, 13, 0.64],
      [-9.1, -5.7, 5.45, 17, 0.42],
      [10, -2.6, 4.6, 9, 0.56],
    ]) {
      const [u, v] = p(x, 0, z),
        height = v - p(x, y, z)[1];
      tree(land, u, v, height, seed, alpha * (0.33 + 0.67 * f));
    }
    for (let j = 0; j < 11; j++) {
      const z = 6.75 + j * 0.49;
      line(land, p(-6.88, 0, z), p(-1.05, 0, z), 0.35 * (1 - j / 11), 0.77);
    }
    for (const x of [-6.88, -1.05]) line(land, p(x, 0, 6.6), p(x, 0, 12.1), 0.21, 0.64);
    for (let i = 0; i < 14; i++) {
      const z = -6.8 + i * 0.93;
      line(land, p(8.16, 0, z), p(11.04, 0, z), 0.17, 0.65);
    }
    for (const x of [8.18, 10.98]) line(land, p(x, 0, -6.8), p(x, 0, 5.29), 0.28, 0.7);
    const plan = ease(0.018, 0.081, t) * (1 - ease(0.15, 0.29, t));
    if (plan > 0) {
      for (const [x1, z1, x2, z2] of [
        [-7.5, -4.4, 7.5, -4.4],
        [-7.5, 3.9, 7.5, 3.9],
        [-7.5, -4.4, -7.5, 3.9],
        [7.5, -4.4, 7.5, 3.9],
        [-3, -4.4, -3, 3.85],
        [-3, -1, 7.5, -1],
        [2.8, -4.4, 2.8, -1],
      ]) {
        line(land, p(x1, 0, z1), p(x2, 0, z2), 0.9 * plan, 1.3);
        line(land, p(x1 + 0.1, 0, z1 + 0.1), p(x2 + 0.1, 0, z2 + 0.1), 0.67 * plan, 0.8);
      }
      for (let i = 0; i < 15; i++)
        line(land, p(-6.4, 0, -3.6 + i * 0.32), p(-4.9, 0, -3.6 + i * 0.32), 0.65 * plan, 0.9);
    }
    land.restore();
    if (f === 0) return;
    // Leaders, witness lines and level call-outs.
    for (const x of [-8.1, 8.1]) line(pen, p(x, 0, 5.3), p(x, 0, 9.32), 0.5, 0.65, ochre);
    for (const z of [-5.25, 5.25]) line(pen, p(8.1, 0, z), p(11.1, 0, z), 0.48, 0.65, ochre);
    chain(pen, p, [-8.1, 0, 8.55], [8.1, 0, 8.55], '16 200', size);
    chain(pen, p, [10.4, 0, 5.25], [10.4, 0, -5.25], '10 500', size);
    for (const [i, x] of [-8.1, -2.65, 2.65, 8.1].entries()) {
      const a = p(x, 0, 9.68);
      circle(pen, a, size * 0.84);
      label(pen, String(i + 1), ...a, size * 0.9);
    }
    if (!mobile) {
      const edge = p(8.12, 0, -5.24)[0],
        end = Math.min(w * 0.947, edge + w * 0.069);
      for (const [y, val] of [
        [0, '±0.00'],
        [3.4, '+3.40'],
        [6.8, '+6.80'],
        [10.2, '+10.20'],
      ]) {
        const [x, v] = p(8.1, y, -5.25);
        line(pen, [x, v], [end + 6, v], 0.56, 0.67, ochre);
        line(pen, [end - 4, v - 4], [end, v], 0.72, 0.9, ochre);
        line(pen, [end, v], [end + 4, v - 4], 0.72, 0.9, ochre);
        label(pen, val, end - 16, v - 10, size, 0.89);
      }
      for (const [x, z] of [
        [-7.33, 4.67],
        [8.13, 4.67],
        [8.13, -5.2],
      ]) {
        const a = p(x, 10.4, z),
          b = p(x, 12.6, z);
        line(pen, a, b, 0.37, 0.65, ochre, [4, 4]);
        line(pen, [b[0] - 4, b[1]], [b[0] + 4, b[1]], 0.6, 0.75, ochre);
      }
    }
  };
}
