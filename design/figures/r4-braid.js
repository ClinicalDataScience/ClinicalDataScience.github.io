/* Round 4 sketch T. Research line 02 as a whole: "Three kinds of model, one question: does it hold on the
   data a hospital actually has?" Variant without a panel.
   Routine data enter as three lanes (images, reports, records). Each model takes the lanes it reads:
   segmentation reads images; the foundation model reads images and reports; the agent reads reports and
   records. All three end in one node: the question.
   Status: candidate, rough. */
(() => {
  const { clamp } = CDS, sk = CDS.sk;
  CDS.figures.r4Braid = {
    build(W, H) {
      const narrow = W < 560, xs = W * .3, xm = W * (narrow ? .5 : .5), nx = W * (narrow ? .78 : .76), ny = H / 2;
      const lanes = ['IMAGES', 'REPORTS', 'RECORDS'].map((lab, i) => {
        const y = H * (.2 + .3 * i), pts = []; for (let k = 0; k <= 30; k++) pts.push([xs * k / 30, y]);
        const m = narrow ? 1 : 2, marks = []; for (let j = 0; j < m; j++) marks.push({ x: xs * (narrow ? .6 : .38 + .4 * j + .08 * (i % 2)), on: (i + j) % 2 === 1, ph: i * 1.7 + j * 2.3 });
        return { lab, y, pts, marks, n0: sk.dens(pts, 3).length - 1 };
      });
      const labs = narrow ? ['SEGMENTATION', 'FOUNDATION', 'AGENT'] : ['SEGMENTATION MODEL', 'FOUNDATION MODEL', 'LLM AGENT'];
      const models = [[.12, [0]], [.4, [0, 1]], [.74, [1, 2]]].map(([fy, reads], i) => {
        const y = H * fy, ins = reads.map(l => ({ n0: lanes[l].n0, pts: sk.dens(lanes[l].pts.concat(sk.curve([xs, lanes[l].y], [xs + (xm - xs) * .55, lanes[l].y], [xs + (xm - xs) * .45, y], [xm - 8, y], 30).slice(1)), 3) }));
        return { lab: labs[i], y, ins, out: sk.dens(sk.curve([xm + 8, y], [xm + (nx - xm) * .55, y], [xm + (nx - xm) * .5, ny], [nx, ny], 30), 3), below: i === 2 };
      });
      return { narrow, lanes, models, xs, xm, nx, ny };
    },
    draw(c, S, s, W, H) {
      S.lanes.forEach((l, i) => {
        const p = clamp((s - i * .15) / 1.6);
        sk.hair(c, l.pts, p); if (p > .1) sk.text(c, l.lab, 0, l.y - 12);
        if (p >= 1) l.marks.forEach(m => sk.mark(c, i, m.x, l.y, m.on, sk.breathe(s, m.ph)));
      });
      S.models.forEach((m, i) => {
        m.ins.forEach((q, j) => { sk.hair(c, q.pts.slice(q.n0), (s - 1.6 - i * .15) / 1.4); if (s > 4.4) sk.flow(c, q.pts, s, .07 + .01 * (i + j), (i * .37 + j * .5) % 1, 2); });
        sk.hair(c, m.out, (s - 2.8 - i * .15) / 1.4);
        if (s > 4.4) sk.flow(c, m.out, s, .16, i * .3, 1);
        if (s > 2.6 + i * .15) { sk.ring(c, S.xm, m.y); sk.text(c, m.lab, S.xm + 12, m.y + (m.below ? 20 : -11), { g: 1, w: 600 }); }
      });
      if (s > 4.4) { sk.node(c, S.nx, S.ny, s); sk.out(c, S.nx, S.ny, s, W, 'DOES IT HOLD?', S.narrow ? ['ON ROUTINE', 'DATA'] : ['ON ROUTINE DATA']); }
    }
  };
})();
