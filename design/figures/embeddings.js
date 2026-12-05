/* AI-BAY-HEALTH figure: do frozen foundation-model embeddings of the baseline CT and its report improve
   survival prediction over age, sex and stage?
   Three sources on the left (CT as pixel slice, report as text bars, clinical baseline as three marks).
   CT and report pass a frozen encoder; all three flow into one survival model. No result is shown:
   the question is open.
   Refined from round 3 sketch L (r3-embed.js), picked by Michael on 5 Dec 2026. Needs stage.js and _sketch.js. */
(() => {
  const { clamp } = CDS, sk = CDS.sk;
  CDS.figures.embeddings = {
    build(W, H) {
      const narrow = W < 560, rx = Math.min(W * (narrow ? .16 : .11), H * .2), ry = rx * .68, sp = narrow ? 5 : 6;
      const total = 14 + 2 * ry + 26 + 33 + 30 + 10, top = (H - total) / 2, cx = rx + 2, cy = top + 14 + ry;
      const dots = sk.slice(cx, cy, rx, sp, { u: .5, v: -.18, r: .1 });
      const ys = cy + ry + 26, rep = sk.report(cx - rx, cx + rx, ys, 3, 11, narrow ? 22 : 34), yc = ys + 59;
      const src = cx + rx + 8, nx = W * (narrow ? .76 : .72), ny = H / 2, xe = W * (narrow ? .5 : .46);
      const lane = (y, from) => { const pts = []; for (let k = 0; k <= 30; k++) pts.push([from + (xe - from) * k / 30, y]); return pts.concat(sk.curve([xe, y], [xe + (nx - xe) * .75, y], [xe + (nx - xe) * .55, ny], [nx, ny], 40).slice(1)); };
      const lanes = [{ y: cy, enc: 1, sp: .1, off: 0 }, { y: ys + 11, enc: 1, sp: .08, off: .4 }, { y: yc, enc: 0, sp: .09, off: .7 }].map((l, i) => ({ ...l, pts: lane(l.y, i < 2 ? src : cx - rx + 50) }));
      return { narrow, dots, rep, lanes, x0: cx - rx, top: cy - ry, ys, yc, xenc: src + (xe - src) * .62, nx, ny };
    },
    draw(c, S, s, W, H) {
      const col = CDS.col;
      sk.drawSlice(c, S.dots, S.x0, s); sk.text(c, 'CT', S.x0, S.top - 10);
      if (s > .8) { sk.text(c, 'REPORT', S.x0, S.ys - 10); sk.drawReport(c, S.rep, s, .8); }
      if (s > 1.4) { sk.text(c, 'AGE · SEX · STAGE', S.x0, S.yc - 12); for (let k = 0; k < 3; k++) sk.event(c, S.x0 + 5 + k * 16, S.yc, false, 3.6); }
      S.lanes.forEach((l, i) => {
        sk.hair(c, l.pts, (s - 1.6 - i * .2) / 2.2);
        if (s > 4.2) sk.flow(c, l.pts, s, l.sp, l.off, 2);
        if (l.enc && s > 2.6) {
          c.fillStyle = col.soft; c.fillRect(S.xenc - 6, l.y - 6, 12, 12); c.strokeStyle = col.ink; c.lineWidth = 1.3; c.strokeRect(S.xenc - 6, l.y - 6, 12, 12);
          if (!i) sk.text(c, S.narrow ? 'ENCODER' : 'FROZEN ENCODER', S.xenc - 6, l.y - 14);
        }
      });
      if (s > 4.2) { sk.node(c, S.nx, S.ny, s); sk.out(c, S.nx, S.ny, s, W, 'SURVIVAL MODEL', S.narrow ? ['VS CLINICAL', 'BASELINE'] : ['VS CLINICAL BASELINE']); }
    }
  };
})();
