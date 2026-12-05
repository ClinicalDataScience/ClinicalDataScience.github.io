/* Round 2 sketch J. Hero idea "data hospitals already have", pixel-grid dialect.
   Routine care generates routine data. Care runs left to right and carries on past the right edge. Every event generates data:
   it drops to a collecting line below and travels on into one node; from the node an evidence panel draws in.
   v2 (after Michael: "fine, graphically, but we could still use an evidence panel"): panel added, lower right.
   The curves in the panel are schematic: no data behind them.
   Status: candidate, rough. */
(() => {
  const { clamp, ease } = CDS, sk = CDS.sk, G = 6;
  CDS.figures.r2Byproduct = {
    build(W, H) {
      const narrow = W < 560, snap = v => Math.round(v / G) * G, n = narrow ? 2 : 3, m = narrow ? 3 : 4;
      const cy = snap(H * .78), nx = snap(W * (narrow ? .56 : .6)), lines = [];
      let xmin = W;
      for (let i = 0; i < n; i++) {
        const y = snap(H * (.16 + .15 * i)), dots = [], ev = [];
        for (let x = 0; x <= W; x += G) dots.push(x);
        for (let j = 0; j < m; j++) {
          const x = snap(W * (.06 + (.5 / m) * (j + ((i * .37) % 1) * .8))), path = [];
          for (let yy = y + G; yy <= cy; yy += G) path.push([x, yy]);
          for (let xx = x + G; xx <= nx; xx += G) path.push([xx, cy]);
          ev.push({ x, path, drop: Math.round((cy - y) / G), lab: sk.LABELS[(i * 3 + j) % 7], on: (i + j) % 3 === 1, sp: .1 + .02 * ((i + j * 2) % 4), off: (i * .37 + j * .23) % 1 });
          xmin = Math.min(xmin, x);
        }
        lines.push({ y, dots, ev });
      }
      const ax = { x0: nx + W * (narrow ? .13 : .1), x1: W - 2, yT: H * .62, yB: H * .93 };
      const feed = sk.dens(sk.curve([nx, cy], [nx + (ax.x0 - nx) * .6, cy], [nx + (ax.x0 - nx) * .4, ax.yT], [ax.x0, ax.yT], 20), 2);
      const a = sk.km(ax, 11, narrow ? 12 : 20, .3);
      return { narrow, lines, cy, nx, xmin, ax, a: feed.concat(a.pts), at: a.ticks, b: sk.km(ax, 5, narrow ? 14 : 24, .66) };
    },
    draw(c, S, s, W, H) {
      const col = CDS.col, sq = (x, y, r) => c.fillRect(x - r, y - r, 2 * r, 2 * r);
      S.lines.forEach((l, i) => {
        const p = clamp((s - i * .2) / 2.2), cut = Math.floor(ease(p) * (l.dots.length - 1));
        c.fillStyle = col.ink; c.globalAlpha = .4;
        for (let k = 0; k <= cut; k++) sq(l.dots[k], l.y, 1);
        c.globalAlpha = 1;
        if (p < 1) return;
        l.ev.forEach(v => {
          const pd = ease(clamp((s - 2.8) / 1)), nd = Math.floor(pd * v.drop);
          c.fillStyle = col.ink; c.globalAlpha = .3;
          for (let k = 0; k < nd; k++) sq(v.path[k][0], v.path[k][1], 1);
          c.globalAlpha = 1;
          c.fillStyle = v.on ? col.g : col.soft; sq(v.x, l.y, 4.5);
          c.lineWidth = 1.3; c.strokeStyle = v.on ? col.g : col.ink; c.strokeRect(v.x - 4.5, l.y - 4.5, 9, 9);
          sk.text(c, v.lab, v.x - 5, l.y - 12);
        });
      });
      if (s > .8) sk.text(c, 'ROUTINE CARE', W, S.lines[0].y - 12, { align: 'right' });
      const pc = ease(clamp((s - 3.6) / 1.2));
      c.fillStyle = col.ink; c.globalAlpha = .4;
      for (let x = S.xmin; x <= S.xmin + (S.nx - S.xmin) * pc; x += G) sq(x, S.cy, 1);
      c.globalAlpha = 1;
      if (pc >= 1) sk.text(c, 'ROUTINE DATA', S.xmin - 5, S.cy + 18);
      if (s <= 4.8) return;
      sk.panel(c, S.ax, S.a, S.at, S.b, s, 4.8);
      c.fillStyle = col.g;
      S.lines.forEach(l => l.ev.forEach(v => {
        const f = (s * v.sp + v.off) % 1, q = v.path[Math.floor(f * (v.path.length - 1))];
        if (!q) return; /* zero-size canvas */
        c.globalAlpha = Math.min(1, f * 8) * .9; sq(q[0], q[1], 2.5);
      }));
      const ph = (s % 2.6) / 2.6, r = 10 + ph * 26;
      c.globalAlpha = (1 - ph) * .7; c.strokeStyle = col.g; c.lineWidth = 1.5; c.strokeRect(S.nx - r, S.cy - r, 2 * r, 2 * r);
      c.globalAlpha = 1; c.fillStyle = col.g; sq(S.nx, S.cy, 10);
      if (s > 7.4) {
        sk.flow(c, S.a, s, .08, 0, 2, 2.4, true);
        sk.text(c, 'EVIDENCE', S.ax.x1, S.ax.yT - 12, { align: 'right', g: 1, w: 600, px: 11 });
      }
    }
  };
})();
