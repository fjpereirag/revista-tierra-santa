// PIEDRAS QUE HABLAN · apariciones al bajar y, en cada artículo, el corte en 3D que cambia a la época que se está leyendo
{
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('es-visible'); io.unobserve(e.target); }
  }), { threshold: 0.12 });
  document.querySelectorAll('.aq-aparece').forEach((el) => io.observe(el));

  const corte = document.querySelector('.aq-corte');
  const linea = [...document.querySelectorAll('.aq-escenario__linea li')];
  // en el ordenador el corte va fijo a la izquierda con sus botones y el texto a la derecha; en el móvil, solo la escena. En los dos sigue a la lectura
  const pc = matchMedia('(min-width: 901px)').matches;
  if (corte) corte.src = pc ? corte.dataset.pc : corte.dataset.movil;
  if (corte) {
    const ti = document.querySelector('.aq-escenario__titulo'), tiInicial = ti ? ti.textContent : '';
    let actual = 'todas', listo = false;
    const manda = () => { if (listo) corte.contentWindow.postMessage({ corte: actual }, location.origin); };
    corte.addEventListener('load', () => { listo = true; manda(); });
    // n = número de época (0, 1, 2…) o 'todas' (introducción: las capas separadas)
    const pon = (n) => {
      if (n === actual) return;
      actual = n; manda();
      linea.forEach((l, i) => l.classList.toggle('es-actual', i === n));
      const t = n === 'todas' ? tiInicial : linea[n] && linea[n].dataset.titulo;
      if (ti && t && ti.textContent !== t) ti.textContent = t;
    };
    // la parte del texto que cruza el centro de la pantalla (en el móvil, la línea por debajo del corte)
    const ob = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      const v = e.target.dataset.foto; pon(v === 'todas' ? 'todas' : Number(v));
    }), { rootMargin: matchMedia('(max-width: 900px)').matches ? '-55% 0px -40% 0px' : '-45% 0px -50% 0px' });
    document.querySelectorAll('[data-foto]').forEach((el) => ob.observe(el));
    // la línea del tiempo lleva a la época
    document.querySelectorAll('[data-ir]').forEach((b) => b.addEventListener('click', () => {
      const fase = document.querySelector(`.aq-caja--fase[data-foto="${b.dataset.ir}"]`);
      if (fase) fase.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
    }));
  }
}
