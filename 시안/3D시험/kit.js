// 입체 모형 공용 부품: 도형 조립 + 그을음(주변 가림) 굽기. 단위 m, 앞 = +Z, 위 = +Y, 바닥 = 0
import * as THREE from 'three';
import { RoundedBoxGeometry } from './lib/RoundedBoxGeometry.js';
import { mergeGeometries, mergeVertices } from './lib/BufferGeometryUtils.js';
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const C = { od: 0x3f4630, od2: 0x363d2a, dark: 0x24272a, steel: 0x6d7073, rubber: 0x17181a, sand: 0x8a8258, yellow: 0xc9a227, lens: 0x0d1a22 };

function rand(seed) { return () => (seed = (seed * 16807) % 2147483647) / 2147483647; }

function blobs(a, N, r, soft) {                              // 위장무늬: 물결진 큰 얼룩
  for (const [c, n, s0] of (soft ? [['#6f5c3c', 4, 170], ['#4a5a2c', 5, 150]] : [['#7b6044', 7, 150], ['#a39a6c', 5, 105], ['#2c2f26', 7, 100]])) for (let i = 0; i < n; i++) {
    const cx = r() * N, cy = r() * N, s = s0 * (.75 + r() * .6), ph = r() * 6, st = 1 + r() * .9, rt = r() * 3; a.fillStyle = c;
    for (const dx of [0, N, -N]) for (const dy of [0, N, -N]) { a.beginPath(); for (let k = 0; k <= 60; k++) { const t = k / 60 * 2 * Math.PI, q = s * (1 + .22 * Math.sin(3 * t + ph) + .13 * Math.sin(5 * t + 2 * ph)), x = q * st * Math.cos(t), y = q / st * Math.sin(t); a.lineTo(cx + dx + x * Math.cos(rt) - y * Math.sin(rt), cy + dy + x * Math.sin(rt) + y * Math.cos(rt)); } a.fill(); }
  }
}

function paintTextures(camo, soft) {
  const N = 1024, r = rand(77);
  const mk = () => { const c = document.createElement('canvas'); c.width = c.height = N; return c; };
  const col = mk(), h = mk(), a = col.getContext('2d'), b = h.getContext('2d');
  a.fillStyle = camo ? (soft ? '#6d8040' : '#59663a') : '#e4e4e4'; a.fillRect(0, 0, N, N); if (camo) blobs(a, N, r, soft); b.fillStyle = '#808080'; b.fillRect(0, 0, N, N);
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
    ri.data[i] = 255; ri.data[i + 1] = Math.min(255, 255 - (camo ? 12 : ci[i] - 205) * .9); ri.data[i + 2] = 255; ri.data[i + 3] = 255;
  }
  nc.putImageData(ni, 0, 0); rc.putImageData(ri, 0, 0);
  const T = (c, srgb) => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
  return { map: T(col, true), normalMap: T(nm), rm: T(rm) };
}

export function createKit(soft) {
  const parts = [];
  const add = (g, color, { mat = 'paint', group = 'body', wear = 1, m } = {}) => { if (m) g.applyMatrix4(m); parts.push({ g, color, mat, group, wear }); return g; };
  const M = (p, rot = [0, 0, 0], s = [1, 1, 1]) => new THREE.Matrix4().compose(V(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), V(...s));
  const box = (w, h, d, p, rot, color = C.od, o = {}) => add(new RoundedBoxGeometry(w, h, d, Math.min(w, h, d) < .3 ? 1 : 2, Math.min(o.r ?? .05, w * .3, h * .3, d * .3)), color, { ...o, m: M(p, rot) });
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
  // 위·아래 다각형을 이은 각진 덩어리(점 순서 같게, [x,y,z])
  const slab = (bot, top) => {
    const n = bot.length, p = [], tri = (...v) => v.forEach(q => p.push(...q)); for (let i = 0; i < n; i++) { const j = (i + 1) % n; tri(bot[i], bot[j], top[j]); tri(bot[i], top[j], top[i]); if (i > 0 && i < n - 1) { tri(top[0], top[i], top[i + 1]); tri(bot[0], bot[i + 1], bot[i]); } }
    let vol = 0; for (let i = 0; i < p.length; i += 9) vol += V(...p.slice(i, i + 3)).dot(V(...p.slice(i + 3, i + 6)).cross(V(...p.slice(i + 6, i + 9))));
    if (vol < 0) for (let i = 0; i < p.length; i += 9) { const q = p.slice(i + 3, i + 6); p.splice(i + 3, 3, ...p.slice(i + 6, i + 9)); p.splice(i + 6, 3, ...q); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); return g;
  };
  const mir = pts => [...pts, ...pts.slice().reverse().map(([x, ...r]) => [-x, ...r])];      // 오른쪽 점만 주면 좌우 대칭
  const side = (pts, th, x = 0, bevel = .03) => { const g = plate(pts, th, bevel); g.applyMatrix4(new THREE.Matrix4().makeTranslation(x, 0, 0).multiply(new THREE.Matrix4().makeRotationY(-Math.PI / 2))); return g; };   // 옆모습 [z,y]
  const tire = (x, y, z, r, w, hub = C.od2) => {
    const p = [[r * .5, -w / 2], [r * .82, -w / 2], [r * .96, -w * .36], [r, -w * .15], [r, w * .15], [r * .96, w * .36], [r * .82, w / 2], [r * .5, w / 2]].map(q => new THREE.Vector2(...q));
    add(crease(new THREE.LatheGeometry(p, 28)), C.rubber, { m: M([x, y, z], [0, 0, Math.PI / 2]), wear: 0 }); cyl(r * .56, r * .56, w * .8, [x, y, z], [0, 0, Math.PI / 2], hub, { seg: 24 }); cyl(r * .22, r * .22, w * 1.06, [x, y, z], [0, 0, Math.PI / 2], C.steel);
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; cyl(.022, .022, w * .9, [x, y + Math.cos(a) * r * .4, z + Math.sin(a) * r * .4], [0, 0, Math.PI / 2], C.steel, { seg: 8, wear: 0 }); }
  };
  // 궤도: 바퀴 원 [z,y,r]들을 감싸는 고리를 따라 마디를 놓는다
  const track = (x, w, wheels, pitch = .17) => {
    const pt = []; for (const [z, y, r] of wheels) for (let k = 0; k < 36; k++) { const a = k * Math.PI / 18; pt.push([z + (r + .035) * Math.cos(a), y + (r + .035) * Math.sin(a)]); }
    pt.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const half = L => { const h = []; for (const p of L) { while (h.length > 1 && cr(h.at(-2), h.at(-1), p) <= 0) h.pop(); h.push(p); } h.pop(); return h; }, H = [...half(pt), ...half(pt.reverse())];
    let L = 0; const seg = H.map((a, i) => { const b = H[(i + 1) % H.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); L += l; return [a, b, l]; }), n = Math.round(L / pitch); let s = 0, i = 0;
    for (let k = 0; k < n; k++) { const d = k / n * L; while (d > s + seg[i][2]) s += seg[i++][2]; const [a, b, l] = seg[i], u = (d - s) / l, z = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u, an = -Math.atan2(b[1] - a[1], b[0] - a[0]);
      box(w, .06, L / n * .86, [x, y, z], [an, 0, 0], soft ? 0x5b5e58 : 0x2b2c2c, { r: .012, wear: 0 }); for (const e of [-.27, .27]) box(w * .4, .045, L / n * .5, [x + e * w, y + Math.cos(an) * -.04, z - Math.sin(an) * .04], [an, 0, 0], soft ? 0x3a3c38 : C.rubber, { r: .01, wear: 0 }); }
  };
  const mg = (x, y, z, k = 1) => { box(.13 * k, .14 * k, .62 * k, [x, y, z], [0, 0, 0], C.dark); cyl(.03 * k, .024 * k, .95 * k, [x, y + .01, z + .75 * k], [Math.PI / 2, 0, 0], C.steel, { seg: 10 }); box(.16 * k, .18 * k, .24 * k, [x + .16 * k, y, z], [0, 0, 0], C.od2); cyl(.04, .05, .3, [x, y - .18, z], [0, 0, 0], C.dark); };
  const hatch = (x, y, z, r) => { cyl(r, r, .09, [x, y, z], [0, 0, 0], C.od2, { seg: 28 }); cyl(r * .78, r * .74, .07, [x, y + .07, z], [0, 0, 0], C.od, { seg: 28 }); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; box(.16, .09, .08, [x + Math.sin(a) * r * 1.02, y + .06, z + Math.cos(a) * r * 1.02], [0, a, 0], C.lens, { mat: 'gloss', wear: 0, r: .02 }); } };
  const finish = ({ name, rotor, tail, skip, line }) => {
  /* ── 합치기 · 칠 · 그을음 굽기 ── */
  const OFF = { body: V(0, 0, 0), rotor: V(...(rotor || [0, 0, 0])), tail: V(...(tail || [0, 0, 0])) };
  if (skip) for (let i = parts.length - 1; i >= 0; i--) { const g = parts[i].g; g.computeBoundingBox(); const s = g.boundingBox.getSize(V()), q = [s.x, s.z].sort((a, b) => a - b); if (q[1] < skip) parts.splice(i, 1); }      // 작은 그림에서 안 보이는 부스러기 제거
  const bb = new THREE.Box3(); for (const p of parts) if (p.group === 'body') { p.g.computeBoundingBox(); bb.union(p.g.boundingBox); }
  const vox = .09, O = bb.min.clone().addScalar(-.3), D = bb.max.clone().sub(O).addScalar(.3).toArray().map(v => Math.ceil(v / vox)), occ = new Uint8Array(D[0] * D[1] * D[2]);
  const at = (x, y, z) => { const i = (x - O.x) / vox | 0, j = (y - O.y) / vox | 0, k = (z - O.z) / vox | 0; return i < 0 || j < 0 || k < 0 || i >= D[0] || j >= D[1] || k >= D[2] ? -1 : (k * D[1] + j) * D[0] + i; };
  for (const p of parts) { if (p.g.index) p.g = p.g.toNonIndexed(); if (p.group !== 'body' || p.mat === 'glass') continue; const q = p.g.attributes.position;
    for (let i = 0; i < q.count; i += 3) { const A = V().fromBufferAttribute(q, i), B = V().fromBufferAttribute(q, i + 1).sub(A), E = V().fromBufferAttribute(q, i + 2).sub(A), n = Math.min(60, Math.ceil(Math.max(B.length(), E.length(), B.distanceTo(E)) / (vox * .7))); for (let u = 0; u <= n; u++) for (let v = 0; v <= n - u; v++) { const t = at(A.x + B.x * u / n + E.x * v / n, A.y + B.y * u / n + E.y * v / n, A.z + B.z * u / n + E.z * v / n); if (t >= 0) occ[t] = 1; } } }
  const dirs = []; for (let i = 0; i < 40; i++) { const y = 1 - (i + .5) / 20, r = Math.sqrt(1 - y * y), a = i * 2.39996; dirs.push([r * Math.cos(a), y, r * Math.sin(a)]); }
  const cache = new Map(), ao = (x, y, z, nx, ny, nz) => { const key = [x, y, z].map(v => Math.round(v * 40)).join() + [nx, ny, nz].map(v => Math.round(v * 3)).join(); let c = cache.get(key); if (c !== undefined) return c; let s = 0, w = 0;
    for (const [a, b, d] of dirs) { const dt = a * nx + b * ny + d * nz; if (dt < .15) continue; w += dt; let hit = 0; for (let t = 2.1; t < 13; t += 1) { const px = x + nx * vox * 1.1 + a * vox * t, py = y + ny * vox * 1.1 + b * vox * t, pz = z + nz * vox * 1.1 + d * vox * t; if (py < 0) { hit = .35; break; } const o = at(px, py, pz); if (o >= 0 && occ[o]) { hit = 1 - t / 18; break; } } s += dt * hit; }
    c = 1 - .82 * s / w; cache.set(key, c); return c; };
  const tex = paintTextures(), cam = parts.some(p => p.mat === 'camo') && paintTextures(true, soft), mats = {
    paint: new THREE.MeshStandardMaterial({ name: 'paint', vertexColors: true, map: tex.map, normalMap: tex.normalMap, normalScale: new THREE.Vector2(.9, .9), roughnessMap: tex.rm, roughness: .92, metalness: .12 }),
    gloss: new THREE.MeshStandardMaterial({ name: 'gloss', vertexColors: true, roughness: .12, metalness: .25 }),
    glass: new THREE.MeshStandardMaterial({ name: 'glass', color: 0x14242a, roughness: .05, metalness: .7, transparent: true, opacity: .7, side: THREE.DoubleSide, depthWrite: false }) };
  if (cam) mats.camo = new THREE.MeshStandardMaterial({ name: 'camo', vertexColors: true, map: cam.map, normalMap: cam.normalMap, normalScale: new THREE.Vector2(.7, .7), roughnessMap: cam.rm, roughness: .95, metalness: .06 });
  const root = new THREE.Group(), groups = {}, tmp = new THREE.Color(), hot = new THREE.Color(0xa9ab9a); root.name = name;
  for (const k of ['body', 'rotor', 'tail']) { groups[k] = new THREE.Group(); groups[k].name = k; groups[k].position.copy(OFF[k]); root.add(groups[k]); }
  const bins = {}; let tris = 0;
  for (const { g, color, mat, group, wear } of parts) {
    const p = g.attributes.position, n = g.attributes.normal, col = new Float32Array(p.count * 3), uv = new Float32Array(p.count * 2), base = new THREE.Color(color); tris += p.count / 3;
    for (let i = 0; i < p.count; i++) {
      const f = i - i % 3, ax = Math.abs(n.getX(f) + n.getX(f + 1) + n.getX(f + 2)), ay = Math.abs(n.getY(f) + n.getY(f + 1) + n.getY(f + 2)), az = Math.abs(n.getZ(f) + n.getZ(f + 1) + n.getZ(f + 2)), x = p.getX(i), y = p.getY(i), z = p.getZ(i), S = mat === 'camo' ? 4.6 : 2.6;
      const [u, v] = ax >= ay && ax >= az ? [z, y] : ay >= az ? [z, x] : [x, y]; uv[2 * i] = u / S; uv[2 * i + 1] = v / S;
      const mx = Math.max(Math.abs(n.getX(i)), Math.abs(n.getY(i)), Math.abs(n.getZ(i))), edge = wear && g.type === 'RoundedBoxGeometry' && mx < .93 ? .15 : 0; tmp.copy(base).lerp(hot, edge);
      const a = group === 'body' && mat !== 'glass' ? ao(x, y, z, n.getX(i), n.getY(i), n.getZ(i)) : .95, grime = group === 'body' ? .9 + .1 * Math.min(1, y / 1.6) : 1; tmp.multiplyScalar(a * grime); col.set([tmp.r, tmp.g, tmp.b], 3 * i);
    }
    const o = new THREE.BufferGeometry(); o.setAttribute('position', p.clone()); o.setAttribute('normal', n.clone()); o.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); o.setAttribute('color', new THREE.BufferAttribute(col, 3)); (bins[group + ':' + mat] ??= []).push(o);
  }
  let calls = 0; for (const k in bins) { const [g, m] = k.split(':'), mesh = new THREE.Mesh(mergeVertices(mergeGeometries(bins[k]), 1e-4), mats[m]); mesh.name = k.replace(':', '_'); mesh.castShadow = m !== 'glass'; mesh.receiveShadow = true; groups[g].add(mesh); calls++; }
  if (line) {                                               // 굵은 검은 테두리(뒤집힌 껍데기)
    const lm = new THREE.MeshBasicMaterial({ color: 0x0c0f08, side: THREE.BackSide }), shell = gr => { const ls = parts.filter(p => p.group === gr && p.mat !== 'glass').map(p => {
      const c = new THREE.BufferGeometry(); c.setAttribute('position', p.g.attributes.position.clone()); const m = mergeVertices(c, 1e-3); m.computeVertexNormals(); const q = m.attributes.position, n = m.attributes.normal; m.computeBoundingBox(); const s = m.boundingBox.getSize(V()), k = Math.min(line, Math.max(s.x, s.y, s.z) * .3);
      for (let i = 0; i < q.count; i++) q.setXYZ(i, q.getX(i) + n.getX(i) * k, q.getY(i) + n.getY(i) * k, q.getZ(i) + n.getZ(i) * k); m.deleteAttribute('normal'); return m; });
      if (ls.length) { const e = new THREE.Mesh(mergeGeometries(ls), lm); e.name = 'line'; groups[gr].add(e); calls++; } }; ['body', 'rotor', 'tail'].forEach(shell);
  }
  return { root, rotor: groups.rotor, tail: groups.tail, mats, tris: Math.round(tris), calls, parts: parts.length };
  };
  return { parts, add, M, box, cyl, beam, rod, crease, smooth, loft, plate, both, slab, mir, side, tire, track, mg, hatch, finish };
}
