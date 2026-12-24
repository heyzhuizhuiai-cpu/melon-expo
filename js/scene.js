// 瓜點聲活｜虛擬展場。單位：公尺。圓心是大西瓜，+Z 朝中山路，角度 a：0＝右、90＝前、-90＝公所
(() => {
const t0 = performance.now(), T = THREE, A = window.ATLAS, Q = new URLSearchParams(location.search), SHOT = Q.get('shot');
const C = { g2: '#2E7D46', g: '#6CAD32', r: '#E0636A', cr: '#FFFDF7', y: '#D5CB62', ink: '#1E2A1F', wood: '#CFA36C', wood2: '#B98C56' };
const PALE = { g2: '#A9CCB0', r: '#F3C0C0', g: '#C6DEAB', y: '#EEE8B8' }, SKY = '#E4EEE9';
const rad = d => d * Math.PI / 180, V = (x, y, z) => new T.Vector3(x, y, z);

/* ── 合併幾何：一攤＝一個網格，手機也跑得動 ── */
const M4 = (x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0, s = 1) => new T.Matrix4().compose(V(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ')), Array.isArray(s) ? V(...s) : V(s, s, s));
class Batch {
  constructor(base = new T.Matrix4()) { this.base = base; this.p = []; this.n = []; this.u = []; this.c = []; this.i = []; }
  // t：貼圖名稱，或 (頂點編號)=>名稱
  add(geo, m, color = C.cr, t = null) {
    const M = this.base.clone().multiply(m), N = new T.Matrix3().getNormalMatrix(M), P = geo.attributes.position, G = geo.attributes.normal, U = geo.attributes.uv, off = this.p.length / 3, a = V(), b = V(), w = new T.Color('#fff'), col = new T.Color(color);
    for (let i = 0; i < P.count; i++) {
      a.fromBufferAttribute(P, i).applyMatrix4(M); b.fromBufferAttribute(G, i).applyMatrix3(N).normalize();
      const k = typeof t === 'function' ? t(i) : t, r = A.map[k || 'white'], c = k ? w : col; if (!r) throw Error('沒有貼圖 ' + k);
      const u = k ? U.getX(i) : .5, v = k ? U.getY(i) : .5;
      this.p.push(a.x, a.y, a.z); this.n.push(b.x, b.y, b.z); this.c.push(c.r, c.g, c.b);
      this.u.push((r[0] + 1 + u * (r[2] - 2)) / A.w, 1 - (r[1] + 1 + (1 - v) * (r[3] - 2)) / A.h);
    }
    const I = geo.index ? geo.index.array : [...Array(P.count).keys()], p = this.p, n = this.n;
    for (let i = 0; i < I.length; i += 3) { let [x, y, z] = [I[i] + off, I[i + 1] + off, I[i + 2] + off]; const X = x * 3, Y = y * 3, Z = z * 3, ax = p[Y] - p[X], ay = p[Y + 1] - p[X + 1], az = p[Y + 2] - p[X + 2], bx = p[Z] - p[X], by = p[Z + 1] - p[X + 1], bz = p[Z + 2] - p[X + 2]; if ((ay * bz - az * by) * n[X] + (az * bx - ax * bz) * n[X + 1] + (ax * by - ay * bx) * n[X + 2] < 0) [y, z] = [z, y]; this.i.push(x, y, z); }
    return this;
  }
  // f：{pz:'貼圖',nz,px,nx,py}
  box(w, h, d, x, y, z, color, f, ry = 0, rx = 0, rz = 0) { const K = ['px', 'nx', 'py', 'ny', 'pz', 'nz']; return this.add(new T.BoxGeometry(w, h, d), M4(x, y, z, ry, rx, rz), color, f ? i => f[K[i >> 2]] : null); }
  cyl(r0, r1, h, x, y, z, color, t, seg = 20) { return this.add(new T.CylinderGeometry(r0, r1, h, seg), M4(x, y, z), color, t); }
  ball(r, x, y, z, color, t, s = 1, ry = 0) { return this.add(new T.SphereGeometry(r, 24, 16), M4(x, y, z, ry, 0, 0, s), color, t); }
  flat(w, d, x, y, z, color, t, ry = 0) { return this.add(new T.PlaneGeometry(w, d), M4(x, y, z, ry, -Math.PI / 2), color, t); }
  face(w, h, x, y, z, t, ry = 0, color) { return this.add(new T.PlaneGeometry(w, h), M4(x, y, z, ry), color, t); }
  mesh(cast = true) { const g = new T.BufferGeometry(), F = (k, a, n) => g.setAttribute(k, new T.Float32BufferAttribute(a, n)); F('position', this.p, 3); F('normal', this.n, 3); F('uv', this.u, 2); F('color', this.c, 3); g.setIndex(this.i); const m = new T.Mesh(g, mat); m.castShadow = cast; m.receiveShadow = true; S.add(m); return m; }
}
const geo = (p, n, u, i) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u || Array(p.length / 3 * 2).fill(.5), 2)); g.setIndex(i || [...Array(p.length / 3).keys()]); return g; };
// 地面扇形；h>0 時長成有厚度的長椅
function sector(r0, r1, a0, a1, h = 0) {
  const p = [], n = [], k = Math.max(2, Math.ceil(Math.abs(a1 - a0) / 3)), I = [], pt = (r, a) => [r * Math.cos(a), r * Math.sin(a)];
  const quad = (a, b, c, d, nn) => { const o = p.length / 3; [a, b, c, d].forEach((v, i) => { p.push(...v); n.push(...(nn[i] || nn[0])); }); I.push(o, o + 1, o + 2, o, o + 2, o + 3); };
  for (let i = 0; i < k; i++) { const a = rad(a0 + (a1 - a0) * i / k), b = rad(a0 + (a1 - a0) * (i + 1) / k), [x0, z0] = pt(r0, a), [x1, z1] = pt(r1, a), [x2, z2] = pt(r1, b), [x3, z3] = pt(r0, b);
    quad([x0, h, z0], [x1, h, z1], [x2, h, z2], [x3, h, z3], [[0, 1, 0]]);
    if (h) { const u = [Math.cos(a), 0, Math.sin(a)], v = [Math.cos(b), 0, Math.sin(b)], m = q => q.map(t => -t); quad([x1, 0, z1], [x1, h, z1], [x2, h, z2], [x2, 0, z2], [u, u, v, v]); quad([x0, 0, z0], [x0, h, z0], [x3, h, z3], [x3, 0, z3], [m(u), m(u), m(v), m(v)]);
      if (i === 0) quad([x0, 0, z0], [x1, 0, z1], [x1, h, z1], [x0, h, z0], [[Math.sin(a), 0, -Math.cos(a)]]); if (i === k - 1) quad([x3, 0, z3], [x2, 0, z2], [x2, h, z2], [x3, h, z3], [[-Math.sin(b), 0, Math.cos(b)]]); } }
  return geo(p, n, null, I);
}
// 四角錐屋頂：圖案由上往下投影，空拍時就是一面旗
function roof(w, d, h) { const c = [[-w / 2, d / 2], [w / 2, d / 2], [w / 2, -d / 2], [-w / 2, -d / 2]], p = [], n = [], u = []; for (let i = 0; i < 4; i++) { const a = c[i], b = c[(i + 1) % 4], A1 = V(a[0], 0, a[1]), B1 = V(b[0], 0, b[1]), P1 = V(0, h, 0), N = B1.clone().sub(A1).cross(P1.clone().sub(A1)).normalize(); [A1, B1, P1].forEach(q => { p.push(q.x, q.y, q.z); n.push(N.x, N.y, N.z); u.push(q.x / w + .5, .5 - q.z / d); }); } return geo(p, n, u); }
const extr = (pts, d, holes = []) => { const s = new T.Shape(pts.map(q => new T.Vector2(...q))); holes.forEach(h => s.holes.push(new T.Path(h.map(q => new T.Vector2(...q))))); return new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); };
const at = (r, a) => [r * Math.cos(rad(a)), r * Math.sin(rad(a))], face = a => Math.atan2(-Math.cos(rad(a)), -Math.sin(rad(a))); // 面向圓心

/* ── 場景、光線 ── */
const S = new T.Scene(); S.background = new T.Color(SKY); S.fog = new T.Fog(SKY, 95, 210);
const mobile = !SHOT && (matchMedia('(pointer:coarse)').matches || innerWidth < 760);
const cvs = document.getElementById('c'), R = new T.WebGLRenderer({ canvas: cvs, antialias: true, preserveDrawingBuffer: !!SHOT, powerPreference: 'high-performance' });
R.setPixelRatio(SHOT ? 1 : Math.min(devicePixelRatio, 2)); R.shadowMap.enabled = true;  R.shadowMap.type = T.PCFSoftShadowMap; R.shadowMap.autoUpdate = false;
S.add(new T.HemisphereLight('#FFFFFF', '#EFE9DA', 1.5));
const sun = new T.DirectionalLight('#FFF6E6', 1.95); sun.position.set(-19, 44, 42); sun.castShadow = true; const sm = SHOT ? 8192 : mobile ? 2048 : 4096; sun.shadow.mapSize.set(sm, sm); Object.assign(sun.shadow.camera, { left: -40, right: 40, top: 36, bottom: -36, near: 5, far: 130 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .04; sun.shadow.radius = 3; S.add(sun); const fill = new T.DirectionalLight('#FFFFFF', .95); fill.position.set(30, 14, 40); S.add(fill); const back = new T.DirectionalLight('#FFFFFF', .7); back.position.set(34, 12, -30); S.add(back); // 補光：讓招牌和拱門的顏色接近原色
const tex = new T.Texture(); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = Math.min(8, R.capabilities.getMaxAnisotropy());
const mat = new T.MeshLambertMaterial({ map: tex, vertexColors: true });

/* ── 小零件 ── */
const SKIN = '#EFCDA8', HAIR = '#3B352C', PEOPLE = [C.ink, C.g2, C.r, C.wood2, '#7C8F86', C.y, C.g];
function person(b, x, z, ry, c, s = 1, y = 0, legs = 1) { const m = (px, py, pz) => M4(x, y, z, ry, 0, 0, s).multiply(M4(px, py, pz)); b.add(new T.CapsuleGeometry(.19, .42, 4, 12), m(0, 1.08, 0), c); b.add(new T.SphereGeometry(.125, 16, 12), m(0, 1.58, 0), SKIN); b.add(new T.SphereGeometry(.14, 16, 10, 0, 6.3, 0, 1.5), m(0, 1.6, -.022).multiply(M4(0, 0, 0, 0, -.35)), HAIR); if (legs) [-.09, .09].forEach((k, i) => b.add(new T.CylinderGeometry(.075, .06, .8, 10), m(k, .4, i ? .07 : -.07), pants(c))); }
const pants = c => c === C.ink ? '#8A8F7C' : '#3A463C';
function sitter(b, x, z, ry, c, y = 0) { const m = (px, py, pz, rx = 0) => M4(x, y, z, ry).multiply(M4(px, py, pz, 0, rx)); b.add(new T.CapsuleGeometry(.19, .36, 4, 12), m(0, .38, 0), c); b.add(new T.SphereGeometry(.125, 16, 12), m(0, .84, 0), SKIN); b.add(new T.SphereGeometry(.14, 16, 10, 0, 6.3, 0, 1.5), m(0, .86, -.022, -.35), HAIR);[-.1, .1].forEach(k => b.add(new T.CylinderGeometry(.075, .06, .5, 10), m(k, .1, .3, Math.PI / 2), '#3A463C')); }
const melon = (b, r, x, y, z, ry = 0) => b.ball(r, x, y + r * .92, z, '', 'skin', [1, .94, 1], ry);
// 西瓜切片（半圓）
function slice(b, r, x, y, z, ry = 0) { const h = q => { const o = []; for (let i = 0; i <= 18; i++) o.push([q * Math.cos(Math.PI + Math.PI * i / 18), q * Math.sin(Math.PI + Math.PI * i / 18)]); return o; }; [[1, C.g2, .07], [.92, C.cr, .08], [.84, C.r, .09]].forEach(([k, c, d]) => b.add(extr(h(r * k), d), M4(x, y + r, z, ry).multiply(M4(0, 0, -d / 2)), c));[[-.4, -.25], [0, -.4], [.4, -.25]].forEach(([u, v]) => [1, -1].forEach(s => b.add(new T.SphereGeometry(r * .055, 8, 6), M4(x, y + r, z, ry).multiply(M4(u * r, v * r, s * .046, 0, 0, 0, [1, 1.7, .4])), C.ink))); }
const can = (b, x, y, z, s = 1, ry = 0) => { b.add(new T.CylinderGeometry(.066 * s, .066 * s, .19 * s, 20, 1, true), M4(x, y + .1 * s, z, ry), '', 'can'); b.cyl(.052 * s, .064 * s, .02 * s, x, y + .205 * s, z, '#C9CDD0'); };
const mbox = (b, s, x, y, z, ry = 0) => b.box(1.64 * s, 1.34 * s, .78 * s, x, y + .67 * s, z, '', { pz: 'b_front', nz: 'b_front', py: 'b_top', ny: 'b_top', px: 'b_side', nx: 'b_side' }, ry);
const cup = (b, x, y, z, c, h = .2) => { b.cyl(.075, .055, h, x, y + h / 2, z, '#FFFFFF'); b.cyl(.07, .07, .03, x, y + h, z, c); b.cyl(.01, .01, .16, x + .02, y + h + .07, z, C.g2, null, 6); };
const bowl = (b, x, y, z, top, r = .13) => { b.cyl(r, r * .6, .11, x, y + .055, z, C.cr); b.ball(r * .92, x, y + .1, z, top, null, [1, .8, 1]); };
const row = (n, w, f) => { for (let i = 0; i < n; i++) f(n > 1 ? -w / 2 + w * i / (n - 1) : 0, i); };
const PROD = {
  melon(b, y) { row(4, 1.9, x => melon(b, .23, x, y, 0, x)); slice(b, .3, -.62, y, .27); slice(b, .3, .35, y, .27);[[-1, 0], [-.45, 0], [.1, 0], [-.72, .42], [-.18, .42]].forEach(([x, h]) => melon(b, .27, x + .3, .02 + h, -1, x)); },
  mini(b, y) { row(6, 2.1, x => melon(b, .15, x, y, .1, x * 3)); row(5, 1.7, x => melon(b, .15, x, y, -.18, x * 5)); },
  ice(b, y) { row(5, 1.9, (x, i) => { bowl(b, x, y, .08, i % 2 ? '#F6D9D6' : C.r, .15); b.ball(.04, x, y + .24, .08, C.ink); }); },
  bun(b, y) { b.box(2.2, .05, .5, 0, y + .03, 0, C.wood2); row(6, 1.9, x => [-.12, .14].forEach(z => { b.ball(.13, x, y + .1, z, C.g, null, [1, .75, 1]); b.ball(.03, x - .05, y + .19, z, C.r); b.ball(.03, x + .05, y + .19, z, C.r); })); },
  gift(b, y) { row(4, 1.8, (x, i) => { b.box(.4, .24, .3, x, y + .12, 0, [C.r, C.y, C.g2, C.g][i]); b.box(.07, .25, .31, x, y + .125, 0, C.cr); }); row(3, 1.2, (x, i) => b.box(.36, .2, .26, x, y + .35, 0, [C.g2, C.r, C.y][i])); },
  can(b, y) { row(7, 2, (x, i) => can(b, x, y, .12, 1.3, -1.9 + i * .1)); row(6, 1.7, x => can(b, x, y, -.14, 1.3, -1.9)); can(b, 0, 1, -1.15, 4.6, -1.9); },
  juice(b, y) { row(6, 2, (x, i) => cup(b, x, y, .05, i % 2 ? C.r : '#EFA0A0')); melon(b, .22, -.9, y, -.22); },
  slush(b, y) { row(5, 1.8, x => { cup(b, x, y, .05, C.r, .26); b.ball(.075, x, y + .29, .05, '#F3A9A9'); }); },
  tofu(b, y) { row(5, 1.9, x => bowl(b, x, y, .05, '#F7E8D0', .14)); row(5, 1.9, x => b.ball(.035, x, y + .22, .05, C.r)); },
  soup(b, y) { b.cyl(.34, .3, .34, -.6, y + .17, 0, '#8E9A97'); b.cyl(.31, .31, .02, -.6, y + .35, 0, '#F0D6BE'); row(3, .9, x => bowl(b, x + .55, y, .06, '#F0D6BE', .14)); },
  coffee(b, y) { row(4, 1.2, x => cup(b, x + .4, y, .05, '#6B4A33', .18)); b.box(.5, .42, .36, -.75, y + .21, -.02, C.ink); b.box(.3, .1, .3, -.75, y + .47, -.02, C.cr); },
  mocktail(b, y) { row(5, 1.9, (x, i) => { const c = i % 2 ? [C.y, C.r] : [C.r, C.y]; b.cyl(.085, .07, .16, x, y + .08, .06, c[0]); b.cyl(.095, .085, .14, x, y + .23, .06, c[1]); b.cyl(.012, .012, .2, x + .03, y + .38, .06, C.g2, null, 6); }); melon(b, .2, -.62, y, -.24); melon(b, .2, .62, y, -.24); }, // 微醺西瓜吧：氣泡酒、啤酒和無酒精版都用高杯，跟海風特調的高腳杯區分
  mock(b, y) { row(6, 2, (x, i) => { b.cyl(.075, .02, .14, x, y + .2, .08, [C.r, C.y, '#F3A9A9'][i % 3]); b.cyl(.012, .012, .13, x, y + .07, .08, C.cr, null, 6); b.cyl(.055, .055, .012, x, y + .01, .08, C.cr); }); row(5, 1.7, (x, i) => { b.cyl(.05, .05, .24, x, y + .12, -.2, [C.g2, C.g, C.ink][i % 3]); b.cyl(.02, .035, .14, x, y + .3, -.2, [C.g2, C.g, C.ink][i % 3]); }); },
  print(b, y) { row(3, 1.7, (x, i) => { b.box(.5, .05, .42, x, y + .04, .02, C.wood2); b.flat(.4, .34, x, y + .07, .02, '', ['ball_cr_g2', 'arcs_cr_r', 'slice_cr_g2'][i]); }); PROD.bags(b); },
  bags(b) { row(4, 2, (x, i) => { b.box(.42, .46, .04, x, 1.78, -1.2, '', { pz: ['slice_cr_g2', 'ball_cr_g2', 'arcs_cr_r', 'turbine_cr_g2'][i], nz: 'white' }); b.cyl(.012, .012, .3, x - .1, 2.13, -1.2, C.cr, null, 6); b.cyl(.012, .012, .3, x + .1, 2.13, -1.2, C.cr, null, 6); }); b.box(2.6, .05, .05, 0, 2.27, -1.2, C.wood2); },
  goods(b, y) { PROD.bags(b); row(8, 2.1, (x, i) => b.add(new T.CylinderGeometry(.09, .09, .02, 20), M4(x, y + .1, .1, 0, 1.2), [C.r, C.g2, '#5E9CC0'][i % 3])); row(5, 1.6, (x, i) => b.box(.24, .02, .2, x, y + .02, -.18, [C.y, C.cr, C.g][i % 3])); },
  info(b, y) { row(4, 1.5, (x, i) => b.box(.26, .05, .36, x, y + .04, .04, [C.g2, C.cr, C.r, C.y][i])); b.box(.62, .5, .05, 1, y + .27, -.1, '', { pz: 'logo_g', nz: 'logo_g' }); },
  stamp(b, y) { b.cyl(.27, .3, .42, -.75, y + .21, 0, C.r); b.ball(.33, -.75, y + .68, 0, '#FFFFFF');[[.12, .1, C.g2], [-.14, .04, C.y], [.02, -.1, C.r], [-.06, .2, C.g], [.16, -.12, C.y]].forEach(([u, v, c]) => b.ball(.12, -.75 + u * 1.2, y + .68 + v, .2, c)); row(3, 1, (x, i) => { b.cyl(.09, .09, .06, x + .5, y + .03, .05, [C.r, C.g2, C.g][i]); b.ball(.06, x + .5, y + .14, .05, C.wood2); }); },
  box(b, y) { row(6, 4.6, (x, i) => mbox(b, .24, x, y, .02, (i - 2.5) * -.05)); row(4, 3.2, x => can(b, x, y, .28, 1.05, -1.9)); }
};

/* ── 攤位 ── */
/* ── 動畫 ── acts 裡每一項每格呼叫一次 (秒數, 間隔秒)。輸出簡報大圖（SHOT）時不動 */
const acts = [], LIVE = !SHOT;
// 會動的東西不進陰影貼圖，改把形狀沿著陽光壓扁到地上；stencil 讓重疊處不會變深
const FLAT = new T.Matrix4().set(1, 19 / 44, 0, 0, 0, 0, 0, .065, 0, -42 / 44, 1, 0, 0, 0, 0, 1);
const shade = new T.MeshBasicMaterial({ color: '#3A3426', transparent: true, opacity: .2, depthWrite: false, fog: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, stencilWrite: true, stencilRef: 1, stencilFunc: T.NotEqualStencilFunc, stencilZPass: T.ReplaceStencilOp });
const picks = [], blocks = []; // blocks：飛近時可能擋住鏡頭的東西和它的半徑
const solids = []; // 不畫出來的實心方塊：指到攤子中間的空隙也算這一攤，不會穿到後面
function stall(d) {
  const [x, z] = at(d.r, d.a), b = new Batch(M4(x, 0, z, face(d.a), 0, 0, d.s || 1)), w = d.wide ? 6.2 : 3, zc = C[d.z], n = d.wide ? 6 : 3;
  [-1, 1].forEach(i => [-1.42, 1.42].forEach(q => b.box(.13, 2.9, .13, i * (w / 2 - .07), 1.45, q, C.wood)));
  if (d.wide) b.box(.13, 2.9, .13, 0, 1.45, -1.42, C.wood);
  b.box(w + .12, .59, .1, 0, 2.6, 1.52, zc, { pz: 's_' + d.k }).box(w + .12, .59, .1, 0, 2.6, -1.52, zc, { nz: 's_' + d.k });
  [-1, 1].forEach(i => b.box(.1, .59, 2.96, i * (w / 2 + .01), 2.6, 0, zc));
  b.box(w - .28, .96, .66, 0, .48, .98, C.cr); const q = (w - .28) / n; for (let i = 0; i < n; i++) b.face(q, .94, -(w - .28) / 2 + q * (i + .5), .48, 1.315, d.t[i % d.t.length]);
  b.box(w - .1, .07, .84, 0, .995, .98, C.wood);
  b.box(w - .28, .95, .1, 0, .475, -1.38, zc);
  if (d.wide) { b.box(w + .5, .16, 3.5, 0, 2.97, 0, C.cr); for (let i = 0; i < 4; i++) b.flat(1.6, 3.3, -2.4 + i * 1.6, 3.056, 0, '', ['ball_g2_cr', 'bars_g_cr', 'bars_g_cr', 'ball_g2_cr'][i]); mbox(b, 2.05, 0, 3.05, 0); }
  else b.add(roof(w + .5, 3.5, .62), M4(0, 2.89, 0), '', d.roof);
  const pb = new Batch(b.base.clone().multiply(M4(0, 0, .98))); PROD[d.p](pb, 1.03); // 商品跟著櫃台
  const o = b.p.length / 3; b.p.push(...pb.p); b.n.push(...pb.n); b.u.push(...pb.u); b.c.push(...pb.c); b.i.push(...pb.i.map(i => i + o));
  person(b, d.wide ? -1.4 : .35, .1, 0, d.z === 'g2' ? C.ink : C.g2); if (d.wide) person(b, 1.5, 0, 0, C.r);
  const m = b.mesh(); m.name = d.k; m.userData = { at: [x, z] }; const sb = new T.Mesh(new T.BoxGeometry(w, 2.9, 2.9), mat); sb.applyMatrix4(b.base.clone().multiply(M4(0, 1.45, 0))); sb.updateMatrixWorld(); sb.userData.own = m; solids.push(sb); picks.push(m); blocks.push([m, d.wide ? 3.4 : 2]);
}
const IN = 12.9, OUT = 19.4;
const STALLS = [
  { k: 'a1', p: 'melon', a: 24, z: 'g2', roof: 'slice_cr_g2', t: ['ball_cr_g', 'diag_r_cr', 'ring_g_cr'] },
  { k: 'a2', p: 'mini', a: 6, z: 'g2', roof: 'ball_y_g2', t: ['quarter_y_r', 'ball_cr_g2', 'dot_r_g2'] },
  { k: 'a3', p: 'ice', a: -12, z: 'g2', roof: 'diag_g2_g', t: ['slice_cr_g2', 'diag_r_cr', 'ring_g_cr'] },
  { k: 'a4', p: 'bun', a: -30, z: 'g2', roof: 'ring_g_cr', t: ['dot_cr_r', 'quarter_g_cr', 'ball_y_g2'] },
  { k: 'a5', p: 'gift', a: -48, z: 'g2', roof: 'quarter_cr_g2', t: ['turbine_y_g2', 'ring_r_cr', 'bars_ink_g'] },
  { k: 'a6', p: 'can', a: -66, z: 'g2', roof: 'dot_r_cr', t: ['slice_cr_g2', 'dot_r_cr', 'arcs_y_g2'] },
  { k: 'box', p: 'box', a: 182, z: 'g', wide: 1, t: ['bars_ink_g', 'ball_cr_g2', 'arcs_y_g2', 'quarter_r_cr', 'turbine_g2_cr', 'dot_cr_r'] },
  { k: 'm1', p: 'goods', a: 156, z: 'g', roof: 'diag_cr_g', t: ['ball_g2_cr', 'dot_r_cr', 'turbine_cr_g2'] },
  { k: 's1', p: 'info', a: 107, z: 'y', roof: 'ring_y_g2', t: ['ring_cr_g2', 'turbine_g2_cr', 'dot_ink_y'] },
  { k: 's2', p: 'stamp', a: 88, z: 'y', roof: 'stamp_cr_r', t: ['stamp_y_g2', 'dot_r_cr', 'stamp_cr_r'] },
  { k: 'b1', p: 'juice', a: 9, z: 'g2', o: 1, roof: 'dot_g2_y', t: ['dot_cr_r', 'diag_y_g2', 'quarter_cr_g2'] },
  { k: 'b2', p: 'slush', a: -3, z: 'g2', o: 1, roof: 'slice_y_g2', t: ['ring_r_cr', 'slice_cr_g2', 'dot_g2_y'] },
  { k: 'b3', p: 'tofu', a: -15, z: 'g2', o: 1, roof: 'ring_r_cr', t: ['quarter_g_cr', 'dot_r_cr', 'ball_cr_g'] },
  { k: 'b4', p: 'soup', a: -27, z: 'g2', o: 1, roof: 'arcs_g2_cr', t: ['arcs_y_g2', 'turbine_g2_cr', 'ring_g_cr'] },
  { k: 'c1', p: 'coffee', a: -150, z: 'r', o: 1, roof: 'dot_ink_y', t: ['quarter_y_r', 'dot_ink_y', 'arcs_cr_r'] },
  { k: 'c2', p: 'mock', a: -162, z: 'r', o: 1, roof: 'arcs_r_cr', t: ['arcs_y_g2', 'dot_cr_r', 'turbine_y_g2'] },
  { k: 'c3', p: 'mocktail', a: 186, z: 'r', o: 1, roof: 'quarter_y_r', t: ['slice_y_g2', 'arcs_r_cr', 'dot_g2_y'] },
  { k: 'c4', p: 'print', a: 174, z: 'g', o: 1, roof: 'turbine_cr_g2', t: ['ball_cr_g2', 'arcs_cr_r', 'diag_y_g2'] }
].map(d => ({ ...d, r: d.o ? OUT : IN, s: d.o ? .88 : 1 }));

/* ── 地面 ── */
function ground() {
  const b = new Batch(), L = (m, ...a) => b.flat(...a);
  b.flat(420, 420, 0, -.06, 0, '#E6E3D3');
  b.flat(420, 13, 0, -.04, 29.6, '#C6C5B8'); b.flat(420, .14, 0, -.025, 29.6, C.cr);
  for (const [x, w] of [[-17.5, 7], [15, 10]]) { const q = '#E9D98C', n = 6; b.flat(w, .13, x, -.02, 23.6, q); b.flat(w, .13, x, -.02, 28.8, q); b.flat(.13, 5.3, x - w / 2, -.02, 26.2, q); b.flat(.13, 5.3, x + w / 2, -.02, 26.2, q); for (let i = 1; i < n; i++) { const u = -w / 2 + w * i / n; [1, -1].forEach(s => { const l = Math.min(5.2, 2 * Math.min(w / 2 - u, w / 2 + u) + 2.2); b.flat(.1, l * .9, x + u, -.02, 26.2, q, null, s * .62); }); } }
  b.flat(46, 41, 0, -.02, 2.4, '#FAF6E9');
  for (let x = -20; x <= 20; x += 4) b.flat(.06, 41, x, -.012, 2.4, '#ECE6D3'); for (let z = -16; z <= 20; z += 4) b.flat(46, .06, 0, -.012, z, '#ECE6D3');
  const sec = (r0, r1, a0, a1, c, y) => b.add(sector(r0, r1, a0, a1), M4(0, y, 0), c);
  sec(0, 11.2, 0, 360, '#FFFDF6', .002);
  sec(11.1, 15, -76, 33, PALE.g2, .01); sec(11.1, 15, -158, -79, PALE.r, .01); sec(11.1, 15, 144, 199, PALE.g, .01); sec(11.1, 15, 77, 118, PALE.y, .01);
  sec(17.7, 21.3, -33, 15, PALE.g2, .01); sec(17.7, 21.3, 180.5, 216, PALE.r, .01); sec(17.7, 21.3, 168, 179.5, PALE.g, .01);
  sec(0, 5.75, 0, 360, C.r, .03); sec(5.75, 6.25, 0, 360, C.cr, .03); sec(6.25, 7.5, 0, 360, C.g, .03);
  // 每區入口的方格：像跨過門檻
  [[33.5, ['diag_g2_cr', 'slice_cr_g2', 'dot_r_cr']], [-77.5, ['arcs_r_cr', 'dot_cr_r', 'arcs_y_g2']], [-159.5, ['ball_cr_g2', 'bars_g_cr', 'ring_g_cr']], [118.5, ['stamp_y_g2', 'ring_cr_g2', 'stamp_cr_r']]].forEach(([a, t]) => t.forEach((k, i) => { const [x, z] = at(8.35 + i * 1.12, a); b.flat(1.12, 1.12, x, .02, z, '', k, face(a)); }));
  b.mesh(false);
}

/* ── 中央西瓜 ── */
function centre() {
  const b = new Batch(), R0 = 2.15, th = rad(50), dir = V(Math.cos(rad(53)) * Math.cos(rad(16)), Math.sin(rad(16)), Math.sin(rad(53)) * Math.cos(rad(16))), q = new T.Quaternion().setFromUnitVectors(V(0, 1, 0), dir), y0 = .45 + R0 * .97, M = new T.Matrix4().compose(V(0, y0, 0), q, V(1, 1, 1)), rc = R0 * Math.sin(th), hc = R0 * Math.cos(th);
  b.cyl(2.1, 2.25, .45, 0, .225, 0, C.cr, null, 64); b.cyl(1.45, 1.45, .5, 0, .3, 0, C.g2, null, 48);
  b.add(new T.SphereGeometry(R0, 72, 40, 0, Math.PI * 2, th, Math.PI - th), M, '', 'skin');
  const disc = (r, h, c, t) => b.add(new T.CircleGeometry(r, 72), M.clone().multiply(M4(0, h, 0, 0, -Math.PI / 2)), c, t); disc(rc, hc, C.g2); disc(rc * .95, hc + .012, C.cr); disc(rc * .87, hc + .024, '', 'flesh');
  // 瓜皮長椅四段，黑籽椅
  [[63, 133], [143, 223], [233, 313], [-37, 43]].forEach(([a, c]) => { b.add(sector(6.75, 7.4, a, c, .42), M4(), C.g2); b.add(sector(6.7, 7.45, a, c, .05), M4(0, .42, 0), C.wood); });
  for (let i = 0; i < 12; i++) { const a = i * 30 + 8, [x, z] = at(4.5, a); b.add(new T.SphereGeometry(.5, 24, 14), M4(x, .22, z, -rad(a), 0, 0, [1.1, .5, .62]), C.ink); }
  [[8, 1], [68, 2], [128, 5], [188, 0], [248, 6], [308, 2]].forEach(([a, c]) => { const [x, z] = at(4.5, a); sitter(b, x, z, face(a + 180), PEOPLE[c || 1], .42); });
  [[85, 3], [100, 2], [165, 1], [250, 5], [262, 0], [-10, 2], [14, 4], [28, 1]].forEach(([a, c]) => { const [x, z] = at(7.05, a); sitter(b, x, z, face(a + 180), PEOPLE[c], .42); });
  const m = b.mesh(); m.name = 'centre'; picks.push(m);
}

/* ── 聽瓜：三道聲波拱＋小舞台＋耳機站 ── */
function sound() {
  const a = -127, [x, z] = at(13.2, a), b = new Batch(M4(x, 0, z, face(a)));
  b.box(11.8, .5, 3.9, 0, .25, 0, C.wood); b.box(11.8, .5, .06, 0, .25, 1.97, C.ink); b.face(2.6, .49, 0, .25, 2.01, 's_st');
  const arch = (R, w, d, zz, c) => { const o = [], i = [], cy = 1.8; const ab = LIVE ? new Batch() : b; for (let k = 0; k <= 40; k++) { const t = Math.PI * k / 40; o.push([R * Math.cos(t), cy + R * Math.sin(t)]); i.push([(R - w) * Math.cos(t), cy + (R - w) * Math.sin(t)]); } ab.add(extr([[R, 0], ...o, [-R, 0], [-(R - w), 0], ...i.reverse(), [R - w, 0]], d), LIVE ? M4() : M4(0, .5, zz), c); if (LIVE) { const m = ab.mesh(); m.applyMatrix4(b.base.clone().multiply(M4(0, .5, zz))); m.name = 'sound'; m.userData.at = [x, z]; arches.push(m); } }, arches = [];
  arch(5.4, .8, .8, -1.8, C.r); arch(4.3, .75, .8, -1.15, C.y); arch(3.25, .7, .8, -.5, C.r);
  b.cyl(.2, .2, .06, 0, .94, .7, C.ink); b.cyl(.04, .04, .46, 0, .72, .7, C.ink, null, 8); person(b, 0, .7, 0, C.g2, 1, .5);
  b.cyl(.025, .025, 1.25, .5, 1.12, 1.1, C.ink, null, 8); b.ball(.07, .5, 1.78, 1.1, C.ink);
  [-5.2, 5.2].forEach(k => { b.box(.62, 1.05, .5, k, 1.02, .9, C.ink); b.add(new T.CylinderGeometry(.2, .2, .03, 24), M4(k, .9, 1.16, 0, Math.PI / 2), C.y); b.add(new T.CylinderGeometry(.11, .11, .03, 24), M4(k, 1.3, 1.16, 0, Math.PI / 2), C.r); });
  [-7.9, -6.8, 6.8, 7.9].forEach((k, i) => { const zz = Math.abs(k) > 7 ? 2.3 : 1.5; b.cyl(.28, .3, .1, k, .05, zz, C.wood2); b.box(.14, 1.6, .14, k, .85, zz, C.wood); b.box(.5, .5, .06, k, 1.75, zz, '', { pz: ['arcs_cr_r', 'turbine_g2_cr', 'ball_cr_g2', 'arcs_y_g2'][i], nz: 'dot_r_cr' }); b.add(new T.TorusGeometry(.16, .03, 8, 24, Math.PI), M4(k, 1.24, zz + .14), C.ink);[-1, 1].forEach(s => b.add(new T.CylinderGeometry(.075, .075, .07, 16), M4(k + s * .16, 1.22, zz + .14, 0, 0, Math.PI / 2), C.r)); });
  const m = b.mesh(); m.name = 'sound'; m.userData.at = [x, z]; picks.push(m, ...arches); blocks.push(...[m, ...arches].map(q => [q, 6]));
  if (!LIVE) return; m.updateMatrixWorld(); m.geometry.computeBoundingBox(); arches.forEach(q => { q.updateMatrixWorld(); m.geometry.boundingBox.expandByObject(q); });
  // 播放聲音時，三道拱照低、中、高音量伸縮
  const lv = [0, 0, 0]; acts.push((t, dt) => { const f = window.MNSound.playing() && window.MNSound.freq(); arches.forEach((q, i) => { let e = 0; if (f) { const [a0, a1] = [[1, 4], [4, 12], [12, 40]][i]; for (let k = a0; k < a1; k++) e += f[k]; e = Math.min(1, e / (a1 - a0) / 170); e = e * .75 + .25 * e * (1 + Math.sin(t * 5 - i * 1.1)); } lv[i] += (e - lv[i]) * (1 - Math.exp(-dt * (e > lv[i] ? 14 : 5))); q.scale.set(1 + lv[i] * .035, 1 + lv[i] * .13, 1 + lv[i] * .25); }); });
}

/* ── 旗幟 ── */
function flags() {
  // 布面切成細格才飄得起來；下緣是六個圓弧
  const cloth = () => { const g = new T.PlaneGeometry(1.36, 3.4, 72, 14), P = g.attributes.position, U = g.attributes.uv; for (let i = 0; i < P.count; i++) { const u = U.getX(i), w = (u * 6) % 1, lo = u >= 1 ? 50 / 1500 : (50 - 50 * Math.sin(Math.acos(1 - 2 * w))) / 1500, v = lo + (1 - lo) * U.getY(i); U.setY(i, v); P.setXYZ(i, u * 1.36 - .68, v * 3.4, 0); } return g; };
  [[-21, 'eat'], [-101, 'listen'], [97.5, 'collect']].forEach(([a, k], n) => { const [x, z] = at(10.55, a), b = new Batch(M4(x, 0, z, face(a))); b.cyl(.36, .4, .16, 0, .08, 0, C.wood2); b.cyl(.05, .05, 4.9, 0, 2.45, -.06, C.wood, null, 10); b.box(1.62, .09, .09, 0, 4.72, 0, C.wood2); const m = b.mesh(); m.userData.at = [x, z]; blocks.push([m, .9]);
    [[.055, 0], [-.12, Math.PI]].forEach(([dz, ry]) => { const c = new Batch(); c.add(cloth(), M4(), '', 'f_' + k); const q = c.mesh(); q.applyMatrix4(b.base.clone().multiply(M4(0, 1.3, dz, ry))); m.add(q); if (!LIVE) return;
      const P = q.geometry.attributes.position, N = q.geometry.attributes.normal; acts.push(t => { if (!m.visible) return; for (let i = 0; i < P.count; i++) { const px = P.getX(i), py = P.getY(i), d = 1 - py / 3.4, A = .13 * d, s1 = t * 1.7 + py * 1.9 + px * 1.3 + n * 2; P.setZ(i, A * (1 + Math.sin(s1))); const cs = Math.cos(s1), nx = -A * cs * 1.3, ny = -(A * cs * 1.9 - .13 / 3.4 * (1 + Math.sin(s1))), l = Math.hypot(nx, ny, 1); N.setXYZ(i, nx / l, ny / l, 1 / l); } P.needsUpdate = N.needsUpdate = true; }); q.frustumCulled = false; }); });
}

/* ── 入口拱門：1 公尺方塊 ── */
function gate() {
  const a = 53, [x, z] = at(18.6, a), b = new Batch(M4(x, 0, z, face(a) + Math.PI)), L = ['arcs_cr_r', 'turbine_y_g2', 'quarter_y_r', 'ring_g_cr', 'diag_r_cr', 'ball_cr_g', 'bars_ink_g', 'dot_r_g2'], Rr = ['turbine_g2_cr', 'stamp_cr_r', 'ball_y_g2', 'diag_g2_g', 'dot_ink_y', 'arcs_r_cr', 'quarter_g_cr', 'ring_cr_g2'];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 2; c++) { const l = L[r * 2 + c], q = Rr[r * 2 + c], y = 3.5 - r; b.box(1, 1, 1, -3.5 + c, y, 0, '', { pz: l, nz: q, px: Rr[(r * 2 + 3) % 8], nx: Rr[(r * 2 + 6) % 8] }); b.box(1, 1, 1, 2.5 + c, y, 0, '', { pz: q, nz: l, px: L[(r * 2 + 1) % 8], nx: L[(r * 2 + 4) % 8] }); }
  b.box(6, 1, 1, 1, 4.5, 0, C.cr, { pz: 's_gate', nz: 's_gate' }); b.box(2, 2.4, 1.04, -3, 5.2, 0, C.g2, { pz: 'logo_w', nz: 'logo_w' });
  const m = b.mesh(); m.name = 'gate'; picks.push(m);
  // 小瓜龍厚立牌：原圖直接用，疊五層做厚度
  const im = new Image(), t = new T.Texture(im); im.onload = () => { t.needsUpdate = true; ready(); }; im.onerror = window.MNFail; im.src = A.dragon; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
  const mk = c => new T.MeshLambertMaterial({ map: t, alphaTest: .5, side: T.DoubleSide, color: c }), G = new T.Group(), f = mk('#fff'), e = new T.MeshLambertMaterial({ alphaMap: null, map: t, alphaTest: .5, side: T.DoubleSide, color: '#fff' });
  for (let i = -3; i <= 3; i++) { const p = new T.Mesh(new T.PlaneGeometry(1.9, 2.32), Math.abs(i) === 3 ? f : e); p.position.z = i * .025; p.castShadow = true; G.add(p); }
  const H = new T.Group(); G.position.y = 1.16; H.add(G); H.applyMatrix4(b.base.clone().multiply(M4(2.6, 4.9, 0))); S.add(H);
  // 平常左右晃，每隔幾秒跳兩下；有聲音時一直跳
  if (LIVE) { const y0 = H.position.y; let on = 0; acts.push((t, dt) => { const c = t % 6.5, go = window.MNSound.playing() || c < 1.1; on += ((go ? 1 : 0) - on) * (1 - Math.exp(-dt * 8)); const j = Math.abs(Math.sin((go ? c : 0) * Math.PI / .55)) * on; H.position.y = y0 + j * .34; H.scale.set(1 + (.5 - j) * .07 * on, 1 - (.5 - j) * .09 * on, 1); G.rotation.z = Math.sin(t * 1.9) * .055; }); }
}

/* ── 周邊真實環境：公所、樹、鄰房（淡色，不搶戲） ── */
// 樓房各自一個網格：轉到樓後面時先收起來，才看得到市集
const tall = [], solid = b => { const m = b.mesh(); m.geometry.computeBoundingBox(); tall.push(m); };
function town() {
  let b = new Batch(); const B1 = '#A9C2DB', wall = '#EFEBE0';
  const o = [[-20, 0], [-20, 12.2]]; const rr = (cx, cy, r, a0, a1) => { for (let i = 0; i <= 8; i++) { const t = rad(a0 + (a1 - a0) * i / 8); o.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]); } }; rr(-18.8, 12.2, 1.2, 180, 90); o.push([-7, 13.4], [-5.5, 13.6], [-1.5, 16], [0, 16.4]); rr(17.6, 14, 2.4, 90, 0); o.push([20, 0], [17.4, 0]);
  o.push([17.4, 12.6], [16.2, 13.8], [.6, 13.8], [-1, 13.4], [-4.8, 11.3], [-6.5, 11], [-16.6, 11], [-17.4, 10.2], [-17.4, 0]);
  b.add(extr(o, 1.6), M4(0, 0, -23), B1);
  b.box(39.4, 13, 14, 0, 6.5, -30.2, wall); b.box(20, 3, 14, 9.6, 14.4, -30.2, wall); b.face(34.8, 11.2, 0, 7.4, -23.15, 'hall'); b.box(34.8, 2.6, .4, 0, 1.2, -23, '#9FB0B4'); b.box(9, .3, 2.6, 0, 3, -21.6, B1);
  const fr = (x, y, w, h, c) => [[w, .5, 0, h / 2], [w, .5, 0, -h / 2], [.5, h + .5, w / 2, 0], [.5, h + .5, -w / 2, 0]].forEach(q => b.box(q[0], q[1], 1, x + q[2], y + q[3], -22.7, c)); fr(-13.6, 7.4, 3.6, 3, '#E5A9A9'); fr(4.6, 8.2, 5, 3.2, '#E2D28A');
  b.face(8.6, 1.45, 9, 15.1, -21.38, 's_hall'); solid(b); b = new Batch();
  // 樹列、矮花台
  const tree = (x, z, s) => { b.cyl(.16 * s, .24 * s, 3 * s, x, 1.5 * s, z, '#9A7B58', null, 10); [[0, 4.3, 0, 1.75], [.95, 3.6, .3, 1.25], [-.9, 3.7, -.2, 1.3], [.1, 3.5, .9, 1.15]].forEach(([u, v, w, r], i) => b.add(new T.IcosahedronGeometry(r * s, 2), M4(x + u * s, v * s, z + w * s), ['#7FAE86', '#8DB992', '#75A57D', '#86B38B'][i])); };
  [-12.4, -8.8, -5.2, -1.6, 2].forEach((x, i) => tree(x, 20.2 + (i % 2) * .5, [1, 1.08, .96, 1.06, .92][i]));
  b.box(17.6, .45, .5, -4.4, .22, 22.1, '#DDD5BF'); b.box(17.6, .45, .3, -4.4, .22, 18.7, '#DDD5BF');
  [[25.5, 2, .7], [25.6, 8, .62], [25.3, -6, .72], [25.4, 14, .6], [-24.6, 6, .66], [-24.8, -8, .74]].forEach(q => tree(...q));
  [[-31, 5, 4, 11, 13], [-34, 14, 8, 9, 10], [34, 5, 9, 9, 12], [35, 18, 11, 8, 9], [35, -11, 7, 10, 15], [-36, -14, 9, 12, 16], [45, 6, 6, 9, 14], [-47, 4, 7, 10, 18], [-29, -31, 8, 14, 12], [30, -32, 9, 14, 12], [47, -16, 10, 10, 16], [-13, -47, 9, 18, 10], [14, -48, 11, 20, 10]].forEach(([x, z, h, w, d], i) => { const b = new Batch(); b.box(w, h, d, x, h / 2, z, ['#EFEBE0', '#E9E4D5', '#F1EEE5'][i % 3]); b.box(w + .3, .35, d + .3, x, h, z, '#DED8C7'); solid(b); });
  b.box(2.6, .14, 1.3, 5.6, 2.6, 23, C.g2); [-1.1, 1.1].forEach(k => b.box(.1, 2.6, .1, 5.6 + k, 1.3, 22.6, C.wood)); b.box(2, .08, .4, 5.6, .45, 22.7, C.wood); b.face(1.8, .34, 5.6, 2.3, 23.0, 's_bus');
  b.mesh();
}
/* ── 海線風車（葉片分開，之後可以轉） ── */
const blades = [];
function turbine(x, z, h) { const b = new Batch(M4(x, 0, z, .35)); b.cyl(.13, .26, h, 0, h / 2, 0, C.g2, null, 16); b.box(.5, .5, .9, 0, h, .1, C.g2); b.mesh(); const k = new Batch(); [0, 120, 240].forEach(a => k.add(new T.BoxGeometry(.42, 4, .1), new T.Matrix4().makeRotationZ(rad(a)).multiply(M4(0, 2.05, 0)), C.g2)); k.add(new T.CylinderGeometry(.42, .42, .3, 24), M4(0, 0, .05, 0, Math.PI / 2), C.g2); const m = k.mesh(); m.position.set(x + .2, h, z + .62); m.rotation.set(0, .35, rad(-12)); blades.push(m); if (!LIVE) return; m.castShadow = false; const sh = new T.Mesh(m.geometry, shade); sh.matrixAutoUpdate = false; sh.frustumCulled = false; sh.renderOrder = 2; S.add(sh); const v = .75 + blades.length * .09; acts.push((t, dt) => { m.rotation.z -= dt * v; m.updateMatrixWorld(); sh.matrix.multiplyMatrices(FLAT, m.matrixWorld); sh.matrixWorldNeedsUpdate = true; }); }

const folks = [];
function crowd() {
  const b = 0, person = (_, x, z, ry, c, s = 1) => {
    if (LIVE && Math.hypot(x, z) < 9.3) return walker(x, z, c, s);
    const k = new Batch(); one(k, 0, 0, 0, c, s); const m = k.mesh(); m.position.set(x, 0, z); m.rotation.y = ry; m.userData.at = [x, z]; folks.push(m); const n = folks.length * 1.7;
    if (LIVE) acts.push(t => { m.rotation.y = ry + Math.sin(t * .55 + n) * .28; m.rotation.z = Math.sin(t * 1.1 + n) * .018; }); // 站著的人：轉頭看看、換重心
  }; let s = 11; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 46; i++) { const a = i / 46 * 360 + rnd() * 6, r = 8.7 + rnd() * 2, [x, z] = at(r, a); if ([-21, -101, 97.5].some(f => Math.hypot(x - at(10.55, f)[0], z - at(10.55, f)[1]) < .9)) continue; person(b, x, z, rnd() * 6.28, PEOPLE[Math.floor(rnd() * 7)], rnd() < .2 ? .68 : .94 + rnd() * .12); }
  for (let i = 0; i < 16; i++) { const right = i < 9, a = right ? -30 + i * 5 : 172 + (i - 9) * 6, [x, z] = at(16.2 + rnd() * .9, a); person(b, x, z, rnd() * 6.28, PEOPLE[Math.floor(rnd() * 7)], rnd() < .2 ? .7 : 1); }
  [[20.6, 57.6, 0], [20.5, 55.6, 2], [16.6, 58, 5], [15.7, 47, 3], [22.6, 65, 1], [20.4, 38, 4]].forEach(([r, a, c], i) => { const [x, z] = at(r, a); person(b, x, z, face(a) + (i % 2 ? .3 : -.2), PEOPLE[c], i === 1 ? .66 : 1); });
  [[-17.4, 17.5], [-16.6, 18], [-15.6, 13.5]].forEach(([x, z], i) => person(b, x, z, 2.6 + i, PEOPLE[i + 1]));
}
const one = person;
// 沿著大西瓜外圈散步：內圈順時針、外圈逆時針，同一圈速度一樣所以不會相撞
const walkers = []; let lane = null;
function walker(x, z, c, s) {
  const n = walkers.length, out = n % 2, G = new T.Group(), k = new Batch(); person(k, 0, 0, 0, c, s, 0, 0); G.add(k.mesh(false));
  const legs = [-.09, .09].map(q => { const l = new Batch(); l.add(new T.CylinderGeometry(.075 * s, .06 * s, .8 * s, 10), M4(0, -.4 * s, 0), pants(c)); const m = l.mesh(false); m.position.set(q * s, .8 * s, 0); G.add(m); return m; });
  G.userData.at = [x, z]; S.add(G); folks.push(G); const w = { G, r: out ? 8.72 : 7.98, a: 0, s }; walkers.push(w);
  acts.push((t, dt) => { const v = out ? .62 : -.55; w.a += v / w.r * dt; const p = t * 5.2 / s + n; G.position.set(w.r * Math.cos(w.a), Math.abs(Math.sin(p)) * .035, w.r * Math.sin(w.a)); G.rotation.set(0, Math.atan2(-Math.sin(w.a) * v, Math.cos(w.a) * v), Math.sin(p) * .03, 'YXZ'); legs[0].rotation.x = Math.sin(p) * .42; legs[1].rotation.x = -legs[0].rotation.x; G.userData.at = [G.position.x, G.position.z]; G.visible = !(lane && lane(G.userData.at)); });
}
function strollers() {
  [0, 1].forEach(q => { const l = walkers.filter((_, i) => i % 2 === q); l.forEach((w, i) => { w.a = (i + (i % 3) * .22) / l.length * Math.PI * 2; }); });
  const k = new Batch(); person(k, 0, 0, 0, C.ink); const g = k.mesh(false); S.remove(g); const I = new T.InstancedMesh(g.geometry, shade, walkers.length), M = new T.Matrix4(); I.frustumCulled = false; I.renderOrder = 2; S.add(I);
  acts.push(() => { walkers.forEach((w, i) => { w.G.updateMatrix(); M.copy(w.G.matrix); if (w.G.visible) M.scale(V(w.s, w.s, w.s)); else M.makeScale(0, 0, 0); I.setMatrixAt(i, M.premultiply(FLAT)); }); I.instanceMatrix.needsUpdate = true; });
}

/* ── 鏡頭 ── */
const cam = new T.PerspectiveCamera(32, 1, .5, 420), VIEWS = { top: { t: [0, .5, -3.4], yaw: 24, pitch: 41, d: 72, fov: 32 }, gate: { t: [...at(9, 53).slice(0, 1), 3.35, at(9, 53)[1]], yaw: 37, pitch: -2.4, d: 24.5, fov: 38.5 } };
const v = {}, go = {}; const setV = (n, now) => { const w = VIEWS[n]; Object.assign(go, { x: w.t[0], y: w.t[1], z: w.t[2], yaw: w.yaw, pitch: w.pitch, d: w.d, fov: w.fov, f: 0, sx: 0, sy: 0 }); travel(now); };
// 定時的飛行：慢起慢停；使用者一碰畫面就交還控制
let fly = null; const calm = matchMedia('(prefers-reduced-motion:reduce)');
function travel(now) { if (now || calm.matches || v.x === undefined) { fly = null; Object.assign(v, go); place(); wake(); return; } go.yaw = v.yaw + ((go.yaw - v.yaw) % 360 + 540) % 360 - 180; const len = Math.hypot(go.x - v.x, go.z - v.z) + Math.abs(go.d - v.d) * .5 + Math.abs(go.yaw - v.yaw) * .08; const hop = v.f * go.f * Math.max(0, Math.hypot(go.x - v.x, go.z - v.z) - 4); fly = { a: { ...v }, up: Math.min(20, hop * .8), tilt: Math.min(16, hop), t: performance.now(), ms: Math.min(1800, 650 + len * 30 + hop * 20) }; wake(); }
const grab = () => { if (fly) { Object.assign(go, v); fly = null; } window.EXPO.onGrab && window.EXPO.onGrab(); };
// home：停在攤位前時的基準，轉動和縮放都不會離攤位太遠；kept：點攤位之前的視角，關閉後回到那裡
let home = null, kept = null;
const hush = (on, off) => { lane = on; let ch = 0; blocks.forEach(([m, r]) => { const s = !off || !off(m, r); if (m.visible !== s) { m.visible = s; ch = 1; } }); folks.forEach(m => { const s = !on || !on(m.userData.at); if (m.visible !== s) { m.visible = s; ch = 1; } }); if (ch) R.shadowMap.needsUpdate = true; };
function focus(k, box, now) {
  if (!home) kept = go.f ? null : { ...go };
  if (k === 'gate') { const w = VIEWS.gate; Object.assign(go, { x: w.t[0], y: w.t[1], z: w.t[2], yaw: w.yaw, pitch: w.pitch, fov: 46, f: 1, sx: box.sx, sy: box.sy }); const T2 = Math.tan(rad(23)), [gx, gz] = at(18.6, 53); go.x = gx; go.z = gz; go.d = Math.max(9.6 / (2 * T2 * box.w / innerHeight), 9 / (2 * T2 * box.h / innerHeight)); hush(null); home = { ...go, k }; travel(now); return; }
  const s = STALLS.find(q => q.k === k), port = innerWidth < innerHeight, fov = port ? 52 : 36, t = 2 * Math.tan(rad(fov / 2)), fit = (W, H) => Math.max(W / (t * box.w / innerHeight), H / (t * box.h / innerHeight));
  if (k === 'centre') Object.assign(go, { x: 0, y: 1.6, z: 0, yaw: 37, pitch: 30, d: fit(16, 11) });
  else { const [r, a, W, H, y, p] = k === 'sound' ? [13.2, -127, 13.4, 8.6, 3.4, 17] : s.wide ? [s.r, s.a, 7.4, 6.6, 2.6, 20] : [s.r, s.a, 4.6, 4.3, 1.75, s.o ? 17 : 15], [x, z] = at(r, a); Object.assign(go, { x, y, z, yaw: face(a) * 180 / Math.PI + (s && !s.wide ? 8 : 0), pitch: p, d: fit(W, H) + (s ? 1.4 : 1) }); }
  Object.assign(go, { fov, f: 1, sx: box.sx, sy: box.sy });
  home = { ...go, k }; clear();
  travel(now);
}
// 把鏡頭和攤位之間的人、旗幟、攤位先收起來；轉了角度會重算
function clear() {
  if (!home || home.k === 'gate') return;
  const k = home.k, s = STALLS.find(q => q.k === k), ya = rad(go.yaw), dx = Math.sin(ya), dz = Math.cos(ya); // 鏡頭到攤位之間的走道淨空，左右各留一點
  hush(k === 'centre' || k === 'sound' ? null : ([x, z]) => { const u = (x - go.x) * dx + (z - go.z) * dz, w = Math.abs((x - go.x) * dz - (z - go.z) * dx); return u > 0 && u < go.d + 1 && w < (s.wide ? 2.6 : 1.5) + u * .04; }, k === 'centre' || k === 'sound' ? null : (m, r) => { if (m.name === k) return false; const [x, z] = m.userData.at, u = (x - go.x) * dx + (z - go.z) * dz, w = Math.abs((x - go.x) * dz - (z - go.z) * dx); return u > 1.2 && u < go.d + r && w < 2.3 * Math.max(0, 1 - u / go.d) + r; });
}
const release = () => { home = null; hush(null); };
const goBack = () => { if (kept) { Object.assign(go, kept); kept = null; travel(); } else setV('top'); };
// 飛到一整區上方
function zone(ks) { const m = picks.filter(p => ks.includes(p.name)), x = m.reduce((t, p) => t + p.userData.at[0], 0) / m.length, z = m.reduce((t, p) => t + p.userData.at[1], 0) / m.length; const far = Math.max(...m.map(p => Math.hypot(p.userData.at[0] - x, p.userData.at[1] - z))); Object.assign(go, { x, y: 1.5, z, yaw: Math.atan2(-x, -z) * 180 / Math.PI, pitch: 40, d: 19 + far * 1.75, fov: 32, f: 0, sx: 0, sy: 0 }); travel(); }
// 拱門在畫面上的範圍（含小瓜龍），標籤要避開；有一角在鏡頭後面就不算
const gateBox = () => { const [gx, gz] = at(18.6, 53), a = face(53) + Math.PI, r = [1e9, 1e9, -1e9, -1e9]; for (const x of [-4, 4]) for (const y of [cam.position.y < 9 ? 0 : 4, 7.3]) for (const z of [-.5, .5]) { const p = V(gx + x * Math.cos(a) + z * Math.sin(a), y, gz - x * Math.sin(a) + z * Math.cos(a)).project(cam); if (p.z > 1) return null; const X = (p.x + 1) / 2 * innerWidth, Y = (1 - p.y) / 2 * innerHeight; r[0] = Math.min(r[0], X); r[1] = Math.min(r[1], Y); r[2] = Math.max(r[2], X); r[3] = Math.max(r[3], Y); } return r; };
// 攤位頂端在畫面上的位置
const point = k => { const m = picks.find(p => p.name === k), b = m.geometry.boundingBox || (m.geometry.computeBoundingBox(), m.geometry.boundingBox), p = V((b.min.x + b.max.x) / 2, b.max.y, (b.min.z + b.max.z) / 2), far = p.distanceTo(cam.position); p.project(cam); return { x: (p.x + 1) / 2 * innerWidth, y: (1 - p.y) / 2 * innerHeight, far, on: p.z < 1 && m.visible }; };
let run = 0, need = 2, left = 2, last = 0, beat = performance.now(), clock = 0, motion = LIVE && !calm.matches;
const lamp = new T.DirectionalLight('#FFFFFF', 0); S.add(lamp, lamp.target); // 走近時從鏡頭方向補光，招牌才看得清楚；遠看和簡報大圖不受影響
const seg = new T.Ray(), hitP = V(0, 0, 0);
function unwall() { const a = rad(v.yaw), c = cam.position; tall.forEach(m => { const bb = m.geometry.boundingBox, on = bb.containsPoint(c) || [-15, 0, 15].some(k => { const t = V(v.x * .4 + k * Math.cos(a), 1, v.z * .4 - k * Math.sin(a)), L = t.distanceTo(c); seg.set(c, t.sub(c).normalize()); return seg.intersectBox(bb, hitP) && hitP.distanceTo(c) < L; }); if (m.visible === on) { m.visible = !on; R.shadowMap.needsUpdate = true; } }); }
function place() { const w0 = innerWidth, h0 = innerHeight; cam.aspect = w0 / h0; const k = cam.aspect < 1 ? Math.min(2.7, 1.3 / cam.aspect ** .84) : cam.aspect < 1.5 ? 1.5 / cam.aspect * .92 : 1, wide = 1 + (k - 1) * (.55 + .45 * Math.min(1, Math.max(0, (v.d - 30) / 30))) * (1 - v.f), d = v.d * wide, a = rad(v.yaw), p = rad(v.pitch); cam.fov = v.fov; S.fog.near = d + 28; S.fog.far = d + 150; cam.position.set(v.x + d * Math.sin(a) * Math.cos(p), Math.max(.6, v.y + d * Math.sin(p)), v.z + d * Math.cos(a) * Math.cos(p)); cam.lookAt(v.x, v.y, v.z); cam.setViewOffset(w0, h0, v.sx * w0, v.sy * h0, w0, h0); cam.updateMatrixWorld(); unwall(); lamp.intensity = v.f * .75; lamp.position.copy(cam.position); lamp.target.position.set(v.x, v.y, v.z); lamp.target.updateMatrixWorld(); }
function frame() { let mv = 0; if (fly) { const q = Math.min(1, (performance.now() - fly.t) / fly.ms), e = q < .5 ? 4 * q ** 3 : 1 - (2 - 2 * q) ** 3 / 2; for (const k in go) v[k] = fly.a[k] + (go[k] - fly.a[k]) * e; const h = Math.sin(Math.PI * e); v.d += fly.up * h; v.pitch += fly.tilt * h; mv = 1; if (q === 1) fly = null; } else { const now = performance.now(), f = 1 - Math.exp(-Math.min(50, now - last) / (ps.size ? 55 : 150)); for (const k in go) { const e = go[k] - v[k]; if (Math.abs(e) > .002) { v[k] += e * f; mv = 1; } else v[k] = go[k]; } } last = performance.now(); place(); act(); R.render(S, cam); const ui = mv || need > 0; if (ui && window.EXPO.onFrame) window.EXPO.onFrame(); need = mv ? 2 : Math.max(0, need - 1); if (need > 0) requestAnimationFrame(frame); else if (motion) requestAnimationFrame(rest); else run = 0; }
// 鏡頭沒動時只跑動畫，每秒約 30 格省電；分頁切到背景瀏覽器會自動停
function rest() { if (need > 0 || !motion || performance.now() - last > 30) frame(); else requestAnimationFrame(rest); }
function act() { if (!motion) return; const n = performance.now(), dt = Math.min(.1, (n - beat) / 1000); beat = n; clock += dt; for (const f of acts) f(clock, dt); }
const setMotion = on => { motion = on; beat = performance.now(); wake(); };
function wake() { need = 2; if (!run && !left) { run = 1; last = performance.now(); requestAnimationFrame(frame); } }
function size() { const w = innerWidth, h = innerHeight; if (LIVE) R.setPixelRatio(Math.min(devicePixelRatio, 2, Math.max(1, Math.sqrt((mobile ? 1.6e6 : 4.2e6) / (w * h))))); R.setSize(w, h, false); cam.aspect = w / h; wake(); }
addEventListener('resize', size);
cvs.addEventListener('webglcontextrestored', () => { R.shadowMap.needsUpdate = true; wake(); }); // 顯示卡中斷後恢復，重畫一次
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lim = () => { if (home) { go.yaw = clamp(go.yaw, home.yaw - 60, home.yaw + 60); go.pitch = clamp(go.pitch, 2, 55); go.d = clamp(go.d, home.d * .6, home.d * 1.7); go.x = clamp(go.x, home.x - 3, home.x + 3); go.z = clamp(go.z, home.z - 3, home.z + 3); return; } go.pitch = clamp(go.pitch, -2.4, 88); go.d = clamp(go.d, 5, 95); go.x = clamp(go.x, -20, 20); go.z = clamp(go.z, -18, 20); };
// 點選：按下和放開幾乎沒移動才算點
let tap = null; const ray = new T.Raycaster(), pick = (x, y) => { ray.setFromCamera(new T.Vector2(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2), cam); const h = ray.intersectObjects([...picks.filter(m => m.visible), ...solids.filter(q => q.userData.own.visible)], false)[0]; return h ? h.object.userData.own || h.object : null; }, onHover = m => { if (!window.EXPO.onHover) return; if (!m) { cvs.style.cursor = ''; window.EXPO.onHover(null); return; } cvs.style.cursor = 'pointer'; const b = m.geometry.boundingBox || (m.geometry.computeBoundingBox(), m.geometry.boundingBox), p = V((b.min.x + b.max.x) / 2, b.max.y, (b.min.z + b.max.z) / 2).project(cam); window.EXPO.onHover(m.name, [(p.x + 1) / 2 * innerWidth, (1 - p.y) / 2 * innerHeight]); };
let hov = 0; cvs.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || e.buttons || hov || fly) return; hov = 1; requestAnimationFrame(() => { hov = 0; if (ps.size) return; if (window.EXPO.label && window.EXPO.label(e.clientX, e.clientY)) { onHover(null); cvs.style.cursor = 'pointer'; } else onHover(pick(e.clientX, e.clientY)); }); });
cvs.addEventListener('pointerleave', () => onHover(null));
cvs.addEventListener('pointerup', e => { if (tap && ps.size === 1 && Math.hypot(e.clientX - tap[0], e.clientY - tap[1]) < 8 && window.EXPO.onTap) { const lb = window.EXPO.label && window.EXPO.label(e.clientX, e.clientY); if (lb) { tap = null; window.EXPO.onTap(lb); return; } let m = pick(e.clientX, e.clientY); if (e.pointerType === 'touch') for (let q = 0; !m && q < 16; q++) { const g = q < 8 ? 9 : 18; m = pick(e.clientX + g * Math.cos(q * .785), e.clientY + g * Math.sin(q * .785)); } window.EXPO.onTap(m && m.name); } tap = null; });
const ps = new Map(); let gap = 0, mid = null, vel = [0, 0, 0]; const turn = (dx, dy) => { const k = home ? .17 : Math.max(.24, 150 / innerWidth); go.yaw -= dx * k; go.pitch += dy * (home ? .13 : .22); };
const pan = (dx, dy) => { const k = v.d * 2 * Math.tan(rad(v.fov / 2)) / innerHeight, a = rad(v.yaw); go.x -= (dx * Math.cos(a) + dy * Math.sin(a)) * k; go.z -= (-dx * Math.sin(a) + dy * Math.cos(a)) * k; };
const toward = (x, y, q) => { if (q > 1) { const t = VIEWS.top.t, w = Math.min(1, (q - 1) * 1.1); go.x += (t[0] - go.x) * w; go.z += (t[2] - go.z) * w; return; } ray.setFromCamera(new T.Vector2(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2), cam); const o = ray.ray.origin, r = ray.ray.direction; if (r.y > -.08) return; const u = -o.y / r.y; go.x += (o.x + r.x * u - go.x) * (1 - q); go.z += (o.z + r.z * u - go.z) * (1 - q); };
cvs.addEventListener('pointerdown', e => { grab(); tap = ps.size ? null : [e.clientX, e.clientY]; onHover(null); vel = [0, 0, performance.now()]; cvs.setPointerCapture(e.pointerId); ps.set(e.pointerId, [e.clientX, e.clientY]); gap = 0; });
cvs.addEventListener('pointermove', e => { const o = ps.get(e.pointerId); if (!o) return; const dx = e.clientX - o[0], dy = e.clientY - o[1]; ps.set(e.pointerId, [e.clientX, e.clientY]);
  if (ps.size === 2) { tap = null; const [a, b] = [...ps.values()], g = Math.hypot(a[0] - b[0], a[1] - b[1]), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (gap) { const d0 = go.d; go.d *= gap / g; lim(); if (!home) toward(m[0], m[1], go.d / d0); pan(m[0] - mid[0], m[1] - mid[1]); } gap = g; mid = m; }
  else if (e.buttons & 2 || e.shiftKey) pan(dx, dy); else { const n = performance.now(), dt = Math.max(4, n - vel[2]), w = Math.min(1, dt / 60); vel = [vel[0] * (1 - w) + dx / dt * w, vel[1] * (1 - w) + dy / dt * w, n]; turn(dx, dy); } lim(); wake(); });
['pointerup', 'pointercancel'].forEach(n => cvs.addEventListener(n, e => { if (n === 'pointerup' && ps.size === 1 && performance.now() - vel[2] < 60 && !calm.matches) { turn(clamp(vel[0], -1.2, 1.2) * 80, clamp(vel[1], -.8, .8) * 60); lim(); } ps.delete(e.pointerId); gap = 0; clear(); wake(); }));
cvs.addEventListener('contextmenu', e => e.preventDefault()); cvs.addEventListener('wheel', e => { e.preventDefault(); grab(); onHover(null); const q = Math.exp(clamp(e.deltaY, -120, 120) * .0013), d0 = go.d; go.d *= q; lim(); if (!home) toward(e.clientX, e.clientY, go.d / d0); lim(); wake(); }, { passive: false });
document.querySelectorAll('[data-view]').forEach(b => b.onclick = () => setV(b.dataset.view));

function ready() { if (--left) return; window.EXPO && (window.EXPO.readyAt = Math.round(performance.now())); R.shadowMap.needsUpdate = true; document.body.classList.add('ok'); run = 0; wake(); }
ground(); centre(); STALLS.forEach(stall); sound(); flags(); gate(); town(); crowd(); if (LIVE) strollers(); turbine(-23.4, -17.5, 12.5); turbine(23.6, -18, 13.5); turbine(-24.5, -3, 10.5);
{ const im = new Image(); im.onload = () => { let s = im; if (mobile && im.width > 2048) { s = document.createElement('canvas'); s.width = s.height = 2048; s.getContext('2d').drawImage(im, 0, 0, 2048, 2048); } tex.image = s; tex.needsUpdate = true; ready(); }; im.onerror = window.MNFail; im.src = A.src; }
setV(SHOT === 'gate' || Q.get('view') === 'gate' ? 'gate' : 'top', true);
['yaw', 'pitch', 'd', 'x', 'y', 'z', 'fov'].forEach(k => { if (Q.get(k)) go[k] = v[k] = +Q.get(k); });
if (SHOT) document.body.classList.add('shot'); if (LIVE) for (const f of acts) f(0, 0); size();
window.EXPO = { setMotion, moving: () => motion, built: Math.round(performance.now() - t0), S, R, cam, v, go, picks, STALLS, blades, wake, setV, focus, release, back: goBack, zone, point, gateBox, flying: () => !!fly, folks, tris: () => R.info.render };
})();
