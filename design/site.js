/* Shared behaviour: scroll reveals. Respects prefers-reduced-motion. */
{
  document.documentElement.classList.add('js');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.rv').forEach((el, i) => {
    if (reduce) el.classList.add('in');
    else { el.style.transitionDelay = (i < 3 ? i * 0.12 : 0) + 's'; io.observe(el); }
  });
}
