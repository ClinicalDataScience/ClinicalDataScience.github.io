/* smartCCC figure. Patient timelines with clinical events draw in from the left, data points flow
   along them, and all lines converge in one node: the smartCCC clinical data repository.
   Status: approved by Michael (Dec 2026). This is the reference for the style of every other figure. */
(() => {
  const { clamp, ease, bez, along, MONO } = CDS;
  const LABELS = ['DX', 'CT', 'REPORT', 'PATHOLOGY', 'PET/CT', 'THERAPY', 'LAB'];
  CDS.figures.timelines = {
    build(W, H) {
      const narrow = W < 560, n = narrow ? 5 : 7, xs = W * (narrow ? .4 : .52), nx = W * (narrow ? .78 : .82), ny = H / 2;
      const lines = [];
      for (let i = 0; i < n; i++) {
        const y = H * (.1 + .8 * i / (n - 1)), pts = [];
        for (let k = 0; k <= 60; k++) pts.push([xs * k / 60, y]);
        for (let k = 1; k <= 60; k++) { const t = k / 60; pts.push([bez(xs, xs + (nx - xs) * .75, xs + (nx - xs) * .55, nx, t), bez(y, y, ny, ny, t)]); }
        const ev = [], m = narrow ? 2 : 3;
        for (let j = 0; j < m; j++) ev.push({ x: xs * (.12 + .8 * ((j + .35 * i + .17 * j * i) % m) / m), ph: (i * 1.7 + j * 2.3) % 6.28, on: (i + j) % 3 === 1 });
        lines.push({ y, pts, ev, lab: LABELS[i % LABELS.length], sp: .07 + .025 * ((i * 7) % 5), off: (i * .37) % 1 });
      }
      return { lines, nx, ny, narrow };
    },
    draw(c, S, s, W, H) {
      const col = CDS.col;
      S.lines.forEach((l, i) => {
        const p = clamp((s - i * .15) / 2.4), cut = Math.floor(ease(p) * (l.pts.length - 1));
        c.globalAlpha = .25; c.strokeStyle = col.ink; c.lineWidth = 1; c.beginPath();
        for (let k = 0; k <= cut; k++) { const q = l.pts[k]; k ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); }
        c.stroke(); c.globalAlpha = 1;
        if (p < 1) return;
        c.fillStyle = col.g;
        for (let k = 0; k < 3; k++) { const f = (s * l.sp + l.off + k / 3) % 1, q = along(l.pts, f); c.globalAlpha = Math.min(1, f * 6) * .9; c.beginPath(); c.arc(q[0], q[1], 2.4, 0, 7); c.fill(); }
        c.globalAlpha = 1;
        l.ev.forEach((v, j) => {
          const sc = 1 + .5 * Math.max(0, Math.sin(s * 1.6 + v.ph));
          c.beginPath(); c.arc(v.x, l.y, 4.2 * sc, 0, 7); c.fillStyle = v.on ? col.g : col.soft; c.fill();
          c.lineWidth = 1.3; c.strokeStyle = v.on ? col.g : col.ink; c.stroke();
          if (j === 1 && (!S.narrow || i % 2 === 0)) { c.font = '500 10px ' + MONO; c.fillStyle = col.mute; c.fillText(l.lab, v.x - 10, l.y - 12); }
        });
      });
      if (s > S.lines.length * .15 + 2.2) {
        const ph = (s % 2.6) / 2.6;
        c.globalAlpha = (1 - ph) * .7; c.strokeStyle = col.g; c.lineWidth = 1.5; c.beginPath(); c.arc(S.nx, S.ny, 10 + ph * 34, 0, 7); c.stroke(); c.globalAlpha = 1;
        c.fillStyle = col.g; c.beginPath(); c.arc(S.nx, S.ny, 10, 0, 7); c.fill();
        c.setLineDash([4, 6]); c.lineDashOffset = -s * 12; c.beginPath(); c.moveTo(S.nx + 16, S.ny); c.lineTo(W, S.ny); c.stroke(); c.setLineDash([]);
        /* label sits below the dashed outflow, right-aligned, clear of the converging lines */
        c.textAlign = 'right'; c.fillStyle = col.g;
        c.font = '600 11px ' + MONO; c.fillText('smartCCC', W, S.ny + 26);
        c.font = '500 10px ' + MONO; c.fillStyle = col.mute;
        if (S.narrow) { c.fillText('CLINICAL DATA', W, S.ny + 40); c.fillText('REPOSITORY', W, S.ny + 53); }
        else c.fillText('CLINICAL DATA REPOSITORY', W, S.ny + 40);
        c.textAlign = 'left';
      }
    }
  };
})();
