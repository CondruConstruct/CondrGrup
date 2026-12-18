// World coordinates are metres. The front elevation faces +Z. The entrance
// window is centred at (0, 4.916, 3.85) on the middle level.
import * as T from './vendor/three.js';

export const unit = (x) => Math.min(1, Math.max(0, x));
export function ease(a, b, p) {
  const t = unit((p - a) / (b - a));
  return t * t * (3 - 2 * t);
}

export function elements() {
  const parts = [];
  const colors = {
    base: 0x928a7e,
    slab: 0xddd2be,
    fascia: 0xe0d6c5,
    stone: 0xc1b6a5,
    metal: 0x413b34,
    oak: 0xa3764f,
    fin: 0x896341,
    frame: 0x292725,
    glass: 0x405052,
    rail: 0x7c8582,
    stud: 0xacaaa2,
    hot: 0xd46632,
    cold: 0x548694,
    wire: 0xc59949,
    board: 0xaca598,
    coat: 0xd0c4ae,
    paint: 0xede0c9,
    tile: 0xd5c4ad,
    light: 0xffdb99,
    gap: 0x332b25,
  };
  function add(kind, x, y, z, w, h, d, start, duration = 0.04, axis = 'y', cut = false) {
    parts.push({ kind, color: colors[kind], x, y, z, w, h, d, start, duration, axis, cut });
  }
  // Stepped plinth, individual pads and tie beams.
  for (let x of [-7, -2.65, 2.65, 7])
    for (let z of [-4, 0, 3.85]) add('base', x, -0.44, z, 1.46, 0.77, 1.46, 0.065 + (x + 7) * 0.0009, 0.038);
  for (let z of [-4, 0, 3.85]) add('base', 0, -0.28, z, 15, 0.47, 0.54, 0.08, 0.05, 'x');
  add('base', 0, -0.15, 0, 16.5, 0.25, 10.7, 0.095, 0.05, 'x');
  add('gap', 0, -0.48, 0, 16.14, 0.48, 10.22, 0.158, 0.055, 'x');
  for (let j = 0; j < 4; j++)
    add('slab', -3.9, -0.1 - j * 0.12, 5.45 + j * 0.39, 5.8, 0.15, 0.42, 0.128 + j * 0.004, 0.035, 'x');

  for (let i = 0; i < 3; i++) {
    const y = 3.4 * i,
      t = 0.128 + i * 0.066,
      f = 0.34 + i * 0.022;
    const L = i === 2 ? -6.6 : -7.55,
      R = i === 0 ? 7.4 : 7.62,
      mid = (L + R) / 2;
    const depth = i === 2 ? 8.5 : 9.6,
      front = i === 2 ? 3.3 : 3.85;

    if (i === 0) add('slab', 0, y + 0.015, 0, 16.2, 0.29, 10.55, t - 0.015, 0.035, 'x');
    else {
      // Return the slab around the stair opening.
      add('slab', 1.7, y + 0.015, 0, 12.8, 0.29, 10.55, t - 0.015, 0.035, 'x');
      add('slab', -7.31, y + 0.015, 0, 1.58, 0.29, 10.55, t - 0.015, 0.025, 'x');
      for (const [z, d] of [
        [-4.585, 1.38],
        [3.4, 3.75],
      ])
        add('slab', -5.61, y + 0.015, z, 1.82, 0.29, d, t - 0.014, 0.026, 'x');
    }
    add('fascia', 0, y + 0.025, 5.28, 16.23, 0.265, 0.045, t + 0.004, 0.03, 'x');
    add('gap', 0, y - 0.147, 5.24, 16.19, 0.048, 0.055, t + 0.008, 0.03, 'x');
    // Concrete frame, spanning beams and an internal stair with landings.
    for (let x of [-7, -2.65, 2.65, 7])
      for (let z of [-4, 0, 3.85]) {
        if (i === 2 && (x === -7 || z > 3.3)) continue;
        add('stone', x, y + 1.7, z, 0.34, 3.14, 0.34, t + (x + 7) * 0.0009, 0.04);
      }
    if (i === 2)
      for (let x of [-6.32, -2.65, 2.65, 7]) add('stone', x, y + 1.7, 3.2, 0.29, 3.14, 0.29, t, 0.045);
    for (let z of [-4, 0, front]) add('base', mid, y + 3.15, z, R - L, 0.25, 0.32, t + 0.035, 0.027, 'x');
    if (i < 2)
      for (let s = 0; s < 18; s++) {
        add('oak', -5.6, y + 0.28 + s * 0.188, -3.6 + s * 0.28, 1.3, 0.115, 0.3, t + 0.002 * s, 0.02, 'x');
      }
    add('stone', mid, y + 1.7, -4.36, R - L, 3.12, 0.24, f, 0.065);
    add('stone', L, y + 1.7, -0.35, 0.24, 3.12, depth - 0.85, f, 0.062);
    add('stone', R - 0.11, y + 1.7, -2.82, 0.23, 3.12, 3.05, f, 0.055);
    // Glass wraps the front corner. Recessed reveal, transoms and mullions.
    for (let j = 0; j < 4; j++) {
      add('glass', R - 0.14, y + 1.68, -0.69 + j * 1.3, 0.05, 3.02, 1.28, f + 0.02, 0.045);
      add('frame', R - 0.1, y + 1.68, -1.34 + j * 1.3, 0.105, 3.1, 0.075, f + 0.026, 0.036);
    }
    add('stone', L + 1.22, y + 1.7, front, 2.48, 3.13, 0.32, f + 0.01, 0.045, 'y', true);
    const start = L + 2.46;
    for (const [a, b] of [
      [start, -2.65],
      [-2.65, 2.65],
      [2.65, R - 0.06],
    ]) {
      const panes = a === -2.65 ? 3 : 2;
      for (let j = 0; j < panes; j++) {
        const span = (b - a) / panes,
          u = a + span * j;
        add('glass', u + span / 2, y + 1.69, front, span - 0.025, 3.03, 0.055, f + 0.028, 0.044, 'y', true);
        add('frame', u, y + 1.7, front + 0.045, 0.073, 3.1, 0.145, f + 0.02, 0.038, 'y', true);
      }
    }
    add('frame', R - 0.09, y + 1.7, front, 0.13, 3.12, 0.15, f + 0.023, 0.04, 'y', true);
    for (let h of [0.2, 2.96, 3.19])
      add('frame', mid, y + h, front + 0.03, R - L, 0.063, 0.15, f + 0.041, 0.032, 'x', true);
    // Vertical hardwood screens, with an alternating bay on each floor.
    const finX = [3.02, -5.04, 2.84][i];
    for (let j = 0; j < (i === 1 ? 12 : 18); j++) {
      add(
        'fin',
        finX + j * 0.185,
        y + 1.7,
        front + 0.34,
        0.081,
        3.12,
        0.36,
        f + 0.038 + j * 0.0016,
        0.03,
        'y',
        true
      );
    }
    if (i > 0) {
      for (let j = 0; j < 10; j++) {
        add('rail', -7.245 + j * 1.61, y + 0.69, 5.09, 1.596, 1.025, 0.027, f + 0.068, 0.042, 'y', true);
        add('frame', -8.05 + j * 1.61, y + 0.69, 5.09, 0.032, 1.04, 0.054, f + 0.065, 0.04, 'y', true);
      }
      add('metal', 0, y + 1.215, 5.09, 16.12, 0.046, 0.058, f + 0.087, 0.035, 'x', true);
      add('rail', 8.038, y + 0.69, 1.96, 0.031, 1.025, 6.27, f + 0.075, 0.036);
      add('metal', 8.038, y + 1.215, 1.96, 0.06, 0.045, 6.27, f + 0.09, 0.03, 'z');
      for (let j = 0; j < 4; j++)
        add('metal', 8.038, y + 0.69, 5.08 - j * 1.55, 0.048, 1.04, 0.035, f + 0.075, 0.03);
    }
    for (let j = 0; j < 9; j++) {
      add('light', -6.8 + 1.7 * j, y + 3.237, 4.62, 0.18, 0.022, 0.14, 0.458 + j * 0.002, 0.018, 'x');
    }
    // Deep jambs on the central bay frame the view into the lounge.
    if (i === 1)
      for (const side of [-1, 1]) {
        add('oak', side * 2.515, y + 1.57, 2.64, 0.11, 2.8, 2.53, 0.759, 0.041, 'z');
        add('light', side * 2.45, y + 2.758, 2.66, 0.022, 0.032, 2.21, 0.775, 0.032, 'z');
      }
    // Service chase and profiles. Depth separates the successive wall layers.
    for (let j = 0; j < 22; j++)
      add('stud', -6.3 + j * 0.63, y + 1.66, -1, 0.05, 3.03, 0.096, 0.548 + j * 0.0013, 0.044);
    for (let j = 0; j < 10; j++)
      add('stud', -3.48, y + 1.66, -1 + j * 0.47, 0.085, 3.03, 0.049, 0.54 + j * 0.003, 0.04);
    for (let j = 0; j < 12; j++)
      add('stud', 0.12, y + 2.975, -3.48 + j * 0.61, 13.9, 0.065, 0.06, 0.561 + j * 0.001, 0.055, 'x');
    for (const [n, k] of ['cold', 'hot', 'wire'].entries()) {
      const x = -2.12 + n * 0.26,
        h = n < 2 ? 0.68 + n * 0.21 : 2.5;
      add(k, x, y + 1.59, -0.82, 0.081, 2.89, 0.085, 0.584 + n * 0.006, 0.031);
      add(k, (x + 5.8) / 2, y + h, -0.81, 5.8 - x, 0.071, 0.084, 0.602 + n * 0.005, 0.038, 'x');
      for (let b of [1, 4.47])
        add(k, b + n * 0.16, y + h / 2 + 0.17, -0.81, 0.055, h - 0.31, 0.065, 0.63, 0.018);
    }
    for (let j = 0; j < 5; j++) {
      add('wire', -5.8 + j * 2.7, y + 2.91, 0.14, 0.043, 0.041, 6.75, 0.61 + j * 0.002, 0.029, 'z');
      add('metal', -5.8 + j * 2.7, y + 2.86, 0.44, 0.27, 0.105, 0.25, 0.62, 0.023, 'x');
    }
    for (let j = 0; j < 11; j++)
      add('board', -5.99 + j * 1.26, y + 1.57, -0.69, 1.25, 2.83, 0.06, 0.647 + j * 0.003, 0.032);
    add('board', -3.44, y + 1.54, 1.03, 0.14, 2.8, 3.48, 0.657, 0.052, 'z');
    add('coat', 0, y + 1.57, -0.644, 13.8, 2.81, 0.04, 0.698, 0.036, 'x');
    add('paint', 0, y + 1.57, -0.615, 13.8, 2.81, 0.023, 0.753, 0.041, 'x');
    add('paint', 0, y + 2.85, -0.02, 13.9, 0.092, 7.48, 0.68, 0.038, 'z');
    for (let j = 0; j < 14; j++)
      add('tile', -6.49 + j, y + 0.192, 1.63, 0.987, 0.056, 4.42, 0.71 + j * 0.003, 0.03, 'z');
    for (let j = 0; j < 6; j++)
      add('tile', 4.91, y + 0.225, -0.13 + j * 0.76, 3.95, 0.012, 0.738, 0.74 + j * 0.003, 0.024, 'x');
    for (let side of [-1, 1]) add('oak', side * 4.9, y + 1.5, -0.56, 3.38, 2.7, 0.1, 0.765, 0.036);
    add('oak', 0, y + 0.42, -0.32, 5.02, 0.39, 0.57, 0.775, 0.021, 'x');
    add('gap', 0, y + 0.98, -0.59, 3.9, 0.51, 0.15, 0.778, 0.024, 'x');
    add('light', 0, y + 2.7, -0.51, 6, 0.025, 0.029, 0.79, 0.02, 'x');
    // Full-height joinery, shadow gaps, shelves and concealed warm light.
    for (let side of [-1, 1]) {
      for (let j = 0; j < 4; j++)
        add('gap', side * (3.46 + j * 0.89), y + 1.5, -0.499, 0.014, 2.66, 0.025, 0.771, 0.034);
      add('gap', side * 5.52, y + 1.61, -0.465, 1.62, 2.04, 0.09, 0.769, 0.038);
      for (let j = 0; j < 4; j++) {
        add('oak', side * 5.52, y + 0.59 + j * 0.51, -0.34, 1.65, 0.051, 0.32, 0.778, 0.03, 'x');
        add('light', side * 5.52, y + 1.035 + j * 0.51, -0.405, 1.57, 0.017, 0.06, 0.79, 0.017, 'x');
      }
    }
  }
  add('slab', 0.38, 10.21, -0.27, 15.53, 0.35, 9.82, 0.303, 0.043, 'x');
  add('fascia', 0.38, 10.384, -0.27, 15.6, 0.046, 9.88, 0.328, 0.027, 'x');
  add('metal', 0.38, 10.035, -0.27, 15.46, 0.09, 9.78, 0.337, 0.026, 'x');
  for (let s of [-1, 1]) {
    add('stone', 0.4, 10.55, -0.27 + 4.47 * s, 14.7, 0.32, 0.16, 0.337, 0.04, 'x');
    add('stone', 0.4 + 7.29 * s, 10.55, -0.27, 0.15, 0.32, 8.9, 0.338, 0.04, 'z');
  }
  add('stone', -5.1, 10.99, -2.7, 2.84, 1.23, 2.23, 0.36, 0.041);
  add('metal', -5.1, 11.62, -2.7, 2.94, 0.115, 2.33, 0.384, 0.035, 'x');
  return parts;
}

// Use one batched draw for all opaque pieces and one for the glass. The same
// boxes provide the pen strokes, so no second model is needed for the drawing.
function surface(pencil, glazing, clock) {
  const material = pencil
    ? new T.MeshBasicMaterial()
    : new T.MeshStandardMaterial({
        roughness: glazing ? 0.26 : 0.78,
        metalness: glazing ? 0.28 : 0.04,
        transparent: glazing,
        opacity: glazing ? 0.44 : 1,
        depthWrite: !glazing,
      });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.tFilm = clock;
    shader.vertexShader =
      'attribute float substance; varying float matId; varying vec2 plane; varying vec3 coord;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
      matId=substance; plane=uv; coord=(instanceMatrix*vec4(position,1.)).xyz;`
      );
    shader.fragmentShader =
      `varying float matId; varying vec2 plane; varying vec3 coord; uniform float tFilm;
    float hash(vec2 v){vec3 p3=fract(vec3(v.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
    float noise2(vec2 v){vec2 a=floor(v),b=fract(v);b=b*b*(3.-2.*b);return mix(mix(hash(a),hash(a+vec2(1,0)),b.x),mix(hash(a+vec2(0,1)),hash(a+1.),b.x),b.y);}
    ` +
      shader.fragmentShader.replace(
        '#include <colorspace_fragment>',
        `#include <colorspace_fragment>
      vec2 px=min(plane,1.-plane)/max(fwidth(plane),vec2(.000001));
      float dist=min(px.x,px.y);
      vec2 q=vec2(coord.x+coord.z*.8,coord.y+coord.z*.29);
      ` +
          (pencil
            ? `
      if(coord.y>12.4-14.*smoothstep(.015,.128,tFilm))discard;
      float edge=1.-smoothstep(.0,1.08,dist);
      float face=abs(dFdx(coord.x)*dFdy(coord.z)-dFdy(coord.x)*dFdx(coord.z))/max(.000001,length(cross(dFdx(coord),dFdy(coord))));
      vec3 paper=vec3(.081,.081,.089);
      vec3 ink=vec3(.89,.853,.78);
      float hatch=0.;
      if(matId==1. || matId==3.){
        float h=(q.x+q.y*.64)*6.;
        hatch=(1.-smoothstep(0.,.75,abs(fract(h)-.5)/max(fwidth(h),.001)))*.22;
      }
      if(matId==2.){ink=vec3(.82,.65,.46);paper+=vec3(.068,.042,.019);}
      if(matId==4.){
        ink*=.86;paper+=.011+.022*plane.y;
        float stripe=fract((q.x-.33*coord.y)*.64);
        hatch+=.039*step(.69,stripe)+.078*step(.955,stripe);
        hatch+=.022*noise2(q*vec2(4.,.38));
      }
      if(matId==5.){ink*=.77;paper+=.023;}
      float weight=matId==0.?1.:matId==5.?.43:.72;
      gl_FragColor=vec4(mix(paper+face*.04,ink,max(hatch,edge*weight)),matId==5.?.22+.78*edge:1.);
      `
            : `
      float grain=hash(floor(q*112.))-.5;
      float grain2=noise2(q*6.)-.5;
      if(matId==2.) {
        gl_FragColor.rgb+=(noise2(q*vec2(65.,1.7))-.5)*.087;
      }else if(matId==4. || matId==5.){
        float reflection=smoothstep(.32,.65,noise2(q*vec2(.38,.52))+.27*plane.y);
        gl_FragColor.rgb+=mix(vec3(.01,.025,.04),vec3(.29,.31,.32),reflection)*.66;
        gl_FragColor.rgb+=.12*(1.-smoothstep(.0,.92,dist));
      }else if(matId==6.){
        gl_FragColor.rgb=vec3(1.,.84,.6);
      }else{
        gl_FragColor.rgb+=grain*.03+grain2*.037;
        gl_FragColor.rgb*=.94+.06*smoothstep(0.,2.,dist);
      }
      float level=mod(coord.y-.16,3.4);
      float wall=1.-abs(normalize(cross(dFdx(coord),dFdy(coord))).y);
      float ao=mix(.66,1.,smoothstep(.0,.42,min(level,3.08-level)));
      float inRoom=1.-smoothstep(3.82,4.36,coord.z);
      gl_FragColor.rgb*=mix(1.,ao,wall*inRoom*.76);
      gl_FragColor.rgb*=1.-.19*inRoom;
      float lampX=mod(coord.x+.85,1.7)-.85;
      float lightPool=exp(-.9*lampX*lampX-1.28*pow(abs(2.5-level),2.0));
      gl_FragColor.rgb+=vec3(.28,.167,.067)*lightPool*smoothstep(.441,.495,tFilm)*inRoom;
      if(matId==4. || matId==5.)gl_FragColor.a*=1.-smoothstep(.909,.96,tFilm);
      `)
      );
  };
  material.customProgramCacheKey = () => (pencil ? 'ink' : glazing ? 'glazing' : 'built');
  return material;
}

export function architecture(scene) {
  const parts = elements(),
    clock = { value: 0 },
    dummy = new T.Object3D();
  const category = { stone: 1, fin: 2, oak: 2, base: 3, glass: 4, rail: 5, light: 6 };
  const glass = (p) => ['rail', 'glass'].includes(p.kind);
  function batch(items, ink, glazing) {
    const geo = new T.BoxGeometry();
    geo.setAttribute(
      'substance',
      new T.InstancedBufferAttribute(new Float32Array(items.map((p) => category[p.kind] || 0)), 1)
    );
    const mesh = new T.InstancedMesh(geo, surface(ink, glazing, clock), items.length);
    mesh.frustumCulled = false;
    mesh.castShadow = mesh.receiveShadow = !ink && !glazing;
    items.forEach((part, i) => mesh.setColorAt(i, new T.Color(part.color)));
    scene.add(mesh);
    function draw(t) {
      let cut = ease(0.486, 0.552, t) * (1 - ease(0.797, 0.849, t));
      items.forEach((p, i) => {
        let r = ink ? 1 : ease(p.start, p.start + p.duration, t);
        if (!ink && p.cut) r *= 1 - cut;
        if (r < 0.0001) {
          dummy.position.set(0, -550, 0);
          dummy.scale.setScalar(0.001);
          dummy.updateMatrix();
          mesh.setMatrixAt(i, dummy.matrix);
          return;
        }
        const w = p.w * (p.axis === 'x' ? r : 1),
          h = p.h * (p.axis === 'y' ? r : 1),
          d = p.d * (p.axis === 'z' ? r : 1);
        dummy.position.set(p.x + (w - p.w) / 2, p.y + (h - p.h) / 2, p.z + (d - p.d) / 2);
        dummy.scale.set(w, h, d);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
    }
    if (ink) draw(0);
    return { mesh, draw };
  }
  const ink = batch(
    parts.filter((p) => p.start < 0.53 && p.kind !== 'rail'),
    true,
    false
  );
  const balcony = batch(
    parts.filter((p) => p.kind === 'rail'),
    true,
    true
  );
  balcony.mesh.material.transparent = true;
  balcony.mesh.material.depthWrite = false;
  const opaque = batch(
    parts.filter((p) => !glass(p)),
    false,
    false
  );
  const windows = batch(parts.filter(glass), false, true);
  return function update(t) {
    clock.value = t;
    ink.mesh.visible = balcony.mesh.visible = t < 0.13;
    for (const b of [opaque, windows]) {
      b.mesh.visible = t > 0.064;
      if (b.mesh.visible) b.draw(t);
    }
  };
}
