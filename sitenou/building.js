// One unit equals one metre. t is the position in the complete construction story.
// The review build is deliberately bounded to 0.00 ... 0.30.
import * as T from './vendor/three.js?v=30a';
export const unit = (x) => Math.max(0, Math.min(1, x));
export function ease(a, b, t) {
  const p = unit((t - a) / (b - a));
  return p * p * (3 - 2 * p);
}

const xs = [-7, -2.65, 2.65, 7],
  zs = [-4, 0, 3.85];
const palette = {
  pad: 0x978778,
  edge: 0xb7a692,
  cast: 0xd4c5b0,
  wall: 0xc1b19a,
  steel: 0x9d6949,
  tie: 0x755139,
  trim: 0x87755d,
  joint: 0x594f45,
};
function schedule() {
  const list = [];
  function box(kind, x, y, z, w, h, d, start, end, axis = 'y') {
    list.push({ kind, x, y, z, w, h, d, start, end, axis });
  }
  // Tied footings, longitudinal bars and column cages. Bars stay in the concrete.
  xs.forEach((x, i) =>
    zs.forEach((z, j) => {
      const delay = i * 0.004 + j * 0.0025;
      box('pad', x, -0.78, z, 1.85, 0.155, 1.85, 0.093 + delay, 0.115 + delay);
      box('cast', x, -0.516, z, 1.64, 0.393, 1.64, 0.105 + delay, 0.132 + delay);
      for (const side of [-1, 1]) {
        for (const ortho of [-1, 1]) {
          box(
            'steel',
            x + 0.142 * side,
            1.593,
            z + 0.142 * ortho,
            0.03,
            4.34,
            0.03,
            0.138 + delay,
            0.223 + delay
          );
        }
      }
      for (let k = 0; k < 13; k++) {
        const start = 0.166 + delay + k * 0.0043;
        for (const sign of [-1, 1]) {
          box('tie', x + 0.151 * sign, 0.06 + 0.266 * k, z, 0.016, 0.018, 0.318, start, start + 0.007, 'z');
          box('tie', x, 0.06 + 0.266 * k, z + 0.151 * sign, 0.317, 0.018, 0.016, start, start + 0.007, 'x');
        }
      }
      box('cast', x, 1.65, z, 0.39, 3.1, 0.39, 0.197 + delay, 0.239 + delay);
    })
  );
  for (const [i, z] of zs.entries()) {
    for (const side of [-1, 1])
      box('steel', 0, -0.32, z + side * 0.18, 15.32, 0.034, 0.034, 0.113 + i * 0.004, 0.137 + i * 0.004, 'x');
    box('edge', 0, -0.3, z, 15.51, 0.48, 0.55, 0.124 + i * 0.004, 0.156 + i * 0.004, 'x');
  }
  for (const [i, x] of xs.entries()) {
    box('edge', x, -0.29, -0.08, 0.5, 0.44, 9.52, 0.125 + i * 0.003, 0.156 + i * 0.003, 'z');
  }
  // Orthogonal reinforcement mat followed by the advancing ground slab.
  for (let j = 0; j < 34; j++)
    box(
      'steel',
      0,
      0.035,
      -5 + j * 0.303,
      15.85,
      0.023,
      0.023,
      0.136 + 0.00065 * j,
      0.152 + 0.00065 * j,
      'x'
    );
  for (let i = 0; i < 53; i++)
    box('steel', -7.83 + i * 0.3, 0.06, 0, 0.024, 0.024, 10.22, 0.14 + 0.00042 * i, 0.157 + 0.00042 * i, 'z');
  box('edge', 0, -0.094, 0, 16.2, 0.093, 10.5, 0.149, 0.182, 'x');
  for (let j = 0; j < 7; j++)
    box('cast', 0, 0.058, -4.5 + j * 1.5, 16.2, 0.208, 1.5, 0.159 + j * 0.0019, 0.192 + j * 0.0019, 'x');
  for (let s = 0; s < 5; s++)
    box(
      'cast',
      -3.9,
      -0.017 - s * 0.156,
      5.448 + s * 0.363,
      5.44,
      0.166,
      0.362,
      0.176 + s * 0.003,
      0.192 + s * 0.003,
      'x'
    );
  // Core walls with a door opening and stair rising to the first landing.
  box('wall', -6.75, 1.693, -1.3, 0.22, 3.066, 5.16, 0.213, 0.254);
  box('wall', -5.66, 1.694, -3.9, 2.36, 3.064, 0.225, 0.219, 0.26);
  box('wall', -4.69, 1.694, -1.99, 0.21, 3.064, 3.77, 0.226, 0.261);
  box('wall', -4.69, 2.82, 0.65, 0.21, 0.794, 1.54, 0.246, 0.269, 'z');
  for (let j = 0; j < 18; j++) {
    const y = 0.162 + ((j + 1) * 3.38) / 18;
    box(
      'edge',
      -5.69,
      y - 0.126,
      -3.4 + j * 0.275,
      1.64,
      0.252,
      0.277,
      0.218 + j * 0.00215,
      0.232 + j * 0.00215,
      'x'
    );
  }
  // Downstand beams, spanning in both directions, then decking around the stair.
  for (let j = 0; j < 3; j++) {
    box('wall', 0, 3.071, zs[j], 14.4, 0.348, 0.392, 0.246 + 0.004 * j, 0.273 + 0.004 * j, 'x');
  }
  for (let j = 0; j < 4; j++)
    box('wall', xs[j], 3.078, -0.075, 0.383, 0.33, 8.23, 0.25 + 0.004 * j, 0.274 + 0.004 * j, 'z');
  box('cast', -7.355, 3.383, 0, 1.49, 0.287, 10.5, 0.269, 0.284, 'z');
  box('cast', -5.65, 3.383, -4.62, 1.92, 0.287, 1.26, 0.271, 0.285, 'x');
  box('cast', -5.65, 3.383, 3.371, 1.92, 0.287, 3.758, 0.272, 0.288, 'z');
  for (let i = 0; i < 8; i++)
    box(
      'cast',
      1.705,
      3.383,
      -4.59375 + i * 1.3125,
      12.79,
      0.287,
      1.3125,
      0.269 + i * 0.0018,
      0.287 + i * 0.0018,
      'x'
    );
  box('edge', 0, 3.389, 5.261, 16.2, 0.23, 0.026, 0.282, 0.3, 'x');
  return list;
}

// Cast-concrete grain and formwork joints are evaluated in world coordinates.
// The texture therefore stays still as the pour grows across the site.
function concrete() {
  const material = new T.MeshStandardMaterial({ roughness: 0.88, metalness: 0.025 });
  material.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'varying vec3 siteP; varying vec2 faceUV;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
 siteP=(instanceMatrix*vec4(position,1.)).xyz;faceUV=uv;`
      );
    shader.fragmentShader =
      `varying vec3 siteP;varying vec2 faceUV;
 float rnd(vec2 uv){vec3 v=fract(uv.xyx*.1031);v+=dot(v,v.yzx+33.33);return fract((v.x+v.y)*v.z);}
 float grain(vec2 x){vec2 p=floor(x),a=fract(x);a=a*a*(3.-2.*a);return mix(mix(rnd(p),rnd(p+vec2(1,0)),a.x),mix(rnd(p+vec2(0,1)),rnd(p+1.),a.x),a.y);}
 ` +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
 vec3 n=abs(normalize(cross(dFdx(siteP),dFdy(siteP))));
 vec2 q=n.y>.6?siteP.xz:vec2(n.x>.6?siteP.z:siteP.x,siteP.y);
 float mottling=(grain(q*2.5)-.5)*.10+(grain(q*17.)-.5)*.085+(rnd(floor(q*99.))-.5)*.081;
 vec2 form=q/vec2(1.22,1.52);
 vec2 seam=abs(fract(form+.5)-.5)/max(fwidth(form),vec2(.00001));
 float joint=(1.-smoothstep(0.,.79,min(seam.x,seam.y)))*.16;
 float pin=length(fract(q/vec2(.61,.76))-.5);
 float hole=(1.-smoothstep(.014,.014+max(.012,fwidth(pin)),pin))*.34;
 float base=mix(.73,1.,smoothstep(.16,.46,siteP.y));
 diffuseColor.rgb*=1.+mottling-joint*(1.-.72*n.y)-hole*(1.-n.y);
 diffuseColor.rgb*=mix(base,1.,n.y);
 vec2 edge=min(faceUV,1.-faceUV)/max(fwidth(faceUV),vec2(.00001));
 diffuseColor.rgb+=.036*(1.-smoothstep(0.,1.35,min(edge.x,edge.y)));
 `
      );
  };
  return material;
}
export function architecture(scene) {
  const parts = schedule(),
    dummy = new T.Object3D();
  function batch(pieces, mat, name) {
    const mesh = new T.InstancedMesh(new T.BoxGeometry(), mat, pieces.length);
    mesh.name = name;
    mesh.frustumCulled = false;
    mesh.castShadow = mesh.receiveShadow = true;
    scene.add(mesh);
    pieces.sort((a, b) => a.start - b.start);
    pieces.forEach((p, i) => mesh.setColorAt(i, new T.Color(palette[p.kind])));
    return (t) => {
      let i = 0;
      for (const b of pieces) {
        if (t <= b.start) break;
        const q = ease(b.start, b.end, t);
        const w = b.w * (b.axis === 'x' ? q : 1),
          h = b.h * (b.axis === 'y' ? q : 1),
          d = b.d * (b.axis === 'z' ? q : 1);
        dummy.position.set(b.x + (w - b.w) * 0.5, b.y + (h - b.h) * 0.5, b.z + (d - b.d) * 0.5);
        dummy.scale.set(w, h, d);
        dummy.updateMatrix();
        mesh.setMatrixAt(i++, dummy.matrix);
      }
      mesh.count = i;
      mesh.visible = i > 0;
      mesh.instanceMatrix.needsUpdate = true;
    };
  }
  const isMetal = (b) => b.kind === 'steel' || b.kind === 'tie';
  const stone = batch(
    parts.filter((p) => !isMetal(p)),
    concrete(),
    'Concrete structure'
  );
  const rods = batch(
    parts.filter(isMetal),
    new T.MeshStandardMaterial({ roughness: 0.49, metalness: 0.32 }),
    'Reinforcement'
  );
  const floor = new T.Mesh(new T.PlaneGeometry(90, 90), new T.ShadowMaterial({ opacity: 0.52 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.865;
  floor.receiveShadow = true;
  floor.name = 'Site shadows';
  scene.add(floor);
  return (t) => {
    stone(t);
    rods(t);
    floor.visible = t > 0.093;
  };
}
