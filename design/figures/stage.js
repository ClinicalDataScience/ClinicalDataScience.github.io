/* Shared runtime for all canvas figures.
   A figure is an object { build(W, H) -> state, draw(ctx, state, s, W, H) } registered in CDS.figures.
   s is seconds since the canvas first scrolled into view (99 under prefers-reduced-motion, so draw()
   must render a complete, meaningful still at large s). Colours come from CSS custom properties via CDS.col.
   Mount: <canvas data-figure="name"></canvas>, then CDS.mountAll() after the figure scripts. */
window.CDS = window.CDS || {};
(() => {
  const CDS = window.CDS;
  CDS.figures = CDS.figures || {};
  CDS.reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  CDS.clamp = v => Math.max(0, Math.min(1, v));
  CDS.ease = p => 1 - Math.pow(1 - p, 3);
  CDS.bez = (a, b, c, d, t) => { const u = 1 - t; return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d; };
  CDS.along = (pts, f) => { const L = pts.length - 1, x = f * L, i = Math.min(L - 1, Math.floor(x)), r = x - i; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * r, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * r]; };
  CDS.MONO = '"IBM Plex Mono",monospace';

  /* colours, read live from the CSS custom properties of the element the canvas sits in */
  const probe = document.createElement('i'); probe.style.display = 'none';
  function colours(el) {
    el.append(probe);
    const rc = v => { probe.style.color = 'var(' + v + ')'; return getComputedStyle(probe).color; };
    const c = { ink: rc('--ink'), g: rc('--g'), mute: rc('--mute'), bg: rc('--bg'), soft: rc('--soft') };
    probe.remove(); return c;
  }

  const stages = [];
  CDS.mount = (cv, fig) => {
    const c = cv.getContext('2d');
    let W = 0, H = 0, S = null, t0 = null, running = false, raf = 0;
    const st = { cv, col: colours(cv.parentElement), replay() { t0 = null; if (!running || CDS.reduce) frame(performance.now()); } };
    function size() {
      const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
      W = r.width; H = r.height; cv.width = Math.round(W * d); cv.height = Math.round(H * d);
      c.setTransform(d, 0, 0, d, 0, 0); S = fig.build(W, H, st);
    }
    function frame(now) {
      if (!S) return;
      if (t0 === null) t0 = now;
      const s = CDS.reduce ? 99 : (now - t0) / 1000;
      CDS.col = st.col;
      c.clearRect(0, 0, W, H); c.globalAlpha = 1; c.setLineDash([]); c.textAlign = 'left';
      fig.draw(c, S, s, W, H);
      if (running && !CDS.reduce) raf = requestAnimationFrame(frame);
    }
    st.redraw = () => { st.col = colours(cv.parentElement); if (!running || CDS.reduce) frame(performance.now()); };
    new ResizeObserver(() => { size(); st.redraw(); }).observe(cv);
    new IntersectionObserver(es => {
      const v = es[0].isIntersecting;
      if (v && !running) { running = true; raf = requestAnimationFrame(frame); }
      if (!v) { running = false; cancelAnimationFrame(raf); }
    }).observe(cv);
    stages.push(st); return st;
  };

  CDS.mountAll = (root = document) => root.querySelectorAll('canvas[data-figure]').forEach(cv => {
    const fig = CDS.figures[cv.dataset.figure];
    if (fig && !cv._cds) cv._cds = CDS.mount(cv, fig);
  });
  CDS.redrawAll = () => stages.forEach(st => st.redraw());

  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', CDS.redrawAll);
  new MutationObserver(CDS.redrawAll).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  document.fonts && document.fonts.ready.then(CDS.redrawAll);
})();
