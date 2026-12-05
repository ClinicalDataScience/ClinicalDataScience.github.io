/* Round 4 sketch S. Research line 02 as a whole: "Three kinds of model, one question: does it hold on the
   data a hospital actually has?" Variant with a result panel.
   Three models enter from the left, pass through the same routine data (images, reports, records), and
   meet in one node. The node opens into a panel with one strip of per-case results per model.
   The strips are schematic, all equally spread: the figure shows the question, not an answer.
   Status: candidate, rough. */
(() => {
  const { clamp } = CDS, sk = CDS.sk;
  CDS.figures.r4ThreeModels = {
    build(W, H) {
      const narrow = W < 560, mx = 9, bx0 = W * (narrow ? .3 : .26), bx1 = W * (narrow ? .5 : .46), nx = W * (narrow ? .62 : .58), ny = H / 2;
      const A = { x0: nx + W * (narrow ? .12 : .1), x1: W - 2, yT: H * .16, yB: H * .8 }, rnd = sk.rng(29), nD = narrow ? 7 : 14;
      const labs = narrow ? ['FOUNDATION', 'SEGMENTATION', 'AGENT'] : ['FOUNDATION MODEL', 'SEGMENTATION MODEL', 'LLM AGENT'];
      const rows = labs.map((lab, i) => {
        const y = H * (.24 + .26 * i), pts = [];
        for (let k = 0; k <= 40; k++) pts.push([mx + 7 + (bx1 - mx - 7) * k / 40, y]);
        const full = pts.concat(sk.curve([bx1, y], [bx1 + (nx - bx1) * .75, y], [bx1 + (nx - bx1) * .55, ny], [nx, ny], 40).slice(1));
        const marks = [0, 1, 2].slice(0, narrow ? 2 : 3).map(j => ({ kind: (i + j) % 3, x: bx0 + (bx1 - bx0) * (j + .5 + .25 * ((i % 2) - .5)) / (narrow ? 2 : 3), on: (i + j) % 3 === 1, ph: i * 1.7 + j * 2.3 }));
        const sy = A.yT + (A.yB - A.yT) * (.2 + .3 * i), xs = [];
        for (let k = 0; k < nD; k++) xs.push(A.x0 + (A.x1 - A.x0) * (.12 + .8 * rnd()));
        return { lab, y, pts: full, marks, sy, xs, sp: .07 + .015 * i, off: i * .37, feed: sk.dens(sk.curve([nx, ny], [nx + (A.x0 - nx) * .6, ny], [nx + (A.x0 - nx) * .4, sy], [A.x0, sy], 20), 3) };
      });
      return { narrow, rows, mx, nx, ny, A, box: { x: bx0, y: H * .06, w: bx1 - bx0, h: H * .88 } };
    },
    draw(c, S, s, W, H) {
      const col = CDS.col, B = S.box, A = S.A, t1 = 3.4;
      c.globalAlpha = .4 * clamp(s / .8); c.strokeStyle = col.ink; c.lineWidth = 1; c.setLineDash([3, 4]); c.strokeRect(B.x, B.y, B.w, B.h); c.setLineDash([]); c.globalAlpha = 1;
      if (s > .5) sk.text(c, 'ROUTINE DATA', B.x + 8, B.y + 15);
      S.rows.forEach((r, i) => {
        sk.hair(c, r.pts, (s - .6 - i * .2) / 2.4);
        if (s > t1) sk.flow(c, r.pts, s, r.sp, r.off, 2);
        if (s > 1.2 + i * .2) r.marks.forEach(m => sk.mark(c, m.kind, m.x, r.y, m.on, sk.breathe(s, m.ph)));
        if (s > .4 + i * .2) { sk.ring(c, S.mx, r.y); sk.text(c, r.lab, 0, r.y - 14, { g: 1, w: 600 }); }
      });
      if (s <= t1) return;
      sk.axes(c, A, (s - t1) / .8);
      S.rows.forEach((r, i) => {
        sk.hair(c, r.feed, (s - t1 - i * .15) / .8);
        if (s < t1 + 1 + i * .4) return;
        sk.flow(c, r.feed, s, .3, i * .3, 1, 2.4, true);
        r.xs.forEach((x, k) => { if (s > t1 + 1 + i * .4 + k * .04) sk.event(c, x, r.sy, false, 2.5, 1); });
      });
      sk.node(c, S.nx, S.ny, s);
      if (s > t1 + 1) sk.text(c, S.narrow ? 'PER CASE' : 'RESULT PER CASE', A.x1, A.yB + 18, { align: 'right', g: 1, w: 600 });
    }
  };
})();
