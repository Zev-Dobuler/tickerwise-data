/* Trading pattern finder (Zev approved the test, December 29th, 2026). window/global PTN: find(C) -> [{p, dir, i, j}] on daily (split and dividend adjusted) closes.
   Uses only what was known on day i: a swing point counts once the price has turned back by the threshold. i = the breakout close, j = first day of the shape, dir = 1 up, -1 down.
   Down patterns are the up patterns on the mirrored price. Two sizes of swings (3 and 5 typical days' moves, at least 3% and 5%). */
(function (G) {
const sd = (L, i, n) => { let s = 0, q = 0, k = 0; for (let x = Math.max(1, i - n + 1); x <= i; x++) { const r = L[x] - L[x - 1]; s += r; q += r * r; k++; } return k > 20 ? Math.sqrt(Math.max(0, q / k - (s / k) ** 2)) : null; };
/* zigzag: list of [index, log price, +1 top | -1 bottom, day it was confirmed] */
function zig(L, V, m, lo) { const P = []; let d = 0, hi = 0, li = 0; for (let i = 1; i < L.length; i++) { const th = Math.max(lo, m * (V[i] || .02)); if (L[i] > L[hi]) hi = i; if (L[i] < L[li]) li = i;
    if (d >= 0 && L[hi] - L[i] >= th && hi < i) { P.push([hi, L[hi], 1, i]); d = -1; li = i; hi = i; } else if (d <= 0 && L[i] - L[li] >= th && li < i) { P.push([li, L[li], -1, i]); d = 1; hi = i; li = i; } } return P.filter((p, i) => !i || p[2] !== P[i - 1][2]); }
const line = (a, b, x) => a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]);
/* patterns that end in an upward breakout; P = confirmed swings, last one is a bottom */
function ups(L, P, out, both) { let n = 0; const K = []; for (let i = 1; i < L.length; i++) { while (n < P.length && P[n][3] <= i) K.push(P[n++]); if (K.length < 4) continue; const k = K.length, e = K[k - 1];
    const cross = (lv, lvp) => L[i] > lv && L[i - 1] <= lvp, add = (p, j) => out.push({ p, i, j });
    if (e[2] === -1 && i - e[0] <= 40) { const [a, b, c] = [K[k - 4], K[k - 3], K[k - 2]]; /* a top, b bottom, c top, e bottom */
      const h = c[1] - Math.min(b[1], e[1]), flat = cross(c[1], c[1]);
      if (flat && a[1] > c[1] + .5 * h && Math.abs(b[1] - e[1]) <= .2 * h && e[0] - b[0] >= 10 && e[0] - b[0] <= 80) add('db', a[0]);
      if (k >= 6) { const y = K[k - 5], z = K[k - 6], H = Math.max(a[1], c[1]) - b[1]; /* z top, y bottom, a top, b bottom, c top, e bottom */
        const nl = line(a, c, i), np = line(a, c, i - 1);
        if (b[1] < Math.min(y[1], e[1]) - .2 * H && Math.abs(y[1] - e[1]) <= .35 * H && Math.abs(a[1] - c[1]) <= .3 * H && z[1] > a[1] + .2 * H && e[0] - y[0] >= 20 && e[0] - y[0] <= 200 && cross(nl, np)) add('ihs', z[0]);
        const top = Math.max(a[1], c[1]), bot = Math.min(y[1], b[1], e[1]), R = top - bot;
        if (cross(top, top) && Math.max(y[1], b[1], e[1]) - bot <= .2 * R && Math.abs(a[1] - c[1]) <= .25 * R && z[1] > top + .3 * R && e[0] - y[0] >= 20 && e[0] - y[0] <= 200) add('tt', z[0]); }
      const mx = Math.max(a[1], c[1]), h1 = a[1] - b[1], h2 = c[1] - e[1], w = e[0] - a[0]; if (w >= 12 && w <= 130) {
        if (cross(mx, mx) && Math.abs(a[1] - c[1]) <= .2 * h1 && e[1] > b[1] + .25 * h1) add('at', a[0]);
        if (cross(mx, mx) && Math.abs(a[1] - c[1]) <= .15 * h1 && Math.abs(b[1] - e[1]) <= .15 * h1) add('re', a[0]);
        const l1 = line(a, c, i), l0 = line(a, c, i - 1);
        if (c[1] < a[1] - .15 * h1 && e[1] > b[1] + .15 * h1 && cross(l1, l0)) add('st', a[0]);
        if (c[1] < a[1] - .2 * h1 && e[1] < b[1] - .02 && h2 <= .75 * h1 && cross(l1, l0)) add('fw', a[0]);
        if (c[1] > a[1] + .15 * h1 && e[1] < b[1] - .15 * h1 && cross(c[1], c[1])) add('br', a[0]); }
      /* cup and handle: rim a, low, rim c, handle e */
      for (let q = k - 4; q >= Math.max(0, k - 10); q--) { const r = K[q]; if (r[2] !== 1) continue; const len = c[0] - r[0]; if (len < 30) continue; if (len > 260) break; let lo = 9, li = 0, mxm = -9; for (let x = r[0] + 1; x < c[0]; x++) { if (L[x] < lo) { lo = L[x]; li = x; } if (L[x] > mxm) mxm = L[x]; } const D = Math.min(r[1], c[1]) - lo, rim = Math.max(r[1], c[1]); if (mxm > rim) break;
        if (D < .1 || Math.abs(r[1] - c[1]) > .2 * D) continue; const pos = (li - r[0]) / len; if (pos < .25 || pos > .75) continue; let low = 0; for (let x = r[0]; x <= c[0]; x++) if (L[x] < lo + .5 * D) low++; if (low / len < .45) continue;
        if (e[1] < c[1] - .5 * D || i - c[0] > .4 * len + 5) continue; if (cross(rim, rim)) { add('cup', r[0]); break; } } } } }
/* no swings needed: flags and round bottoms */
function shapes(L, V, out) { for (let i = 80; i < L.length; i++) { const v = V[i]; if (!v) continue;
    for (let len = 5; len <= 20; len++) { const t = i - len; if (t < 15) break; let mx = -9, mn = 9; for (let x = t + 1; x < i; x++) { if (L[x] > mx) mx = L[x]; if (L[x] < mn) mn = L[x]; } if (L[t] < mx) continue; let b = t; for (let x = t; x >= t - 15; x--) if (L[x] < L[b]) b = x; const pole = L[t] - L[b], pv = V[b] || v; if (pole < Math.max(.08, 5 * pv) || t - b < 2) continue; if (L[t] - mn > .5 * pole || L[t] - mn < .1 * pole) continue;
      const h = t + Math.ceil(len / 2); let a1 = 0, a2 = 0; for (let x = t + 1; x < h; x++) a1 += L[x] / (h - t - 1); for (let x = h; x < i; x++) a2 += L[x] / (i - h); if (a2 >= a1) continue; let mh = -9; for (let x = h; x < i; x++) mh = Math.max(mh, L[x]); if (L[i] > mh && L[i - 1] <= mh && L[i] - L[i - 1] > .5 * v) { out.push({ p: 'bf', i, j: b }); break; } }
    if (i % 1 === 0) for (const w of [60, 90, 130]) { if (i < w + 5) continue; const s = i - w, top = Math.max(L[s], L[s + 1], L[s + 2]); if (!(L[i] > top && L[i - 1] <= top)) continue; let S = [0, 0, 0, 0, 0], T = [0, 0, 0], my = 0; const n = w; for (let x = 0; x < n; x++) { const u = x / n * 2 - 1, y = L[s + x]; my += y / n; S[0]++; S[1] += u; S[2] += u * u; S[3] += u ** 3; S[4] += u ** 4; T[0] += y; T[1] += u * y; T[2] += u * u * y; }
      const M = [[S[0], S[1], S[2], T[0]], [S[1], S[2], S[3], T[1]], [S[2], S[3], S[4], T[2]]]; for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++) if (r !== c) { const f = M[r][c] / M[c][c]; for (let z = c; z < 4; z++) M[r][z] -= f * M[c][z]; } const [A, B, C2] = [M[0][3] / M[0][0], M[1][3] / M[1][1], M[2][3] / M[2][2]]; let se = 0, st = 0, lo = 9; for (let x = 0; x < n; x++) { const u = x / n * 2 - 1, y = L[s + x]; se += (y - A - B * u - C2 * u * u) ** 2; st += (y - my) ** 2; lo = Math.min(lo, y); }
      const vtx = -B / (2 * C2); if (C2 > 0 && 1 - se / st >= .75 && Math.abs(vtx) < .4 && top - lo >= Math.max(.08, 5 * v)) { out.push({ p: 'rb', i, j: s }); break; } } } }
const DOWN = { db: 'dt', ihs: 'hs', cup: null, at: 'dtr', bf: 'bef', fw: 'rw', rb: null, tt: 'tt', st: 'st', re: 're', br: 'br' };
G.PTN = { sd, zig, find(C) { const N = C.length, res = []; const run = s => { const L = C.map(c => s * Math.log(c)), V = L.map((_, i) => sd(L, i, 60)), out = []; for (const [m, lo] of [[3, .03], [5, .05]]) ups(L, zig(L, V, m, lo), out); shapes(L, V, out); out.sort((a, b) => a.i - b.i); const last = {}; out.forEach(o => { let p = s > 0 ? (o.p === 'tt' ? 'tb' : o.p) : DOWN[o.p]; if (!p) return; if (last[p] != null && o.i - last[p] < 20) return; last[p] = o.i; res.push({ p, dir: s, i: o.i, j: o.j }); }); }; if (N > 100) { run(1); run(-1); } return res; } };
})(typeof window !== 'undefined' ? window : globalThis);
