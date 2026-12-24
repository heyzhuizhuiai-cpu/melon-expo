// 介面：標籤、介紹卡、攤位列表、自動導覽、集章。鏡頭在 scene.js，文字在 info.js，圖形在 graphics.js
(() => {
const X = window.EXPO, I = window.INFO, G = window.GFX, $ = s => document.querySelector(s);
document.querySelectorAll('[data-gfx]').forEach(e => { e.innerHTML = G.rind(1); });
if (document.body.classList.contains('shot')) return;
const card = $('#card'), list = $('#list'), tip = $('#tip'), by = Object.fromEntries(I.items.map((d, i) => [d.k, { ...d, i }])), zone = d => I.zones[d.z];
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; };
const svg = (c, h) => { const e = el('span', c); e.innerHTML = h; return e; };
let cur = null;
// 循環展示（index.html?loop，或直接開 循環展示.html）：導覽一直重播，有人碰就停，45 秒沒人碰再從頭播。瓜章只暫存，不動這台裝置原本的紀錄
const LOOP = new URLSearchParams(location.search).has('loop');

/* 自動導覽：停哪幾站、每站幾秒 */
const TOUR = [['gate', 6], ['a1', 7], ['a3', 7], ['a4', 7], ['sound', 10], ['box', 9], ['m1', 7], ['s2', 7]];

/* 聲音 */
const syncSound = () => document.querySelectorAll('[data-snd]').forEach(b => { const on = window.MNSound.playing() === b.dataset.snd; b.setAttribute('aria-pressed', on); b.querySelector('i').textContent = on ? '停止' : '播放'; });
function sndBtn(s, note) { const b = el('button', 'snd'); b.dataset.snd = s.id; b.append(el('i'), el('b', '', s.name)); if (note) b.append(el('span', '', s.d)); b.onclick = () => { window.MNSound.playing() === s.id ? window.MNSound.stop() : window.MNSound.play(s); syncSound(); }; return b; }

/* 集章：12 家店各一枚，圖案和規則跟數位手冊一樣；只存在這台裝置 */
const MN = { b2: 'MN01', c2: 'MN02', a1: 'MN03', c1: 'MN04', a4: 'MN05', a5: 'MN06', a3: 'MN07', b3: 'MN08', b4: 'MN09', b1: 'MN10', a2: 'MN11', c3: 'MN12' }, SHOPS = I.items.filter(d => MN[d.k]).map(d => d.k), KEY = 'mn-expo-stamps';
let got = []; if (!LOOP) try { got = JSON.parse(localStorage.getItem(KEY) || '[]').filter(k => MN[k]); } catch (e) { got = []; }
const save = () => { if (!LOOP) try { localStorage.setItem(KEY, JSON.stringify(got)); } catch (e) { /* 無痕模式就只記在這一次 */ } count(); };
const goal = n => n >= 12 ? '集滿 12 章，可以抽一次巨型扭蛋' : n >= 6 ? `集滿 6 章，可以換抵用券或徽章。再 ${12 - n} 章抽巨型扭蛋` : `再 ${6 - n} 章，可以換抵用券或徽章`;
function count() { $('#stampBtn b').textContent = `${got.length}／12`; list.querySelectorAll('[data-k]').forEach(b => b.classList.toggle('got', got.includes(b.dataset.k))); pins.forEach(p => p.e.classList.toggle('got', got.includes(p.k))); }
function stampRow(k) {
  const w = el('div', 'stamp'), draw = fresh => { const on = got.includes(k); w.replaceChildren(svg('seal' + (on ? ' on' : '') + (fresh ? ' hit' : ''), window.STAMPS(MN[k]))); if (on) { const t = el('p'); t.setAttribute('role', 'status'); t.append(el('b', '', `已蓋章 ${got.length}／12`), el('span', '', goal(got.length))); w.append(t); } else { const b = el('button', '', '蓋瓜章'); b.onclick = () => { got.push(k); save(); window.MNSound.beep(); syncSound(); draw(1); }; w.append(b); } };
  draw(); return w;
}
function board() {
  const w = el('div', 'board'), draw = () => { const bar = svg('rind', G.rind(got.length / 12)), g = el('div', 'grid'), n = el('p', 'goal'); n.append(el('b', '', `${got.length}／12 章`), el('span', '', goal(got.length)));
    SHOPS.forEach(k => { const b = el('button', 'seal' + (got.includes(k) ? ' on' : '')); b.innerHTML = window.STAMPS(MN[k]); b.setAttribute('aria-label', `${by[k].n}，${got.includes(k) ? '已蓋章' : '還沒蓋章'}`); b.title = by[k].n; b.onclick = () => { endTour(); open(k, 1); }; g.append(b); });
    w.replaceChildren(n, bar, g); if (got.length) { const r = el('button', 'reset', '清空重新集'); r.onclick = () => { got = []; save(); draw(); }; w.append(r); } };
  draw(); return w;
}

/* 介紹卡 */
const PH = { box: '瓜盒', box_play: '變喇叭', box_can: '氣泡飲', badge: '徽章盲包', tote: '帆布袋' };
function open(k, focus) {
  const d = by[k]; if (!d) return; if (cur !== k) window.MNSound.stop(); cur = k; const [zn, bg, fg] = zone(d); toggleList(false); tip.hidden = true; $('.hint').hidden = true;
  card.style.setProperty('--z', bg); card.style.setProperty('--f', fg); const body = $('#body'); body.replaceChildren(); body.scrollTop = 0;
  $('#icon').innerHTML = G.icon(d.z); $('#zone').textContent = zn; $('#name').textContent = d.n;
  if (d.p) { const w = el('div', 'ph'), im = el('img'); im.alt = d.n; im.src = `assets/photos/${d.p[0]}.webp`; w.append(im); body.append(w);
    if (d.p.length > 1) { // 多張照片：名稱分頁＋左右箭頭，滑動照片也能換
      const row = el('div', 'tabs'); let at = 0; const pick = i => { at = (i + d.p.length) % d.p.length; im.src = `assets/photos/${d.p[at]}.webp`; im.alt = PH[d.p[at]]; [...row.children].forEach((c, q) => c.setAttribute('aria-pressed', q === at)); };
      d.p.forEach((p, i) => { const b = el('button', '', PH[p]); b.onclick = () => pick(i); row.append(b); new Image().src = `assets/photos/${p}.webp`; });
      [[-1, '上一張照片', 'M15 4l-8 8 8 8'], [1, '下一張照片', 'M9 4l8 8-8 8']].forEach(([n, t, p]) => { const b = el('button', 'arw ' + (n < 0 ? 'l' : 'r')); b.setAttribute('aria-label', t); b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke-linecap="square"><path class="o" d="${p}"/><path d="${p}" stroke="currentColor" stroke-width="3.500"/></g></svg>`; b.onclick = () => pick(at + n); w.append(b); });
      w.classList.add('many'); w.turn = n => pick(at + n); body.insertBefore(row, w); pick(0); } }
  else if (!d.all && k !== 's2') body.append(svg('bn', G.banner(d.z, d.k)));
  const tx = el('div', 'tx'); body.append(tx); if (d.s && d.s !== d.n) tx.append(el('p', 'shop', d.s)); tx.append(el('p', '', d.t));
  if (d.r) { const l = el('dl'); d.r.forEach(([a, b]) => l.append(el('dt', '', a), el('dd', /^NT\$/.test(b) ? 'pr' : '', b))); tx.append(l); }
  if (d.w) tx.append(el('p', 'warn', d.w));
  if (MN[k]) tx.append(stampRow(k)); if (k === 's2') tx.append(board());
  if (d.all) I.sounds.forEach(s => tx.append(sndBtn(s, 1)));
  if (d.a) { tx.append(el('p', 'lab', '這攤藏著的聲音')); tx.append(sndBtn(I.sounds.find(s => s.id === d.a))); }
  if (d.l && !LOOP) { const a = el('a', 'lk', d.l[0]); a.href = d.l[1]; a.target = '_blank'; a.rel = 'noopener'; a.setAttribute('aria-label', d.l[0] + '（另開新分頁）'); a.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17L17 7M8 7h9v9" fill="none" stroke="currentColor" stroke-width="3"/></svg>'); tx.append(a); } // 循環展示不放連結，免得展示畫面被帶走
  const n = [d.s && '店家為示意', d.r && d.r.some(r => /NT\$/.test(r[1])) && '價格為暫定', (d.a || d.all) && '聲音為示意音效', d.p && '圖片為模擬圖', (MN[k] || k === 's2') && '集章為線上體驗，不能兌換實體獎勵'].filter(Boolean); if (n.length) tx.append(el('p', 'nt', n.join('・')));
  card.hidden = false; document.body.classList.add('open'); foot(); syncSound(); aim(); pinsOn(); if (focus) $('#name').focus({ preventScroll: true });
}
function aim(now) {
  const w = innerWidth, h = innerHeight, sheet = getComputedStyle(card).getPropertyValue('--sheet').trim() === '1', r = card.getBoundingClientRect();
  X.focus(cur, sheet ? { w, h: r.top - 60, sx: 0, sy: (h - (r.top + 60)) / 2 / h } : { w: r.left, h, sx: (w - r.left) / 2 / w, sy: 0 }, now);
}
let ret = null;
function close() { if (!cur) return; const was = tour; tour = null; cur = null; window.MNSound.stop(); card.hidden = true; document.body.classList.remove('open', 'touring'); X.release(); was ? X.setV('top') : X.back(); pinsOn(); if (ret) { ret.focus({ preventScroll: true }); ret = null; } }
const step = n => { if (tour) { go(tour.i + n); return; } open(I.items[(by[cur].i + n + I.items.length) % I.items.length].k); };
$('#prev').onclick = () => step(-1); $('#next').onclick = () => step(1); $('#close').onclick = close;
let sw = null; card.addEventListener('touchstart', e => { sw = e.touches.length === 1 ? [e.touches[0].clientX, e.touches[0].clientY, e.target.closest && e.target.closest('.many')] : null; }, { passive: true });
card.addEventListener('touchend', e => { if (!sw) return; const t = e.changedTouches[0], dx = t.clientX - sw[0], dy = t.clientY - sw[1], ph = sw[2]; sw = null; if (Math.abs(dx) > 60 && Math.abs(dx) > 2 * Math.abs(dy)) { if (ph) ph.turn(dx < 0 ? 1 : -1); else step(dx < 0 ? 1 : -1); } });

/* 動畫開關 */
const mb = $('#motionBtn'), motionText = () => { mb.textContent = X.moving() ? '暫停動畫' : '播放動畫'; }; mb.onclick = () => { X.setMotion(!X.moving()); motionText(); }; motionText();

/* 自動導覽 */
let tour = null;
// 換攤按鈕：小字寫方向，大字寫會到哪一攤
function label(s, n, t) { const b = $(s), i = t ? tour.i + n : 0, d = t ? TOUR[i] && by[TOUR[i][0]] : cur && I.items[(by[cur].i + n + I.items.length) % I.items.length]; b.replaceChildren(...d ? [el('small', '', (n < 0 ? '上一' : '下一') + (t ? '站' : '攤')), el('span', '', d.n)] : [el('span', '', n < 0 ? '上一站' : '逛完了')]); b.disabled = !!t && !d && n < 0; }
function foot() {
  const t = !!tour; document.body.classList.toggle('touring', t); $('#pause').hidden = !t; $('#prog').hidden = !t; label('#prev', -1, t); label('#next', 1, t); $('#close').textContent = t ? '結束' : '關閉'; $('#close').setAttribute('aria-label', t ? '結束導覽' : '關閉介紹');
  $('#pos').textContent = t ? `導覽 ${tour.i + 1}／${TOUR.length}` : cur ? `${by[cur].i + 1}／${I.items.length}` : ''; if (t) $('#pause').textContent = tour.on ? '暫停' : '繼續';
  if (t) $('#prog').replaceChildren(...TOUR.map((_, i) => { const s = el('i'); s.append(el('u')); s.firstChild.style.width = i < tour.i ? '100%' : '0'; return s; }));
}
function go(i) { if (i < 0) i = 0; if (i >= TOUR.length) { close(); return; } tour = { i, t: 0, on: tour ? tour.on : true, played: 0 }; open(TOUR[i][0]); }
function hold(on) { if (!tour || tour.on === on) return; tour.on = on; $('#pause').textContent = on ? '暫停' : '繼續'; if (!on) { window.MNSound.stop(); syncSound(); } }
function endTour() { if (tour) { tour = null; foot(); } }
$('#tourBtn').onclick = () => { ret = $('#tourBtn'); go(0); $('#pause').focus({ preventScroll: true }); };
$('#pause').onclick = () => hold(!tour.on);
let tick = performance.now(); setInterval(() => { const n = performance.now(), dt = Math.min(300, n - tick); tick = n; if (!tour || !tour.on || document.hidden || X.flying()) return; if (cur === 'sound' && !tour.played) { tour.played = 1; window.MNSound.play(I.sounds[1]); syncSound(); } tour.t += dt / 1000; const q = tour.t / TOUR[tour.i][1], u = $('#prog').children[tour.i]; if (u) u.firstChild.style.width = Math.min(100, q * 100) + '%'; if (q >= 1) go(tour.i + 1); }, 100);
X.onGrab = () => hold(false);
if (LOOP) {
  const hint = $('.hint'); hint.textContent = '碰畫面就能自己逛'; let touched = 0, rest = performance.now() - 3000, lock = null;
  ['pointerdown', 'keydown', 'wheel', 'touchmove'].forEach(n => addEventListener(n, () => { touched = performance.now(); }, { capture: true, passive: true }));
  const awake = () => { if (!document.hidden && navigator.wakeLock) navigator.wakeLock.request('screen').then(l => { lock = l; }).catch(() => {}); }; awake(); document.addEventListener('visibilitychange', awake); // 不讓螢幕休眠（要用網址開才有效）
  setInterval(() => {
    const n = performance.now(); if (document.hidden || !document.body.classList.contains('ok')) return;
    if (touched && n - touched > 45000) { touched = 0; if (!(tour && tour.on)) { got = []; count(); if (tour) tour.on = true; toggleList(false); go(0); } return; }
    if (tour) rest = n; else if (!touched) { if (hint.hidden) hint.hidden = false; if (n - rest > 8000) { go(0); return; } }
    if (!touched && !X.flying() && (!tour || tour.on)) { X.go.yaw += tour ? .06 : .16; X.wake(); } // 鏡頭慢慢繞，畫面不會停住
  }, 100);
}


/* 攤位列表 */
const lb = $('#listBtn'); function toggleList(on) { list.hidden = !on; document.querySelector('.row').hidden = on; lb.setAttribute('aria-expanded', on); pinsOn(); }
const toZone = z => { toggleList(false); $('.hint').hidden = true; X.zone(I.items.filter(d => d.z === z).map(d => d.k)); };
const show = k => { const p = X.point(k), [, bg, fg] = zone(by[k]); tip.hidden = !p.on; tip.textContent = by[k].n; tip.style.cssText = `left:${Math.min(innerWidth - 90, Math.max(90, p.x))}px;top:${Math.max(48, p.y)}px;background:${bg};color:${fg}`; };
Object.entries(I.zones).forEach(([z, [n, bg, fg]]) => { const s = el('section'), h = el('h2'), hb = el('button'); hb.append(svg('', G.icon(z)), n); h.style.cssText = `background:${bg};color:${fg}`; if (z === 'gate') hb.onclick = () => { toggleList(false); X.setV('top'); }; else hb.onclick = () => toZone(z); h.append(hb); s.append(h);
  I.items.filter(d => d.z === z).forEach(d => { const b = el('button', '', d.n); b.dataset.k = d.k; b.onclick = () => { ret = lb; open(d.k, 1); }; b.onpointerenter = e => { if (e.pointerType === 'mouse') show(d.k); }; b.onpointerleave = () => { tip.hidden = true; }; s.append(b); }); list.append(s); });
lb.onclick = () => toggleList(list.hidden); $('#stampBtn').onclick = () => { ret = $('#stampBtn'); open('s2', 1); };
document.querySelectorAll('[data-view]').forEach(b => b.addEventListener('click', () => toggleList(false)));
addEventListener('keydown', e => { if (e.key === 'Escape') { if (!list.hidden) { toggleList(false); lb.focus(); } else close(); } else if (cur && e.key === 'ArrowRight') step(1); else if (cur && e.key === 'ArrowLeft') step(-1); else if (tour && e.key === ' ' && !e.target.closest('button')) { e.preventDefault(); hold(!tour.on); } });

/* 標籤：俯瞰標分區，走近標攤名；疊到的只留最近的（分區標籤先往旁邊挪）。平視（入口視角）時要走到 24 公尺內才標，拱門本身有字所以不標 */
const box = $('#pins'), zs = Object.keys(I.zones).filter(z => z !== 'gate'), pins = [];
const pin = (o, bg, fg) => { o.e.style.background = bg; o.e.style.color = fg; box.append(o.e); o.w = 0; pins.push(o); };
zs.forEach(z => { const [n, bg, fg] = I.zones[z], e = el('div', 'pin zone'); e.append(svg('', G.icon(z)), n); pin({ z, e, ks: I.items.filter(d => d.z === z).map(d => d.k) }, bg, fg); });
I.items.forEach(d => { const [, bg, fg] = zone(d); pin({ k: d.k, e: el('div', 'pin', d.n) }, bg, fg); });
function pinsOn() { box.hidden = !!cur || !list.hidden; if (!box.hidden) lay(); }
function lay() {
  if (box.hidden) return; const near = X.v.d < 48, reach = X.v.pitch >= 25 ? 1e9 : 24 + Math.max(0, X.v.pitch - 10) * 2.4, gb = X.gateBox(), W = innerWidth, H = innerHeight, put = [], bar = $('.bar').getBoundingClientRect(), top = [bar.left - 6, Math.min(bar.top, $('#stampBtn').getBoundingClientRect().top) - 6, bar.right + 6, bar.bottom];
  put.push(top); const lg = $('.logo').getBoundingClientRect(); put.push([lg.left, lg.top, lg.right, lg.bottom]); const tg = $('.tag').getBoundingClientRect(); put.push([tg.left, tg.top, tg.right, tg.bottom]);
  pins.forEach(p => { if (p.z) { const q = (p.z === 'listen' ? ['sound'] : p.ks).map(X.point); p.x = q.reduce((t, a) => t + a.x, 0) / q.length; p.y = Math.min(...q.map(a => a.y)); p.far = 0; p.ok = !near; } else { const a = X.point(p.k); p.x = a.x; p.y = a.y; p.far = a.far; p.ok = near && a.on && p.k !== 'gate' && a.far < reach; } });
  [...pins].sort((a, b) => a.far - b.far).forEach(p => {
    if (p.ok && !p.w) { p.e.style.display = 'flex'; p.w = p.e.offsetWidth; p.h = p.e.offsetHeight; }
    let r = null; for (const nx of p.z ? [0, -14, 14, -28, 28, -48, 48] : [0]) { if (!p.ok || r) break; const x = nx + (p.z ? Math.min(W - p.w / 2 - 8, Math.max(p.w / 2 + 8, p.x)) : p.x); r = [x - p.w / 2, p.y - p.h - 6, x + p.w / 2, p.y - 6]; if (r[0] < 4 || r[2] > W - 4 || r[1] < 4 || r[3] > H - 4 || (p.k && gb ? [...put, gb] : put).some(q => { const g = p.k ? 8 : 3; return r[0] < q[2] + g && r[2] > q[0] - g && r[1] < q[3] + g && r[3] > q[1] - g; })) r = null; }
    p.r = r; p.e.style.display = r ? 'flex' : 'none'; if (r) { put.push(r); p.e.style.transform = `translate(${r[0].toFixed(1)}px,${r[1].toFixed(1)}px)`; }
  });
}
X.onFrame = lay;
X.label = (x, y) => { if (box.hidden) return null; const p = pins.find(p => p.r && x >= p.r[0] - 4 && x <= p.r[2] + 4 && y >= p.r[1] - 5 && y <= p.r[3] + 5); return p ? (p.z ? 'z:' + p.z : p.k) : null; };

/* 點、滑過 */
X.onTap = k => { if (!list.hidden) { toggleList(false); return; } if (!k) return; if (k.startsWith('z:')) toZone(k.slice(2)); else if (k !== cur) { endTour(); open(k); } };
X.onHover = k => { if (!list.hidden) return; const p = k && pins.find(p => p.k === k); if (k && k !== cur && by[k] && !(p && p.r && !box.hidden)) show(k); else tip.hidden = true; };
let rz; addEventListener('resize', () => { pins.forEach(p => { p.w = 0; }); if (cur) { clearTimeout(rz); rz = setTimeout(() => cur && aim(1), 120); } });
document.fonts && document.fonts.ready.then(() => { pins.forEach(p => { p.w = 0; }); X.wake(); });
count(); pinsOn(); const q = new URLSearchParams(location.search).get('stall'); if (q && by[q]) { open(q); aim(1); }
})();
