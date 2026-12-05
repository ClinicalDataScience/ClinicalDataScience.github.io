/* Round 1 sketch H. Varies MESSAGE: the stock story of radiology AI ("the model finds the nodule"),
   told in the timelines vocabulary and composition, with no anatomy. Scans flow into a detection
   model; one scan is flagged.
   Status: candidate, rough. */
(() => {
  const { clamp } = CDS, sk = CDS.sk;
  CDS.figures.r1Nodule = {
    build(W, H) {
      const S = sk.geom(W, H);
      S.lines.forEach(l => l.ev.forEach(v => v.on = false));
      const fl = Math.min(3, S.lines.length - 2); S.flag = { l: S.lines[fl], v: S.lines[fl].ev[S.lines[fl].ev.length - 1] };
      return S;
    },
    draw(c, S, s, W, H) {
      const col = CDS.col, t1 = S.lines.length * .15 + 2.2;
      S.lines.forEach((l, i) => {
        const p = clamp((s - i * .15) / 2.4);
        sk.hair(c, l.pts, p);
        if (p < 1) return;
        sk.flow(c, l.pts, s, l.sp, l.off, 3);
        l.ev.forEach((v, j) => {
          const hit = v === S.flag.v && s > t1 + 1;
          sk.event(c, v.x, l.y, hit, 4.2 * (hit ? 1.2 : sk.breathe(s, v.ph)));
          if (j === 0 && i % 2 === 0 && !(S.narrow && i % 4)) sk.text(c, 'CT', v.x - 6, l.y - 12);
        });
      });
      if (s > t1) {
        sk.node(c, S.nx, S.ny, s, 10, false);
        sk.out(c, S.nx, S.ny, s, W, null, S.narrow ? ['DETECTION', 'MODEL'] : ['DETECTION MODEL']);
      }
      if (s > t1 + 1) {
        const v = S.flag.v, y = S.flag.l.y, ph = (s % 2.6) / 2.6;
        c.globalAlpha = (1 - ph) * .7; c.strokeStyle = col.g; c.lineWidth = 1.5; c.beginPath(); c.arc(v.x, y, 6 + ph * 20, 0, 7); c.stroke(); c.globalAlpha = 1;
        sk.text(c, 'NODULE', v.x - 10, y - 14, { g: 1, w: 600 });
      }
    }
  };
})();
