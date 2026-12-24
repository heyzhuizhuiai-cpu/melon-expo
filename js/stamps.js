// 12 家店的瓜章圖案，從數位瓜點手冊複製（app.js 的 FOOD），兩邊要一致
window.STAMPS = (() => {
  const ink = 'stroke="#1E2A1F" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"';
  const wedge = (x, y, k = 1, a = 0) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})"><path d="M-20 0A20 20 0 0 0 20 0Z" fill="#6CAD32"/><path d="M-14 0A14 14 0 0 0 14 0Z" fill="#E0636A" stroke="none"/><path d="M-6 5v2M0 7v2M6 5v2" stroke-width="3"/></g>`;
  // 瓜紋：順著瓜形、往上下兩端收攏的深色條紋（rx、ry 是瓜的半徑）
  const rind = (rx, ry, c) => { const cr = (a, b) => [1, -1].map(s => `<path d="M0-${ry}A${rx * a} ${ry} 0 0 ${s > 0 ? 1 : 0} 0 ${ry}A${rx * b} ${ry} 0 0 ${s > 0 ? 0 : 1} 0-${ry}z" fill="${c}"/>`).join(''); return `<path d="M0-${ry}Q${rx * .2} 0 0 ${ry}Q${-rx * .2} 0 0-${ry}z" fill="${c}"/>${cr(.56, .34)}${cr(.96, .78)}`; };
  const FOOD = {
    MN01: `<path d="M58 30L66 6h12" fill="none"/><path d="M28 38h44l-6 50H34z" fill="#E0636A"/><path d="M22 38a28 22 0 0 1 56 0z" fill="#fff"/><path d="M36 24l10-12 6 14z" fill="#D5CB62"/><path d="M38 52l2 22" stroke="#fff" fill="none"/>`,
    MN02: `<path d="M24 20h50c0 26-9 38-25 38S24 46 24 20z" fill="#fff"/><path d="M27 34h44c-3 16-10 24-22 24S30 50 27 34z" fill="#E0636A" stroke="none"/><path d="M24 20h50c0 26-9 38-25 38S24 46 24 20zM49 58v28M33 88h32" fill="none"/>${wedge(74, 20, .8, -30)}<path d="M42 42v1M52 46v1" stroke="#fff"/>`,
    MN03: `<ellipse cx="50" cy="55" rx="42" ry="35" fill="#8CC766"/><g transform="translate(50 55)" stroke="none">${rind(41, 34, '#2E7D46')}</g><ellipse cx="50" cy="55" rx="42" ry="35" fill="none"/><path d="M50 20q-1-10 9-13" fill="none"/>`,
    MN04: `<path d="M16 44h50v22a20 20 0 0 1-20 20H36a20 20 0 0 1-20-20z" fill="#fff"/><path d="M66 50h6a10 10 0 0 1 0 20h-7" fill="none"/><path d="M20 50h42v5H20z" fill="#8A5A3C" stroke="none"/><path d="M30 32q-6-7 0-14M44 32q-6-7 0-14" fill="none"/>${wedge(72, 26, .85, 20)}`,
    MN05: `<path d="M28 30l4-16 10 12M60 26l10-12 4 16" fill="#E0636A"/><path d="M12 68a38 42 0 0 1 76 0q0 12-10 12H22q-10 0-10-12z" fill="#A9C95B"/><path d="M26 42l44 36M46 28l38 32M74 42L30 78M54 28L16 60" fill="none" stroke="#2E7D46" stroke-width="3"/><path d="M40 60v3M60 60v3" stroke-width="6"/>`,
    MN06: `<path d="M16 40h68v44H16z" fill="#D5CB62"/><path d="M10 28h80v14H10z" fill="#E0636A"/><path d="M44 28h12v56H44z" fill="#fff"/><path d="M50 28C30 26 26 8 38 10s12 18 12 18 0-16 12-18 8 16-12 18z" fill="#6CAD32"/>`,
    MN07: `<path d="M20 52C18 30 34 12 50 12s32 18 30 40z" fill="#fff"/><path d="M27 34c6-14 14-22 23-22s18 8 23 22c-6 8-10-2-16 4s-10-4-16 2-10 0-14-6z" fill="#E0636A"/><path d="M12 52h76c0 20-14 30-28 30H40C26 82 12 72 12 52z" fill="#7FAFC6"/><path d="M36 90h28" fill="none"/>`,
    MN08: `<path d="M10 46h80c0 24-16 38-30 38H40C26 84 10 70 10 46z" fill="#2E7D46"/><ellipse cx="50" cy="46" rx="40" ry="14" fill="#F3E3B4"/><path d="M30 44q8-10 18-4t16 4" fill="#fff"/><circle cx="62" cy="46" r="5" fill="#E0636A"/><circle cx="42" cy="51" r="5" fill="#E0636A"/><path d="M70 36L86 12" fill="none"/>`,
    MN09: `<path d="M34 24q-6-6 0-13M50 22q-6-6 0-13" fill="none"/><path d="M58 46l14-26 6 10 12-2-12 20z" fill="#7FAFC6"/><path d="M10 46h80c0 24-16 38-30 38H40C26 84 10 70 10 46z" fill="#457E9A"/><path d="M14 46h72" stroke="#fff"/><path d="M10 46h80" fill="none"/><path d="M28 62q6-6 12 0t12 0 12 0 8-2" fill="none" stroke="#fff" stroke-width="3"/>`,
    MN10: `<path d="M40 10h20v14H40z" fill="#fff"/><path d="M40 24h20q12 8 12 22v36a6 6 0 0 1-6 6H34a6 6 0 0 1-6-6V46q0-14 12-22z" fill="#E0636A"/><path d="M28 50h44v22H28z" fill="#fff"/><path d="M50 68q-12-4-8-14 12 0 8 14zM52 68q12-2 9-11-9 0-9 11z" fill="#6CAD32" stroke-width="3"/>`,
    MN11: `<path d="M22 50a28 34 0 0 1 56 0" fill="none"/>${wedge(38, 34, 1, 12)}${wedge(62, 36, 1, -14)}<path d="M12 50h76l-8 34H20z" fill="#D9A55B"/><path d="M16 66h68M36 50l4 34M64 50l-4 34" fill="none" stroke-width="3"/>`,
    MN12: `<path d="M30 30h40l-4 58H34z" fill="#fff"/><path d="M31 42h38l-3 46H34z" fill="#D5CB62" stroke="none"/><path d="M32 60h36l-2 28H34z" fill="#E0636A" stroke="none"/><path d="M30 30h40l-4 58H34z" fill="none"/><path d="M50 56L66 14" fill="none"/><path d="M44 16q22-18 42 10z" fill="#6CAD32"/>`
  };
  const food = id => `<svg class="food" viewBox="0 0 100 100" aria-hidden="true"><g ${ink}>${FOOD[id]}</g></svg>`;
  return food;
})();
