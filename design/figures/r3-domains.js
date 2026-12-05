/* Round 3 sketch M. autoPET II: trained on FDG data from one centre, tested on other centres and on a
   second tracer; "performance dropped substantially outside the training domain".
   Training cases flow into one model; the model opens into a panel with one strip of per-case scores
   per test setting. The first strip is tight and to the right; the others spread out to the left.
   Positions are schematic and carry no numbers.
   Status: candidate, rough. */
(() => {
  const { clamp } = CDS, sk = CDS.sk, ROWS = [['SAME DOMAIN', .72, .96], ['OTHER CENTRE', .34, .92], ['OTHER TRACER', .18, .86]];
  CDS.figures.r3Domains = {
    build(W, H) {
      const narrow = W < 560, S = sk.geom(W, H, { n: narrow ? 3 : 5, m: 2, xs: narrow ? .26 : .3, nx: narrow ? .42 : .46 });
      S.lines.forEach(l => { l.pts = l.pts.map(q => [q[0], S.ny + (q[1] - S.ny) * .7]); l.y = S.ny + (l.y - S.ny) * .7; });
      const A = S.ax = { x0: S.nx + W * (narrow ? .14 : .12), x1: W - 2, yT: H * .14, yB: H * .84 }, rnd = sk.rng(41), nD = narrow ? 9 : 16;
      S.rows = ROWS.map(([lab, lo, hi], i) => {
        const y = A.yT + (A.yB - A.yT) * (.24 + .3 * i), xs = [];
        for (let k = 0; k < nD; k++) xs.push(A.x0 + (A.x1 - A.x0) * (lo + (hi - lo) * (i ? rnd() : .5 + (rnd() - .5) * .9)));
        xs.sort((a, b) => a - b);
        return { lab, y, xs, med: xs[nD >> 1], feed: sk.dens(sk.curve([S.nx, S.ny], [S.nx + (A.x0 - S.nx) * .6, S.ny], [S.nx + (A.x0 - S.nx) * .4, y], [A.x0, y], 20), 3) };
      });
      return S;
    },
    draw(c, S, s, W, H) {
      const col = CDS.col, t1 = S.lines.length * .15 + 2.2, A = S.ax;
      S.lines.forEach((l, i) => {
        const p = clamp((s - i * .15) / 2.4);
        sk.hair(c, l.pts, p);
        if (p < 1) return;
        sk.flow(c, l.pts, s, l.sp, l.off, 2);
        l.ev.forEach(v => sk.event(c, v.x, l.y, v.on, 4.2 * sk.breathe(s, v.ph)));
      });
      if (s > .6) { sk.text(c, 'TRAINING DATA', 0, S.lines[0].y - 26); sk.text(c, 'FDG · ONE CENTRE', 0, S.lines[0].y - 13); }
      if (s <= t1) return;
      sk.axes(c, A, (s - t1) / .8);
      S.rows.forEach((r, i) => {
        sk.hair(c, r.feed, (s - t1 - i * .15) / .8);
        if (s < t1 + 1 + i * .5) return;
        sk.flow(c, r.feed, s, .3, i * .3, 1, 2.4, true);
        sk.text(c, r.lab, A.x0 + 8, r.y - 12);
        r.xs.forEach((x, k) => { if (s > t1 + 1 + i * .5 + k * .04) sk.event(c, x, r.y, false, 2.5, 1); });
        c.strokeStyle = col.g; c.lineWidth = 1.5; c.beginPath(); c.moveTo(r.med, r.y - 8); c.lineTo(r.med, r.y + 8); c.stroke();
      });
      sk.node(c, S.nx, S.ny, s);
      sk.text(c, 'MODEL', S.nx, S.ny + 30, { align: 'center' });
      if (s > t1 + 1) sk.text(c, S.narrow ? 'SCORE' : 'SCORE PER CASE', A.x1, A.yB + 18, { align: 'right', g: 1, w: 600 });
    }
  };
})();
