// A seven-cylinder radial engine with true crank and piston motion, after my CAD assembly.
import {T, studio, calm} from './scene.js';
const box = document.getElementById('stage');
try {
  const S = studio(box, {pos: [6.4, 3.6, 10.6], look: [0, -.15, .2], shadow: .32});
  const M = (color, metalness, roughness, more = {}) => new T.MeshStandardMaterial({color, metalness, roughness, ...more});
  const blue = M(0x1f6fe0, .35, .32), steel = M(0xd4d9df, .95, .24), gold = M(0xc98f2a, 1, .22), dark = M(0x23262c, .4, .5), red = M(0xd5301f, .1, .45), base = M(0xf3ead8, 0, .55), brass = M(0xe0b04c, 1, .3), glass = M(0xe6f2ff, .1, .08, {transparent: true, opacity: .28, depthWrite: false});
  const add = (p, g, m, x = 0, y = 0, z = 0, shade = true) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = shade; o.receiveShadow = shade; p.add(o); return o; };
  const cyl = (r, h, n = 40, r2 = r) => new T.CylinderGeometry(r2, r, h, n);
  const flatCyl = (r, h, n) => cyl(r, h, n).rotateX(Math.PI / 2);
  const all = new T.Group(); S.s.add(all);
  const N = 7, R = .34, L = 1.32, parts = [];
  // base and stands
  const rr = (w, h, r) => { const s = new T.Shape(), a = w / 2, b = h / 2; s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.quadraticCurveTo(a, -b, a, -b + r); s.lineTo(a, b - r); s.quadraticCurveTo(a, b, a - r, b); s.lineTo(-a + r, b); s.quadraticCurveTo(-a, b, -a, b - r); s.lineTo(-a, -b + r); s.quadraticCurveTo(-a, -b, -a + r, -b); return s; };
  const slab = new T.ExtrudeGeometry(rr(4.6, 4.4, .4), {depth: .3, bevelSize: .06, bevelThickness: .06, bevelSegments: 4}).rotateX(-Math.PI / 2);
  add(all, slab, base, 0, -2.95, 0).userData.name = 'base';
  const st = (k) => { const s = new T.Shape(); s.moveTo(-.78 * k, 0); s.lineTo(.78 * k, 0); s.lineTo(.62 * k, 1.1); s.quadraticCurveTo(.55 * k, 1.9, .36 * k, 2.55); s.quadraticCurveTo(0, 3.05, -.36 * k, 2.55); s.quadraticCurveTo(-.55 * k, 1.9, -.62 * k, 1.1); s.closePath(); return s; };
  const stands = [1.62, -1.62].map(z => {
    const g = new T.Group(); g.position.set(0, -2.6, z); g.userData = {z, go: Math.sign(z) * 1.5, name: 'stand'}; all.add(g); parts.push(g);
    add(g, new T.ExtrudeGeometry(st(1), {depth: .3, bevelSize: .03, bevelThickness: .03}), dark, 0, 0, -.15);
    const i = new T.Shape(); i.moveTo(-.5, .25); i.lineTo(.5, .25); i.lineTo(.33, 1.55); i.lineTo(-.33, 1.55); i.closePath();
    add(g, new T.ExtrudeGeometry(i, {depth: .05, bevelEnabled: false}), red, 0, 0, z > 0 ? .17 : -.22);
    add(g, flatCyl(.24, .12, 40), steel, 0, 2.6, z > 0 ? .24 : -.24); return g;
  });
  // things that turn
  const turn = new T.Group(); all.add(turn);
  add(turn, flatCyl(.11, 4, 32), steel).userData.name = 'shaft';
  const wheel = (z, m, go) => {
    const g = new T.Group(); g.position.z = z; g.userData = {z, go, name: 'wheel'}; turn.add(g); parts.push(g);
    const pts = [[1.27, -.2], [1.52, -.2], [1.56, -.16], [1.56, .16], [1.52, .2], [1.27, .2], [1.24, .14], [1.24, -.14], [1.27, -.2]].map(p => new T.Vector2(...p));
    add(g, new T.LatheGeometry(pts, 96).rotateX(Math.PI / 2), m); add(g, flatCyl(.3, .34, 48), m);
    for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, s = add(g, cyl(.085, 1.02, 14, .055), m, Math.cos(a) * .78, Math.sin(a) * .78, 0); s.rotation.z = a - Math.PI / 2; s.scale.z = .8; }
    return g;
  };
  wheel(1.05, gold, 1); wheel(-1.1, dark, -1);
  const web = new T.Group(); web.userData.name = 'crank'; turn.add(web); for (const z of [.24, -.24]) { add(web, new T.BoxGeometry(.24, .62, .1), steel, 0, .14, z); add(web, flatCyl(.3, .1, 40), steel, 0, -.12, z); }
  add(web, flatCyl(.1, .5, 28), brass, 0, R, 0);
  const hub = add(all, flatCyl(.27, .22, 48), brass); hub.userData.name = 'hub';
  // housing
  add(all, new T.TorusGeometry(.74, .1, 20, 90), dark).userData.name = 'ring';
  const finG = new T.BoxGeometry(.86, .022, .86), sleeve = cyl(.31, 1.16, 48), headG = new T.BoxGeometry(1, .13, 1), stud = cyl(.045, 1.36, 14), nut = cyl(.085, .1, 6), cap = new T.SphereGeometry(.075, 16, 10);
  const units = [...Array(N)].map((_, i) => {
    const a = i / N * 2 * Math.PI + Math.PI / 2 + .12, g = new T.Group(); g.rotation.z = a - Math.PI / 2; all.add(g);
    const shell = new T.Group(); shell.userData.name = 'cylinder'; g.add(shell);
    const fins = new T.InstancedMesh(finG, glass, 14), m4 = new T.Matrix4(); for (let k = 0; k < 14; k++) fins.setMatrixAt(k, m4.makeTranslation(0, 1.02 + k * .078, 0)); shell.add(fins);
    add(shell, sleeve, glass, 0, 1.5, 0, false); add(shell, headG, blue, 0, 2.15, 0).userData.name = 'head'; add(shell, new T.BoxGeometry(.8, .1, .8), dark, 0, .87, 0);
    for (const x of [-.38, .38]) for (const z of [-.38, .38]) { add(shell, stud, steel, x, 1.52, z); add(shell, nut, steel, x, 2.26, z); add(shell, cap, steel, x, 2.32, z); }
    const piston = new T.Group(); piston.userData.name = 'piston'; g.add(piston); add(piston, cyl(.285, .4, 40), steel); for (const y of [.12, .05]) add(piston, new T.TorusGeometry(.287, .012, 8, 40).rotateX(Math.PI / 2), dark, 0, y, 0);
    const rod = new T.Group(); rod.userData.name = 'rod'; all.add(rod); add(rod, new T.BoxGeometry(.1, L - .1, .08), red, 0, L / 2, 0); add(rod, flatCyl(.09, .13, 20), brass, 0, L, 0);
    return {a, g, shell, piston, rod};
  });
  let th = .4, w = .3, e = 0, want = 0;
  const pose = () => {
    turn.rotation.z = th - Math.PI / 2;
    const px = R * Math.cos(th), py = R * Math.sin(th); hub.position.set(px, py, 0);
    for (const u of units) {
      const d = th - u.a, y = R * Math.cos(d) + Math.sqrt(L * L - (R * Math.sin(d)) ** 2);
      u.piston.position.y = y + e * .5; u.shell.position.y = e * 1.15;
      const qx = Math.cos(u.a) * (y + e * .5), qy = Math.sin(u.a) * (y + e * .5), ox = Math.cos(u.a) * e * .5, oy = Math.sin(u.a) * e * .5;
      u.rod.position.set(px + ox, py + oy, 0); u.rod.rotation.z = Math.atan2(qy - py - oy, qx - px - ox) - Math.PI / 2;
    }
    for (const p of parts) p.position.z = p.userData.z + p.userData.go * e * 1.25;
  };
  S.floor.scale.set(40, 40, 1); S.floor.position.y = -3.02;
  S.sun.position.set(-5, 9, 7); Object.assign(S.sun.shadow.camera, {left: -11, right: 11, top: 11, bottom: -11, far: 45}); S.sun.shadow.camera.updateProjectionMatrix();
  S.o.minPolarAngle = .7; all.position.y = .15;
  S.onFit((c, W, H) => { const k = Math.max(1, 1.0 / (W / H)); c.fov = 2 * Math.atan(Math.tan(17.6 * Math.PI / 180) * k) * 180 / Math.PI; c.setViewOffset(W, H, 0, H * .105, W, H); });
  const apart = document.getElementById('apart'), speed = document.getElementById('speed');
  if (calm) speed.value = 0;
  S.onFrame(dt => { want = apart.value / 100; e += (want - e) * Math.min(1, dt * 7); th -= speed.value / 100 * 9 * dt; all.scale.setScalar(1 - e * .3); pose(); });
  // tap a part: say its name and make it glow
  const about = {base: 'Base. It keeps everything steady.', stand: 'Stand. It holds the main shaft.', shaft: 'Main shaft. It carries the turning force out.', wheel: 'Flywheel. Its weight keeps the engine turning smoothly.', crank: 'Crank. It turns push and pull into rotation.', hub: 'Rod hub. All seven rods meet here.', ring: 'Housing ring. The cylinders sit around it.', cylinder: 'Cylinder with cooling fins. The fins let heat out.', head: 'Cylinder head. It closes the top and takes the pressure.', piston: 'Piston. Gas pushes it down, and it pushes the rod.', rod: 'Connecting rod. It joins the piston to the crank.'};
  const ray = new T.Raycaster(), el = S.r.domElement, out = document.getElementById('part'); let down = null, lit = [];
  el.addEventListener('pointerdown', v => { down = [v.clientX, v.clientY]; });
  el.addEventListener('pointerup', v => {
    if (!down || Math.hypot(v.clientX - down[0], v.clientY - down[1]) > 6) return;
    const b = el.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((v.clientX - b.left) / b.width * 2 - 1, 1 - (v.clientY - b.top) / b.height * 2), S.c);
    const named = ray.intersectObject(all, true).map(h => { let o = h.object; while (o && !o.userData.name) o = o.parent; return o; }).filter(Boolean);
    const o = named[0]?.userData.name === 'cylinder' && named.find(n => n.userData.name === 'piston') || named[0];      // look through the clear cylinder
    for (const [m, was] of lit) m.material = was;
    lit = []; if (!o) return;
    o.traverse(m => { if (m.isMesh) { lit.push([m, m.material]); m.material = m.material.clone(); m.material.emissive.set(0xff5a1f); m.material.emissiveIntensity = .55; } });
    out.textContent = about[o.userData.name];
  });
  S.r.domElement.setAttribute('aria-label', 'Moving 3D model of a seven-cylinder radial engine');
  box.querySelector('.flat').remove(); box.querySelector('.knobs').hidden = false;
} catch (err) { console.warn('3D is not available, showing the picture', err); box.querySelector('canvas')?.remove(); }
