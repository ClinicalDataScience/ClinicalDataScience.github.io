/* Shared drawing helpers for rough sketches (contrast sets). Not a figure.
   Reproduces the geometry and marks of the approved timelines figure so that a sketch can
   change one thing and keep the rest. timelines.js itself is untouched and does not use this. */
(() => {
  const { clamp, ease, bez, along, MONO } = CDS;
  const LABELS = ['DX', 'CT', 'REPORT', 'PATHOLOGY', 'PET/CT', 'THERAPY', 'LAB'];
  CDS.sk = {
    LABELS,
    /* lines that run straight to xs, then converge on (nx, ny); same recipe as timelines */
    geom(W, H, o = {}) {
      const narrow = W < 560, n = o.n || (narrow ? 5 : 7), m = o.m || (narrow ? 2 : 3);
      const xs = W * (o.xs || (narrow ? .4 : .52)), nx = W * (o.nx || (narrow ? .78 : .82)), ny = H / 2, lines = [];
      for (let i = 0; i < n; i++) {
        const y = n > 1 ? H * (.1 + .8 * i / (n - 1)) : ny, pts = [];
        for (let k = 0; k <= 60; k++) pts.push([xs * k / 60, y]);
        for (let k = 1; k <= 60; k++) { const t = k / 60; pts.push([bez(xs, xs + (nx - xs) * .75, xs + (nx - xs) * .55, nx, t), bez(y, y, ny, ny, t)]); }
        const ev = [];
        for (let j = 0; j < m; j++) ev.push({ x: xs * (.12 + .8 * ((j + .35 * i + .17 * j * i) % m) / m), ph: (i * 1.7 + j * 2.3) % 6.28, on: (i + j) % 3 === 1 });
        lines.push({ y, pts, ev, lab: LABELS[i % LABELS.length], sp: .07 + .025 * ((i * 7) % 5), off: (i * .37) % 1 });
      }
      return { lines, xs, nx, ny, narrow, n };
    },
    curve(p0, p1, p2, p3, n = 60) {
      const pts = [];
      for (let k = 0; k <= n; k++) { const t = k / n; pts.push([bez(p0[0], p1[0], p2[0], p3[0], t), bez(p0[1], p1[1], p2[1], p3[1], t)]); }
      return pts;
    },
    /* hairline along pts, drawn in to progress p (0..1) */
    hair(c, pts, p, a = .25, colr) {
      const cut = Math.floor(ease(clamp(p)) * (pts.length - 1));
      if (cut < 1) return;
      c.globalAlpha = a; c.strokeStyle = colr || CDS.col.ink; c.lineWidth = 1; c.beginPath();
      for (let k = 0; k <= cut; k++) { const q = pts[k]; k ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); }
      c.stroke(); c.globalAlpha = 1;
    },
    /* green points travelling along pts */
    flow(c, pts, s, sp, off, k = 3, r = 2.4, fadeOut) {
      c.fillStyle = CDS.col.g;
      for (let j = 0; j < k; j++) {
        const f = (s * sp + off + j / k) % 1, q = along(pts, f);
        c.globalAlpha = Math.min(1, f * 6, fadeOut ? (1 - f) * 6 : 1) * .9; c.beginPath(); c.arc(q[0], q[1], r, 0, 7); c.fill();
      }
      c.globalAlpha = 1;
    },
    event(c, x, y, on, r = 4.2, lw = 1.3) {
      c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = on ? CDS.col.g : CDS.col.soft; c.fill();
      c.lineWidth = lw; c.strokeStyle = on ? CDS.col.g : CDS.col.ink; c.stroke();
    },
    breathe: (s, ph) => 1 + .5 * Math.max(0, Math.sin(s * 1.6 + ph)),
    /* destination node with a soft pulse */
    node(c, x, y, s, r = 10, pulse = true) {
      const ph = (s % 2.6) / 2.6;
      if (pulse) { c.globalAlpha = (1 - ph) * .7; c.strokeStyle = CDS.col.g; c.lineWidth = 1.5; c.beginPath(); c.arc(x, y, r + ph * 34, 0, 7); c.stroke(); }
      c.globalAlpha = 1; c.fillStyle = CDS.col.g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
    },
    /* dashed outflow to the right edge, name and sub-lines right-aligned below it (as in timelines) */
    out(c, x, y, s, W, name, subs) {
      c.strokeStyle = CDS.col.g; c.lineWidth = 1.5; c.setLineDash([4, 6]); c.lineDashOffset = -s * 12;
      c.beginPath(); c.moveTo(x + 16, y); c.lineTo(W, y); c.stroke(); c.setLineDash([]);
      c.textAlign = 'right'; let yy = y + 26;
      if (name) { c.fillStyle = CDS.col.g; c.font = '600 11px ' + MONO; c.fillText(name, W, yy); yy += 14; }
      c.font = '500 10px ' + MONO; c.fillStyle = CDS.col.mute;
      (subs || []).forEach((t, i) => c.fillText(t, W, yy + i * 13));
      c.textAlign = 'left';
    },
    /* resample a polyline at even spacing, so that points travel along it at even speed */
    dens(v, step = 3) {
      const o = [];
      for (let i = 0; i < v.length - 1; i++) { const [x0, y0] = v[i], [x1, y1] = v[i + 1], n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / step)); for (let k = 0; k < n; k++) o.push([x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n]); }
      o.push(v[v.length - 1]); return o;
    },
    /* schematic survival-type curve: n small steps at irregular times, falling by `total` of the panel
       height, with a few censoring ticks. Deterministic from the seed. No data behind it. */
    km(A, seed, n, total) {
      let sd = seed; const rnd = () => (sd = (sd * 9301 + 49297) % 233280) / 233280;
      const fx = [], w = []; for (let i = 0; i < n; i++) { fx.push(.03 + .94 * rnd()); w.push(.4 + rnd()); }
      fx.sort((p, q) => p - q);
      const sum = w.reduce((p, q) => p + q, 0), v = [[A.x0, A.yT]], lv = [[A.x0, A.yT]]; let y = A.yT;
      fx.forEach((f, i) => { const x = A.x0 + (A.x1 - A.x0) * f; v.push([x, y]); y += (A.yB - A.yT) * total * w[i] / sum; v.push([x, y]); lv.push([x, y]); });
      v.push([A.x1, y]); lv.push([A.x1, y]);
      const ticks = [];
      for (let i = 0; i < 9; i++) { const k = Math.floor(rnd() * (lv.length - 1)), xa = lv[k][0], xb = lv[k + 1][0]; if (xb - xa > 7) ticks.push([(xa + xb) / 2, lv[k][1]]); }
      return { pts: CDS.sk.dens(v, 2), ticks };
    },
    /* evidence panel: hairline axes, a reference curve b, and the green curve a (pts may start with a feed line) */
    panel(c, A, aPts, aTicks, b, s, t0) {
      const col = CDS.col, sk = CDS.sk, pa = ease(clamp((s - t0) / .8)); if (pa <= 0) return;
      c.globalAlpha = .4; c.strokeStyle = col.ink; c.lineWidth = 1; c.beginPath();
      c.moveTo(A.x0, A.yB - (A.yB - A.yT + 8) * pa); c.lineTo(A.x0, A.yB); c.lineTo(A.x0 + (A.x1 - A.x0) * pa, A.yB);
      for (let k = 1; k <= 4; k++) { const x = A.x0 + (A.x1 - A.x0) * k / 4; if (x <= A.x0 + (A.x1 - A.x0) * pa) { c.moveTo(x, A.yB); c.lineTo(x, A.yB + 4); } }
      c.stroke(); c.globalAlpha = 1;
      sk.hair(c, b.pts, (s - t0 - .5) / 1.8, .45);
      sk.hair(c, aPts, (s - t0 - .2) / 2.2, .95, col.g);
      if (s > t0 + 2.6) {
        c.lineWidth = 1;
        [[b.ticks, col.ink, .45], [aTicks, col.g, .95]].forEach(([tk, cl, al]) => { c.globalAlpha = al; c.strokeStyle = cl; c.beginPath(); tk.forEach(q => { c.moveTo(q[0], q[1] - 3); c.lineTo(q[0], q[1] + 3); }); c.stroke(); });
        c.globalAlpha = 1;
      }
    },
    text(c, t, x, y, o = {}) {
      c.globalAlpha = 1; c.font = (o.w || 500) + ' ' + (o.px || 10) + 'px ' + MONO; c.fillStyle = o.g ? CDS.col.g : CDS.col.mute;
      c.textAlign = o.align || 'left'; c.fillText(t, x, y); c.textAlign = 'left';
    }
  };
})();

/* Additions for round 3: anatomy and source primitives shared by several sketches. */
(() => {
  const { clamp, ease } = CDS;
  Object.assign(CDS.sk, {
    /* axial chest outline in hairlines, drawn in to progress p (0..1) */
    chest(c, cx, cy, rx, p) {
      const sh = [[0, 0, 1, .68], [-.44, -.04, .27, .42], [.44, -.04, .27, .42], [.02, .1, .15, .15], [0, .5, .09, .09]];
      sh.forEach((e, k) => {
        const q = ease(clamp(p * 1.6 - k * .15)); if (q <= 0) return;
        c.globalAlpha = k ? .25 : .4; c.strokeStyle = CDS.col.ink; c.lineWidth = 1; c.beginPath();
        c.ellipse(cx + e[0] * rx, cy + e[1] * rx, e[2] * rx, e[3] * rx, 0, -Math.PI / 2, -Math.PI / 2 + 6.2832 * q); c.stroke();
      });
      c.globalAlpha = 1;
    },
    /* axial chest CT slice as a square point grid (as in ctReport); nod = {u, v, r} marks one finding in green */
    slice(cx, cy, rx, sp, nod) {
      const dots = [], inE = (u, v, x, y, a, b) => ((u - x) / a) ** 2 + ((v - y) / b) ** 2 < 1, ry = rx * .68;
      for (let y = cy - ry; y <= cy + ry; y += sp) for (let x = cx - rx; x <= cx + rx; x += sp) {
        const u = (x - cx) / rx, v = (y - cy) / rx, body = u * u + (v / .68) ** 2;
        let a, r = 1, g = 0;
        if (body > 1) continue;
        else if (body > .86) { a = .7; r = 1.15; }
        else if (nod && inE(u, v, nod.u, nod.v, nod.r, nod.r)) { a = .95; r = 1.5; g = 1; }
        else if (inE(u, v, 0, .5, .12, .11) || inE(u, v, 0, -.56, .07, .05)) { a = .85; r = 1.4; }
        else if (inE(u, v, .1, .14, .26, .26)) { a = .5; r = 1.15; }
        else if (inE(u, v, -.44, -.04, .34, .45) || inE(u, v, .44, -.04, .32, .45)) { const h = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453 % 1; a = Math.abs(h) < .1 ? .3 : .06; r = .8; }
        else { a = .34; r = 1; }
        dots.push({ x, y, a, r, g });
      }
      return dots;
    },
    drawSlice(c, dots, x0, s) {
      for (const d of dots) {
        const k = clamp((s * 140 - (d.x - x0)) / 50); if (k <= 0) continue;
        c.globalAlpha = d.a * k; c.fillStyle = d.g ? CDS.col.g : CDS.col.ink; c.fillRect(d.x - d.r, d.y - d.r, 2 * d.r, 2 * d.r);
      }
      c.globalAlpha = 1;
    },
    /* a report as rows of word bars */
    report(x0, x1, ys, n, rs, maxw, seed = 7) {
      const words = []; let sd = seed; const rnd = () => (sd = (sd * 9301 + 49297) % 233280) / 233280;
      for (let i = 0; i < n; i++) {
        const end = i === n - 1 ? x0 + (x1 - x0) * .5 : x1 - rnd() * (x1 - x0) * .2; let x = x0;
        while (x < end - 10) { const w = Math.min(end - x, 10 + rnd() * maxw); words.push({ x, w, y: ys + i * rs, i }); x += w + 5; }
      }
      return words;
    },
    drawReport(c, words, s, t0, a = .28) {
      const k = (s - t0) * 24;
      c.fillStyle = CDS.col.ink; c.globalAlpha = a;
      words.forEach((w, i) => { if (i <= k) c.fillRect(w.x, w.y, w.w * Math.min(1, k - i), 3); });
      c.globalAlpha = 1;
    },
    /* re-place the events of each line so that marks on one line never overlap: one event per stratum, with jitter */
    spread(S, lo = .1, hi = .92) {
      S.lines.forEach((l, i) => { const m = l.ev.length; l.ev.forEach((v, j) => { const h = Math.abs(Math.sin(i * 12.9898 + j * 78.233) * 43758.5453) % 1; v.x = S.xs * (lo + (hi - lo) * (j + .2 + .6 * h) / m); }); });
      return S;
    },
    rng(seed) { let sd = seed; return () => (sd = (sd * 9301 + 49297) % 233280) / 233280; },
    /* L-shaped hairline axes for a result panel A = {x0, x1, yT, yB} */
    axes(c, A, p) {
      const pa = ease(clamp(p)); if (pa <= 0) return;
      c.globalAlpha = .4; c.strokeStyle = CDS.col.ink; c.lineWidth = 1; c.beginPath();
      c.moveTo(A.x0, A.yB - (A.yB - A.yT + 8) * pa); c.lineTo(A.x0, A.yB); c.lineTo(A.x0 + (A.x1 - A.x0) * pa, A.yB); c.stroke(); c.globalAlpha = 1;
    }
  });
})();

/* Data marks shared by the hero and the line 02 sketches: 0 image (square), 1 report (text bars), 2 record (circle). */
CDS.sk.mark = (c, kind, x, y, on, sc = 1) => {
  const col = CDS.col;
  if (kind === 2) return CDS.sk.event(c, x, y, on, 4.2 * sc);
  const r = 4.5 * (kind ? 1.25 : sc);
  c.fillStyle = kind === 0 && on ? col.g : col.soft; c.fillRect(x - r, y - r, 2 * r, 2 * r);
  c.strokeStyle = c.fillStyle = on ? col.g : col.ink; c.lineWidth = 1.3;
  if (kind === 0) c.strokeRect(x - r, y - r, 2 * r, 2 * r);
  else [[-4, 10], [-.75, 10], [2.5, 6]].forEach(([dy, w]) => c.fillRect(x - 5, y + dy, w, 1.5));
};
CDS.sk.ring = (c, x, y, r = 7) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = CDS.col.soft; c.fill(); c.strokeStyle = CDS.col.g; c.lineWidth = 1.5; c.stroke(); };
