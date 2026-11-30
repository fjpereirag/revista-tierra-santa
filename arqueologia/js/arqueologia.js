// PIEDRAS QUE HABLAN · apariciones al bajar y cambio de imagen en las fases
{
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('es-visible'); io.unobserve(e.target); }
  }), { threshold: 0.12 });
  document.querySelectorAll('.aq-aparece').forEach((el) => io.observe(el));

  const fotos = [...document.querySelectorAll('.aq-marco img')];
  const pasos = [...document.querySelectorAll('.aq-marco__pasos i')];
  if (fotos.length) {
    const fases = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      const n = Number(e.target.dataset.fase);
      fotos.forEach((f, i) => f.classList.toggle('es-actual', i === n));
      pasos.forEach((p, i) => p.classList.toggle('es-actual', i === n));
    }), { rootMargin: '-45% 0px -45% 0px' });
    document.querySelectorAll('.aq-fase').forEach((f) => fases.observe(f));
  }
}
