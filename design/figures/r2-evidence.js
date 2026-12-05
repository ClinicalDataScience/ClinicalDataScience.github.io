/* Round 2 sketch I. Hero idea "routine data into evidence", hairline dialect.
   Three kinds of routine data (images as squares, reports as text bars, records as circles) flow
   left to right into one node; out of it a survival-type plot draws in. The curves are schematic: no data behind them.
   v2 (after Michael: "the survival plot is too coarse"): many small steps, censoring ticks, axis ticks.
   Tests: draft principles 1 and 2 (one direction, one destination, flow) with a destination that produces something.
   Status: candidate, rough. */
(() => {
  const { clamp, ease } = CDS, sk = CDS.sk, KIND = ['IMAGES', 'REPORTS', 'RECORDS'];
  function mark(c, kind, x, y, on, sc) {
    const col = CDS.col;
    if (kind === 2) return sk.event(c, x, y, on, 4.2 * sc);
    const r = 4.5 * (kind ? 1.25 : sc);
    c.fillStyle = kind === 0 && on ? col.g : col.soft; c.fillRect(x - r, y - r, 2 * r, 2 * r);
    c.strokeStyle = c.fillStyle = on ? col.g : col.ink; c.lineWidth = 1.3;
    if (kind === 0) c.strokeRect(x - r, y - r, 2 * r, 2 * r);
    else [[-4, 10], [-.75, 10], [2.5, 6]].forEach(([dy, w]) => c.fillRect(x - 5, y + dy, w, 1.5));
  }
  CDS.figures.r2Evidence = {
    build(W, H) {
      const narrow = W < 560, S = sk.geom(W, H, { n: narrow ? 6 : 9, m: narrow ? 2 : 3, xs: narrow ? .36 : .44, nx: narrow ? .56 : .62 });
      const per = S.n / 3; S.lines.forEach((l, i) => { l.kind = Math.floor(i / per); l.first = i % per === 0; });
      const x0 = S.nx + W * (narrow ? .1 : .09), x1 = W - 2, yT = H * .24, yB = H * .76;
      S.ax = { x0, x1, yT, yB };
      const feed = sk.dens(sk.curve([S.nx, S.ny], [S.nx + (x0 - S.nx) * .6, S.ny], [S.nx + (x0 - S.nx) * .4, yT], [x0, yT], 20), 2);
      const a = sk.km(S.ax, 11, narrow ? 14 : 22, .3);
      S.a = feed.concat(a.pts); S.at = a.ticks; S.b = sk.km(S.ax, 5, narrow ? 16 : 26, .66);
      return S;
    },
    draw(c, S, s, W, H) {
      const col = CDS.col, t1 = S.lines.length * .15 + 2.2, A = S.ax;
      S.lines.forEach((l, i) => {
        const p = clamp((s - i * .15) / 2.4);
        sk.hair(c, l.pts, p);
        if (p < 1) return;
        sk.flow(c, l.pts, s, l.sp, l.off, 2);
        l.ev.forEach(v => mark(c, l.kind, v.x, l.y, v.on, sk.breathe(s, v.ph)));
        if (l.first) sk.text(c, KIND[l.kind], 0, l.y - 12);
      });
      if (s <= t1) return;
      sk.panel(c, A, S.a, S.at, S.b, s, t1);
      sk.node(c, S.nx, S.ny, s);
      if (s > t1 + 2.6) {
        sk.flow(c, S.a, s, .08, 0, 2, 2.4, true);
        sk.text(c, 'TIME', A.x0, A.yB + 18);
        sk.text(c, 'EVIDENCE', A.x1, A.yB + 18, { align: 'right', g: 1, w: 600, px: 11 });
      }
    }
  };
})();
