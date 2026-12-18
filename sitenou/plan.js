/**
 * Ground-floor construction drawing, in the building's own XZ coordinates.
 * Each pen has one vertex buffer and one moving endpoint. Scrolling reveals
 * line length, not a count of details, so even a long wall draws continuously.
 */
export function createPlan(scene, T) {
  const group = new T.Group();
  group.name = 'Ground floor / setting out';
  scene.add(group);

  const pens = [];
  function pen(color, strength, initial, until = 0.098) {
    const p = { color, strength, initial, until, vertices: [], lengths: [0] };
    pens.push(p);
    return p;
  }
  const cut = pen(0xfff1d9, 0.98, 1);
  const glass = pen(0xf7ead8, 0.81, 1);
  const fixtures = pen(0xebe3d5, 0.8, 1, 0.068);
  const copper = pen(0xe6b67f, 0.97, 0.65, 0.078);
  const detail = pen(0xe5dccc, 0.56, 0.52, 0.093);
  const hatch = pen(0xe6c097, 0.52, 0.18, 0.103);
  const pi = Math.PI;
  function line(p, a, b, c, d) {
    const length = Math.hypot(c - a, d - b);
    if (length < 0.0001) return;
    p.vertices.push(a, 0.009, b, c, 0.009, d);
    p.lengths.push(p.lengths.at(-1) + length);
  }
  function box(p, x, z, w, d) {
    line(p, x, z, x + w, z);
    line(p, x + w, z, x + w, z + d);
    line(p, x + w, z + d, x, z + d);
    line(p, x, z + d, x, z);
  }
  function arc(p, x, z, r, start = 0, end = 2 * pi, rz = r) {
    const count = Math.max(10, Math.ceil(Math.abs(end - start) * 6));
    for (let j = 0; j < count; j++) {
      const a = start + ((end - start) * j) / count,
        b = start + ((end - start) * (j + 1)) / count;
      line(p, x + r * Math.cos(a), z + rz * Math.sin(a), x + r * Math.cos(b), z + rz * Math.sin(b));
    }
  }
  function block(x, z, w, d, step = 0.155) {
    box(cut, x, z, w, d);
    // Clip each oblique hatch line to the rectangular wall section.
    for (let a = step; a < w + d; a += step) {
      const l = Math.max(0, a - d),
        r = Math.min(w, a);
      line(hatch, x + l, z + a - l, x + r, z + a - r);
    }
  }
  function doorswing(x, z, w, dir) {
    // Door on the X axis, hinged at x.
    line(copper, x, z, x, z + dir * w);
    line(detail, x + 0.038, z, x + 0.038, z + dir * w);
    arc(copper, x, z, w, 0, (dir * pi) / 2);
  }
  function glazing(x, z, dx, dz, count) {
    const span = Math.hypot(dx, dz),
      a = -dz / span,
      b = dx / span;
    for (const k of [-0.045, 0.045]) line(glass, x + k * a, z + k * b, x + dx + k * a, z + dz + k * b);
    for (let i = 0; i <= count; i++) {
      const u = x + (dx * i) / count,
        v = z + (dz * i) / count;
      line(copper, u - a * 0.104, v - b * 0.104, u + a * 0.104, v + b * 0.104);
    }
  }

  // Slab limits, front terrace and stepped approach.
  box(glass, -8.1, -5.25, 16.2, 10.5);
  box(detail, -8.01, -5.16, 16.02, 10.32);
  for (let i = 0; i < 4; i++) line(glass, -6.8, 4.3 + 0.28 * i, -1, 4.3 + 0.28 * i);
  for (let x of [-6.8, -1]) line(glass, x, 4.3, x, 5.25);

  // Masonry, curtain walls and entry door. The six principal cross walls
  // mark the wet core, the stair enclosure and the rear guest bedroom.
  block(-7.6, -4.48, 0.22, 8.44);
  block(7.38, -4.48, 0.22, 3.13);
  block(-7.38, -4.48, 5.82, 0.24);
  block(1.6, -4.48, 2.14, 0.24);
  block(6.48, -4.48, 0.9, 0.24);
  glazing(-1.56, -4.36, 3.16, 0, 2);
  glazing(3.74, -4.36, 2.74, 0, 2);
  glazing(7.49, -1.35, 0, 5.2, 4);
  block(-7.38, 3.74, 2.33, 0.22);
  glazing(-5.05, 3.85, 0.54, 0, 1);
  doorswing(-4.51, 3.85, 1.12, -1);
  glazing(-3.39, 3.85, 0.74, 0, 1);
  glazing(-2.65, 3.85, 5.3, 0, 3);
  glazing(2.65, 3.85, 4.84, 0, 3);
  block(-4.72, -4.24, 0.14, 5.84);
  block(-2.72, -4.24, 0.14, 4.31);
  block(-4.58, -0.07, 0.28, 0.14);
  block(-3.42, -0.07, 0.7, 0.14);
  doorswing(-4.3, 0, 0.88, -1);
  block(2.58, -4.24, 0.14, 4.31);
  block(2.72, -0.07, 0.5, 0.14);
  block(4.17, -0.07, 3.22, 0.14);
  doorswing(3.22, 0, 0.95, -1);

  // Structural grid. The concrete pads grow directly under these markers.
  for (const z of [-4, 0, 3.85])
    for (const x of [-7, -2.65, 2.65, 7]) {
      box(copper, x - 0.17, z - 0.17, 0.34, 0.34);
      for (let s of [-1, 1]) line(detail, x - 0.16, z - s * 0.16, x + 0.16, z + s * 0.16);
    }

  // Eighteen-riser stair and the cut line of the upper flight.
  box(fixtures, -6.31, -3.74, 1.42, 5.04);
  for (let i = 1; i < 18; i++) {
    const z = -3.74 + 0.28 * i;
    line(i > 10 ? detail : fixtures, -6.31, z, -4.89, z);
  }
  line(copper, -5.6, -3.57, -5.6, 1.1);
  for (const x of [-5.76, -5.44]) line(copper, x, 0.78, -5.6, 1.1);
  line(glass, -6.38, -1.19, -4.82, -0.63);
  line(glass, -6.38, -1.07, -4.82, -0.51);
  box(fixtures, -7.33, 1.98, 1.93, 0.62);
  for (let x of [-6.68, -6.04]) line(detail, x, 1.98, x, 2.6);

  // Open kitchen, return unit, induction hob, sink, island and stools.
  box(fixtures, -2.48, -4.19, 4.94, 0.65);
  box(fixtures, -2.48, -3.54, 0.64, 2.3);
  for (let i = 1; i < 8; i++) line(detail, -2.48 + i * 0.6175, -4.19, -2.48 + i * 0.6175, -3.54);
  box(detail, -0.55, -4.09, 1.1, 0.45);
  line(detail, 0.1, -4.09, 0.1, -3.64);
  for (const x of [-2.29, -2.03]) for (const z of [-2.6, -2.32]) arc(detail, x, z, 0.095);
  box(fixtures, -1.06, -2.39, 2.94, 0.94);
  box(detail, -0.998, -2.328, 2.816, 0.816);
  for (let x of [-0.48, 0.41, 1.3]) arc(fixtures, x, -1.14, 0.214);

  // Dining table and six seats.
  box(fixtures, -1.41, 1.32, 2.63, 1.05);
  for (let x of [-0.94, -0.096, 0.748])
    for (let d of [-1, 1]) {
      const z = 1.845 + d * 0.78;
      box(fixtures, x - 0.254, z - 0.22, 0.508, 0.44);
      line(detail, x - 0.223, z + d * 0.142, x + 0.223, z + d * 0.142);
      arc(detail, x, 1.845 + d * 0.305, 0.144);
    }
  // Living suite, built-in console, rug, chaise and nested coffee tables.
  box(detail, 3.18, 0.82, 3.23, 2.23);
  box(fixtures, 3.06, 0.21, 3.54, 0.38);
  line(detail, 3.45, 0.38, 6.21, 0.38);
  box(fixtures, 3.48, 2.45, 3.08, 0.9);
  box(fixtures, 5.61, 1.4, 0.95, 1.05);
  for (let j = 0; j < 3; j++) box(detail, 3.6 + j * 0.96, 2.52, 0.916, 0.595);
  arc(fixtures, 4.25, 1.59, 0.51);
  arc(fixtures, 4.92, 1.84, 0.285);
  arc(detail, 4.25, 1.59, 0.45);

  // Bedroom joinery, bedding and ensuite fixtures.
  box(fixtures, 4.22, -4.14, 1.86, 2.12);
  box(detail, 4.29, -4.08, 1.72, 1.96);
  line(detail, 4.29, -3.37, 6.01, -3.37);
  for (const x of [4.38, 5.23]) box(detail, x, -3.99, 0.69, 0.45);
  for (const x of [3.56, 6.19]) box(fixtures, x, -4.13, 0.53, 0.51);
  box(fixtures, 2.78, -4.12, 0.57, 2.51);
  for (let i = 1; i < 4; i++) line(detail, 2.78, -4.12 + i * 0.63, 3.35, -4.12 + i * 0.63);
  box(fixtures, -4.49, -4.13, 1.65, 1.12);
  line(detail, -4.49, -4.13, -2.84, -3.01);
  line(detail, -2.84, -4.13, -4.49, -3.01);
  box(fixtures, -3.33, -2.58, 0.52, 1.05);
  arc(detail, -3.07, -2.055, 0.17, 0, 2 * pi, 0.31);
  arc(fixtures, -4.18, -2.21, 0.32, 0, pi * 2, 0.21);

  const lines = pens.map((p) => {
    const geometry = new T.BufferGeometry();
    const attribute = new T.Float32BufferAttribute(p.vertices, 3);
    geometry.setAttribute('position', attribute);
    const material = new T.LineBasicMaterial({
      color: p.color,
      transparent: true,
      depthWrite: false,
      toneMapped: false,
    });
    const mesh = new T.LineSegments(geometry, material);
    mesh.renderOrder = 1;
    group.add(mesh);
    let previous = -1;
    return (t, opacity) => {
      material.opacity = p.strength * opacity;
      const length = p.lengths.at(-1) * (p.initial + (1 - p.initial) * Math.min(1, t / p.until));
      if (previous >= 0) attribute.array.set(p.vertices.slice(previous + 3, previous + 6), previous + 3);
      let lo = 0,
        hi = p.lengths.length - 1;
      while (lo + 1 < hi) {
        const mid = (lo + hi) >> 1;
        if (p.lengths[mid] > length) hi = mid;
        else lo = mid;
      }
      const start = 6 * lo;
      const f = (length - p.lengths[lo]) / (p.lengths[hi] - p.lengths[lo]);
      for (let j = start; j < start + 3; j++)
        attribute.array[j + 3] = p.vertices[j] + (p.vertices[j + 3] - p.vertices[j]) * f;
      geometry.setDrawRange(0, 2 * hi);
      attribute.needsUpdate = true;
      previous = start;
    };
  });
  function update(t) {
    group.visible = t < 0.185;
    if (!group.visible) return;
    const u = Math.min(1, Math.max(0, (t - 0.1) / 0.085));
    for (const draw of lines) draw(Math.max(0, t), 1 - u * u * (3 - 2 * u));
  }
  update(0);
  return update;
}
