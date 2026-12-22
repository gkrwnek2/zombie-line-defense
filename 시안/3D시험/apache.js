// AH-64E 입체 모형: 도형 조립 + 그을음(주변 가림) 굽기. 단위 m, 앞 = +Z, 위 = +Y, 바닥 = 0
import * as THREE from 'three';
import { RoundedBoxGeometry } from './lib/RoundedBoxGeometry.js';
import { mergeGeometries, mergeVertices } from './lib/BufferGeometryUtils.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const C = { od: 0x3f4630, od2: 0x363d2a, dark: 0x24272a, steel: 0x6d7073, rubber: 0x17181a, sand: 0x8a8258, yellow: 0xc9a227, lens: 0x0d1a22 };

function rand(seed) { return () => (seed = (seed * 16807) % 2147483647) / 2147483647; }

function paintTextures() {
  const N = 1024, r = rand(77);
  const mk = () => { const c = document.createElement('canvas'); c.width = c.height = N; return c; };
  const col = mk(), h = mk(), a = col.getContext('2d'), b = h.getContext('2d');
  a.fillStyle = '#e4e4e4'; a.fillRect(0, 0, N, N); b.fillStyle = '#808080'; b.fillRect(0, 0, N, N);
  for (let i = 0; i < 260; i++) {                      // 얼룩
    const x = r() * N, y = r() * N, s = 40 + r() * 150, k = r() < .5 ? '0,0,0' : '255,255,255';
    for (const dx of [0, N, -N]) for (const dy of [0, N, -N]) {
      const g = a.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, s);
      g.addColorStop(0, `rgba(${k},.055)`); g.addColorStop(1, `rgba(${k},0)`); a.fillStyle = g; a.fillRect(x + dx - s, y + dy - s, 2 * s, 2 * s);
    }
  }
  const line = (x0, y0, x1, y1) => {
    for (const [g, s, w] of [[a, 'rgba(0,0,0,.6)', 3.5], [b, '#3a3a3a', 4]]) { g.strokeStyle = s; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
    const L = Math.hypot(x1 - x0, y1 - y0), n = Math.floor(L / 26), nx = -(y1 - y0) / L * 11, ny = (x1 - x0) / L * 11;
    for (let i = 1; i < n; i++) {                       // 못머리
      const x = x0 + (x1 - x0) * i / n + nx, y = y0 + (y1 - y0) * i / n + ny;
      a.fillStyle = 'rgba(0,0,0,.24)'; a.beginPath(); a.arc(x, y, 2.6, 0, 7); a.fill(); b.fillStyle = '#b4b4b4'; b.beginPath(); b.arc(x, y, 3, 0, 7); b.fill();
    }
  };
  const xs = [0, 210, 470, 700, N], ys = [0, 300, 560, 800, N];
  for (const y of ys) line(0, y, N, y);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) if (r() < .72) line(xs[i], ys[j], xs[i], ys[j + 1]);
  for (let i = 0; i < 9; i++) {                         // 점검구
    const x = 60 + r() * 800, y = 60 + r() * 800, w = 70 + r() * 90, q = 50 + r() * 60;
    a.strokeStyle = 'rgba(0,0,0,.34)'; a.lineWidth = 2.5; a.strokeRect(x, y, w, q); b.strokeStyle = '#474747'; b.lineWidth = 3; b.strokeRect(x, y, w, q);
  }
  for (let i = 0; i < 1500; i++) {                      // 긁힘
    const x = r() * N, y = r() * N; a.strokeStyle = r() < .55 ? 'rgba(255,255,255,.13)' : 'rgba(0,0,0,.12)'; a.lineWidth = .6 + r(); a.beginPath(); a.moveTo(x, y); a.lineTo(x + (r() - .5) * 26, y + (r() - .5) * 26); a.stroke();
  }
  const src = b.getImageData(0, 0, N, N).data, nm = mk(), rm = mk(), nc = nm.getContext('2d'), rc = rm.getContext('2d'), ni = nc.createImageData(N, N), ri = rc.createImageData(N, N), ci = a.getImageData(0, 0, N, N).data;
  const H = (x, y) => src[(((y + N) % N) * N + (x + N) % N) * 4];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = (y * N + x) * 4, dx = (H(x - 1, y) - H(x + 1, y)) / 255 * 1.6, dy = (H(x, y + 1) - H(x, y - 1)) / 255 * 1.6, l = Math.hypot(dx, dy, 1);
    ni.data[i] = (dx / l * .5 + .5) * 255; ni.data[i + 1] = (dy / l * .5 + .5) * 255; ni.data[i + 2] = (1 / l * .5 + .5) * 255; ni.data[i + 3] = 255;
    ri.data[i] = 255; ri.data[i + 1] = Math.min(255, 255 - (ci[i] - 205) * .9); ri.data[i + 2] = 255; ri.data[i + 3] = 255;
  }
  nc.putImageData(ni, 0, 0); rc.putImageData(ri, 0, 0);
  const T = (c, srgb) => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
  return { map: T(col, true), normalMap: T(nm), rm: T(rm) };
}

export function buildApache() {
  const parts = [];
  const add = (g, color, { mat = 'paint', group = 'body', wear = 1, m } = {}) => { if (m) g.applyMatrix4(m); parts.push({ g, color, mat, group, wear }); return g; };
  const M = (p, rot = [0, 0, 0], s = [1, 1, 1]) => new THREE.Matrix4().compose(V(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), V(...s));
  const box = (w, h, d, p, rot, color = C.od, o = {}) => add(new RoundedBoxGeometry(w, h, d, 2, Math.min(o.r ?? .05, w * .3, h * .3, d * .3)), color, { ...o, m: M(p, rot) });
  const cyl = (r0, r1, len, p, rot, color = C.od, o = {}) => {            // 모서리 깎인 원통
    const c = Math.min(.035, r0 * .28 + .001, len * .2), pts = [[0, -len / 2], [r0 - c, -len / 2], [r0, -len / 2 + c], [r1, len / 2 - c], [r1 - Math.min(c, r1 * .5), len / 2], [0, len / 2]].map(q => new THREE.Vector2(...q));
    return add(crease(new THREE.LatheGeometry(pts, o.seg ?? 20)), color, { ...o, m: M(p, rot) });
  };
  const beam = (a, b, w, h, color = C.od, o = {}) => {
    const d = b.clone().sub(a), q = new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), d.clone().normalize());
    return add(new RoundedBoxGeometry(w, h, d.length() + w * .5, 1, Math.min(w, h) * .25), color, { ...o, m: new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(.5), q, V(1, 1, 1)) });
  };
  const rod = (a, b, r, color = C.steel, o = {}) => {
    const d = b.clone().sub(a), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize());
    return add(new THREE.CylinderGeometry(r, r, d.length(), o.seg ?? 10), color, { ...o, m: new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(.5), q, V(1, 1, 1)) });
  };
  function crease(g) { const n = g.toNonIndexed(); n.computeVertexNormals(); return smooth(n, 38); }
  function smooth(g, deg) {                                                // 각진 곳만 남기고 매끈하게
    const p = g.attributes.position, n = g.attributes.normal, map = new Map(), cos = Math.cos(deg * Math.PI / 180);
    const k = i => `${Math.round(p.getX(i) * 2e3)},${Math.round(p.getY(i) * 2e3)},${Math.round(p.getZ(i) * 2e3)}`, F = [], keys = [];
    for (let i = 0; i < p.count; i++) { F.push(V(n.getX(i), n.getY(i), n.getZ(i))); const s = k(i); keys.push(s); (map.get(s) || map.set(s, []).get(s)).push(i); }
    for (let i = 0; i < p.count; i++) { const s = V(0, 0, 0); for (const j of map.get(keys[i])) if (F[j].dot(F[i]) > cos) s.add(F[j]); s.normalize(); if (s.lengthSq() > .5) n.setXYZ(i, s.x, s.y, s.z); }
    return g;
  }
  // 단면을 이어 몸체 만들기: {z, x, w, b, t, n}
  function loft(secs, seg = 28, steps = 4) {
    const K = ['z', 'x', 'w', 'b', 't', 'n'], full = [];
    for (let i = 0; i < secs.length - 1; i++) for (let s = 0; s < steps; s++) {
      const u = s / steps, o = {}; for (const k of K) {
        const d = k === 'n' ? 4 : 0, g = j => secs[Math.max(0, Math.min(secs.length - 1, j))][k] ?? d, [p0, p1, p2, p3] = [g(i - 1), g(i), g(i + 1), g(i + 2)];
        o[k] = k === 'z' ? p1 + (p2 - p1) * u : p1 + .5 * u * (p2 - p0 + u * (2 * p0 - 5 * p1 + 4 * p2 - p3 + u * (3 * (p1 - p2) + p3 - p0)));
      } full.push(o);
    }
    full.push({ n: 4, x: 0, ...secs.at(-1) });
    const pos = [], idx = [];
    full.forEach(s => { for (let j = 0; j < seg; j++) { const a = j / seg * 2 * Math.PI, c = Math.cos(a), d = Math.sin(a), e = 2 / s.n; pos.push(s.x + s.w * Math.sign(c) * Math.abs(c) ** e, (s.t + s.b) / 2 + (s.t - s.b) / 2 * Math.sign(d) * Math.abs(d) ** e, s.z); } });
    for (let i = 0; i < full.length - 1; i++) for (let j = 0; j < seg; j++) { const a = i * seg + j, b = i * seg + (j + 1) % seg; idx.push(a, a + seg, b, b, a + seg, b + seg); }
    for (const [i, f] of [[0, 1], [full.length - 1, 0]]) { const c = pos.length / 3, s = full[i]; pos.push(s.x, (s.t + s.b) / 2, s.z); for (let j = 0; j < seg; j++) { const a = i * seg + j, b = i * seg + (j + 1) % seg; f ? idx.push(c, a, b) : idx.push(c, b, a); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
    const v = g.toNonIndexed(); v.computeVertexNormals();
    const q = v.attributes.position, nn = v.attributes.normal;             // 뒤집힌 방향 바로잡기
    const mid = V(0, 0, 0); g.computeBoundingBox(); g.boundingBox.getCenter(mid); let sgn = 0;
    for (let i = 0; i < q.count; i += 3) sgn += (q.getX(i) - mid.x) * nn.getX(i) + (q.getY(i) - mid.y) * nn.getY(i);
    if (sgn < 0) { for (let i = 0; i < q.count; i += 3) { const t = [q.getX(i), q.getY(i), q.getZ(i)]; q.setXYZ(i, q.getX(i + 1), q.getY(i + 1), q.getZ(i + 1)); q.setXYZ(i + 1, ...t); } v.computeVertexNormals(); }
    return smooth(v, 50);
  }
  // 판 도형(옆모습 외곽선 + 두께)
  const plate = (pts, th, bevel = .03) => { const s = new THREE.Shape(pts.map(p => new THREE.Vector2(...p))); const g = new THREE.ExtrudeGeometry(s, { depth: th - 2 * bevel, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 6 }); g.translate(0, 0, -th / 2 + bevel); return smooth(g, 40); };
  const both = f => { f(1); f(-1); };

  /* ── 동체 ── */
  add(loft([
    { z: 5.0, w: .3, b: 1.6, t: 2.08 }, { z: 4.7, w: .43, b: 1.42, t: 2.24 }, { z: 4.1, w: .54, b: 1.26, t: 2.4 }, { z: 3.1, w: .6, b: 1.15, t: 2.5 },
    { z: 2.0, w: .64, b: 1.1, t: 2.75 }, { z: .9, w: .7, b: 1.1, t: 3.1 }, { z: -.3, w: .74, b: 1.12, t: 3.25 }, { z: -1.4, w: .7, b: 1.25, t: 3.15 },
    { z: -2.4, w: .54, b: 1.55, t: 2.95, n: 3.4 }, { z: -3.4, w: .38, b: 1.86, t: 2.8, n: 3 }, { z: -5.0, w: .28, b: 2.08, t: 2.68, n: 2.8 }, { z: -6.7, w: .2, b: 2.24, t: 2.62, n: 2.6 }]), C.od);
  both(s => add(loft([{ z: 4.25, x: s * .56, w: .1, b: 1.5, t: 1.8 }, { z: 3.8, x: s * .66, w: .27, b: 1.3, t: 1.98 }, { z: 2.6, x: s * .7, w: .33, b: 1.2, t: 2.06 }, { z: 1.0, x: s * .72, w: .33, b: 1.2, t: 2.06 }, { z: .1, x: s * .7, w: .26, b: 1.25, t: 2.0 }, { z: -.5, x: s * .66, w: .1, b: 1.4, t: 1.85 }], 24, 3), C.od2));
  // 주 회전날개 아래 덮개와 등줄기
  add(loft([{ z: 1.75, w: .3, b: 3.0, t: 3.52 }, { z: 1.2, w: .4, b: 2.9, t: 3.78 }, { z: .2, w: .46, b: 2.9, t: 3.92 }, { z: -.9, w: .42, b: 2.9, t: 3.72 }, { z: -2.0, w: .28, b: 2.7, t: 3.2 }, { z: -2.9, w: .14, b: 2.6, t: 2.92 }], 24, 3), C.od2);
  add(loft([{ z: -2.6, w: .13, b: 2.6, t: 3.0 }, { z: -4.5, w: .1, b: 2.5, t: 2.82 }, { z: -6.4, w: .08, b: 2.5, t: 2.72 }], 12, 2), C.od2);

  /* ── 2단 조종석: 평평한 유리판 + 창틀 ── */
  const P = s => ({ a0: V(s * .34, 2.2, 4.68), a1: V(s * .33, 2.86, 4.08), a2: V(s * .34, 2.92, 3.32), a3: V(s * .52, 2.36, 4.2), a4: V(s * .57, 2.45, 3.2), b1: V(s * .34, 3.5, 2.82), b2: V(s * .35, 3.56, 1.75), b3: V(s * .6, 2.6, 2.2), b4: V(s * .6, 2.7, 1.6) });
  const R = P(-1), L = P(1), quad = (...p) => { const g = new THREE.BufferGeometry(), t = p.length === 4 ? [0, 1, 2, 0, 2, 3] : [0, 1, 2]; g.setAttribute('position', new THREE.Float32BufferAttribute(t.flatMap(i => p[i].toArray()), 3)); g.computeVertexNormals(); const c = p.reduce((q, v) => q.add(v), V(0, 0, 0)).multiplyScalar(1 / p.length).sub(V(0, 2.4, 3)), n = V(...g.attributes.normal.array.slice(0, 3)); if (c.dot(n) < 0) { const a = g.attributes.position.array; for (let i = 0; i < a.length; i += 9) for (let k = 0; k < 3; k++) [a[i + k], a[i + 3 + k]] = [a[i + 3 + k], a[i + k]]; g.computeVertexNormals(); } add(g, 0xffffff, { mat: 'glass', wear: 0 }); };
  quad(R.a0, L.a0, L.a1, R.a1); quad(R.a1, L.a1, L.a2, R.a2); quad(R.a2, L.a2, L.b1, R.b1); quad(R.b1, L.b1, L.b2, R.b2);
  for (const p of [R, L]) { quad(p.a0, p.a3, p.a1); quad(p.a3, p.a4, p.a2, p.a1); quad(p.a4, p.b3, p.b1, p.a2); quad(p.b3, p.b4, p.b2, p.b1);
    for (const [a, b] of [['a0', 'a1'], ['a1', 'a2'], ['a2', 'b1'], ['b1', 'b2'], ['a0', 'a3'], ['a3', 'a4'], ['a4', 'b3'], ['b3', 'b4'], ['a3', 'a1'], ['a4', 'a2'], ['b3', 'b1'], ['b4', 'b2']]) beam(p[a], p[b], .07, .07, C.od2); }
  for (const k of ['a0', 'a1', 'a2', 'b1', 'b2']) beam(R[k], L[k], .07, .07, C.od2);
  for (const [z, y] of [[3.55, 2.28], [2.15, 2.78]]) {                     // 좌석·조종사
    box(.5, .7, .14, [0, y + .1, z - .28], [-.12, 0, 0], C.dark, { wear: 0 }); box(.42, .4, .3, [0, y + .06, z], [0, 0, 0], 0x3b4030, { wear: 0, r: .1 });
    add(new THREE.SphereGeometry(.17, 16, 12), 0x5a6046, { m: M([0, y + .43, z + .02]), wear: 0 }); add(new THREE.SphereGeometry(.145, 14, 8, 0, 6.3, .9, 1.0), C.lens, { mat: 'gloss', m: M([0, y + .42, z + .055]), wear: 0 });
  }
  both(s => { rod(V(s * .5, 2.6, 4.3), V(s * .74, 2.7, 4.22), .018, C.dark); box(.05, .24, .17, [s * .76, 2.72, 4.2], [0, 0, 0], C.dark); });

  /* ── 기수 감지기 ── */
  cyl(.2, .2, .2, [0, 1.85, 5.06], [Math.PI / 2, 0, 0], C.dark);
  cyl(.27, .27, .5, [0, 1.62, 5.3], [0, 0, 0], C.od2, { seg: 24 });
  both(s => { box(.24, .46, .42, [s * .31, 1.62, 5.33], [0, 0, 0], C.od, { r: .07 }); box(s > 0 ? .15 : .17, s > 0 ? .3 : .17, .03, [s * .31, s > 0 ? 1.63 : 1.72, 5.545], [0, 0, 0], C.lens, { mat: 'gloss', wear: 0, r: .02 }); if (s < 0) cyl(.055, .055, .04, [s * .31, 1.5, 5.545], [Math.PI / 2, 0, 0], C.lens, { mat: 'gloss', wear: 0 }); });
  cyl(.13, .13, .16, [0, 2.12, 5.0], [0, 0, 0], C.dark);
  box(.36, .27, .33, [0, 2.27, 5.05], [0, 0, 0], C.od, { r: .09 }); cyl(.1, .1, .05, [.03, 2.28, 5.22], [Math.PI / 2, 0, 0], C.lens, { mat: 'gloss', wear: 0, seg: 20 });

  /* ── 30mm 기관포 ── */
  cyl(.3, .24, .2, [0, 1.08, 3.35], [Math.PI, 0, 0], C.od2, { seg: 24 });
  both(s => box(.07, .36, .5, [s * .19, .9, 3.35], [0, 0, 0], C.dark));
  box(.26, .27, 1.0, [0, .82, 3.2], [0, 0, 0], C.dark, { r: .04 }); box(.16, .12, .5, [0, 1.0, 3.05], [0, 0, 0], C.steel);
  cyl(.075, .065, .5, [0, .82, 3.9], [Math.PI / 2, 0, 0], C.dark); cyl(.045, .04, 1.25, [0, .82, 4.55], [Math.PI / 2, 0, 0], C.steel, { seg: 14 }); cyl(.068, .068, .22, [0, .82, 5.18], [Math.PI / 2, 0, 0], C.dark, { seg: 14 });
  both(s => rod(V(s * .1, .86, 3.6), V(s * .06, .83, 4.35), .02, C.steel));
  for (let i = 0; i < 9; i++) { const t = i / 8, a = t * 2.1; box(.13, .055, .1, [-.17 - Math.sin(a) * .14, .9 + t * .34, 3.05 - t * .08], [0, 0, -a * .5], i % 2 ? C.sand : C.dark, { r: .01 }); }

  /* ── 무장 날개 ── */
  both(s => {
    const w = plate([[-.62, 0], [-.45, .1], [.1, .13], [.5, .09], [.62, 0], [.5, -.07], [-.4, -.07]], 2.1, .02);
    add(w, C.od, { m: new THREE.Matrix4().makeTranslation(s * 1.62, 2.12, .25).multiply(new THREE.Matrix4().makeRotationY(-Math.PI / 2)) });
    box(.1, .2, 1.2, [s * 2.66, 2.13, .25], [0, 0, 0], C.od2); box(.08, .07, .12, [s * 2.72, 2.16, .72], [0, 0, 0], s > 0 ? 0xc2332b : 0x2b9b57, { mat: 'gloss', wear: 0 });
    for (const x of [1.4, 2.22]) { add(plate([[-.5, 0], [.55, 0], [.4, -.3], [-.4, -.3]], .16), C.od2, { m: M([s * x, 2.08, .22], [0, -Math.PI / 2, 0]) }); }
    // 바깥: 70mm 로켓통 19발
    const rx = s * 2.22, ry = 1.46; cyl(.31, .31, 1.75, [rx, ry, .3], [Math.PI / 2, 0, 0], C.od, { seg: 32 });
    for (const z of [-.12, .72]) cyl(.32, .32, .05, [rx, ry, z], [Math.PI / 2, 0, 0], C.od2, { seg: 32 });
    const tubes = [[0, 0]]; for (let i = 0; i < 6; i++) tubes.push([.112, i * 60]); for (let i = 0; i < 12; i++) tubes.push([.222, i * 30 + 15]);
    for (const [r, a] of tubes) { const x = rx + r * Math.cos(a * Math.PI / 180), y = ry + r * Math.sin(a * Math.PI / 180); add(new THREE.CylinderGeometry(.047, .047, .03, 12), C.rubber, { m: M([x, y, 1.172], [Math.PI / 2, 0, 0]), wear: 0 }); add(new THREE.ConeGeometry(.03, .07, 10), C.sand, { m: M([x, y, 1.2], [Math.PI / 2, 0, 0]), wear: 0 }); }
    // 안쪽: 대전차 미사일 4발
    const hx = s * 1.4; box(.14, .5, 1.35, [hx, 1.55, .2], [0, 0, 0], C.dark);
    for (const dy of [.2, -.22]) { box(.62, .06, 1.3, [hx, 1.55 + dy + .13, .2], [0, 0, 0], C.dark);
      for (const dx of [-.22, .22]) { const x = hx + dx, y = 1.55 + dy - .02;
        cyl(.095, .095, 1.3, [x, y, .2], [Math.PI / 2, 0, 0], 0x3c4231, { seg: 18 }); add(new THREE.SphereGeometry(.093, 16, 10, 0, 6.3, 0, 1.57), C.lens, { mat: 'gloss', m: M([x, y, .84], [Math.PI / 2, 0, 0], [1, 1.1, 1]), wear: 0 });
        cyl(.098, .098, .035, [x, y, .62], [Math.PI / 2, 0, 0], C.yellow, { seg: 18, wear: 0 }); cyl(.098, .098, .035, [x, y, .05], [Math.PI / 2, 0, 0], 0x6b4a2a, { seg: 18, wear: 0 });
        for (let k = 0; k < 4; k++) { const a = Math.PI / 4 + k * Math.PI / 2; box(.012, .1, .2, [x + Math.cos(a) * .125, y + Math.sin(a) * .125, -.36], [0, 0, a - Math.PI / 2], C.dark, { r: .003, wear: 0 }); } } }
  });

  /* ── 엔진 2개 ── */
  both(s => {
    const x = s * 1.02; add(loft([{ z: 1.0, x, w: .27, b: 2.62, t: 3.2, n: 2.6 }, { z: .75, x, w: .36, b: 2.52, t: 3.32, n: 2.8 }, { z: -.2, x, w: .4, b: 2.48, t: 3.38, n: 3.2 }, { z: -1.1, x, w: .37, b: 2.52, t: 3.32, n: 3.2 }, { z: -1.5, x: x + s * .03, w: .3, b: 2.6, t: 3.24, n: 3 }], 28, 3), C.od);
    add(new THREE.TorusGeometry(.24, .055, 10, 28), C.steel, { m: M([x, 2.91, 1.01], [0, 0, 0], [1, 1.12, 1]) }); cyl(.22, .22, .05, [x, 2.91, 1.0], [Math.PI / 2, 0, 0], C.rubber, { wear: 0 });
    add(new THREE.SphereGeometry(.12, 16, 10), C.steel, { m: M([x, 2.91, 1.02], [0, 0, 0], [1, 1, 1.3]) });
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; beam(V(x + Math.cos(a) * .1, 2.91 + Math.sin(a) * .1, 1.03), V(x + Math.cos(a) * .23, 2.91 + Math.sin(a) * .25, 1.03), .018, .05, C.dark, { wear: 0 }); }
    box(.42, .56, .85, [x + s * .1, 2.94, -1.85], [0, s * -.28, 0], C.od2, { r: .07 });      // 배기 냉각통
    for (let k = 0; k < 3; k++) box(.34, .13, .1, [x + s * .215, 2.76 + k * .18, -2.27], [0, s * -.28, 0], C.rubber, { r: .02, wear: 0 });
    for (let k = 0; k < 6; k++) box(.03, .28, .07, [x + s * .395, 2.92, .35 - k * .13], [0, 0, 0], C.dark, { r: .01, wear: 0 });
    box(.5, .4, .9, [s * .66, 2.85, -.2], [0, 0, 0], C.od2);
  });

  /* ── 바퀴 ── */
  const wheel = (x, y, z, r, w) => {
    const p = [[r * .5, -w / 2], [r * .82, -w / 2], [r * .96, -w * .36], [r, -w * .15], [r, w * .15], [r * .96, w * .36], [r * .82, w / 2], [r * .5, w / 2]].map(q => new THREE.Vector2(...q));
    add(crease(new THREE.LatheGeometry(p, 28)), C.rubber, { m: M([x, y, z], [0, 0, Math.PI / 2]), wear: 0 }); cyl(r * .54, r * .54, w * .72, [x, y, z], [0, 0, Math.PI / 2], C.od2, { seg: 24 }); cyl(r * .2, r * .2, w * 1.05, [x, y, z], [0, 0, Math.PI / 2], C.steel);
    for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; cyl(.022, .022, w * .82, [x, y + Math.cos(a) * r * .36, z + Math.sin(a) * r * .36], [0, 0, Math.PI / 2], C.steel, { seg: 8, wear: 0 }); }
  };
  both(s => { wheel(s * 1.05, .42, 1.35, .42, .3); beam(V(s * .62, 1.25, 2.35), V(s * .82, .44, 1.35), .17, .2, C.od2); rod(V(s * .7, 2.0, 1.75), V(s * .83, 1.3, 1.6), .1, C.od2, { seg: 14 }); rod(V(s * .83, 1.3, 1.6), V(s * .82, .5, 1.38), .06, C.steel, { seg: 14 }); rod(V(s * .8, .44, 1.35), V(s * 1.0, .42, 1.35), .07, C.steel); });
  wheel(0, .27, -6.45, .27, .2); both(s => beam(V(s * .13, .28, -6.45), V(s * .1, 1.0, -6.2), .05, .09, C.od2)); beam(V(-.12, 1.0, -6.2), V(.12, 1.0, -6.2), .1, .14, C.od2); beam(V(0, 1.0, -6.2), V(0, 2.3, -5.7), .13, .16, C.od2); rod(V(0, 1.05, -6.25), V(0, 2.4, -6.45), .05, C.steel);

  /* ── 꼬리 ── */
  add(plate([[-5.55, 2.35], [-6.75, 2.25], [-7.05, 2.75], [-7.55, 4.55], [-6.95, 4.62], [-6.25, 2.95]], .2, .05), C.od, { m: new THREE.Matrix4().makeRotationY(-Math.PI / 2) });
  { const w = plate([[-.42, 0], [0, .07], [.36, .05], [.45, 0], [.3, -.05]], 3.1, .015); add(w, C.od, { m: new THREE.Matrix4().makeTranslation(0, 2.36, -7.05).multiply(new THREE.Matrix4().makeRotationY(-Math.PI / 2)) }); }
  box(.22, .24, .4, [0, 2.36, -6.85], [0, 0, 0], C.od2); box(.1, .12, .1, [0, 4.72, -7.25], [0, 0, 0], 0xd8d8d0, { mat: 'gloss', wear: 0 });
  cyl(.15, .12, .32, [.22, 4.12, -7.05], [0, 0, Math.PI / 2], C.dark);

  /* ── 자잘한 부품 ── */
  rod(V(0, 1.12, 1.4), V(0, .82, 1.32), .02, C.dark); box(.02, .32, .22, [0, 1.0, .4], [.3, 0, 0], C.od2, { r: .006 }); box(.02, .34, .2, [0, 3.02, -3.6], [-.35, 0, 0], C.od2, { r: .006 }); rod(V(0, 2.7, -4.6), V(0, 3.3, -4.95), .014, C.dark);
  beam(V(0, 2.42, 4.72), V(0, 2.75, 4.95), .03, .09, C.steel); beam(V(0, 1.2, 4.35), V(0, .98, 4.62), .03, .09, C.steel);          // 전선 절단기
  both(s => { box(.16, .2, .1, [s * .5, 2.05, 4.5], [0, s * .6, 0], C.dark); cyl(.06, .06, .05, [s * .54, 2.07, 4.56], [Math.PI / 2, 0, s * -.6], C.lens, { mat: 'gloss', wear: 0 }); box(.08, .28, .4, [s * .33, 2.42, -4.35], [0, 0, 0], C.dark); for (let i = 0; i < 6; i++) box(.02, .07, .07, [s * .375, 2.35 + (i % 2) * .13, -4.48 + (i >> 1) * .13], [0, 0, 0], C.steel, { r: .008, wear: 0 });
    for (const [z, y] of [[2.9, 1.98], [1.9, 2.3], [.6, 2.4]]) { rod(V(s * .66, y, z), V(s * .78, y, z), .014, C.dark); rod(V(s * .66, y, z - .28), V(s * .78, y, z - .28), .014, C.dark); rod(V(s * .78, y, z), V(s * .78, y, z - .28), .016, C.dark); }
    box(.3, .02, .9, [s * .8, 2.075, 2.3], [0, 0, 0], C.rubber, { r: .008, wear: 0 }); box(.2, .1, .05, [s * .82, 1.85, 4.1], [0, s * .5, 0], 0xe8e2c8, { mat: 'gloss', wear: 0 }); });

  /* ── 주 회전날개(따로 돈다) ── */
  const HY = 4.36, hub = { group: 'rotor' };
  cyl(.2, .17, .75, [0, 4.05, 0], [0, 0, 0], C.dark); cyl(.36, .36, .08, [0, 3.95, 0], [0, 0, 0], C.steel, { seg: 28 }); cyl(.13, .13, .75, [0, 4.55, 0], [0, 0, 0], C.steel);
  cyl(.34, .3, .16, [0, 0, 0], [0, 0, 0], C.dark, { ...hub, seg: 28 }); cyl(.22, .2, .28, [0, 0, 0], [0, 0, 0], C.steel, { ...hub });
  for (let k = 0; k < 4; k++) {
    const rot = new THREE.Matrix4().makeRotationY(k * Math.PI / 2 + Math.PI / 4), n = parts.length;
    box(.7, .1, .26, [.55, 0, 0], [0, 0, 0], C.dark, hub); box(.55, .17, .2, [1.0, 0, 0], [0, 0, 0], C.od2, hub); cyl(.05, .05, .26, [.82, 0, .02], [0, 0, 0], C.steel, hub); cyl(.05, .05, .24, [1.18, 0, 0], [0, 0, 0], C.steel, hub);
    rod(V(.42, -.4, .22), V(.8, -.04, .22), .03, C.steel, hub); rod(V(.45, .09, -.2), V(1.0, .1, -.16), .035, C.steel, hub);
    const S = new THREE.Shape([[1.2, -.14], [1.55, -.27], [5.6, -.27], [6.15, -.02], [6.15, .2], [5.6, .25], [1.55, .25], [1.2, .14]].map(q => new THREE.Vector2(...q)));
    const g = new THREE.ExtrudeGeometry(S, { depth: .03, bevelEnabled: true, bevelThickness: .02, bevelSize: .025, bevelSegments: 2 }); g.rotateX(-Math.PI / 2); const gp = g.attributes.position; for (let i = 0; i < gp.count; i++) { const u = Math.max(0, gp.getX(i) - 1.2) / 5; gp.setY(i, gp.getY(i) - .3 * u * u - gp.getZ(i) * .12); }
    g.computeVertexNormals(); add(smooth(g, 40), 0x2d302e, hub);
    const tip = box(.16, .058, .5, [5.45, -.215, .01], [0, 0, 0], C.yellow, { ...hub, r: .01, wear: 0 }); tip.rotateX(0);
    for (let i = n; i < parts.length; i++) parts[i].g.applyMatrix4(rot);
  }
  // 회전날개 위 레이더(안 돈다)
  add(crease(new THREE.LatheGeometry([[0, -.3], [.3, -.29], [.56, -.2], [.66, -.06], [.66, .06], [.55, .2], [.32, .29], [0, .32]].map(q => new THREE.Vector2(...q)), 40)), C.od, { m: M([0, 5.12, 0]) }); cyl(.27, .22, .16, [0, 4.8, 0], [0, 0, 0], C.dark, { seg: 24 }); add(new THREE.TorusGeometry(.662, .018, 6, 44), C.dark, { m: M([0, 5.12, 0], [Math.PI / 2, 0, 0]), wear: 0 });

  /* ── 꼬리 회전날개(가위 모양 4날) ── */
  const tr = { group: 'tail' }; cyl(.1, .1, .2, [0, 0, 0], [0, 0, Math.PI / 2], C.steel, tr);
  for (const [a, x] of [[0, .05], [180, .05], [55, -.05], [235, -.05]]) { const n = parts.length; box(.05, .3, .1, [x, .2, 0], [0, 0, 0], C.dark, tr); box(.035, .88, .21, [x, .74, 0], [0, .12, 0], 0x2d302e, { ...tr, r: .015 }); box(.038, .1, .212, [x, 1.1, 0], [0, .12, 0], C.yellow, { ...tr, r: .01, wear: 0 }); const m = new THREE.Matrix4().makeRotationX(a * Math.PI / 180); for (let i = n; i < parts.length; i++) parts[i].g.applyMatrix4(m); }

  /* ── 합치기 · 칠 · 그을음 굽기 ── */
  const OFF = { body: V(0, 0, 0), rotor: V(0, HY, 0), tail: V(.44, 4.12, -7.05) }, vox = .09, O = V(-7, -.1, -8), D = [156, 64, 156], occ = new Uint8Array(D[0] * D[1] * D[2]);
  const at = (x, y, z) => { const i = (x - O.x) / vox | 0, j = (y - O.y) / vox | 0, k = (z - O.z) / vox | 0; return i < 0 || j < 0 || k < 0 || i >= D[0] || j >= D[1] || k >= D[2] ? -1 : (k * D[1] + j) * D[0] + i; };
  for (const p of parts) { if (p.g.index) p.g = p.g.toNonIndexed(); if (p.group !== 'body' || p.mat === 'glass') continue; const q = p.g.attributes.position;
    for (let i = 0; i < q.count; i += 3) { const A = V().fromBufferAttribute(q, i), B = V().fromBufferAttribute(q, i + 1).sub(A), E = V().fromBufferAttribute(q, i + 2).sub(A), n = Math.min(60, Math.ceil(Math.max(B.length(), E.length(), B.distanceTo(E)) / (vox * .7))); for (let u = 0; u <= n; u++) for (let v = 0; v <= n - u; v++) { const t = at(A.x + B.x * u / n + E.x * v / n, A.y + B.y * u / n + E.y * v / n, A.z + B.z * u / n + E.z * v / n); if (t >= 0) occ[t] = 1; } } }
  const dirs = []; for (let i = 0; i < 40; i++) { const y = 1 - (i + .5) / 20, r = Math.sqrt(1 - y * y), a = i * 2.39996; dirs.push([r * Math.cos(a), y, r * Math.sin(a)]); }
  const cache = new Map(), ao = (x, y, z, nx, ny, nz) => { const key = [x, y, z].map(v => Math.round(v * 40)).join() + [nx, ny, nz].map(v => Math.round(v * 3)).join(); let c = cache.get(key); if (c !== undefined) return c; let s = 0, w = 0;
    for (const [a, b, d] of dirs) { const dt = a * nx + b * ny + d * nz; if (dt < .15) continue; w += dt; let hit = 0; for (let t = 2.1; t < 13; t += 1) { const px = x + nx * vox * 1.1 + a * vox * t, py = y + ny * vox * 1.1 + b * vox * t, pz = z + nz * vox * 1.1 + d * vox * t; if (py < 0) { hit = .35; break; } const o = at(px, py, pz); if (o >= 0 && occ[o]) { hit = 1 - t / 18; break; } } s += dt * hit; }
    c = 1 - .82 * s / w; cache.set(key, c); return c; };
  const tex = paintTextures(), mats = {
    paint: new THREE.MeshStandardMaterial({ name: 'paint', vertexColors: true, map: tex.map, normalMap: tex.normalMap, normalScale: new THREE.Vector2(.9, .9), roughnessMap: tex.rm, roughness: .92, metalness: .12 }),
    gloss: new THREE.MeshStandardMaterial({ name: 'gloss', vertexColors: true, roughness: .12, metalness: .25 }),
    glass: new THREE.MeshStandardMaterial({ name: 'glass', color: 0x14242a, roughness: .05, metalness: .7, transparent: true, opacity: .7, side: THREE.DoubleSide, depthWrite: false }) };
  const root = new THREE.Group(), groups = {}, tmp = new THREE.Color(), hot = new THREE.Color(0xa9ab9a); root.name = 'AH-64E';
  for (const k of ['body', 'rotor', 'tail']) { groups[k] = new THREE.Group(); groups[k].name = k; groups[k].position.copy(OFF[k]); root.add(groups[k]); }
  const bins = {}; let tris = 0;
  for (const { g, color, mat, group, wear } of parts) {
    const p = g.attributes.position, n = g.attributes.normal, col = new Float32Array(p.count * 3), uv = new Float32Array(p.count * 2), base = new THREE.Color(color); tris += p.count / 3;
    for (let i = 0; i < p.count; i++) {
      const f = i - i % 3, ax = Math.abs(n.getX(f) + n.getX(f + 1) + n.getX(f + 2)), ay = Math.abs(n.getY(f) + n.getY(f + 1) + n.getY(f + 2)), az = Math.abs(n.getZ(f) + n.getZ(f + 1) + n.getZ(f + 2)), x = p.getX(i), y = p.getY(i), z = p.getZ(i), S = 2.6;
      const [u, v] = ax >= ay && ax >= az ? [z, y] : ay >= az ? [z, x] : [x, y]; uv[2 * i] = u / S; uv[2 * i + 1] = v / S;
      const mx = Math.max(Math.abs(n.getX(i)), Math.abs(n.getY(i)), Math.abs(n.getZ(i))), edge = wear && g.type === 'RoundedBoxGeometry' && mx < .93 ? .15 : 0; tmp.copy(base).lerp(hot, edge);
      const a = group === 'body' && mat !== 'glass' ? ao(x, y, z, n.getX(i), n.getY(i), n.getZ(i)) : .95, grime = group === 'body' ? .9 + .1 * Math.min(1, y / 1.6) : 1; tmp.multiplyScalar(a * grime); col.set([tmp.r, tmp.g, tmp.b], 3 * i);
    }
    const o = new THREE.BufferGeometry(); o.setAttribute('position', p.clone()); o.setAttribute('normal', n.clone()); o.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); o.setAttribute('color', new THREE.BufferAttribute(col, 3)); (bins[group + ':' + mat] ??= []).push(o);
  }
  let calls = 0; for (const k in bins) { const [g, m] = k.split(':'), mesh = new THREE.Mesh(mergeVertices(mergeGeometries(bins[k]), 1e-4), mats[m]); mesh.name = k.replace(':', '_'); mesh.castShadow = m !== 'glass'; mesh.receiveShadow = true; groups[g].add(mesh); calls++; }
  return { root, rotor: groups.rotor, tail: groups.tail, mats, tris: Math.round(tris), calls, parts: parts.length };
}
