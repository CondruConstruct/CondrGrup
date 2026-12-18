import * as T from './vendor/three.js';
import { architecture, ease } from './building.js';
import { drafting } from './drawing.js';

const mix = (a, b, r) => a + (b - a) * r;
export function film(refresh) {
  const canvas = document.querySelector('#model'),
    back = document.querySelector('#site'),
    front = document.querySelector('#notes');
  const render = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance',
  });
  render.shadowMap.enabled = true;
  render.shadowMap.type = T.PCFShadowMap;
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(20, 1, 0.075, 320);
  const sun = new T.DirectionalLight(0xffe8c8, 2.85);
  sun.position.set(-12, 17, 9);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(innerWidth < 750 ? 1024 : 2048);
  Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 16, bottom: -12, near: 0.2, far: 54 });
  sun.shadow.normalBias = 0.019;
  sun.shadow.bias = -0.00015;
  sun.shadow.radius = 3;
  scene.add(sun, new T.HemisphereLight(0xfff7ea, 0xbb9875, 1.53));
  const fill = new T.DirectionalLight(0xe6efff, 1.05);
  fill.position.set(10, 6, -7);
  scene.add(fill);
  const build = architecture(scene),
    draw = drafting(back, front);
  // A physical picture plane behind the mullions preserves the parallax of
  // the window reveal until the frame has completely passed the camera.
  const photo = new T.TextureLoader().load('media/interior.webp', refresh);
  photo.colorSpace = T.SRGBColorSpace;
  const room = new T.Mesh(
    new T.PlaneGeometry(5.1, 2.869),
    new T.MeshBasicMaterial({ map: photo, transparent: true })
  );
  room.position.set(0, 4.916, 1.64);
  scene.add(room);
  const point = new T.Vector3();
  const art = document.querySelector('.art');
  // The sun and building are stationary during camera-only moves.
  render.shadowMap.autoUpdate = false;
  let shadowTime = -1;
  let w, h, dpr, mobile;
  function project(x, y, z) {
    point.set(x, y, z).project(cam);
    return [((point.x + 1) * w) / 2, ((1 - point.y) * h) / 2];
  }
  function resize() {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    mobile = w / h <= 0.9 || (w <= 640 && h > w);
    dpr = Math.min(Math.max(window.devicePixelRatio || 1, 1.25), 2, Math.sqrt(3500000 / (w * h)));
    for (const c of [front, back]) {
      c.width = w * dpr;
      c.height = h * dpr;
    }
    // Use integer drawing-buffer dimensions so restoring the viewport after
    // a shadow pass never shifts fine pen lines by a fractional device pixel.
    render.setSize(back.width, back.height, false);
    cam.aspect = w / h;
  }
  resize();
  const roomImage = document.querySelector('.room');
  function frame(t) {
    const enter = ease(0.807, 0.982, t),
      high = ease(0, 0.122, t) * (1 - ease(0.13, 0.38, t));
    const pan = ease(0, 0.48, t),
      detail = ease(0.45, 0.72, t);
    const yaw = ((34 - 13 * pan - 15 * detail) * (1 - enter) * Math.PI) / 180;
    const pitch = ((13 + 26 * high - 6 * pan - 4 * detail) * (1 - enter) * Math.PI) / 180;
    const modelWidth = 16.35 * Math.cos(yaw) + 10.62 * Math.sin(yaw);
    const modelHeight =
      11.44 * Math.cos(pitch) + (16.3 * Math.sin(yaw) + 10.6 * Math.cos(yaw)) * Math.sin(pitch);
    const fillW = mobile ? 0.884 : 0.544,
      fillH = mobile ? 0.395 : 0.624;
    const span = Math.max(modelWidth / (fillW * cam.aspect), modelHeight / fillH);
    const y = mix(4.99 - 4.8 * high, 4.916, detail);
    const zoom = 1 - (mobile ? 0.037 : 0.06) * detail;
    const distance = (span * zoom) / (2 * Math.tan(Math.PI / 18));
    // Dolly through the glazing at Z=3.85. Open the lens as we approach
    // to preserve the architectural framing in narrow portrait viewports.
    const half = Math.min(2.57, 4.569 / cam.aspect) * 0.495;
    const lens = ease(0.871, 0.98, t);
    const tan = mix(Math.tan(Math.PI / 18), half / 2.015, lens);
    cam.fov = (2 * Math.atan(tan) * 180) / Math.PI;
    const startSpan = (distance - room.position.z) * Math.tan(Math.PI / 18);
    const r = room.position.z + Math.exp(mix(Math.log(startSpan), Math.log(half), enter)) / tan;
    cam.position.set(
      Math.sin(yaw) * Math.cos(pitch) * r,
      y + Math.sin(pitch) * r,
      Math.cos(yaw) * Math.cos(pitch) * r
    );
    cam.lookAt(0, y, 0);
    cam.updateProjectionMatrix();
    cam.projectionMatrix.elements[8] = -(mobile ? 0 : 0.321) * (1 - enter);
    cam.projectionMatrix.elements[9] = (mobile ? -0.359 : -0.012) * (1 - enter);
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    cam.updateMatrixWorld();
    build(t);
    if (t > 0.064 && (shadowTime < 0.85 || t < 0.85) && shadowTime !== t) {
      render.shadowMap.needsUpdate = true;
      shadowTime = t;
    }
    room.visible = t > 0.79 && !!photo.image;
    room.material.opacity = ease(0.79, 0.84, t);
    room.scale.setScalar(mix(1, 0.896, ease(0.945, 0.98, t)));
    room.renderOrder = -1;
    draw(w, h, project, t, mobile, dpr);
    back.style.visibility = t > 0.88 ? 'hidden' : 'visible';
    front.style.visibility = t > 0.226 ? 'hidden' : 'visible';
    // Avoid re-rendering the model once only the photograph is in view.
    roomImage.style.visibility = t >= 0.983 ? 'visible' : 'hidden';
    roomImage.style.transform = 'scale(' + mix(1.009, 1.045, ease(0.983, 1, t)) + ')';
    canvas.style.visibility = t >= 0.983 ? 'hidden' : 'visible';
    if (t < 0.983) render.render(scene, cam);
    art.style.setProperty('--shade', ease(0.81, 0.898, t));
  }
  return { frame, resize };
}
