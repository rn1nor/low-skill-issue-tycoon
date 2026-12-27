// Экран смерти: «you ded, maybe him skill issue?»
'use strict';
// ---------- YOU DED: рыцарь из полигонов, показан крупными пикселями ----------
const Ded = (() => {
  const F = []; const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], nz = a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const tri = (a, b, c, k, col) => F.push({ p: [a, b, c], k, col });
  // Гранёная труба между двумя точками: руки, ноги, шлем, хвост
  function limb(a, b, ra, rb, n, k, col, sq = 1) { const d = nz(sub(b, a)), u = nz(cr(Math.abs(d[1]) > .9 ? [0, 0, 1] : [0, 1, 0], d)), v = cr(d, u), R = (c, r, i) => { const t = (i + .5) / n * 6.2832, x = Math.cos(t) * r, y = Math.sin(t) * r * sq; return [c[0] + u[0] * x + v[0] * y, c[1] + u[1] * x + v[1] * y, c[2] + u[2] * x + v[2] * y]; }; for (let i = 0; i < n; i++) { const p = R(a, ra, i), q = R(a, ra, i + 1), r = R(b, rb, i + 1), s = R(b, rb, i); if (ra > .001) tri(p, q, r, k, col); if (rb > .001) tri(p, r, s, k, col); if (ra > .001) tri(a, q, p, k, col); if (rb > .001) tri(b, s, r, k, col); } }
  function box(c, w, h, d, k, col, rx = 0) { const P = []; for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) { const yy = y * h / 2, zz = z * d / 2; P.push([c[0] + x * w / 2, c[1] + yy * Math.cos(rx) - zz * Math.sin(rx), c[2] + yy * Math.sin(rx) + zz * Math.cos(rx)]); } for (const [a, b, e, f] of [[0, 1, 3, 2], [4, 6, 7, 5], [0, 4, 5, 1], [2, 3, 7, 6], [0, 2, 6, 4], [1, 5, 7, 3]]) { tri(P[a], P[b], P[e], k, col); tri(P[a], P[e], P[f], k, col); } }
  // ноги: левое колено на земле
  limb([.32, 1.0, -.05], [.5, .22, .3], .3, .22, 6, .5); limb([.5, .2, .3], [.42, .16, -.75], .21, .14, 6, .42); box([.42, .14, -.9], .26, .24, .34, .36); limb([-.32, 1.0, 0], [-.52, 1.02, .85], .31, .24, 6, .55); limb([-.52, 1.08, .86], [-.52, .16, .8], .25, .16, 6, .5); box([-.52, .1, .95], .3, .2, .58, .42);
  limb([-.52, .96, .98], [-.52, 1.24, .98], .2, .05, 5, .72); limb([.52, .3, .42], [.52, .3, .62], .2, .05, 5, .66);
  // корпус и юбка
  limb([0, .82, 0], [0, 1.18, .02], .56, .4, 8, .4, 0, .85); limb([0, 1.15, .02], [0, 1.72, .12], .42, .62, 8, .62, 0, .8); limb([0, 1.72, .12], [0, 2.1, .18], .62, .3, 8, .7, 0, .8);
  // плечи и руки к рукояти
  for (const s of [-1, 1]) { limb([s * .52, 1.9, .16], [s * .9, 1.74, .16], .32, .2, 6, .74); limb([s * .72, 2.08, .16], [s * .82, 1.86, .16], .08, .3, 6, .8); limb([s * .78, 1.76, .2], [s * .82, 1.36, .56], .17, .15, 6, .5); limb([s * .82, 1.36, .56], [s * .14, 1.52, 1.06], .18, .13, 6, .62); limb([s * .2, 1.47, 1.02], [s * .02, 1.56, 1.1], .15, .13, 5, .7); }
  // меч
  limb([0, 1.92, 1.14], [0, 1.78, 1.14], .06, .11, 6, .9, 1); limb([0, 1.78, 1.14], [0, 1.28, 1.14], .055, .055, 5, .3); box([0, 1.25, 1.14], .92, .1, .13, .95, 1); limb([0, 1.24, 1.14], [0, .12, 1.14], .13, .11, 4, .95, 0, .35); limb([0, .12, 1.14], [0, -.06, 1.14], .11, .001, 4, .8, 0, .35);
  // шлем с ушами, голова опущена
  limb([0, 2.06, .2], [0, 2.4, .3], .3, .43, 7, .66); limb([0, 2.4, .3], [0, 2.68, .24], .43, .26, 7, .8); limb([0, 2.68, .24], [0, 2.76, .2], .26, .001, 7, .84); limb([0, 2.3, .42], [0, 2.16, .74], .3, .16, 6, .74); box([0, 2.2, .72], .06, .3, .1, .9, 0, -.35);
  for (const s of [-1, 1]) { box([s * .2, 2.44, .66], .24, .09, .1, .06, 0, -.35); }
  limb([0, 2.72, .24], [0, 3.02, .1], .06, .15, 5, .6, 2); limb([0, 3.02, .1], [0, 2.98, -.3], .15, .16, 5, .52, 2); limb([0, 2.98, -.3], [0, 2.6, -.56], .16, .03, 5, .42, 2);
  // плащ
  const CP = [[-.5, 1.96, -.12], [.5, 1.96, -.12], [.72, 1.1, -.62], [.62, .1, -1.12], [0, .06, -1.36], [-.66, .1, -1.1], [-.74, 1.1, -.6], [0, 1.15, -.78]]; for (const [a, b, c] of [[0, 1, 7], [1, 2, 7], [0, 7, 6], [2, 3, 4], [2, 4, 7], [7, 4, 6], [6, 4, 5]]) tri(CP[a], CP[b], CP[c], .3, 3);
  for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, b = (i + 1) / 9 * 6.283; tri([0, -.02, 0], [Math.cos(b) * 1.75, -.06, Math.sin(b) * 1.75], [Math.cos(a) * 1.75, -.06, Math.sin(a) * 1.75], .09, 4); }
  const L = nz([-.55, .9, .7]); let raf = 0;
  // Тот же рыцарь, но в крупных пикселях: считаю по точкам, свет ступеньками с шахматкой
  let im = null, Z = null; const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function draw(cv, t) {
    const PX = cv.clientHeight < 260 ? 2 : cv.clientWidth < 600 ? 3 : 4, w = Math.max(40, Math.floor(cv.clientWidth / PX)), h = Math.max(40, Math.floor(cv.clientHeight / PX)), x = cv.getContext('2d'); if (cv.width !== w || cv.height !== h || !im) { cv.width = w; cv.height = h; im = x.createImageData(w, h); Z = new Float32Array(w * h); }
    const D = im.data; D.fill(0); Z.fill(-1e9); const ry = RM ? -.45 : -.45 + Math.sin(t * .35) * .5, br = RM ? 0 : Math.sin(t * 1.6) * .018, c = Math.cos(ry), s = Math.sin(ry), cp = Math.cos(.2), sp = Math.sin(.2), k = Math.min(h / 3.75, w / 3.6);
    const tr = p => { const y0 = p[1] + (p[1] > 1.05 ? br * (p[1] - 1) : 0), X = p[0] * c + p[2] * s, Q = -p[0] * s + p[2] * c, Y = y0 - 1.42; return [X, Y * cp - Q * sp, Y * sp + Q * cp]; };
    F.forEach((f, i) => {
      const q = f.p.map(tr), n = nz(cr(sub(q[1], q[0]), sub(q[2], q[0]))); let l = n[0] * L[0] + n[1] * L[1] + n[2] * L[2]; if (n[2] < 0) l = -l; const v = Math.min(1, f.k * (.34 + Math.max(0, l) * .8 + hash(i, 3) * .07)), C = f.col === 1 ? [255, 200, 60] : f.col === 2 ? [215, 40, 48] : f.col === 3 ? [150, 30, 38] : [226, 228, 236], bias = f.col === 4 ? -9 : 0;
      const [a, b, d] = q.map(p => [w / 2 + p[0] * k * (1 + p[2] * .07), h * .53 - p[1] * k * (1 + p[2] * .07), p[2]]), S = (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]); if (Math.abs(S) < 1e-6) return;
      const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0], d[0]))), x1 = Math.min(w - 1, Math.ceil(Math.max(a[0], b[0], d[0]))), y0 = Math.max(0, Math.floor(Math.min(a[1], b[1], d[1]))), y1 = Math.min(h - 1, Math.ceil(Math.max(a[1], b[1], d[1])));
      for (let y = y0; y <= y1; y++) for (let X = x0; X <= x1; X++) { const px = X + .5, py = y + .5, u = ((b[0] - px) * (d[1] - py) - (b[1] - py) * (d[0] - px)) / S, e = ((d[0] - px) * (a[1] - py) - (d[1] - py) * (a[0] - px)) / S, g = 1 - u - e; if (u < -.001 || e < -.001 || g < -.001) continue; const z = u * a[2] + e * b[2] + g * d[2] + bias, j = y * w + X; if (z <= Z[j]) continue; Z[j] = z; const m = Math.min(1, Math.floor(v * 7 + (BY[(y % 4) * 4 + X % 4] + .5) / 16) / 7), o = j * 4; D[o] = C[0] * m; D[o + 1] = C[1] * m; D[o + 2] = C[2] * m; D[o + 3] = 255; }
    });
    x.putImageData(im, 0, 0);
  }
  return { show(title, text, cb, btn = 'Ещё раз', cb2 = null, btn2 = '') { const el = $('#ded'); im = null; el.innerHTML = `<canvas class="px"></canvas><div class="t"><h1>you ded</h1><h4>${pick(DED_SUB)}</h4><p>${title} ${text}</p><button class="btn y" style="min-width:220px;min-height:52px">${btn}</button>${cb2 ? `<button class="btn alt">${btn2}</button>` : ''}</div>`; el.hidden = false; const cv = $('canvas', el), t0 = performance.now(), g = t => { draw(cv, Math.max(0, t - t0) / 1000); raf = requestAnimationFrame(g); }; raf = requestAnimationFrame(g); const end = f => () => { if (performance.now() - t0 < 900) return; cancelAnimationFrame(raf); el.hidden = true; el.innerHTML = ''; f(); }; $('.btn.y', el).onclick = end(cb); if (cb2) $('.btn.alt', el).onclick = end(cb2); } };
})();
