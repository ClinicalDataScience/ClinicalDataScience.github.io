/* Round 1 sketch B. Varies SUBJECT: an object at one moment instead of a process over time.
   One patient record as a hub; six data sources around it. No time axis, no reading direction.
   Status: candidate, rough. */
(() => {
  const { clamp } = CDS, sk = CDS.sk;
  const SRC = ['CT', 'REPORT', 'PATHOLOGY', 'DX', 'THERAPY', 'PET/CT'];
  CDS.figures.r1Snapshot = {
    build(W, H) {
      const narrow = W < 560, cx = W / 2, cy = H / 2, RX = narrow ? W * .3 : Math.min(W * .34, H * 1.1), RY = H * .34;
      const spokes = SRC.map((lab, i) => {
        const a = i * Math.PI / 3, x = cx + RX * Math.cos(a), y = cy + RY * Math.sin(a), pts = [];
        for (let k = 0; k <= 40; k++) pts.push([x + (cx - x) * k / 40, y + (cy - y) * k / 40]);
        return { lab, x, y, pts, cos: Math.cos(a), sin: Math.sin(a), on: i % 3 === 1, ph: i * 1.3, sp: .1 + .02 * (i % 3), off: (i * .37) % 1 };
      });
      return { narrow, cx, cy, spokes };
    },
    draw(c, S, s, W, H) {
      S.spokes.forEach((k, i) => {
        const p = clamp((s - i * .15) / 2);
        sk.hair(c, k.pts, p);
        if (p <= 0) return;
        if (p >= 1) sk.flow(c, k.pts, s, k.sp, k.off, 2);
        sk.event(c, k.x, k.y, k.on, 4.2 * sk.breathe(s, k.ph));
        const side = Math.abs(k.sin) < .1;
        sk.text(c, k.lab, side ? k.x + 12 * k.cos : k.x, side ? k.y + 3.5 : k.y + (k.sin < 0 ? -12 : 20), { align: side ? (k.cos > 0 ? 'left' : 'right') : 'center' });
      });
      if (s > 2.6) {
        sk.node(c, S.cx, S.cy, s);
        sk.text(c, 'PATIENT', S.cx, S.cy + 36, { align: 'center', g: 1, w: 600 });
        sk.text(c, 'RECORD', S.cx, S.cy + 49, { align: 'center', g: 1, w: 600 });
      }
    }
  };
})();
