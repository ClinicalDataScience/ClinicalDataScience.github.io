/* Round 3 sketch N. autoPET: "Among the best teams, performance varies more with the patient and the
   difficulty of the case than with the choice of algorithm."
   PET/CT cases flow into one node (the challenge: several algorithms on every case). The node opens into
   a panel: one column per patient, one mark per algorithm. Columns differ a lot; marks within a column
   sit close together. Positions are schematic and carry no numbers.
   Status: candidate, rough. */
(() => {
  const { clamp, ease } = CDS, sk = CDS.sk;
  CDS.figures.r3Cases = {
    build(W, H) {
      const narrow = W < 560, S = sk.geom(W, H, { n: narrow ? 5 : 7, m: 2, xs: narrow ? .28 : .32, nx: narrow ? .44 : .48 });
      const A = S.ax = { x0: S.nx + W * (narrow ? .12 : .1), x1: W - 2, yT: H * .2, yB: H * .78 }, rnd = sk.rng(23), nC = narrow ? 8 : 16, lv = [];
      for (let k = 0; k < nC; k++) lv.push(.1 + .8 * rnd());
      lv.sort((a, b) => a - b);
      S.cols = lv.map((v, k) => { const x = A.x0 + (A.x1 - A.x0) * (k + .7) / (nC + .4), pts = []; for (let j = 0; j < 5; j++) pts.push(A.yT + (A.yB - A.yT) * clamp(v + (rnd() - .5) * .1)); return { x, pts }; });
      S.feed = sk.dens([[S.nx, S.ny], [A.x0, S.ny]], 3);
      return S;
    },
    draw(c, S, s, W, H) {
      const col = CDS.col, t1 = S.lines.length * .15 + 2.2, A = S.ax;
      S.lines.forEach((l, i) => {
        const p = clamp((s - i * .15) / 2.4);
        sk.hair(c, l.pts, p);
        if (p < 1) return;
        sk.flow(c, l.pts, s, l.sp, l.off, 2);
        l.ev.forEach((v, j) => { sk.event(c, v.x, l.y, v.on, 4.2 * sk.breathe(s, v.ph)); if (j === 0 && i % 3 === 0) sk.text(c, 'PET/CT', v.x - 8, l.y - 12); });
      });
      if (s <= t1) return;
      sk.axes(c, A, (s - t1) / .8);
      sk.hair(c, S.feed, (s - t1) / .6, .9, col.g);
      S.cols.forEach((k, i) => {
        if (s < t1 + .8 + i * .12) return;
        k.pts.forEach((y, j) => { if (j) sk.event(c, k.x, y, false, 2.3, 1); });
        sk.event(c, k.x, k.pts[0], true, 2.6, 1);
      });
      sk.node(c, S.nx, S.ny, s);
      sk.text(c, 'ALGORITHMS', S.nx + 14, S.ny + 30, { align: 'center' });
      if (s > t1 + 1) {
        sk.flow(c, S.feed, s, .35, 0, 2, 2.4, true);
        sk.text(c, 'SCORE', A.x0 + 6, A.yT - 4);
        sk.text(c, S.narrow ? 'PER PATIENT' : 'ONE COLUMN PER PATIENT', A.x1, A.yB + 18, { align: 'right', g: 1, w: 600 });
      }
    }
  };
})();
