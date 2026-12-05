/* Round 3 sketch R. Clinical agents: an agent that reads the record and prepares a case for the tumour board.
   Three source lanes (record, imaging, pathology). One green path, the agent, weaves across them from
   event to event, left to right, and ends in one node: the case summary.
   Status: candidate, rough. */
(() => {
  const { clamp, ease } = CDS, sk = CDS.sk, LANES = ['RECORD', 'IMAGING', 'PATHOLOGY'];
  CDS.figures.r3Weave = {
    build(W, H) {
      const narrow = W < 560, S = sk.geom(W, H, { n: 3, m: 1 }), seq = narrow ? [0, 1, 2, 0, 1] : [0, 1, 2, 1, 0, 2, 1, 0], K = seq.length;
      S.lines.forEach(l => { l.pts = l.pts.map(q => [q[0], S.ny + (q[1] - S.ny) * .8]); l.y = S.ny + (l.y - S.ny) * .8; l.ev = []; });
      const evs = seq.map((ln, k) => { const v = { x: S.xs * (.16 + .78 * k / (K - 1)), y: S.lines[ln].y, ph: k * 1.9 % 6.28 }; S.lines[ln].ev.push(v); return v; });
      let v = [[0, evs[0].y], [evs[0].x, evs[0].y]];
      for (let k = 0; k < K - 1; k++) { const a = evs[k], b = evs[k + 1], xm = (a.x + b.x) / 2; v = v.concat(sk.curve([a.x, a.y], [xm, a.y], [xm, b.y], [b.x, b.y], 16).slice(1)); }
      const a = evs[K - 1]; v = v.concat(sk.curve([a.x, a.y], [a.x + (S.nx - a.x) * .6, a.y], [a.x + (S.nx - a.x) * .5, S.ny], [S.nx, S.ny], 30).slice(1));
      S.agent = sk.dens(v, 3); S.evs = evs; S.tag = [(evs[0].x + evs[1].x) / 2 + 8, (evs[0].y + evs[1].y) / 2 + 3];
      return S;
    },
    draw(c, S, s, W, H) {
      const col = CDS.col, pA = clamp((s - 2.2) / 2.8), ax = pA <= 0 ? -1 : S.agent[Math.floor(ease(pA) * (S.agent.length - 1))][0];
      S.lines.forEach((l, i) => { const p = clamp((s - i * .15) / 2.2); sk.hair(c, l.pts, p); if (p > .1) sk.text(c, LANES[i], 0, l.y - 12); });
      sk.hair(c, S.agent, pA, .9, col.g);
      if (s > 2) S.evs.forEach(v => sk.event(c, v.x, v.y, ax >= v.x, 4.2 * sk.breathe(s, v.ph)));
      if (pA > .15) sk.text(c, 'AGENT', S.tag[0], S.tag[1], { g: 1, w: 600 });
      if (pA >= 1) {
        sk.flow(c, S.agent, s, .06, 0, 2, 2.8);
        sk.node(c, S.nx, S.ny, s);
        sk.out(c, S.nx, S.ny, s, W, 'CASE SUMMARY', S.narrow ? ['FOR THE', 'TUMOUR BOARD'] : ['FOR THE TUMOUR BOARD']);
      }
    }
  };
})();
