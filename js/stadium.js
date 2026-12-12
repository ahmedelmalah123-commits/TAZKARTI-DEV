import * as THREE from 'three';
import { BOWL, TRACK, sections, bowlUnit } from './data.js';

const TAU = Math.PI * 2;

/* ------------------------------------------------------------------ */
/* geometry helpers                                                    */
/* ------------------------------------------------------------------ */

function ribbon(a0, b0, y0, a1, b1, y1, { seg = 320, t0 = 0, t1 = TAU } = {}) {
  const pos = [], idx = [], uv = [];
  for (let i = 0; i <= seg; i++) {
    const t = t0 + (t1 - t0) * (i / seg);
    const [c,s] = bowlUnit(t);
    pos.push(a0 * c, y0, b0 * s, a1 * c, y1, b1 * s);
    uv.push(i / seg, 0, i / seg, 1);
  }
  for (let i = 0; i < seg; i++) {
    const a = i * 2, b = a + 1, c = a + 2, d = a + 3;
    idx.push(a, c, b, b, c, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

function mergeBoxes(boxes) {
  const geos = boxes.map(([w, h, d, x, y, z]) => {
    const g = new THREE.BoxGeometry(w, h, d).toNonIndexed();
    g.translate(x, y, z);
    return g;
  });
  let total = 0;
  for (const g of geos) total += g.attributes.position.count;
  const pos = new Float32Array(total * 3);
  const nor = new Float32Array(total * 3);
  let o = 0;
  for (const g of geos) {
    pos.set(g.attributes.position.array, o * 3);
    nor.set(g.attributes.normal.array, o * 3);
    o += g.attributes.position.count;
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  return out;
}

/* ------------------------------------------------------------------ */
/* textures                                                            */
/* ------------------------------------------------------------------ */

function pitchTexture() {
  const W = 2048, H = Math.round(W * 68 / 105);
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d');
  const mx = W / 105;

  const bands = 16;
  for (let i = 0; i < bands; i++) {
    g.fillStyle = i % 2 ? '#2b5e39' : '#31693f';
    g.fillRect((W / bands) * i, 0, W / bands + 1, H);
  }
  const grd = g.createRadialGradient(W / 2, H / 2, H * 0.15, W / 2, H / 2, W * 0.66);
  grd.addColorStop(0, 'rgba(255,255,255,0.05)');
  grd.addColorStop(1, 'rgba(0,0,0,0.28)');
  g.fillStyle = grd; g.fillRect(0, 0, W, H);

  g.strokeStyle = 'rgba(240,242,236,0.9)';
  g.lineWidth = Math.max(3, 0.14 * mx);
  g.lineCap = 'butt';
  g.strokeRect(0, 0, W, H);
  g.beginPath(); g.moveTo(W / 2, 0); g.lineTo(W / 2, H); g.stroke();
  g.beginPath(); g.arc(W / 2, H / 2, 9.15 * mx, 0, TAU); g.stroke();

  g.fillStyle = 'rgba(240,242,236,0.92)';
  g.beginPath(); g.arc(W / 2, H / 2, 0.3 * mx, 0, TAU); g.fill();

  const box = (x, dir) => {
    const depth = 16.5 * mx, halfW = 20.16 * mx;
    g.strokeRect(x, H / 2 - halfW, dir * depth, halfW * 2);
    const gd = 5.5 * mx, ghw = 9.16 * mx;
    g.strokeRect(x, H / 2 - ghw, dir * gd, ghw * 2);
    g.beginPath(); g.arc(x + dir * 11 * mx, H / 2, 0.3 * mx, 0, TAU); g.fill();
    g.beginPath();
    g.arc(x + dir * 11 * mx, H / 2, 9.15 * mx, dir > 0 ? -0.93 : Math.PI - 0.93, dir > 0 ? 0.93 : Math.PI + 0.93);
    g.stroke();
  };
  box(0, 1);
  box(W, -1);

  for (const [x, y, a] of [[0, 0, 0], [W, 0, Math.PI / 2], [W, H, Math.PI], [0, H, -Math.PI / 2]]) {
    g.beginPath(); g.arc(x, y, 1 * mx, a, a + Math.PI / 2); g.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function ledTexture() {
  const W = 2048, H = 128;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d');
  g.fillStyle = '#421b1c'; g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(99,214,156,0.5)'; g.fillRect(0, 0, W, 3); g.fillRect(0, H - 3, W, 3);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let i = 0; i < 4; i++) {
    const cx = (W / 4) * i + W / 8;
    g.fillStyle = 'rgba(240,244,240,0.95)';
    g.font = '600 62px "PlexAR", sans-serif';
    g.fillText('تذكرتي', cx, H / 2 + 2);
    g.fillStyle = 'rgba(99,214,156,0.9)';
    g.fillRect(cx + 118, H / 2 - 3, 34, 5);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.repeat.set(-5, 1);
  return tex;
}

function lampTexture() {
  const W = 512, H = 256;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d');
  g.fillStyle = '#0d0f0e'; g.fillRect(0, 0, W, H);
  for (let r = 0; r < 5; r++) {
    for (let col = 0; col < 10; col++) {
      const x = 26 + col * 47, y = 24 + r * 44;
      const grd = g.createRadialGradient(x, y, 1, x, y, 22);
      grd.addColorStop(0, 'rgba(255,252,238,1)');
      grd.addColorStop(0.5, 'rgba(255,246,214,0.92)');
      grd.addColorStop(1, 'rgba(255,240,200,0)');
      g.fillStyle = grd;
      g.beginPath(); g.arc(x, y, 22, 0, TAU); g.fill();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/* ------------------------------------------------------------------ */
/* seat geometry                                                       */
/* ------------------------------------------------------------------ */

export function seatGeometry() {
  return mergeBoxes([
    [0.47, 0.10, 0.44, 0, 0.05, 0.00],
    [0.47, 0.50, 0.08, 0, 0.29, -0.19],
  ]);
}

/* ------------------------------------------------------------------ */
/* world                                                               */
/* ------------------------------------------------------------------ */

export const DIMS = (() => {
  const lowerEndA = BOWL.A0 + BOWL.lower.rows * BOWL.lower.depth;
  const lowerEndB = BOWL.B0 + BOWL.lower.rows * BOWL.lower.depth;
  const lowerTopY = BOWL.lower.y0 + BOWL.lower.rows * BOWL.lower.rise;
  const {upperA, upperB} = BOWL;
  const upperY0 = BOWL.upper.y0;
  const upperEndA = upperA + BOWL.upper.rows * BOWL.upper.depth;
  const upperEndB = upperB + BOWL.upper.rows * BOWL.upper.depth;
  const upperTopY = upperY0 + BOWL.upper.rows * BOWL.upper.rise;
  return { lowerEndA, lowerEndB, lowerTopY, upperA, upperB, upperY0, upperEndA, upperEndB, upperTopY };
})();

export function buildStadium(scene) {
  const D = DIMS;
  const concrete = new THREE.MeshStandardMaterial({ color: 0x3d4346, roughness: 0.94, metalness: 0.03, side: THREE.DoubleSide });
  const concreteLight = new THREE.MeshStandardMaterial({ color: 0x414a4e, roughness: 0.9, metalness: 0.04, side: THREE.DoubleSide });
  const concreteDark = new THREE.MeshStandardMaterial({ color: 0x1e2325, roughness: 1, metalness: 0, side: THREE.DoubleSide });
  

  const group = new THREE.Group();
  group.name = 'stadium';
  scene.add(group);

  /* ground */
  const apron = new THREE.Mesh(
    new THREE.CircleGeometry(320, 96),
    new THREE.MeshStandardMaterial({ color: 0x0b0d0d, roughness: 1 })
  );
  apron.name = 'apron';
  apron.rotation.x = -Math.PI / 2;
  apron.position.y = -1.2;
  group.add(apron);

  /* pitch */
  const pitchMat = new THREE.MeshStandardMaterial({ map: pitchTexture(), roughness: 0.92, metalness: 0, emissive: 0xffffff, emissiveIntensity: 0.16 });
  pitchMat.emissiveMap = pitchMat.map;
  const pitch = new THREE.Mesh(new THREE.PlaneGeometry(105, 68), pitchMat);
  pitch.name = 'pitch';
  pitch.rotation.x = -Math.PI / 2;
  pitch.position.y = .66;
  group.add(pitch);

  /* Regulation plan: the straights have fixed length, not elliptical curves. */
  const stadiumLoop = (r,y) => {
    const out=[];
    for (let k=0;k<2;k++) for(let i=0;i<=128;i++) {
      const t=-Math.PI/2+k*Math.PI+i*Math.PI/128;
      out.push(new THREE.Vector3((k?-1:1)*TRACK.straight/2+r*Math.cos(t),y,r*Math.sin(t)));
    }
    out.push(out[0].clone()); return out;
  };
  const trackFloor = new THREE.Mesh(ribbon(0,0,.39,BOWL.A0,BOWL.B0,.39),
    new THREE.MeshStandardMaterial({color:0x203c52,side:THREE.DoubleSide,roughness:.97}));
  group.add(trackFloor);
  const left=stadiumLoop(TRACK.radius,.44), right=stadiumLoop(TRACK.radius+TRACK.lanes*TRACK.laneWidth,.44);
  const p=[], idx=[];
  for(let i=0;i<left.length;i++){
    p.push(...left[i].toArray(),...right[i].toArray());
    if(i) {const q=2*i;idx.push(q-2,q,q-1,q-1,q,q+1);}
  }
  const trackGeo=new THREE.BufferGeometry(); trackGeo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
  trackGeo.setIndex(idx); trackGeo.computeVertexNormals();
  group.add(new THREE.Mesh(trackGeo,new THREE.MeshStandardMaterial({color:0x235896,roughness:.93,side:THREE.DoubleSide})));
  const laneMat=new THREE.LineBasicMaterial({color:0xb7d0e4,opacity:.55,transparent:true});
  for(let i=0;i<=TRACK.lanes;i++) group.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(
    stadiumLoop(TRACK.radius+i*TRACK.laneWidth,.47)),laneMat));

  /* LED perimeter board */
  const ledMat = new THREE.MeshStandardMaterial({ map: ledTexture(), emissive: 0xffffff, emissiveIntensity: 0.95, roughness: 0.5, side: THREE.DoubleSide });
  ledMat.emissiveMap = ledMat.map;
  const led = new THREE.Mesh(ribbon(BOWL.A0-.25, BOWL.B0-.25, .43, BOWL.A0-.25, BOWL.B0-.25, 1.38, { seg: 220 }), ledMat);
  led.name = 'led';
  group.add(led);

  /* terraces: a flat tread per row plus its riser, so the rows read as steps */
  const riserMat = new THREE.MeshStandardMaterial({ color: 0x2a3134, roughness: 1, metalness: 0, side: THREE.DoubleSide });
  const tierGeom = [
    { a0: BOWL.A0, b0: BOWL.B0, y0: BOWL.lower.y0, rows: BOWL.lower.rows, depth: BOWL.lower.depth, rise: BOWL.lower.rise },
    { a0: D.upperA, b0: D.upperB, y0: D.upperY0, rows: BOWL.upper.rows, depth: BOWL.upper.depth, rise: BOWL.upper.rise },
  ];
  const decks = new THREE.Group();
  decks.name = 'decks';
  for (const t of tierGeom) {
    for (let r = 0; r < t.rows; r++) {
      const a = t.a0 + r * t.depth, b = t.b0 + r * t.depth;
      const y = t.y0 + r * t.rise;
      const a2 = a + t.depth, b2 = b + t.depth;
      decks.add(new THREE.Mesh(ribbon(a, b, y, a2, b2, y, { seg: 240 }), concrete));            // tread
      decks.add(new THREE.Mesh(ribbon(a2, b2, y, a2, b2, y + t.rise, { seg: 240 }), riserMat)); // riser
    }
  }
  group.add(decks);

  /* lower tier back wall + front wall */
  group.add(Object.assign(new THREE.Mesh(ribbon(BOWL.A0, BOWL.B0, BOWL.lower.y0, BOWL.A0, BOWL.B0, 0), concreteDark), { name: 'lowerFront' }));

  /* walkway + upper front */
  group.add(Object.assign(new THREE.Mesh(ribbon(D.lowerEndA, D.lowerEndB, D.lowerTopY, D.upperA, D.upperB, D.lowerTopY), concreteLight), { name: 'walkway' }));
  group.add(Object.assign(new THREE.Mesh(ribbon(D.upperA, D.upperB, D.lowerTopY, D.upperA, D.upperB, D.upperY0), concrete), { name: 'upperFront' }));

  group.add(Object.assign(new THREE.Mesh(ribbon(D.upperEndA, D.upperEndB, D.upperTopY, D.upperEndA + 1.6, D.upperEndB + 1.6, D.upperTopY + 3.6), concreteLight), { name: 'rim' }));

  /* outer facade */
  const facadeA = D.upperEndA + 1.7, facadeB = D.upperEndB + 1.7;
  group.add(Object.assign(new THREE.Mesh(ribbon(facadeA, facadeB, D.upperTopY + 3.6, facadeA, facadeB, 0), concreteDark), { name: 'facade' }));

  /* Ground-level spectator concourse inside the low perimeter wall. */
  const ringA = BOWL.outerA, ringB = BOWL.outerB;
  const paving = new THREE.MeshStandardMaterial({color:0x202729,roughness:.98,side:THREE.DoubleSide});
  const concourse = new THREE.Mesh(ribbon(facadeA,facadeB,-.55,ringA,ringB,-.55),paving);
  concourse.name='outer concourse'; group.add(concourse);
  group.add(new THREE.Mesh(ribbon(ringA-2,ringB-2,-.54,ringA-.5,ringB-.5,-.54),concreteDark));
  group.add(new THREE.Mesh(ribbon(ringA,ringB,-1.16,ringA,ringB,.35),concreteLight));
  group.add(new THREE.Mesh(ribbon(ringA-.45,ringB-.45,.35,ringA,ringB,.35),concreteLight));
  for(let n=0;n<16;n++){
    const t=n/16*TAU;
    group.add(new THREE.Mesh(ribbon(facadeA,facadeB,-.53,ringA-2,ringB-2,-.53,
      {seg:2,t0:t-.003,t1:t+.003}),concreteDark));
  }

  /* facade ribs */
  const ribH = D.upperTopY + 3.4;
  const ribs = new THREE.InstancedMesh(new THREE.BoxGeometry(0.55, ribH, 1.9), concrete, 132);
  ribs.name = 'ribs';
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), sc = new THREE.Vector3(1, 1, 1);
  for (let i = 0; i < 132; i++) {
    const t = (i / 132) * TAU;
    const [u,w] = bowlUnit(t);
    v.set(facadeA*u, ribH / 2, facadeB*w);
    q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.atan2(Math.cos(t), Math.sin(t)));
    m.compose(v, q, sc);
    ribs.setMatrixAt(i, m);
  }
  ribs.instanceMatrix.needsUpdate = true;
  group.add(ribs);

  /* aisles / stair ramps, both tiers */
  const aisles = new THREE.Group();
  aisles.name = 'aisles';
  const aisleMat = new THREE.MeshStandardMaterial({ color: 0x2f363a, roughness: 0.95, metalness: 0.02, side: THREE.DoubleSide });
  const tierDefs = [
    { a0: BOWL.A0, b0: BOWL.B0, y0: BOWL.lower.y0, a1: D.lowerEndA, b1: D.lowerEndB, y1: D.lowerTopY + 0.02, rows: BOWL.lower.rows, depth: BOWL.lower.depth },
    { a0: D.upperA, b0: D.upperB, y0: D.upperY0, a1: D.upperEndA, b1: D.upperEndB, y1: D.upperTopY + 0.02, rows: BOWL.upper.rows, depth: BOWL.upper.depth },
  ];
  tierDefs.forEach((t,k) => {
    const bounds = new Set(sections(k ? 'upper' : 'lower').flatMap(s => [s.t0,s.t1]).map(v=>+v.toFixed(5)));
    for (const p of bounds) aisles.add(new THREE.Mesh(ribbon(t.a0,t.b0,t.y0+.06,
      t.a1,t.b1,t.y1+.06,{seg:2,t0:p-.010,t1:p+.010}), aisleMat));
  });
  group.add(aisles);

  /* No overhead geometry over either seating tier. */

  /* Central video board and long blue cladding behind the upper rim. */
  const screenY = D.upperTopY + 6.0, screenZ = -facadeB - 3.0;
  const cladding = new THREE.Mesh(new THREE.BoxGeometry(78,5.4,1.1),
    new THREE.MeshStandardMaterial({ color:0x294459, roughness:.8 }));
  cladding.position.set(0,screenY,screenZ); group.add(cladding);
  const canvas = document.createElement('canvas'); canvas.width=1024; canvas.height=256;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#0c202c'; ctx.fillRect(0,0,1024,256);
  ctx.fillStyle='#a82a34'; ctx.fillRect(0,0,168,256);
  ctx.fillStyle='#f1e9d7'; ctx.fillRect(856,0,168,256);
  ctx.fillStyle='#f9f7f0'; ctx.textAlign='center'; ctx.font='bold 65px sans-serif';
  ctx.fillText('ستاد القاهرة الدولي',512,116);
  ctx.font='28px sans-serif'; ctx.fillText('CAIRO INTERNATIONAL STADIUM',512,176);
  const texture = new THREE.CanvasTexture(canvas); texture.colorSpace=THREE.SRGBColorSpace;
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(27,6.5),
    new THREE.MeshBasicMaterial({map:texture,toneMapped:false}));
  screen.position.set(0,screenY,screenZ+.57); screen.rotation.y=0; group.add(screen);

  /* floodlights */
  const lampMat = new THREE.MeshBasicMaterial({ map: lampTexture(), toneMapped: false });
  const mastMat = new THREE.MeshStandardMaterial({ color: 0x252c2f, roughness: 0.6, metalness: 0.5 });
  const mastH = 52;
  for (const [sx, sz] of [[.68, 1.04], [-.68, 1.04], [.68, -1.04], [-.68, -1.04]]) {
    const px = (facadeA + 8) * sx, pz = (facadeB + 8) * sz;
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 1.2, mastH, 8), mastMat);
    mast.position.set(px, mastH / 2, pz);
    group.add(mast);

    const head = new THREE.Group();
    head.position.set(px, mastH - 1.5, pz);
    head.lookAt(0, 6, 0);
    const backer = new THREE.Mesh(new THREE.BoxGeometry(11, 5.6, 0.6), mastMat);
    head.add(backer);
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(10.4, 5.0), lampMat);
    panel.position.z = 0.36;
    head.add(panel);
    group.add(head);
  }

  return { group, pitch };
}
