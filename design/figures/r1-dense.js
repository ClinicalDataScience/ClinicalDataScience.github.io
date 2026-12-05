/* Round 1 sketch F. Varies DENSITY: the timelines figure with many more patients and events.
   Same vocabulary, composition and motion; several times the marks. No per-line labels.
   Status: candidate, rough. */
(() => {
  const { clamp } = CDS, sk = CDS.sk;
  CDS.figures.r1Dense = {
    build(W, H) {
      const narrow = W < 560, S = sk.geom(W, H, { n: narrow ? 22 : 44, m: narrow ? 5 : 9 });
      S.lines.forEach((l, i) => { l.pts = l.pts.map(q => [q[0], S.ny + (q[1] - S.ny) * 1.12]); l.y = S.ny + (l.y - S.ny) * 1.12; l.ev.forEach((v, j) => v.on = (i * 3 + j * 5) % 7 < 2); });
      return S;
    },
    draw(c, S, s, W, H) {
      S.lines.forEach((l, i) => {
        const p = clamp((s - i * .04) / 2.4);
        sk.hair(c, l.pts, p);
        if (p < 1) return;
        sk.flow(c, l.pts, s, l.sp, l.off, 2, 1.7);
        l.ev.forEach(v => sk.event(c, v.x, l.y, v.on, 2.2 * sk.breathe(s, v.ph), 1));
      });
      if (s > S.lines.length * .04 + 2.2) {
        sk.node(c, S.nx, S.ny, s);
        sk.out(c, S.nx, S.ny, s, W, 'smartCCC', S.narrow ? ['CLINICAL DATA', 'REPOSITORY'] : ['CLINICAL DATA REPOSITORY']);
      }
    }
  };
})();
