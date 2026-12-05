/* Round 1 sketch A. Varies ABSTRACTION: anatomy is depicted (an axial chest outline), but in the
   timelines vocabulary: hairlines, circles, sparse, calm, left to right. Same story as ctReport.
   If this is liked, depicting anatomy is not the problem; the pixel grid, density or scan line is.
   Status: candidate, rough. */
(() => {
  const { clamp, ease } = CDS, sk = CDS.sk;
  CDS.figures.r1Anatomy = {
    build(W, H) {
      const narrow = W < 560, rx = Math.min(W * (narrow ? .25 : .17), H * .56), ry = rx * .68;
      const cx = narrow ? rx + 6 : W * .24, cy = H / 2, nx = W * (narrow ? .8 : .82);
      const shapes = [
        [cx, cy, rx, ry],                                   // body
        [cx - .44 * rx, cy - .04 * rx, .27 * rx, .42 * rx], // lung
        [cx + .44 * rx, cy - .04 * rx, .27 * rx, .42 * rx], // lung
        [cx + .02 * rx, cy + .1 * rx, .15 * rx, .15 * rx],  // heart
        [cx, cy + .5 * rx, .09 * rx, .09 * rx],             // spine
      ];
      const f = [cx + .5 * rx, cy - .16 * rx];
      const path = sk.curve(f, [f[0] + (nx - f[0]) * .45, f[1]], [f[0] + (nx - f[0]) * .6, cy], [nx, cy]);
      return { narrow, shapes, f, path, nx, cy, top: cy - ry, left: cx - rx };
    },
    draw(c, S, s, W, H) {
      const col = CDS.col;
      S.shapes.forEach((e, k) => {
        const p = ease(clamp((s - k * .25) / 1.4)); if (p <= 0) return;
        c.globalAlpha = k ? .25 : .4; c.strokeStyle = col.ink; c.lineWidth = 1;
        c.beginPath(); c.ellipse(e[0], e[1], e[2], e[3], 0, -Math.PI / 2, -Math.PI / 2 + 6.2832 * p); c.stroke();
      });
      c.globalAlpha = 1;
      sk.text(c, 'CT · AXIAL', S.left, S.top - 14);
      sk.hair(c, S.path, (s - 1.8) / 1.8);
      if (s > 1.6) {
        const ph = (s % 2.6) / 2.6;
        c.globalAlpha = (1 - ph) * .7; c.strokeStyle = col.g; c.lineWidth = 1.5; c.beginPath(); c.arc(S.f[0], S.f[1], 5 + ph * 16, 0, 7); c.stroke();
        c.globalAlpha = 1; sk.event(c, S.f[0], S.f[1], true);
        sk.text(c, 'FINDING', S.f[0] - 10, S.f[1] - 14, { g: 1 });
      }
      if (s > 3.6) {
        sk.flow(c, S.path, s, .12, 0, 3);
        sk.node(c, S.nx, S.cy, s);
        sk.out(c, S.nx, S.cy, s, W, 'REPORT', []);
      }
    }
  };
})();
