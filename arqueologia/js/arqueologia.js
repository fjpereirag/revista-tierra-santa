// PIEDRAS QUE HABLAN · apariciones al bajar y, en cada artículo, la imagen fija de la época que se está leyendo
{
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('es-visible'); io.unobserve(e.target); }
  }), { threshold: 0.12 });
  document.querySelectorAll('.aq-aparece').forEach((el) => io.observe(el));

  const fotos = [...document.querySelectorAll('.aq-escenario img')];
  const linea = [...document.querySelectorAll('.aq-escenario__linea li')];
  if (fotos.length) {
    const pon = (n) => {
      fotos.forEach((f) => f.classList.toggle('es-actual', Number(f.dataset.i) === n));
      linea.forEach((l, i) => l.classList.toggle('es-actual', i === n));
      const ti = document.querySelector('.aq-escenario__titulo');
      if (ti && linea[n] && ti.textContent !== linea[n].dataset.titulo) ti.textContent = linea[n].dataset.titulo;
    };
    // la parte del texto que cruza la línea por debajo de la imagen (en el móvil la imagen ocupa la parte de arriba)
    const ob = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) pon(Number(e.target.dataset.foto)); }),
      { rootMargin: matchMedia('(max-width: 900px)').matches ? '-55% 0px -40% 0px' : '-45% 0px -50% 0px' });
    document.querySelectorAll('[data-foto]').forEach((el) => ob.observe(el));
  }
}
