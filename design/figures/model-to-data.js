/* Thoracic imaging figure, LUCQUE access: "the code of the user runs on the platform that hosts the data,
   and the images stay where they are". A model enters the data platform from the left, passes over the
   screening CTs, and only results leave on the right.
   Refined from round 3 sketch P (r3-model-to-data.js), picked by Michael on 5 Dec 2026. Needs stage.js and _sketch.js. */
(() => {
  const { clamp } = CDS, sk = CDS.sk;
  CDS.figures.modelToData = {
    build(W, H) {
      const narrow = W < 560, n = narrow ? 2 : 3, rx = Math.min(W * (narrow ? .1 : .07), H * .115), ry = rx * .68, gap = 12;
      const total = n * 2 * ry + (n - 1) * gap, top = (H - total) / 2, cx = W * .5, mx = W * (narrow ? .05 : .07) + 6, nx = W * (narrow ? .82 : .84), ny = H / 2;
      const pad = W * (narrow ? .06 : .07), box = { x: cx - rx - pad, y: top - 24, w: 2 * (rx + pad), h: total + 48 }, items = [];
      for (let i = 0; i < n; i++) {
        const cy = top + ry + i * (2 * ry + gap), a = [cx - rx - 4, cy], b = [cx + rx + 4, cy];
        const v = sk.curve([mx, ny], [mx + (a[0] - mx) * .5, ny], [mx + (a[0] - mx) * .5, cy], a, 30).concat([b], sk.curve(b, [b[0] + (nx - b[0]) * .5, cy], [b[0] + (nx - b[0]) * .5, ny], [nx, ny], 30).slice(1));
        items.push({ cy, pts: sk.dens(v, 3), sp: .07 + .015 * i, off: i * .37 });
      }
      return { narrow, items, cx, rx, box, mx, nx, ny };
    },
    draw(c, S, s, W, H) {
      const col = CDS.col, B = S.box;
      c.globalAlpha = .4 * clamp(s / .8); c.strokeStyle = col.ink; c.lineWidth = 1; c.setLineDash([3, 4]); c.strokeRect(B.x, B.y, B.w, B.h); c.setLineDash([]); c.globalAlpha = 1;
      if (s > .5) { sk.text(c, 'DATA PLATFORM', B.x + 8, B.y + 15); sk.text(c, S.narrow ? 'IMAGES STAY' : 'IMAGES STAY HERE', B.x + 8, B.y + B.h - 8); }
      S.items.forEach((it, i) => {
        sk.chest(c, S.cx, it.cy, S.rx, (s - .6 - i * .25) / 1.6);
        sk.hair(c, it.pts, (s - 1.8 - i * .15) / 2.4);
        if (s > 4.4) sk.flow(c, it.pts, s, it.sp, it.off, 2);
      });
      if (s > 1.4) {
        c.beginPath(); c.arc(S.mx, S.ny, 8, 0, 7); c.fillStyle = col.soft; c.fill(); c.strokeStyle = col.g; c.lineWidth = 1.5; c.stroke();
        sk.text(c, 'MODEL', 0, S.ny - 18, { g: 1, w: 600 });
      }
      if (s > 4.4) { sk.node(c, S.nx, S.ny, s); sk.out(c, S.nx, S.ny, s, W, 'RESULTS', []); }
    }
  };
})();
