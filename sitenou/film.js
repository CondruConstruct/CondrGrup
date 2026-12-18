import * as T from './vendor/three.js?v=30a';
import { architecture, ease } from './building.js?v=30a';
import { createPlan } from './plan.js?v=30a';
import { drafting } from './drawing.js?v=30a';

export function film() {
  const canvas = document.querySelector('#model'),
    back = document.querySelector('#site');
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance',
  });
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(29, 1, 0.1, 240);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  const sun = new T.DirectionalLight(0xffe0b3, 3.4);
  sun.position.set(-10, 13, 6);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(innerWidth < 700 ? 1024 : 2048);
  Object.assign(sun.shadow.camera, { left: -13, right: 13, bottom: -12, top: 12, near: 0.1, far: 44 });
  sun.shadow.normalBias = 0.012;
  sun.shadow.bias = -0.00019;
  sun.shadow.radius = 2.1;
  const rim = new T.DirectionalLight(0xd0ddff, 0.81);
  rim.position.set(6, 5, -8);
  scene.add(sun, rim, new T.HemisphereLight(0xfff7ed, 0x99877a, 1.36));
  const plan = createPlan(scene, T),
    build = architecture(scene),
    drawing = drafting(back);
  const v = new T.Vector3();
  function project(x, y, z) {
    v.set(x, y, z).project(camera);
    return [((1 + v.x) * w) / 2, ((1 - v.y) * h) / 2];
  }
  let w, h, dpr, portrait;
  function resize() {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    portrait = w / h <= 0.9 || (w <= 640 && h > w);
    dpr = Math.min(Math.max(devicePixelRatio, 1.5), 2, Math.sqrt(3900000 / (w * h)));
    for (const c of [back]) {
      c.width = w * dpr;
      c.height = h * dpr;
    }
    renderer.setSize(back.width, back.height, false);
    camera.aspect = w / h;
  }
  function frame(t) {
    // The entire shot is a pure function of native scroll distance.
    const phase = t / 0.3,
      fromPlan = ease(0.005, 0.12, t),
      low = ease(0.106, 0.3, t);
    const yaw = ((-32 + 32 * fromPlan + 34 * low + phase * 4) * Math.PI) / 180;
    const angle = ((37 + 24 * fromPlan - 42 * low + phase) * Math.PI) / 180;
    const side = Math.hypot(Math.sin(yaw), 0.065);
    const width = 16.2 * Math.cos(yaw) + 10.5 * side;
    const depth = 10.5 * Math.cos(yaw) + 16.2 * side;
    const extent = depth * Math.sin(angle) + 4 * ease(0.184, 0.26, t) * Math.cos(angle);
    const sizeX = portrait ? 0.836 : 0.575 - 0.057 * fromPlan + 0.036 * low;
    const sizeY = portrait ? 0.353 : 0.564;
    const span = Math.max(width / (sizeX * camera.aspect), extent / sizeY);
    const distance = span / (2 * Math.tan((camera.fov * Math.PI) / 360));
    const aim = 1.44 * ease(0.176, 0.282, t);
    camera.position.set(
      distance * Math.cos(angle) * Math.sin(yaw),
      aim + distance * Math.sin(angle),
      distance * Math.cos(angle) * Math.cos(yaw)
    );
    camera.lookAt(0, aim, 0);
    camera.updateProjectionMatrix();
    camera.projectionMatrix.elements[8] = portrait ? 0 : -0.33;
    camera.projectionMatrix.elements[9] = portrait ? -0.375 : -0.06;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    camera.updateMatrixWorld();
    plan(t);
    build(t);
    drawing(w, h, project, t, portrait, dpr);
    renderer.render(scene, camera);
  }
  return { resize, frame };
}
