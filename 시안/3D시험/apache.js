// AH-64E 아파치. game = 게임 화면용 과장판(몸통·무장 굵게, 길이 짧게, 테두리)
import * as THREE from 'three';
import { RoundedBoxGeometry } from './lib/RoundedBoxGeometry.js';
import { createKit, V, C } from './kit.js';

export function buildApache(game) {
  const { parts, add, M, box, cyl, beam, rod, crease, smooth, loft, plate, both, finish } = createKit();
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
    const rot = new THREE.Matrix4().makeRotationY(k * Math.PI / 2 + Math.PI / 4).multiply(new THREE.Matrix4().makeScale(game ? .82 : 1, 1, game ? 2.1 : 1)), n = parts.length;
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

  if (game) for (const p of parts) {
    if (p.g.index) p.g = p.g.toNonIndexed(); const q = p.g.attributes.position;
    if (p.group === 'body') { p.g.computeBoundingBox(); const b = p.g.boundingBox, gun = b.max.y < 1.2 && b.min.z > 2.6; for (let i = 0; i < q.count; i++) { let x = q.getX(i), y = q.getY(i), z = q.getZ(i); if (b.min.y > 4.5) { q.setXYZ(i, x * 1.3, y, z * 1.3); continue; } if (gun) { x *= 1.9; z = 3 + (z - 3) * 1.75; } const tl = Math.max(0, -z - 3) / 4; q.setXYZ(i, x * (1.62 + tl * .35), y, z > 0 ? z * .9 : z * .8); } }
    p.g.computeVertexNormals(); smooth(p.g, 40);
  }
  return finish({ name: 'AH-64E', rotor: [0, HY, 0], tail: [.44 * (game ? 1.8 : 1), 4.12, -7.05 * (game ? .8 : 1)], skip: game && .22, line: game && .1 });
}
