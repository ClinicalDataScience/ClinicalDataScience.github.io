/* Round 1 sketch G. Varies MOTION: the timelines figure revealed by a sweeping scan line that
   returns every few seconds and lights up events as it passes, as in ctReport. No flowing points.
   Reduced motion: the complete still, without the scan line.
   Status: candidate, rough. */
(() => {
  const { clamp } = CDS, sk = CDS.sk;
  CDS.figures.r1Sweep = {
    build(W, H) { return sk.geom(W, H); },
    draw(c, S, s, W, H) {
      const col = CDS.col, T = 2.6, p1 = clamp((s - .2) / T), first = W * p1;
      let sx = null;
      if (p1 < 1) sx = first; else if (!CDS.reduce) { const ph = (s - .2 - T) % 7; if (ph < T) sx = W * ph / T; }
      const near = x => sx === null ? 0 : Math.exp(-(((x - sx) / 16) ** 2));
      S.lines.forEach((l, i) => {
        c.globalAlpha = .25; c.strokeStyle = col.ink; c.lineWidth = 1; c.beginPath();
        for (let k = 0; k < l.pts.length; k++) { const q = l.pts[k]; if (p1 < 1 && q[0] > first) break; k ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); }
        c.stroke(); c.globalAlpha = 1;
        l.ev.forEach((v, j) => {
          if (p1 < 1 && v.x > first) return;
          const k = near(v.x);
          sk.event(c, v.x, l.y, v.on || k > .5, 4.2 * (1 + .7 * k));
          if (j === 1 && (!S.narrow || i % 2 === 0)) sk.text(c, l.lab, v.x - 10, l.y - 12);
        });
      });
      if (p1 >= 1 || first > S.nx) {
        sk.node(c, S.nx, S.ny, s, 10 * (1 + .5 * near(S.nx)), false);
        sk.text(c, 'smartCCC', W, S.ny + 26, { align: 'right', g: 1, w: 600, px: 11 });
        if (S.narrow) { sk.text(c, 'CLINICAL DATA', W, S.ny + 40, { align: 'right' }); sk.text(c, 'REPOSITORY', W, S.ny + 53, { align: 'right' }); }
        else sk.text(c, 'CLINICAL DATA REPOSITORY', W, S.ny + 40, { align: 'right' });
      }
      if (sx !== null) { c.globalAlpha = .75; c.strokeStyle = col.g; c.lineWidth = 1; c.beginPath(); c.moveTo(sx, 0); c.lineTo(sx, H); c.stroke(); c.globalAlpha = 1; }
    }
  };
})();
