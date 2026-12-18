import * as T from '../sitenou/vendor/three.js?v=30a';
import { completion } from './completion.js?v=office3';
import { architecture, ease } from '../sitenou/building.js?v=30a';
import { createPlan } from '../sitenou/plan.js?v=30a';
import { drafting } from '../sitenou/drawing.js?v=30a';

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
  sun.position.set(-14, 23, 11);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(innerWidth < 700 ? 1024 : 2048);
  Object.assign(sun.shadow.camera, { left: -17, right: 17, bottom: -17, top: 17, near: 0.1, far: 60 });
  sun.shadow.normalBias = 0.012;
  sun.shadow.bias = -0.00019;
  sun.shadow.radius = 2.1;
  const rim = new T.DirectionalLight(0xd0ddff, 0.81);
  rim.position.set(6, 5, -8);
  scene.add(sun, rim, new T.HemisphereLight(0xfff7ed, 0x99877a, 1.36));
  const plan = createPlan(scene, T),
    build = architecture(scene),
    finish = completion(scene),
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
    camera.fov=29;
    const original = t; t=Math.min(.30,t);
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
    const target=new T.Vector3(0,aim,0);
    if(original>.30){
      const q=ease(.30,.47,original), rotate=ease(.48,.68,original);
      const height=3.5+6.8*q;
      const newYaw=(38-30*rotate)*Math.PI/180, newAngle=(24-10*rotate)*Math.PI/180;
      const frameWidth=16.2*Math.cos(newYaw)+10.5*Math.sin(newYaw);
      const frameHeight=height*Math.cos(newAngle)+(10.5*Math.cos(newYaw)+16.2*Math.sin(newYaw))*Math.sin(newAngle);
      const d=Math.max(frameWidth/((portrait?.87:.61)*camera.aspect),frameHeight/(portrait?.39:.69))/(2*Math.tan(camera.fov*Math.PI/360));
      const focus=height*.47;
      const outer=new T.Vector3(d*Math.cos(newAngle)*Math.sin(newYaw),focus+d*Math.sin(newAngle),d*Math.cos(newAngle)*Math.cos(newYaw));
      camera.position.lerp(outer,q);target.lerp(new T.Vector3(0,focus,0),q);
      const approach=ease(.69,.875,original), enter=ease(.855,.982,original), sweep=ease(.94,1,original);
      camera.position.lerp(new T.Vector3(5.6,8.63,8.5),approach);
      target.lerp(new T.Vector3(4.2,8.33,-.4),approach);
      camera.position.lerp(new T.Vector3(5.8,8.62,4.55),enter);
      target.lerp(new T.Vector3(-1.9,8.25,-2.65),enter);
      camera.position.lerp(new T.Vector3(4.85,8.64,3.75),sweep*.55);target.lerp(new T.Vector3(-3.7,8.25,-1.5),sweep*.45);
      camera.fov=29+27*approach+15*enter;
    }else camera.fov=29;
    camera.lookAt(target);
    camera.updateProjectionMatrix();
    camera.projectionMatrix.elements[8] = portrait ? 0 : -0.33*(1-ease(.78,.96,original));
    camera.projectionMatrix.elements[9] = portrait ? -0.375*(1-.45*ease(.80,.97,original)) : -0.06;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    camera.updateMatrixWorld();
    plan(original);
    build(t);
    finish(original);
    if(original<.48) drawing(w,h,project,t,portrait,dpr); else back.getContext("2d").clearRect(0,0,back.width,back.height);
    renderer.render(scene, camera);
  }
  return { resize, frame };
}
