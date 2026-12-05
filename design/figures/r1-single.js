/* Round 1 sketch C. Varies SCALE: one patient instead of many into one.
   A single timeline with every event labelled, ending in that patient's record.
   Status: candidate, rough. */
(() => {
  const { clamp } = CDS, sk = CDS.sk;
  CDS.figures.r1Single = {
    build(W, H) {
      const narrow = W < 560, nx = W * (narrow ? .78 : .82), y = H / 2, labs = narrow ? ['DX', 'CT', 'PATHOLOGY', 'THERAPY'] : sk.LABELS;
      const pts = []; for (let k = 0; k <= 80; k++) pts.push([nx * k / 80, y]);
      const ev = labs.map((lab, j) => ({ lab, x: nx * (.07 + .82 * j / labs.length), on: j % 3 === 1, ph: j * 2.3 % 6.28 }));
      return { narrow, nx, y, pts, ev };
    },
    draw(c, S, s, W, H) {
      const p = clamp(s / 2.4);
      sk.hair(c, S.pts, p);
      if (p < 1) return;
      sk.flow(c, S.pts, s, .08, 0, 4);
      S.ev.forEach((v, j) => {
        sk.event(c, v.x, S.y, v.on, 5 * sk.breathe(s, v.ph));
        sk.text(c, v.lab, v.x, S.y + (j % 2 ? 26 : -16), { align: 'center' });
      });
      sk.node(c, S.nx, S.y, s);
      sk.out(c, S.nx, S.y, s, W, 'ONE PATIENT', ['RECORD']);
    }
  };
})();
