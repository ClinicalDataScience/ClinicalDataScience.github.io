/* Clinical agents figure: a tumour board draft in which "each generated statement is checked against the
   source data and shown with its source in the record"; unsupported statements are counted.
   One patient timeline at the top. Below right, the draft as rows of text; each statement is tied by a
   hairline to the event it comes from. One statement has no source and stays dashed.
   Refined from round 3 sketch Q (r3-sources.js), picked by Michael on 5 Dec 2026. Needs stage.js and _sketch.js. */
(() => {
  const { clamp } = CDS, sk = CDS.sk;
  CDS.figures.sources = {
    build(W, H) {
      const narrow = W < 560, yT = H * .2, xEnd = W * (narrow ? .56 : .6), labs = narrow ? ['REPORT', 'CT', 'PATHOLOGY'] : ['REPORT', 'CT', 'PATHOLOGY', 'THERAPY', 'REPORT'];
      const ev = labs.map((lab, j) => ({ lab, x: xEnd * (.2 + .72 * j / (labs.length - 1)), ph: j * 2.3 % 6.28 })), line = [];
      for (let k = 0; k <= 60; k++) line.push([xEnd * k / 60, yT]);
      const x0 = W * (narrow ? .68 : .7), x1 = W - 2, map = narrow ? [0, 1, 2, null] : [0, 2, 3, null], rnd = sk.rng(13);
      const rows = map.map((e, i) => {
        const y = H * (.42 + .14 * i), bars = []; let x = x0 + 12; const end = x0 + 12 + (x1 - x0 - 12) * (.6 + .4 * rnd());
        while (x < end - 10) { const w = Math.min(end - x, 10 + rnd() * (narrow ? 20 : 34)); bars.push([x, w]); x += w + 5; }
        const r = { y, bars, src: e };
        if (e !== null) { const p = ev[e]; p.used = true; r.link = sk.dens(sk.curve([p.x, yT + 6], [p.x, yT + (y - yT) * .85], [p.x + (x0 - 8 - p.x) * .35, y], [x0 - 8, y], 40), 3); }
        return r;
      });
      return { narrow, yT, ev, line, rows, x0 };
    },
    draw(c, S, s, W, H) {
      const col = CDS.col, p = clamp(s / 2);
      sk.hair(c, S.line, p);
      if (p >= 1) {
        S.ev.forEach(v => { sk.event(c, v.x, S.yT, v.used && s > 2.6, 4.2 * sk.breathe(s, v.ph)); sk.text(c, v.lab, v.x, S.yT - 13, { align: 'center' }); });
        if (!S.narrow) sk.text(c, 'PATIENT RECORD', S.line[60][0] + 10, S.yT + 3.5);
      }
      S.rows.forEach((r, i) => {
        const t = 3 + i * .3;
        if (r.link) { sk.hair(c, r.link, (s - 2.4 - i * .3) / 1.6); if (s > 4.8) sk.flow(c, r.link, s, .14 + .02 * i, i * .3, 2, 2.2, true); }
        if (s < t) return;
        c.fillStyle = col.ink; c.globalAlpha = r.link ? .3 : .14; r.bars.forEach(b => c.fillRect(b[0], r.y - 1.5, b[1] * clamp((s - t) / .5), 3)); c.globalAlpha = 1;
        if (r.link) sk.event(c, S.x0, r.y, s > t + 1.2, 3.4);
        else { c.setLineDash([2, 2]); c.globalAlpha = .6; c.strokeStyle = col.ink; c.lineWidth = 1; c.beginPath(); c.arc(S.x0, r.y, 3.4, 0, 7); c.stroke(); c.setLineDash([]); c.globalAlpha = 1; sk.text(c, 'NO SOURCE', S.x0 + 12, r.y + 16); }
      });
      if (s > 3) sk.text(c, S.narrow ? 'TUMOUR BOARD' : 'TUMOUR BOARD DRAFT', S.x0 - 4, S.rows[0].y - 18, { g: 1, w: 600, px: S.narrow ? 10 : 11 });
    }
  };
})();
