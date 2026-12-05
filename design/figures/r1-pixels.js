/* Round 1 sketch D. Varies VOCABULARY: the timelines figure redrawn on a square pixel grid
   (dot-matrix lines, square events, square node), as in ctReport. Composition, subject and labels unchanged.
   Status: candidate, rough. */
(() => {
  const { clamp, ease } = CDS, sk = CDS.sk, G = 6;
  CDS.figures.r1Pixels = {
    build(W, H) {
      const S = sk.geom(W, H), snap = v => Math.round(v / G) * G;
      S.nx = snap(S.nx); S.ny = snap(S.ny);
      S.lines.forEach(l => {
        l.dots = []; let last = '';
        l.pts.forEach(q => { const x = snap(q[0]), y = snap(q[1]), key = x + ',' + y; if (key !== last) { l.dots.push([x, y]); last = key; } });
        l.gy = snap(l.y); l.ev.forEach(v => v.gx = snap(v.x));
      });
      return S;
    },
    draw(c, S, s, W, H) {
      const col = CDS.col;
      S.lines.forEach((l, i) => {
        const p = clamp((s - i * .15) / 2.4), cut = Math.floor(ease(p) * (l.dots.length - 1));
        c.fillStyle = col.ink; c.globalAlpha = .4;
        for (let k = 0; k <= cut; k++) c.fillRect(l.dots[k][0] - 1, l.dots[k][1] - 1, 2, 2);
        c.globalAlpha = 1;
        if (p < 1) return;
        c.fillStyle = col.g;
        for (let k = 0; k < 3; k++) { const f = (s * l.sp + l.off + k / 3) % 1, q = l.dots[Math.floor(f * (l.dots.length - 1))]; c.globalAlpha = Math.min(1, f * 6) * .9; c.fillRect(q[0] - 2.5, q[1] - 2.5, 5, 5); }
        c.globalAlpha = 1;
        l.ev.forEach((v, j) => {
          const r = 4.5;
          c.fillStyle = v.on ? col.g : col.soft; c.fillRect(v.gx - r, l.gy - r, 2 * r, 2 * r);
          c.lineWidth = 1.3; c.strokeStyle = v.on ? col.g : col.ink; c.strokeRect(v.gx - r, l.gy - r, 2 * r, 2 * r);
          if (j === 1 && (!S.narrow || i % 2 === 0)) sk.text(c, l.lab, v.gx - 10, l.gy - 12);
        });
      });
      if (s > S.lines.length * .15 + 2.2) {
        const ph = (s % 2.6) / 2.6, r = 10 + ph * 30;
        c.globalAlpha = (1 - ph) * .7; c.strokeStyle = col.g; c.lineWidth = 1.5; c.strokeRect(S.nx - r, S.ny - r, 2 * r, 2 * r);
        c.globalAlpha = 1; c.fillStyle = col.g; c.fillRect(S.nx - 10, S.ny - 10, 20, 20);
        for (let x = S.nx + 18, k = 0; x < W; x += G, k++) { c.globalAlpha = ((k - Math.floor(s * 4)) % 3 + 3) % 3 ? .9 : .2; c.fillRect(x - 1, S.ny - 1, 2, 2); }
        c.globalAlpha = 1;
        sk.text(c, 'smartCCC', W, S.ny + 26, { align: 'right', g: 1, w: 600, px: 11 });
        if (S.narrow) { sk.text(c, 'CLINICAL DATA', W, S.ny + 40, { align: 'right' }); sk.text(c, 'REPOSITORY', W, S.ny + 53, { align: 'right' }); }
        else sk.text(c, 'CLINICAL DATA REPOSITORY', W, S.ny + 40, { align: 'right' });
      }
    }
  };
})();
