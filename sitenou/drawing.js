// Only dimension strings and survey marks live on this overlay.
// All architectural strokes, reinforcement and concrete are in the WebGL scene.
export function drafting(back) {
  const ground = back.getContext('2d');
  const bronze = '#d4b28b',
    ivory = '#e6ddcd';
  function stroke(ctx, a, b, weight, alpha, color = bronze, dash = []) {
    ctx.strokeStyle = color;
    ctx.globalAlpha = alpha;
    ctx.lineWidth = weight;
    ctx.setLineDash(dash);
    ctx.beginPath();
    ctx.moveTo(...a);
    ctx.lineTo(...b);
    ctx.stroke();
  }
  function text(c, x, y, word, size, alpha = 0.86) {
    c.font = size + 'px "DM Mono",monospace';
    c.textBaseline = 'middle';
    c.textAlign = 'center';
    c.fillStyle = bronze;
    c.globalAlpha = alpha;
    c.fillText(word, x, y);
  }
  function measure(c, a, b, word, sz, offset) {
    const angle = Math.atan2(b[1] - a[1], b[0] - a[0]),
      len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    c.save();
    c.translate(...a);
    c.rotate(angle);
    stroke(c, [-8, 0], [len + 8, 0], 0.76, 0.76);
    for (let x of [0, len]) stroke(c, [x - 3, 4], [x + 3, -4], 1, 0.94);
    if (Math.abs(angle) > Math.PI / 2) {
      c.translate(len / 2, offset * sz);
      c.rotate(Math.PI);
      text(c, 0, 0, word, sz);
    } else text(c, len / 2, offset * sz, word, sz);
    c.restore();
  }
  function mark(c, a, word, size) {
    c.setLineDash([]);
    c.strokeStyle = bronze;
    c.globalAlpha = 0.85;
    c.lineWidth = 0.8;
    c.beginPath();
    c.arc(...a, size, 0, Math.PI * 2);
    c.stroke();
    text(c, ...a, word, size);
  }
  return (w, h, p, t, portrait, dpr) => {
    for (let c of [ground]) {
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, w, h);
    }
    const size = portrait ? 8.6 : Math.max(9, Math.min(13, w * 0.0082));
    const center = p(0, 0, 0);
    for (let x = -24; x <= 24; x += 2)
      for (let z = -20; z < 20; z += 2) {
        const [u, v] = p(x, 0, z),
          fade = Math.max(0, 1 - Math.hypot((u - center[0]) / (w * 0.69), (v - center[1]) / (h * 0.64)));
        if (!fade) continue;
        const r = portrait ? 1.8 : 3.4;
        stroke(ground, [u - r, v], [u + r, v], 0.7, 0.44 * fade, ivory);
        stroke(ground, [u, v - r], [u, v + r], 0.7, 0.44 * fade, ivory);
      }
    const xs = [-7, -2.65, 2.65, 7],
      zs = [-4, 0, 3.85];
    for (let [j, x] of xs.entries()) {
      stroke(ground, p(x, 0, -11), p(x, 0, 12), 0.72, 0.41, ivory, [10, 5, 2, 5]);
      mark(ground, p(x, 0, 7.29), String(j + 1), size);
    }
    for (let [j, z] of zs.entries()) {
      stroke(ground, p(-15, 0, z), p(14, 0, z), 0.72, 0.44, ivory, [10, 5, 2, 5]);
      mark(ground, p(10.18, 0, z), 'ABC'[j], size);
    }
    for (const x of [-8.1, 8.1]) stroke(ground, p(x, 0, -6.85), p(x, 0, 6.85), 0.72, 0.6);
    for (const z of [-5.25, 5.25]) stroke(ground, p(-9.47, 0, z), p(9.61, 0, z), 0.72, 0.57);
    measure(ground, p(-8.1, 0, -6.24), p(8.1, 0, -6.24), '16 200', size, -1.03);
    measure(ground, p(9.06, 0, 5.25), p(9.06, 0, -5.25), '10 500', size, -1.16);
    for (let i = 0; i < 3; i++)
      measure(ground, p(xs[i], 0, 6.33), p(xs[i + 1], 0, 6.33), ['4 350', '5 300', '4 350'][i], size, 0.91);
    if (t > 0.19 && !portrait) {
      const y = 3.53 * Math.min(1, (t - 0.19) / 0.08);
      for (const [x, z] of [
        [-7, -4],
        [7, -4],
        [7, 3.85],
      ]) {
        const [a, b] = p(x, y + 0.89, z);
        stroke(ground, p(x, 0, z), [a, b], 0.72, 0.45, bronze, [5, 5]);
        stroke(ground, [a - 4, b], [a + 4, b], 0.78, 0.74);
      }
    }
  };
}
