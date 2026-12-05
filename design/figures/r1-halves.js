/* Round 1 sketch E. Varies COMPOSITION: two halves joined by one long link, as in ctReport.
   Left: patient timelines that do not converge. Right: the repository as a table (rows are patients,
   columns are kinds of data). A single green arc carries the data across.
   Status: candidate, rough. */
(() => {
  const { clamp } = CDS, sk = CDS.sk;
  CDS.figures.r1Halves = {
    build(W, H) {
      const narrow = W < 560, n = narrow ? 4 : 5, m = narrow ? 2 : 3, xL = W * (narrow ? .36 : .34);
      const gx0 = W * (narrow ? .68 : .7), gx1 = W * .97, cols = narrow ? 3 : 5, y0 = H * .34, y1 = H * .9, lines = [], cells = [];
      for (let i = 0; i < n; i++) {
        const y = y0 + (y1 - y0) * i / (n - 1), pts = [];
        for (let k = 0; k <= 40; k++) pts.push([xL * k / 40, y]);
        const ev = [];
        for (let j = 0; j < m; j++) ev.push({ x: xL * (.12 + .8 * ((j + .35 * i + .17 * j * i) % m) / m), ph: (i * 1.7 + j * 2.3) % 6.28, on: (i + j) % 3 === 1 });
        lines.push({ y, pts, ev, sp: .09 + .025 * ((i * 7) % 5), off: (i * .37) % 1 });
        for (let k = 0; k < cols; k++) cells.push({ x: gx0 + (gx1 - gx0) * k / (cols - 1), y, on: (i + 2 * k) % 3 === 1, d: i * .12 + k * .1 });
      }
      const a = [xL + 12, y0], b = [gx0 - 14, y0], link = sk.curve(a, [a[0] + (b[0] - a[0]) * .25, H * .0], [b[0] - (b[0] - a[0]) * .25, H * .0], b);
      return { narrow, lines, cells, link, xL, gx0, y0 };
    },
    draw(c, S, s, W, H) {
      const col = CDS.col;
      S.lines.forEach((l, i) => {
        const p = clamp((s - i * .15) / 1.8);
        sk.hair(c, l.pts, p);
        if (p < 1) return;
        c.globalAlpha = .25; c.strokeStyle = col.ink; c.lineWidth = 1; c.beginPath(); c.moveTo(S.xL, l.y - 4); c.lineTo(S.xL, l.y + 4); c.stroke(); c.globalAlpha = 1;
        sk.flow(c, l.pts, s, l.sp, l.off, 2, 2.4, true);
        l.ev.forEach(v => sk.event(c, v.x, l.y, v.on, 4.2 * sk.breathe(s, v.ph)));
      });
      if (s > .6) sk.text(c, S.narrow ? 'TIMELINES' : 'PATIENT TIMELINES', 0, S.y0 - 18);
      S.cells.forEach(k => { if (s > 1.6 + k.d) sk.event(c, k.x, k.y, k.on, 3.4); });
      if (s > 1.8) sk.text(c, 'REPOSITORY', S.gx0 - 4, S.y0 - 18, { g: 1, w: 600 });
      sk.hair(c, S.link, (s - 2.6) / 1.2, .9, col.g);
      if (s > 3.8) sk.flow(c, S.link, s, .3, 0, 2, 2.4, true);
    }
  };
})();
