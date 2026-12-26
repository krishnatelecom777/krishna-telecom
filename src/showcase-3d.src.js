/* Krishna Telecom 3D showcase. Bundled with three.js (MIT) into showcase-3d.js */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const root = document.getElementById('kt3d');
const stage = root.querySelector('.kt3d-stage');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
const canvas = renderer.domElement;
canvas.tabIndex = 0;
canvas.setAttribute('role', 'img');
stage.appendChild(canvas);

const scene = new THREE.Scene();
const pm = new THREE.PMREMGenerator(renderer);
scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.6;
const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 200);
const key = new THREE.DirectionalLight(0xffffff, 2.2);
key.position.set(-8, 16, 14); key.castShadow = true;
key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.04;
Object.assign(key.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 1, far: 50 });
scene.add(key);
const rim = new THREE.DirectionalLight(0x7db8ff, 1.6); rim.position.set(10, 6, -8); scene.add(rim);

/* ---- helpers ---- */
const mat = (color, metalness, roughness, extra) => new THREE.MeshStandardMaterial({ color, metalness, roughness, ...extra });
const steel = mat(0xb9c0c7, 0.75, 0.36), dark = mat(0x1b2129, 0.4, 0.35), rubber = mat(0x30363d, 0, 0.8),
  chrome = mat(0xe8edf2, 1, 0.14), white = mat(0xeef3f7, 0, 0.5), side = mat(0x8f98a1, 0.6, 0.45);
const glass = new THREE.MeshPhysicalMaterial({ color: 0x9db8cc, metalness: 0, roughness: 0.04, transparent: true, opacity: 0.28, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false });
function add(parent, geo, m, x = 0, y = 0, z = 0) {
  const o = new THREE.Mesh(geo, m); o.position.set(x, y, z);
  o.castShadow = !m.transparent; o.receiveShadow = true; parent.add(o); return o;
}
const box = (w, h, d, r = 0.06) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01));
const cyl = (r, h, s = 48) => new THREE.CylinderGeometry(r, r, h, s).rotateX(Math.PI / 2);
function tex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function shell(g, W, H, D, t, m) { // open-fronted cabinet
  add(g, box(t, H, D), m, -W / 2 + t / 2); add(g, box(t, H, D), m, W / 2 - t / 2);
  add(g, box(W, t, D), m, 0, H / 2 - t / 2); add(g, box(W, t, D), m, 0, -H / 2 + t / 2);
  add(g, box(W - 0.1, H - 0.1, t), m, 0, 0, -D / 2 + t / 2);
}

/* ---- washing machine ---- */
function washer() {
  const g = new THREE.Group(), W = 6, H = 8.5, D = 5.4, F = D / 2, R = 1.95, cy = -0.55;
  shell(g, W, H, D, 0.18, side);
  add(g, box(W + 0.06, 0.28, D + 0.25, 0.1), steel, 0, H / 2 + 0.05, 0.08);
  const s = new THREE.Shape(), a = W / 2 - 0.08, b = H / 2 - 0.08, q = 0.2;
  s.moveTo(-a + q, -b); s.lineTo(a - q, -b); s.quadraticCurveTo(a, -b, a, -b + q); s.lineTo(a, b - q); s.quadraticCurveTo(a, b, a - q, b);
  s.lineTo(-a + q, b); s.quadraticCurveTo(-a, b, -a, b - q); s.lineTo(-a, -b + q); s.quadraticCurveTo(-a, -b, -a + q, -b);
  s.holes.push(new THREE.Path().absarc(0, cy, R, 0, Math.PI * 2, true));
  add(g, new THREE.ExtrudeGeometry(s, { depth: 0.16, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 4, curveSegments: 64 }), steel, 0, 0, F - 0.12);
  // control panel
  add(g, box(5.55, 1.25, 0.12, 0.08), dark, 0, 3.4, F + 0.14);
  add(g, box(1.45, 0.95, 0.12, 0.08), steel, -1.95, 3.4, F + 0.2);
  add(g, box(0.8, 0.1, 0.06), dark, -1.95, 3.1, F + 0.27);
  const lcd = tex(512, 200, (c, w, h) => {
    c.fillStyle = '#071019'; c.fillRect(0, 0, w, h); c.fillStyle = '#bfe6ff'; c.font = '700 108px Arial'; c.fillText('0:45', 24, 122);
    c.font = '30px Arial'; c.fillStyle = '#7fb0cf'; c.fillText('COTTON   40\u00b0C   1400', 26, 174);
  });
  const lm = new THREE.MeshBasicMaterial({ map: lcd, toneMapped: false });
  add(g, new THREE.PlaneGeometry(1.75, 0.68), lm, 1.55, 3.42, F + 0.206).castShadow = false;
  const knob = new THREE.Group(); knob.position.set(-0.25, 3.4, F + 0.2); g.add(knob);
  add(knob, cyl(0.46, 0.1), chrome, 0, 0, 0.05); add(knob, cyl(0.37, 0.36), steel, 0, 0, 0.18); add(knob, box(0.05, 0.22, 0.03), dark, 0, 0.2, 0.36);
  add(g, box(1.1, 0.7, 0.04), side, 2.1, -3.55, F + 0.13);
  // drum
  const holes = tex(1024, 256, (c, w, h) => {
    c.fillStyle = '#c3cbd2'; c.fillRect(0, 0, w, h); c.fillStyle = '#39424b';
    for (let y = 0; y < 8; y++) for (let x = 0; x < 48; x++) { c.beginPath(); c.arc((x + (y % 2) / 2) * w / 48 + 5, y * 32 + 16, 4, 0, 7); c.fill(); }
  });
  const drum = new THREE.Group(); drum.position.set(0, cy, 0); g.add(drum);
  const dm = mat(0xffffff, 0.7, 0.35, { map: holes, side: THREE.BackSide });
  add(drum, new THREE.CylinderGeometry(2.3, 2.3, 4.2, 64, 1, true).rotateX(Math.PI / 2), dm, 0, 0, 0.35).castShadow = false;
  add(drum, new THREE.CircleGeometry(2.3, 64), mat(0xaab3bb, 0.8, 0.35), 0, 0, -1.7);
  for (let i = 0; i < 3; i++) {
    const p = new THREE.Group(); p.rotation.z = i * Math.PI * 2 / 3; drum.add(p);
    add(p, box(0.4, 0.55, 3.6, 0.18), chrome, 0, 2.05, 0.2); add(p, box(0.2, 1.9, 0.12), chrome, 0, 0.95, -1.62);
  }
  const cloth = [[0x2f6fb5, -0.7, -1.5, 0.5], [0xc2344a, 0.65, -1.55, 0.9], [0xf2d27a, 0, -1.3, -0.2], [0xf5f7fa, 0.1, -1.65, 1.3]];
  for (const [c, x, y, z] of cloth) {
    const geo = new THREE.SphereGeometry(0.72, 40, 28), p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const k = 1 + 0.16 * Math.sin(p.getX(i) * 7 + x * 9) * Math.cos(p.getY(i) * 6 + p.getZ(i) * 5); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * 0.7, p.getZ(i) * k); }
    geo.computeVertexNormals(); add(drum, geo, mat(c, 0, 0.95), x, y, z);
  }
  add(g, new THREE.TorusGeometry(R + 0.02, 0.17, 20, 72), rubber, 0, cy, F + 0.02);
  const lamp = new THREE.PointLight(0xdff1ff, 14, 7); lamp.position.set(0, cy + 1.2, 1.4); g.add(lamp);
  // door, hinged on the left
  const door = new THREE.Group(); door.position.set(-R - 0.35, cy, F + 0.2); g.add(door);
  const X = R + 0.35;
  add(door, new THREE.TorusGeometry(R + 0.06, 0.3, 24, 96).scale(1, 1, 0.75), chrome, X, 0, 0.16);
  add(door, new THREE.TorusGeometry(R - 0.32, 0.17, 20, 96), dark, X, 0, 0.18);
  add(door, new THREE.SphereGeometry(2.3, 48, 24, 0, Math.PI * 2, 0, 0.83).rotateX(-Math.PI / 2).scale(1, 1, 0.75), glass, X, 0, 1.15);
  add(door, new THREE.CircleGeometry(R - 0.3, 64), glass, X, 0, 0.26);
  add(door, box(0.24, 0.95, 0.24, 0.1), dark, X + R + 0.08, 0, 0.36);
  add(door, box(0.3, 1, 0.24), side, 0, 0, 0.02);
  for (const x of [-2.4, 2.4]) for (const z of [-2, 2]) add(g, new THREE.CylinderGeometry(0.25, 0.3, 0.25, 24), rubber, x, -H / 2 - 0.1, z);
  return { g, h: H + 0.4, fit: 11.4, wide: 13.4, shift: 1.7, yaw: -0.5, update(o, t, dt) { door.rotation.y = -o * 1.95; drum.rotation.z -= dt * 1.5 * (1 - o); knob.rotation.z = -0.6 + o; } };
}

/* ---- refrigerator ---- */
function fridge() {
  const g = new THREE.Group(), W = 6, H = 14.4, D = 5.4, F = D / 2, split = 3.3;
  shell(g, W, H, D, 0.28, side);
  add(g, box(W - 0.6, H - 0.6, 0.1), white, 0, 0, -D / 2 + 0.36);
  for (const x of [-1, 1]) add(g, box(0.1, H - 0.6, D - 0.5), white, x * (W / 2 - 0.34), 0, 0.05);
  add(g, box(W - 0.5, 0.4, D - 0.3), white, 0, split, 0); add(g, box(W - 0.6, 0.1, D - 0.5), white, 0, H / 2 - 0.34, 0); add(g, box(W - 0.6, 0.1, D - 0.5), white, 0, -H / 2 + 0.34, 0);
  const sg = glass.clone(); sg.opacity = 0.42;
  for (const y of [5.1, 0.9, -1.6, -4.0]) { add(g, box(W - 0.8, 0.09, D - 1.2, 0.03), sg, 0, y, -0.1); add(g, box(W - 0.8, 0.13, 0.1), chrome, 0, y, F - 0.75); }
  const crisp = sg.clone(); crisp.opacity = 0.35;
  for (const x of [-1.3, 1.3]) { add(g, box(2.45, 2.1, D - 1.4, 0.12), crisp, x, -5.45, -0.1); add(g, box(1.1, 0.14, 0.14), chrome, x, -4.75, F - 0.75); }
  // food
  const ball = (r, c, x, y, z) => add(g, new THREE.SphereGeometry(r, 24, 16), mat(c, 0, 0.45), x, y, z);
  [[-1.9, 0xd8382f], [-1.2, 0xe05a2c], [-0.6, 0xc92d2d]].forEach(([x, c]) => ball(0.36, c, x, -5.9, 0.9));
  [[0.7, 0x4f9a3c], [1.4, 0x6fae3f], [2.0, 0x3f8a3a]].forEach(([x, c]) => ball(0.42, c, x, -5.85, 0.9));
  ball(0.45, 0xf09a2a, -1.6, -3.5, 0.4); ball(0.45, 0xf3a83a, -0.65, -3.5, 0.6); ball(0.45, 0xf09a2a, -1.1, -3.5, -0.3);
  const bottle = (x, y, z, c, h = 1.5) => { add(g, new THREE.CylinderGeometry(0.32, 0.32, h, 28), mat(c, 0, 0.25), x, y + h / 2, z); add(g, new THREE.CylinderGeometry(0.13, 0.3, 0.35, 28), mat(c, 0, 0.25), x, y + h + 0.17, z); add(g, new THREE.CylinderGeometry(0.16, 0.16, 0.18, 24), white, x, y + h + 0.42, z); };
  bottle(1.7, 0.95, 0.4, 0x2f7d4f); bottle(0.9, 0.95, 0.2, 0xd97b1f, 1.3); bottle(-1.8, 0.95, 0.3, 0xf4f7fa, 1.2);
  add(g, box(1.7, 0.8, 1.6, 0.12), mat(0x3f86c4, 0, 0.4), 1.4, -3.52, 0.3); add(g, box(1.9, 0.55, 1.7, 0.12), mat(0xd6455a, 0, 0.4), -1.3, -1.26, 0.2); add(g, box(1.4, 0.75, 1.5, 0.12), mat(0xf0c95a, 0, 0.4), 1.3, -1.16, 0.2);
  add(g, box(1.6, 0.5, 1.6, 0.1), mat(0x7cc0e8, 0, 0.4), -1.2, 5.42, 0.2); add(g, box(1.5, 0.9, 1.6, 0.1), mat(0xe8eef3, 0, 0.4), 1.2, 3.98, 0.2);
  const l1 = new THREE.PointLight(0xf1f8ff, 0, 12), l2 = l1.clone(); l1.position.set(0, 2.2, 1.6); l2.position.set(0, 6.2, 1.6); g.add(l1, l2);
  // doors, hinged on the right
  function door(h, y, low) {
    const d = new THREE.Group(); d.position.set(W / 2, y, F + 0.06); g.add(d);
    add(d, box(W, h, 0.55, 0.16), steel, -W / 2, 0, 0.3);
    add(d, box(W - 0.7, h - 0.7, 0.18), white, -W / 2, 0, -0.02);
    for (let yy = -h / 2 + 0.9; yy < h / 2 - 0.8; yy += 2.3) { add(d, box(W - 1.1, 0.65, 0.08), sg, -W / 2, yy, -0.75); add(d, box(W - 1.1, 0.08, 0.72), white, -W / 2, yy - 0.3, -0.42); }
    add(d, box(W - 0.35, 0.2, 0.16, 0.06), dark, -W / 2, low ? h / 2 - 0.12 : -h / 2 + 0.12, 0.53);
    return d;
  }
  const top = door(3.75, 5.3, false), bot = door(10.4, -1.95, true);
  add(top, box(0.75, 1.0, 0.05), dark, -W / 2, 0.15, 0.58);
  const ice = new THREE.MeshBasicMaterial({ toneMapped: false, map: tex(192, 256, (c, w, h) => { c.fillStyle = '#0b141d'; c.fillRect(0, 0, w, h); c.fillStyle = '#c9ecff'; c.textAlign = 'center'; c.font = '700 74px Arial'; c.fillText('3\u00b0', 104, 104); c.font = '700 54px Arial'; c.fillText('-18\u00b0', 98, 196); }) });
  add(top, new THREE.PlaneGeometry(0.62, 0.86), ice, -W / 2, 0.15, 0.612).castShadow = false;
  for (const x of [-2.4, 2.4]) add(g, new THREE.CylinderGeometry(0.25, 0.3, 0.25, 24), rubber, x, -H / 2 - 0.1, 2);
  return { g, h: H + 0.3, fit: 18.4, wide: 14.5, shift: -2, yaw: 0.5, update(o) { bot.rotation.y = Math.min(1, o * 1.25) * 1.95; top.rotation.y = Math.max(0, o * 1.25 - 0.25) * 1.95; l1.intensity = 38 * o; l2.intensity = 18 * o; } };
}

/* ---- television ---- */
function tv() {
  const g = new THREE.Group(), W = 15, H = 8.6;
  add(g, box(W, H, 0.22, 0.1), dark, 0, 0, 0); add(g, box(W * 0.62, H * 0.55, 0.6, 0.2), rubber, 0, -1.1, -0.35);
  add(g, box(W, 0.12, 0.26), chrome, 0, -H / 2 + 0.02, 0.01);
  const u = { t: { value: 0 }, on: { value: 1 } };
  const sm = new THREE.ShaderMaterial({ uniforms: u, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 v;uniform float t,on;
    void main(){ vec3 c=mix(vec3(.02,.05,.17),vec3(.05,.25,.5),v.y);
      for(int i=0;i<7;i++){ float f=float(i); float y=.16+f*.115+.1*sin(v.x*(2.4+f*.35)+t*(.35+f*.05)+f*1.3)+.035*sin(v.x*7.-t*.5+f);
        float d=y-v.y; vec3 k=.5+.5*cos(6.283*(f*.105+v.x*.22+vec3(.02,.36,.62))); 
        c=mix(c,k*(.55+.55*smoothstep(.22,0.,d)),smoothstep(0.,.004,d)*.62); c+=k*.5*exp(-abs(d)*110.); }
      float b=step(abs(v.y-.5),.5*clamp(on*2.2-.6,0.004,1.))*step(abs(v.x-.5),.5*clamp(on*4.,0.,1.));
      c=mix(vec3(.012,.016,.022),c+(1.-on)*.8,b*step(.01,on));
      gl_FragColor=vec4(pow(c,vec3(.85)),1.); }` });
  add(g, new THREE.PlaneGeometry(W - 0.24, H - 0.3), sm, 0, 0.05, 0.118).castShadow = false;
  const gl = new THREE.MeshPhysicalMaterial({ color: 0x000000, transparent: true, opacity: 0.08, roughness: 0.08, clearcoat: 1, depthWrite: false });
  add(g, new THREE.PlaneGeometry(W - 0.24, H - 0.3), gl, 0, 0.05, 0.125).castShadow = false;
  for (const s of [-1, 1]) for (const z of [-1, 1]) { const l = add(g, box(0.2, 1.5, 0.2, 0.08), dark, s * 5.3, -H / 2 - 0.55, z * 0.55); l.rotation.x = -z * 0.75; }
  return { g, h: H + 2.2, fit: 12, wide: 16.6, yaw: -0.42, update(o, t) { u.t.value = t; u.on.value = o; } };
}

/* ---- scene state ---- */
const make = { washer, fridge, tv }, built = {};
const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: 0.38 }));
floor.receiveShadow = true; scene.add(floor);
const pivot = new THREE.Group(); scene.add(pivot);
const tabs = [...root.querySelectorAll('[data-kt3d]')], action = root.querySelector('.kt3d-action'), link = root.querySelector('.kt3d-link'),
  title = root.querySelector('.kt3d-name'), text = root.querySelector('.kt3d-text');
const info = {
  washer: ['Front load washing machine', 'Open the door and look inside the drum before you come to the store.', ['Open the door', 'Close the door'], 'Washing Machines', 'See washing machines'],
  fridge: ['Double door refrigerator', 'Swing both doors open to see how shelves, drawers and freezer space are laid out.', ['Open the doors', 'Close the doors'], 'Refrigerators', 'See refrigerators'],
  tv: ['LED television', 'Turn it sideways to see how slim it sits on a table or against a wall.', ['Switch it on', 'Switch it off'], 'LED TVs', 'See LED TVs'],
};
let cur, name, open = 0, target = 0, drag = 0, vel = 0, spin = 0, tilt = 0, demo, seen = false;
function label() { action.textContent = info[name][2][target ? 1 : 0]; }
function select(n) {
  if (n === name) return;
  name = n; if (cur) pivot.remove(cur.g);
  cur = built[n] || (built[n] = make[n]());
  pivot.add(cur.g); floor.position.y = -cur.h / 2 - 0.05;
  tabs.forEach(b => b.setAttribute('aria-pressed', b.dataset.kt3d === n));
  const i = info[n]; title.textContent = i[0]; text.textContent = i[1]; link.href = 'category.html?category=' + encodeURIComponent(i[3]); link.firstChild.textContent = i[4] + ' ';
  canvas.setAttribute('aria-label', '3D model: ' + i[0] + '. Use the left and right arrow keys to turn it.');
  drag = vel = tilt = 0; spin = calm ? 0 : -1.1; open = target = 0; label(); fit(); if (seen) autoplay(); draw(0);
}
function autoplay() { clearTimeout(demo); demo = setTimeout(() => { target = 1; label(); wake(); }, calm ? 0 : 1300); if (calm && name !== 'tv') clearTimeout(demo); }
function fit() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !cur) return;
  renderer.setSize(w, h, false); camera.aspect = w / h;
  const k = Math.tan(THREE.MathUtils.degToRad(14)), need = Math.max(cur.fit / 2 / k, (cur.wide || cur.fit * 0.86) / 2 / k / camera.aspect);
  camera.position.set(0, need * 0.16, need + 2.5); camera.lookAt(0, -0.1, 0); camera.updateProjectionMatrix();
}
function scrolled() { const r = stage.getBoundingClientRect(); return THREE.MathUtils.clamp((r.top + r.height / 2) / innerHeight, -0.2, 1.2) - 0.5; }
let scrollYaw = 0, time = 0, last = 0, visible = false, raf = 0;
function draw(dt) {
  time += calm ? 0 : dt;
  const e = 1 - Math.exp(-dt * 4);
  open += (target - open) * (calm ? 1 : e * 0.8); spin += (0 - spin) * e * 0.7;
  if (!held) { drag += vel * dt; vel *= Math.exp(-dt * 3); tilt += (0 - tilt) * e; }
  if (home) drag += (Math.round(drag / Math.PI / 2) * Math.PI * 2 - drag) * (calm ? 1 : e); // face the visitor
  if (!calm) scrollYaw += (scrolled() * 1.5 - scrollYaw) * Math.min(1, e * 2);
  pivot.rotation.set(tilt, cur.yaw + scrollYaw + drag + spin, 0);
  pivot.position.x = (cur.shift || 0) * open;
  cur.update(open, time, calm ? 0 : dt);
  renderer.render(scene, camera);
}
function loop(now) { raf = 0; if (!visible || document.hidden) return; const dt = Math.min(0.2, (now - last) / 1000); last = now; draw(dt); pace(dt); raf = requestAnimationFrame(loop); }
let slow = 0; // drop resolution on phones that cannot keep up
function pace(dt) { slow = dt > 0.034 ? slow + 1 : Math.max(0, slow - 1); if (slow > 25 && renderer.getPixelRatio() > 1) { slow = 0; renderer.setPixelRatio(Math.max(1, renderer.getPixelRatio() - 0.5)); fit(); } }
function wake() { if (!raf && visible) { last = performance.now(); raf = requestAnimationFrame(loop); } }

/* ---- input ---- */
let held = false, home = false, px = 0, py = 0, pt = 0;
canvas.addEventListener('pointerdown', e => { held = true; home = false; px = e.clientX; py = e.clientY; pt = e.timeStamp; vel = 0; canvas.setPointerCapture(e.pointerId); root.classList.add('is-touched'); });
canvas.addEventListener('pointermove', e => {
  if (!held) return; const d = (e.clientX - px) * 0.009, ms = Math.max(8, e.timeStamp - pt);
  drag += d; vel = calm ? 0 : THREE.MathUtils.clamp(d / ms * 1000, -6, 6);
  if (e.pointerType === 'mouse') tilt = THREE.MathUtils.clamp(tilt + (e.clientY - py) * 0.004, -0.15, 0.4);
  px = e.clientX; py = e.clientY; pt = e.timeStamp;
});
const drop = e => { if (e.timeStamp - pt > 80) vel = 0; held = false; };
canvas.addEventListener('pointerup', drop); canvas.addEventListener('pointercancel', drop);
canvas.addEventListener('keydown', e => { const k = { ArrowLeft: -0.25, ArrowRight: 0.25 }[e.key]; if (k) { e.preventDefault(); home = false; drag += k; root.classList.add('is-touched'); } });
tabs.forEach(b => b.addEventListener('click', () => { select(b.dataset.kt3d); wake(); }));
action.addEventListener('click', () => { clearTimeout(demo); target = target ? 0 : 1; home = true; vel = 0; label(); wake(); });
document.addEventListener('visibilitychange', wake);
new ResizeObserver(() => { fit(); if (cur) draw(0); }).observe(stage);
new IntersectionObserver(([e]) => {
  visible = e.isIntersecting; wake();
  if (!seen && e.intersectionRatio > 0.5) { seen = true; spin = calm ? 0 : -1.1; autoplay(); }
}, { threshold: [0, 0.55] }).observe(stage);

select('washer');
root.classList.add('is-ready');
