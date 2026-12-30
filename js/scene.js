// Shared 3D setup: soft studio light, shadow, resize, and drawing only when the canvas is on screen.
import * as T from './three.module.min.js';
import {OrbitControls} from './OrbitControls.js';
export {T};
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
export function studio(box, {fov = 28, pos, look = [0, 0, 0], shadow = .3, zoom = false}) {
  const r = new T.WebGLRenderer({antialias: true, alpha: true});
  r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
  const s = new T.Scene(), c = new T.PerspectiveCamera(fov, 1, .1, 5000);
  c.position.set(...pos);
  const room = new T.Scene(); room.background = new T.Color(0x8c8c90);
  for (const [x, y, z, w, h, d, k] of [[0, 9, 0, 9, .2, 9, 9], [-9, 3, 4, .2, 6, 7, 5], [8, 2, 5, .2, 7, 2, 7], [0, 2, -9, 9, 4, .2, 2.5], [0, -8, 0, 16, .2, 16, .35]]) {
    const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({color: new T.Color(k, k, k)})); m.position.set(x, y, z); room.add(m);
  }
  const g = new T.PMREMGenerator(r); s.environment = g.fromScene(room, .03).texture; s.environmentIntensity = .75;
  const sun = new T.DirectionalLight(0xffffff, 2.2); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 5; sun.shadow.bias = -.0006; s.add(sun, sun.target);
  const floor = new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShadowMaterial({opacity: shadow})); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; s.add(floor);
  const o = new OrbitControls(c, r.domElement); o.target.set(...look); o.enablePan = false; o.enableZoom = zoom; o.enableDamping = true; o.maxPolarAngle = 1.5;
  r.domElement.style.touchAction = 'pan-y'; r.domElement.setAttribute('role', 'img');
  let seen = true, frame = () => {}, fit = () => {}, last = 0;
  const size = () => { const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return; r.setSize(w, h, false); c.aspect = w / h; fit(c, w, h); c.updateProjectionMatrix(); };
  const ro = new ResizeObserver(size); ro.observe(box);
  const io = new IntersectionObserver(e => { seen = e[0].isIntersecting; }); io.observe(box);
  r.setAnimationLoop(t => { const dt = Math.min(.05, (t - last) / 1000); last = t; if (!seen) return; frame(dt, t / 1000); o.update(); r.render(s, c); });
  box.prepend(r.domElement);
  return {r, s, c, o, sun, floor, size, onFrame: f => { frame = f; }, onFit: f => { fit = f; size(); }};
}
