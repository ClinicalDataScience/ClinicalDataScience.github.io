/* Hero candidate "CT and report". A chest CT slice as a point grid, revealed by a scan line;
   one finding in the lung is linked by a green curve to a marked phrase in the radiology report.
   Status: placeholder hero, not liked (Dec 2026). Michael cannot yet say why; finding out is part of the figure brief.
   Kept as a reference for what to avoid; see the principles in design/DESIGN.md. */
(() => {
const { clamp, bez, MONO } = CDS;
CDS.figures.ctReport = {
  build(W, H) {
    const narrow = W < 600;
    const rx = Math.min(W * (narrow ? .27 : .2), H * .62), cx0 = W * (narrow ? .3 : .26), cy0 = H * .5, ry = rx * .68;
    const sp = narrow ? 6 : 7, dots = [];
    const inE = (u, v, x, y, a, b) => ((u - x) / a) ** 2 + ((v - y) / b) ** 2 < 1;
    const nod = { u: -.52, v: -.18, r: .075 };
    for (let y = cy0 - ry - 2 * sp; y <= cy0 + ry + 2 * sp; y += sp) {
      for (let x = cx0 - rx - 2 * sp; x <= cx0 + rx + 2 * sp; x += sp) {
        const u = (x - cx0) / rx, v = (y - cy0) / rx, body = u * u + (v / .68) ** 2;
        let a, r = 1, g = 0;
        if (body > 1) { a = .07; r = .7; }
        else if (body > .88) { a = .7; r = 1.15; }                                   // skin
        else if (inE(u, v, nod.u, nod.v, nod.r, nod.r)) { a = .95; r = 1.5; g = 1; }   // finding
        else if (inE(u, v, 0, .5, .12, .11) || inE(u, v, 0, -.56, .07, .05)) { a = .85; r = 1.4; } // spine, sternum
        else if (inE(u, v, .1, .14, .26, .26)) { a = .5; r = 1.15; }                  // heart
        else if (inE(u, v, -.44, -.04, .34, .45) || inE(u, v, .44, -.04, .32, .45)) {   // lungs: near empty, a few vessels
          const h = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453 % 1;
          a = Math.abs(h) < .1 ? .3 : .045; r = .8;
        }
        else { a = .34; r = 1; }                                                       // soft tissue
        dots.push({ x, y, a, r, g });
      }
    }
    /* report: rows of word bars, one phrase marked */
    const x0 = W * (narrow ? .63 : .58), x1 = W * (narrow ? .97 : .92), n = narrow ? 7 : 9;
    const rs = Math.min(narrow ? 20 : 24, H * .62 / n), ys = cy0 - (n - 1) * rs / 2, hlRow = narrow ? 3 : 4;
    const words = []; let seed = 7, hl = null;
    const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
    for (let i = 0; i < n; i++) {
      const end = i === n - 1 ? x0 + (x1 - x0) * .45 : x1 - rnd() * (x1 - x0) * .2;
      let x = x0, k = 0;
      while (x < end - 14) {
        const w = Math.min(end - x, (narrow ? 10 : 14) + rnd() * (narrow ? 34 : 52));
        const wd = { x, w, y: ys + i * rs, hl: i === hlRow && k === 1 };
        if (wd.hl) hl = wd;
        words.push(wd); x += w + (narrow ? 5 : 7); k++;
      }
    }
    /* link from the finding to the marked phrase */
    const p0 = [cx0 + nod.u * rx, cy0 + nod.v * rx], p3 = [hl.x - 8, hl.y + 1.5];
    const p1 = [p0[0] + (p3[0] - p0[0]) * .3, Math.max(8, p0[1] - H * .3)], p2 = [p3[0] - (p3[0] - p0[0]) * .35, p3[1]];
    const path = [];
    for (let k = 0; k <= 60; k++) { const t = k / 60; path.push([bez(p0[0], p1[0], p2[0], p3[0], t), bez(p0[1], p1[1], p2[1], p3[1], t)]); }
    return { narrow, rx, ry, cx0, cy0, dots, words, hl, path, nod: { x: p0[0], y: p0[1], r: nod.r * rx }, xL: cx0 - rx - 24, xR: cx0 + rx + 24, x0, ys };
  },
  draw(c, S, s, W, H) {
    const col = CDS.col;
    /* 1. a scan line sweeps once to reveal the slice, then passes again every nine seconds */
    const p1 = clamp((s - .2) / 2.6), first = S.xL + (S.xR - S.xL) * p1;
    let sx = null;
    if (p1 < 1) sx = first;
    else { const ph = (s - 2.8) % 9; if (ph < 2.6) sx = S.xL + (S.xR - S.xL) * ph / 2.6; }
    for (const d of S.dots) {
      if (p1 < 1 && d.x > first) continue;
      let a = d.a;
      if (sx !== null) { const k = (d.x - sx) / 9; a = Math.min(1, a + .5 * Math.exp(-k * k)); }
      c.globalAlpha = a; c.fillStyle = d.g ? col.g : col.ink;
      c.fillRect(d.x - d.r, d.y - d.r, 2 * d.r, 2 * d.r);
    }
    if (sx !== null) {
      c.globalAlpha = .75; c.strokeStyle = col.g; c.lineWidth = 1;
      c.beginPath(); c.moveTo(sx, S.cy0 - S.ry - 12); c.lineTo(sx, S.cy0 + S.ry + 12); c.stroke();
    }
    c.globalAlpha = 1; c.fillStyle = col.mute; c.font = '500 10px ' + MONO;
    c.fillText('CT · AXIAL', S.cx0 - S.rx, S.cy0 - S.ry - 14);

    /* 2. the report types in */
    const k = (s - 1.2) * 30, linkP = clamp((s - 3.6) / 1.1), done = linkP >= 1;
    if (k > 0) c.fillText('REPORT', S.x0, S.ys - 22);
    S.words.forEach((w, i) => {
      if (i > k) return;
      const f = Math.min(1, k - i), on = w.hl && done;
      c.globalAlpha = on ? 1 : .28; c.fillStyle = on ? col.g : col.ink;
      c.fillRect(w.x, w.y, w.w * f, on ? 4 : 3);
    });

    /* 3. the link draws in, then points travel from finding to report */
    if (linkP > 0) {
      const e = 1 - Math.pow(1 - linkP, 3), cut = Math.max(1, Math.floor(e * (S.path.length - 1)));
      c.globalAlpha = .9; c.strokeStyle = col.g; c.lineWidth = 1.2; c.beginPath();
      for (let j = 0; j <= cut; j++) { const q = S.path[j]; j ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); }
      c.stroke();
    }
    if (done) {
      const ph = (s % 2.6) / 2.6;
      c.globalAlpha = (1 - ph) * .7; c.strokeStyle = col.g; c.lineWidth = 1.5;
      c.beginPath(); c.arc(S.nod.x, S.nod.y, S.nod.r + 3 + ph * 22, 0, 7); c.stroke();
      c.fillStyle = col.g;
      for (let j = 0; j < 2; j++) {
        const f = (s * .32 + j / 2) % 1, L = S.path.length - 1, x = f * L, i = Math.min(L - 1, Math.floor(x)), r = x - i;
        const q = [S.path[i][0] + (S.path[i + 1][0] - S.path[i][0]) * r, S.path[i][1] + (S.path[i + 1][1] - S.path[i][1]) * r];
        c.globalAlpha = Math.min(1, f * 6, (1 - f) * 6) * .9; c.beginPath(); c.arc(q[0], q[1], 2.4, 0, 7); c.fill();
      }
      if (!S.narrow) {
        c.globalAlpha = 1; c.fillStyle = col.g; c.font = '500 10px ' + MONO;
        c.fillText('FINDING', S.hl.x, S.hl.y - 9);
      }
    }
  }
};
})();
