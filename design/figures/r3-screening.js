/* Round 3 sketch O. Thoracic imaging: lung cancer screening with low-dose CT, and LUCQUE, a dataset for
   independent evaluation of screening tools. Chest outlines in hairlines (after round 1 sketch A), some
   with nodules marked; all flow into one node.
   Status: candidate, rough. */
(() => {
  const { clamp } = CDS, sk = CDS.sk, NOD = [[[.5, -.16]], [], [[-.42, .1], [.46, -.2]]];
  CDS.figures.r3Screening = {
    build(W, H) {
      const narrow = W < 560, n = narrow ? 2 : 3, rx = Math.min(W * (narrow ? .13 : .085), H * (narrow ? .2 : .135)), ry = rx * .68, gap = 14;
      const total = n * 2 * ry + (n - 1) * gap, top = (H - total) / 2 + 6, cx = rx + 2, nx = W * (narrow ? .76 : .72), ny = H / 2;
      const items = [];
      for (let i = 0; i < n; i++) {
        const cy = top + ry + i * (2 * ry + gap), p = [cx + rx + 6, cy];
        items.push({ cy, nod: NOD[narrow ? i * 2 : i].map(q => [cx + q[0] * rx, cy + q[1] * rx]), pts: sk.curve(p, [p[0] + (nx - p[0]) * .55, cy], [p[0] + (nx - p[0]) * .5, ny], [nx, ny]), sp: .08 + .02 * i, off: i * .37 });
      }
      return { narrow, items, cx, rx, ry, nx, ny };
    },
    draw(c, S, s, W, H) {
      S.items.forEach((it, i) => {
        sk.chest(c, S.cx, it.cy, S.rx, (s - i * .3) / 1.6);
        if (s > 1.4 + i * .3) it.nod.forEach(q => sk.event(c, q[0], q[1], true, 3));
        sk.hair(c, it.pts, (s - 1.8 - i * .2) / 2);
        if (s > 4.2) sk.flow(c, it.pts, s, it.sp, it.off, 2);
      });
      sk.text(c, 'LOW-DOSE CT', S.cx - S.rx, S.items[0].cy - S.ry - 8);
      if (s > 4.2) { sk.node(c, S.nx, S.ny, s); sk.out(c, S.nx, S.ny, s, W, 'LUCQUE', S.narrow ? ['INDEPENDENT', 'EVALUATION'] : ['INDEPENDENT EVALUATION']); }
    }
  };
})();
