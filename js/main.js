import * as THREE from 'three';
import { buildSeats, CATS } from './data.js';
import { buildStadium, seatGeometry } from './stadium.js';

const canvas = document.getElementById('scene');
const hoverCard = document.getElementById('hoverCard');
const toastEl = document.getElementById('toast');
const cartEl = document.getElementById('cart');
const cartBody = document.getElementById('cartBody');
const cartCount = document.getElementById('cartCount');
const cartTotal = document.getElementById('cartTotal');
const checkoutBtn = document.getElementById('checkout');

const MAX_SEATS = 8;

/* ------------------------------------------------------------------ */
/* renderer / scene                                                    */
/* ------------------------------------------------------------------ */

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
renderer.setSize(window.innerWidth, window.innerHeight, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.22;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x070809);
scene.fog = new THREE.FogExp2(0x070809, 0.0016);

const camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.5, 1500);

/* sky dome: very subtle vertical gradient so the bowl sits in a night sky */
{
  const geo = new THREE.SphereGeometry(950, 32, 16);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      top: { value: new THREE.Color(0x040506) },
      bottom: { value: new THREE.Color(0x101413) },
    },
    vertexShader: `varying float h; void main(){ vec4 wp = modelMatrix * vec4(position,1.0); h = normalize(wp.xyz).y; gl_Position = projectionMatrix * viewMatrix * wp; }`,
    fragmentShader: `uniform vec3 top; uniform vec3 bottom; varying float h; void main(){ float f = smoothstep(-0.25, 0.55, h); gl_FragColor = vec4(mix(bottom, top, f), 1.0); }`,
  });
  scene.add(new THREE.Mesh(geo, mat));
}

/* lighting: one soft sky fill + one key from the floodlight side */
scene.add(new THREE.AmbientLight(0x3a444b, 0.6));
scene.add(new THREE.HemisphereLight(0x9db3bf, 0x363b42, 3.5));

const key = new THREE.DirectionalLight(0xfff1d8, 1.8);
key.position.set(-140, 240, 110);
scene.add(key);

const rim = new THREE.DirectionalLight(0x9fc0d4, 1.35);
rim.position.set(50, 190, 175);
scene.add(rim);

buildStadium(scene);

/* ------------------------------------------------------------------ */
/* seats                                                               */
/* ------------------------------------------------------------------ */

const { seats, blocksInfo } = buildSeats();
const geo = seatGeometry();
const seatMat = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0 });

const seatBatches = blocksInfo.map(b => {
  const mesh=new THREE.InstancedMesh(geo,seatMat,b.seats.length);
  mesh.instanceMatrix.setUsage(THREE.StaticDrawUsage);
  mesh.userData.seats=b.seats;
  scene.add(mesh);
  return mesh;
});

const m4 = new THREE.Matrix4();
const quat = new THREE.Quaternion();
const pos = new THREE.Vector3();
const one = new THREE.Vector3(1, 1, 1);
const axisY = new THREE.Vector3(0, 1, 0);
const color = new THREE.Color();

let showCategories = true;
const seatView = document.getElementById('seatView');
const TAKEN_TINT = 0x2a2f2c;

function rnd(i) {
  // deterministic per-seat jitter
  const x = Math.sin(i * 12.9898) * 43758.5453;
  return x - Math.floor(x);
}

function paintSeats() {
for (const seatMesh of seatBatches) {
seatMesh.userData.seats.forEach((s, i) => {
  pos.set(s.x, s.y, s.z);
  quat.setFromAxisAngle(axisY, s.rotY);
  m4.compose(pos, quat, one);
  seatMesh.setMatrixAt(i, m4);

  if (s.taken && showCategories) {
    color.setHex(TAKEN_TINT);
  } else {
    const pBlue = s.tier === 'upper' ? .77 : .38;
    const physical = rnd(i * 1.71 + 420) < pBlue ? 0x37668b : 0xaf642f;
    color.setHex(showCategories ? CATS[s.cat].tint : physical);
    if (s.taken && !showCategories) color.multiplyScalar(.34);
    const j = (rnd(i) - 0.5) * 0.008;
    color.offsetHSL(0, 0, j);
  }
  seatMesh.setColorAt(i, color);
});
seatMesh.instanceMatrix.needsUpdate = true;
if (seatMesh.instanceColor) seatMesh.instanceColor.needsUpdate = true;
}
}
paintSeats();

seatView.addEventListener('click', () => {
  showCategories = !showCategories;
  seatView.setAttribute('aria-pressed', String(showCategories));
  seatView.textContent = showCategories ? 'ألوان التذاكر' : 'ألوان المدرجات';
  paintSeats();
});

/* selected seats overlay */
const selMat = new THREE.MeshBasicMaterial({ color: 0x63d69c, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
const selMesh = new THREE.InstancedMesh(geo, selMat, MAX_SEATS);
selMesh.count = 0;
selMesh.frustumCulled = false;
scene.add(selMesh);

/* pins above the selected seats so a pick reads from any distance */
const pinGroup = new THREE.Group();
const pinMat = new THREE.MeshBasicMaterial({ color: 0x63d69c, toneMapped: false, transparent: true, opacity: 0.9 });
for (let i = 0; i < MAX_SEATS; i++) {
  const g = new THREE.Group();
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 7, 6), pinMat);
  stem.position.y = 3.5;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.75, 10, 8), pinMat);
  head.position.y = 7.2;
  g.add(stem, head);
  g.visible = false;
  pinGroup.add(g);
}
scene.add(pinGroup);

/* hovered seat */
const hovMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.4, depthWrite: false, toneMapped: false });
const hovMesh = new THREE.Mesh(geo, hovMat);
hovMesh.visible = false;
hovMesh.scale.set(1.06, 1.12, 1.06);
scene.add(hovMesh);

/* ------------------------------------------------------------------ */
/* camera rig                                                          */
/* ------------------------------------------------------------------ */

const CENTER = new THREE.Vector3(0, 1, 0);
const lookCur = new THREE.Vector3(0, 1, 0);
let fovCur = 40, fovT = 40;
const lookT = new THREE.Vector3(0, 1, 0);
const cam = { theta: -.52, phi: 0.58, radius: 430 };
const camT = { theta: .04, phi: .95, radius: 364 };

let autoOrbit = false;
let idleAt = performance.now();
let dragging = false;
let pointerDown = false;
let moved = 0;
let lastPointer = { x: 0, y: 0 };

function applyCamera(dt) {
  const k = 1 - Math.exp(-dt * 5.5);
  if (autoOrbit && !dragging) camT.theta += dt * 0.028;

  cam.theta += (camT.theta - cam.theta) * k;
  cam.phi += (camT.phi - cam.phi) * k;
  cam.radius += (camT.radius - cam.radius) * k;
  lookCur.lerp(lookT, k);
  fovCur += (fovT - fovCur) * k;
  if (Math.abs(camera.fov - fovCur) > 0.01) { camera.fov = fovCur; camera.updateProjectionMatrix(); }

  const sp = Math.sin(cam.phi), cp = Math.cos(cam.phi);
  camera.position.set(
    CENTER.x + cam.radius * sp * Math.sin(cam.theta),
    CENTER.y + cam.radius * cp,
    CENTER.z + cam.radius * sp * Math.cos(cam.theta)
  );
  camera.lookAt(lookCur);
  pinGroup.visible = cam.radius > 150;
}

/* ------------------------------------------------------------------ */
/* selection + cart                                                    */
/* ------------------------------------------------------------------ */

const selected = [];   // seat objects, in order added

function syncSelectionMesh() {
  const big = new THREE.Vector3(1.1, 1.14, 1.1);
  selected.forEach((s, i) => {
    pos.set(s.x, s.y + 0.05, s.z);
    quat.setFromAxisAngle(axisY, s.rotY);
    m4.compose(pos, quat, big);
    selMesh.setMatrixAt(i, m4);
  });
  selMesh.count = selected.length;
  selMesh.instanceMatrix.needsUpdate = true;
  pinGroup.children.forEach((g, i) => {
    const s = selected[i];
    g.visible = !!s;
    if (s) g.position.set(s.x, s.y, s.z);
  });
}

function fmt(n) {
  return n.toLocaleString('en-US');
}

function renderCart() {
  cartCount.textContent = selected.length;
  const total = selected.reduce((a, s) => a + s.price, 0);
  cartTotal.textContent = fmt(total);
  checkoutBtn.disabled = selected.length === 0;

  /* hand the booking to the app shell; the stadium stays the owner of seats */
  window.dispatchEvent(new CustomEvent('stadium:selection', {
    detail: {
      total,
      seats: selected.map(s => ({
        id: s.i, stand: s.stand, block: s.block, row: s.row, num: s.num,
        price: s.price, cat: s.cat, tier: s.tier,
      })),
    },
  }));

  if (!selected.length) {
    cartBody.innerHTML = '<p class="cart-empty">اختار مقعدك من المدرج، تقدر تختار أكتر من مقعد.</p>';
    return;
  }

  cartBody.innerHTML = selected.map((s, i) => `
    <div class="seat-row" data-i="${i}">
      <i class="swatch"></i>
      <div class="who">
        <b>${s.stand} · <bdi>${s.block}</bdi></b>
        <span>صف ${s.row} · مقعد ${s.num}</span>
      </div>
      <span class="price">${fmt(s.price)}</span>
      <button class="rm" data-rm="${i}" aria-label="إزالة المقعد">×</button>
    </div>`).join('');
}

cartBody.addEventListener('click', (e) => {
  const rm = e.target.closest('[data-rm]');
  if (rm) {
    const i = Number(rm.dataset.rm);
    selected.splice(i, 1);
    syncSelectionMesh();
    renderCart();
    return;
  }
  const row = e.target.closest('.seat-row');
  if (row) flyToSeat(selected[Number(row.dataset.i)]);
});

function toggleSeat(s) {
  const at = selected.indexOf(s);
  if (at >= 0) {
    selected.splice(at, 1);
  } else {
    if (selected.length >= MAX_SEATS) {
      toast(`أقصى عدد ${MAX_SEATS} مقاعد في الطلب الواحد`);
      return;
    }
    selected.push(s);
  }
  syncSelectionMesh();
  renderCart();
  seatPOV(s);
}

let toastTimer = 0;
function toast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('on'), 2600);
}

checkoutBtn.addEventListener('click', () => {
  toast('نموذج تجريبي — مفيش دفع فعلي');
});

/* ------------------------------------------------------------------ */
/* picking                                                             */
/* ------------------------------------------------------------------ */

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let hovered = null;
let lastPick = 0;

function pickSeat(clientX, clientY) {
  const r = canvas.getBoundingClientRect();
  pointer.x = ((clientX - r.left) / r.width) * 2 - 1;
  pointer.y = -((clientY - r.top) / r.height) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(seatBatches, false);
  if (!hits.length) return null;
  const s = hits[0].object.userData.seats[hits[0].instanceId];
  return s || null;
}

function showHover(s, x, y) {
  if (!s) {
    hoverCard.classList.remove('on');
    hovMesh.visible = false;
    hovered = null;
    return;
  }
  hovered = s;
  pos.set(s.x, s.y, s.z);
  quat.setFromAxisAngle(axisY, s.rotY);
  hovMesh.position.copy(pos);
  hovMesh.quaternion.copy(quat);
  hovMesh.visible = !s.taken;

  hoverCard.innerHTML = s.taken
    ? `<span class="hc-dim">${s.stand} · ${s.block} · صف ${s.row}</span><span class="hc-off">محجوز</span>`
    : `<span class="hc-dim">${s.stand} · ${s.block} · صف ${s.row} · مقعد ${s.num}</span><span class="hc-price">${fmt(s.price)} ج.م</span>`;
  hoverCard.style.left = `${x}px`;
  hoverCard.style.top = `${y}px`;
  hoverCard.classList.add('on');
}

canvas.addEventListener('pointerdown', (e) => {
  pointerDown = true;
  moved = 0;
  lastPointer = { x: e.clientX, y: e.clientY };
  canvas.setPointerCapture(e.pointerId);
});

canvas.addEventListener('pointermove', (e) => {
  if (pointerDown) {
    const dx = e.clientX - lastPointer.x;
    const dy = e.clientY - lastPointer.y;
    moved += Math.abs(dx) + Math.abs(dy);
    if (moved > 5) {
      dragging = true;
      canvas.classList.add('is-dragging');
      autoOrbit = false;
      camT.theta -= dx * 0.0055;
      camT.phi = THREE.MathUtils.clamp(camT.phi - dy * 0.0042, 0.22, 1.52);
      lastPointer = { x: e.clientX, y: e.clientY };
    }
    hoverCard.classList.remove('on');
    return;
  }

  const now = performance.now();
  if (now - lastPick > 55) {
    lastPick = now;
    const s = pickSeat(e.clientX, e.clientY);
    showHover(s, e.clientX, e.clientY);
    canvas.classList.toggle('is-pointing', !!(s && !s.taken));
  }
});

canvas.addEventListener('pointerup', (e) => {
  const wasDrag = dragging;
  pointerDown = false;
  dragging = false;
  canvas.classList.remove('is-dragging');
  if (wasDrag) {
    idleAt = performance.now();
    return;
  }
  const s = pickSeat(e.clientX, e.clientY);
  if (!s) return;
  if (s.taken) { toast('المقعد ده محجوز'); return; }
  toggleSeat(s);
});

canvas.addEventListener('pointerleave', () => {
  hoverCard.classList.remove('on');
  hovMesh.visible = false;
  pointerDown = false;
  dragging = false;
});

canvas.addEventListener('wheel', (e) => {
  e.preventDefault();
  camT.radius = THREE.MathUtils.clamp(camT.radius * (1 + e.deltaY * 0.0011), 95, 680);
  idleAt = performance.now();
}, { passive: false });

/* ------------------------------------------------------------------ */
/* views                                                               */
/* ------------------------------------------------------------------ */

const ctlButtons = [...document.querySelectorAll('.ctl')];

function setViewActive(name) {
  document.body.classList.toggle('seat-pov', name === 'stand');
  ctlButtons.forEach(b => b.classList.toggle('is-on', b.dataset.view === name));
}

function overview() {
  autoOrbit = false;
  idleAt = performance.now();
  lookT.set(0, 1, 0);
  fovT = window.innerWidth / window.innerHeight < 0.9 ? 62 : 40;
  camT.theta = .04;
  camT.phi = camera.aspect < .9 ? .81 : .95;
  camT.radius = window.innerWidth / window.innerHeight < .9 ? 580 : 364;
  setViewActive('overview');
}

function orbit() {
  autoOrbit = true;
  lookT.set(0, 1, 0);
  fovT = window.innerWidth / window.innerHeight < 0.9 ? 62 : 40;
  if (camT.radius < 150) { camT.radius = camera.aspect < .9 ? 580 : 364; camT.phi = camera.aspect < .9 ? .81 : .95; }
  setViewActive('orbit');
}

function placeCamera(camPos, target) {
  const d = camPos.clone().sub(CENTER);
  const radius = d.length();
  camT.radius = THREE.MathUtils.clamp(radius, 60, 460);
  camT.phi = THREE.MathUtils.clamp(Math.acos(d.y / radius), 0.2, 1.72);
  camT.theta = Math.atan2(d.x, d.z);
  lookT.copy(target);
}

/* close-up on a seat: the pitch stays behind it */
function flyToSeat(s) {
  if (!s) return;
  seatPOV(s);
}

/* first-person: eye height at the seat, looking at the centre spot */
function seatPOV(s) {
  if (!s) return;
  autoOrbit = false;
  const out = new THREE.Vector3(s.x, 0, s.z).normalize();
  const eye = new THREE.Vector3(s.x, s.y + 1.22, s.z).addScaledVector(out, -0.15);
  placeCamera(eye, new THREE.Vector3(0, 0.66, 0));
  fovT = 62;
  setViewActive('stand');
}

function descend() {
  const s = selected.length
    ? selected[selected.length - 1]
    : (() => { const b = blocksInfo.find(x => x.key === 'upper-01') || blocksInfo[0]; return b.seats[Math.floor(b.seats.length * 0.5)]; })();
  seatPOV(s);
}

ctlButtons.forEach(b => {
  b.addEventListener('click', () => {
    const v = b.dataset.view;
    if (v === 'overview') overview();
    if (v === 'orbit') orbit();
    if (v === 'stand') descend();
  });
});

/* mobile cart sheet */
document.getElementById('cartGrip').addEventListener('click', () => {
  cartEl.classList.toggle('is-collapsed');
});
if (window.innerWidth <= 760) cartEl.classList.add('is-collapsed');

/* ------------------------------------------------------------------ */
/* loop                                                                */
/* ------------------------------------------------------------------ */

const clock = new THREE.Clock();

/* The shell parks the stadium while another page is open. */
let active = true;

function tick() {
  requestAnimationFrame(tick);
  if (!active) return;
  const dt = Math.min(clock.getDelta(), 0.2);

  applyCamera(dt);
  renderer.render(scene, camera);
}

window.addEventListener('stadium:active', (e) => {
  active = !!e.detail;
  if (!active) return;
  clock.getDelta();
  resize();
});

function resize() {
  const w = window.innerWidth, h = window.innerHeight;
  camera.aspect = w / h;
  // keep the bowl comfortably in frame on narrow screens
  const narrow = w / h < 0.9;
  if (Math.abs(fovCur - fovT) < 0.5) { fovT = narrow ? 62 : 40; fovCur = fovT; camera.fov = fovT; }
  if (narrow && !window.__narrowSet) {
    window.__narrowSet = true;
    camT.radius = 580; camT.phi = camera.aspect < .9 ? .81 : .95; cam.radius = 380;
  }
  camera.updateProjectionMatrix();
  renderer.setSize(w, h, false);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
}

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && document.body.classList.contains('is-booking')) overview();
});
window.addEventListener('resize', resize);
resize();
renderCart();
tick();

// expose a tiny hook for automated screenshots / debugging
window.__stadium = {
  select(block, tier, row, num) {
    const s = seats.find(x => x.block === block && x.tier === tier && x.row === row && x.num === num && !x.taken);
    if (s) toggleSeat(s);
    return s;
  },
  focus() { flyToSeat(selected[selected.length - 1]); },
  pov(block, tier, row, num) { const s = seats.find(x => x.block === block && x.tier === tier && x.row === row && x.num === num); seatPOV(s); },
  view(name) {
    if (name === 'overview') overview();
    if (name === 'orbit') orbit();
    if (name === 'stand') descend();
  },
  camera: cam,
  camT,
  lookT,
  scene,
  seats,
  point(s) {
    const bounds = canvas.getBoundingClientRect();
    const v = new THREE.Vector3(s.x, s.y + .48, s.z).project(camera);
    return {x:bounds.left+(v.x + 1) * bounds.width / 2, y:bounds.top+(1 - v.y) * bounds.height / 2};
  },
  pickSeat,
  eye() { return camera.position.toArray(); },
};
