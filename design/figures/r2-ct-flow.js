/* Round 2 sketch K. The CT-and-report figure reworked along the draft principles.
   Kept from ctReport: the CT slice as a pixel grid, the report as text bars, the finding and its phrase.
   Changed: no scan line, no long link between two halves. Slice and report sit on the left as two sources;
   hairlines carry data from both, left to right, into one node.
   Tests whether ctReport failed on composition and motion only.
   Status: candidate, rough. */
(() => {
  const { clamp } = CDS, sk = CDS.sk;
  CDS.figures.r2CtFlow = {
    build(W, H) {
      const narrow = W < 560, rx = Math.min(W * (narrow ? .2 : .13), H * .24), ry = rx * .68, sp = narrow ? 5 : 6;
      const n = 4, rs = 11, total = 22 + 2 * ry + 32 + n * rs, top = (H - total) / 2, cx = rx + 2, cy = top + 22 + ry, dots = [];
      const inE = (u, v, x, y, a, b) => ((u - x) / a) ** 2 + ((v - y) / b) ** 2 < 1, nod = { u: .5, v: -.18, r: .09 };
      for (let y = cy - ry; y <= cy + ry; y += sp) for (let x = cx - rx; x <= cx + rx; x += sp) {
        const u = (x - cx) / rx, v = (y - cy) / rx, body = u * u + (v / .68) ** 2;
        let a, r = 1, g = 0;
        if (body > 1) continue;
        else if (body > .86) { a = .7; r = 1.15; }
        else if (inE(u, v, nod.u, nod.v, nod.r, nod.r)) { a = .95; r = 1.5; g = 1; }
        else if (inE(u, v, 0, .5, .12, .11) || inE(u, v, 0, -.56, .07, .05)) { a = .85; r = 1.4; }
        else if (inE(u, v, .1, .14, .26, .26)) { a = .5; r = 1.15; }
        else if (inE(u, v, -.44, -.04, .34, .45) || inE(u, v, .44, -.04, .32, .45)) { const h = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453 % 1; a = Math.abs(h) < .1 ? .3 : .06; r = .8; }
        else { a = .34; r = 1; }
        dots.push({ x, y, a, r, g });
      }
      const x0 = cx - rx, x1 = cx + rx, ys = cy + ry + 32, words = []; let seed = 7, hl = null; const ends = [];
      const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
      for (let i = 0; i < n; i++) {
        const end = i === n - 1 ? x0 + (x1 - x0) * .5 : x1 - rnd() * (x1 - x0) * .2; let x = x0, last = null;
        while (x < end - 10) { const w = Math.min(end - x, 10 + rnd() * (narrow ? 22 : 36)); last = { x, w, y: ys + i * rs, i }; words.push(last); x += w + 5; }
        ends.push(last); if (i === 1) { hl = last; hl.hl = true; }
      }
      const nx = W * (narrow ? .76 : .72), ny = H / 2, to = p => sk.curve(p, [p[0] + (nx - p[0]) * .55, p[1]], [p[0] + (nx - p[0]) * .5, ny], [nx, ny]);
      const f = [cx + nod.u * rx, cy + nod.v * rx];
      const paths = [
        { pts: to(f), sp: .1, off: 0 },
        { pts: to([x1 + 4, cy + .3 * rx]), sp: .08, off: .4 },
        { pts: to([hl.x + hl.w + 5, hl.y + 1.5]), sp: .11, off: .2 },
        { pts: to([ends[3].x + ends[3].w + 5, ends[3].y + 1.5]), sp: .09, off: .7 },
      ];
      return { narrow, dots, words, hl, paths, f, fr: nod.r * rx + 5, nx, ny, x0, top: cy - ry, ys };
    },
    draw(c, S, s, W, H) {
      const col = CDS.col;
      for (const d of S.dots) {
        const k = clamp((s * 140 - (d.x - S.x0)) / 50); if (k <= 0) continue;
        c.globalAlpha = d.a * k; c.fillStyle = d.g ? col.g : col.ink; c.fillRect(d.x - d.r, d.y - d.r, 2 * d.r, 2 * d.r);
      }
      sk.text(c, 'CT · AXIAL', S.x0, S.top - 12);
      const k = (s - .8) * 24;
      if (k > 0) sk.text(c, 'REPORT', S.x0, S.ys - 12);
      S.words.forEach((w, i) => {
        if (i > k) return;
        const on = w.hl && s > 2.2;
        c.globalAlpha = on ? 1 : .28; c.fillStyle = on ? col.g : col.ink; c.fillRect(w.x, w.y, w.w * Math.min(1, k - i), on ? 4 : 3);
      });
      c.globalAlpha = 1;
      S.paths.forEach((p, i) => { sk.hair(c, p.pts, (s - 1.8 - i * .15) / 2); if (s > 4.2) sk.flow(c, p.pts, s, p.sp, p.off, 2); });
      if (s > 2.2) { c.globalAlpha = .9; c.strokeStyle = col.g; c.lineWidth = 1.2; c.beginPath(); c.arc(S.f[0], S.f[1], S.fr, 0, 7); c.stroke(); c.globalAlpha = 1; }
      if (s > 4) { sk.node(c, S.nx, S.ny, s); sk.out(c, S.nx, S.ny, s, W, 'MODEL', ['CT + REPORT']); }
    }
  };
})();
