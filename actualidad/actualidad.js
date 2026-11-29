// ACTUALIDAD · las noticias de revistatierrasanta.com (su WordPress) con el diseño nuevo.
// Lista: ?l=es  ·  Una noticia: ?l=es&n=<slug>. Los textos de las noticias están en español; la interfaz, en 4 idiomas.
const API = 'https://revistatierrasanta.com/wp-json/wp/v2/posts';
const WEB = 'https://revistatierrasanta.com/actualidad/';
const POR_PAGINA = 12;

/* ---------------------------------------------------------------- idioma */
const VALIDOS = ['es', 'en', 'it', 'pt'];
const L = (() => {
  const q = new URLSearchParams(location.search).get('l');
  if (VALIDOS.includes(q)) return q;
  try { const g = localStorage.getItem('ts-idioma'); if (g) return g.slice(0, 2).toLowerCase() === 'pt' ? 'pt' : VALIDOS.includes(g) ? g : 'es'; } catch { /* nada */ }
  for (const n of navigator.languages || []) { const c = (n || '').slice(0, 2).toLowerCase(); if (c === 'es') return 'es'; if (VALIDOS.includes(c)) return c; }
  return 'es';
})();
const LOCALE = { es: 'es-ES', en: 'en-GB', it: 'it-IT', pt: 'pt-BR' }[L];
const UI = {
  es: { saltar: 'Ir al contenido', idioma: 'Idioma', portada: '← Portada', rotulo: 'Revista Tierra Santa', titulo: 'Actualidad',
    intro: 'Noticias de Tierra Santa, de la Custodia franciscana y de quienes la acompañan desde España y América.',
    buscar: 'Buscar noticias…', buscarBoton: 'Buscar', anio: 'Año', todos: 'Todas', mas: 'Cargar más noticias', volverPortada: 'Volver a la portada', cerrar: 'Cerrar',
    cargando: 'Cargando noticias…', total: '{n} noticias', totalBusqueda: '{n} noticias con «{q}»', ninguna: 'No hay noticias con «{q}».',
    error: 'No se han podido cargar las noticias ahora mismo. Puedes verlas en <a href="{w}">revistatierrasanta.com</a>.',
    leer: 'Leer noticia →', volver: '← Toda la actualidad', original: 'Ver en revistatierrasanta.com ↗', compartir: 'Compartir por WhatsApp', siguen: 'Más noticias', enEspanol: '' },
  en: { saltar: 'Skip to content', idioma: 'Language', portada: '← Home', rotulo: 'Tierra Santa magazine', titulo: 'News',
    intro: 'News from the Holy Land, from the Franciscan Custody and from those who support it from Spain and the Americas.',
    buscar: 'Search news…', buscarBoton: 'Search', anio: 'Year', todos: 'All', mas: 'Load more news', volverPortada: 'Back to the home page', cerrar: 'Close',
    cargando: 'Loading news…', total: '{n} news items', totalBusqueda: '{n} news items with «{q}»', ninguna: 'No news with «{q}».',
    error: 'The news could not be loaded right now. You can read it at <a href="{w}">revistatierrasanta.com</a>.',
    leer: 'Read more →', volver: '← All news', original: 'View on revistatierrasanta.com ↗', compartir: 'Share on WhatsApp', siguen: 'More news', enEspanol: 'This news item is in Spanish' },
  it: { saltar: 'Vai al contenuto', idioma: 'Lingua', portada: '← Home', rotulo: 'Rivista Tierra Santa', titulo: 'Attualità',
    intro: 'Notizie dalla Terra Santa, dalla Custodia francescana e da chi la accompagna dalla Spagna e dall’America.',
    buscar: 'Cerca notizie…', buscarBoton: 'Cerca', anio: 'Anno', todos: 'Tutte', mas: 'Carica altre notizie', volverPortada: 'Torna alla home', cerrar: 'Chiudi',
    cargando: 'Caricamento delle notizie…', total: '{n} notizie', totalBusqueda: '{n} notizie con «{q}»', ninguna: 'Nessuna notizia con «{q}».',
    error: 'Non è stato possibile caricare le notizie. Puoi leggerle su <a href="{w}">revistatierrasanta.com</a>.',
    leer: 'Leggi la notizia →', volver: '← Tutta l’attualità', original: 'Vedi su revistatierrasanta.com ↗', compartir: 'Condividi su WhatsApp', siguen: 'Altre notizie', enEspanol: 'Notizia in spagnolo' },
  pt: { saltar: 'Ir para o conteúdo', idioma: 'Idioma', portada: '← Início', rotulo: 'Revista Tierra Santa', titulo: 'Notícias',
    intro: 'Notícias da Terra Santa, da Custódia franciscana e de quem a acompanha a partir da Espanha e da América.',
    buscar: 'Buscar notícias…', buscarBoton: 'Buscar', anio: 'Ano', todos: 'Todas', mas: 'Carregar mais notícias', volverPortada: 'Voltar ao início', cerrar: 'Fechar',
    cargando: 'Carregando notícias…', total: '{n} notícias', totalBusqueda: '{n} notícias com «{q}»', ninguna: 'Não há notícias com «{q}».',
    error: 'Não foi possível carregar as notícias agora. Você pode lê-las em <a href="{w}">revistatierrasanta.com</a>.',
    leer: 'Ler notícia →', volver: '← Todas as notícias', original: 'Ver em revistatierrasanta.com ↗', compartir: 'Compartilhar no WhatsApp', siguen: 'Mais notícias', enEspanol: 'Notícia em espanhol' },
};
const t = (k, v = {}) => (UI[L][k] ?? UI.es[k] ?? k).replace(/\{(\w+)\}/g, (_, x) => v[x] ?? '');
const PORTADA = { es: '../', en: '../en/', it: '../it/', pt: '../pt-br/' }[L];

document.documentElement.lang = { es: 'es', en: 'en', it: 'it', pt: 'pt-BR' }[L];
document.querySelectorAll('[data-t]').forEach((e) => { e.textContent = t(e.dataset.t); });
document.querySelectorAll('[data-t-aria]').forEach((e) => e.setAttribute('aria-label', t(e.dataset.tAria)));
document.querySelectorAll('[data-t-ph]').forEach((e) => e.setAttribute('placeholder', t(e.dataset.tPh)));
document.querySelectorAll('[data-portada]').forEach((a) => a.setAttribute('href', PORTADA));
document.querySelectorAll('.ac-idiomas [data-l]').forEach((a) => {
  if (a.dataset.l === L) a.setAttribute('aria-current', 'true');
  a.addEventListener('click', (ev) => {
    ev.preventDefault(); if (a.dataset.l === L) return;
    try { localStorage.setItem('ts-idioma', a.dataset.l === 'pt' ? 'pt-BR' : a.dataset.l); } catch { /* nada */ }
    const u = new URL(location.href); u.searchParams.set('l', a.dataset.l); location.href = u.toString();
  });
});

/* ---------------------------------------------------------------- utilidades */
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const texto = (html) => { const d = new DOMParser().parseFromString(`<body>${html || ''}</body>`, 'text/html'); return (d.body.textContent || '').replace(/\s*\[…\]\s*$|\s*\[&hellip;\]\s*$/, '…').replace(/\s+/g, ' ').trim(); };
const fecha = (iso) => new Intl.DateTimeFormat(LOCALE, { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(iso));
const urlNoticia = (slug) => `?l=${L}&n=${encodeURIComponent(slug)}`;
const foto = (p, grande) => {
  const m = p._embedded?.['wp:featuredmedia']?.[0]; if (!m || m.code) return null;
  const s = m.media_details?.sizes || {};
  const elegida = grande ? (s.large || s.medium_large || s.full) : (s.medium_large || s.large || s.medium || s.full);
  return { src: elegida?.source_url || m.source_url, ancho: elegida?.width, alto: elegida?.height };
};
async function pide(params) {
  const u = new URL(API);
  for (const [k, v] of Object.entries(params)) if (v != null && v !== '') u.searchParams.set(k, v);
  const r = await fetch(u, { headers: { Accept: 'application/json' } });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return { datos: await r.json(), total: +r.headers.get('X-WP-Total') || 0, paginas: +r.headers.get('X-WP-TotalPages') || 0 };
}
const CAMPOS = 'id,slug,date,title,excerpt,link,_links,_embedded';

/* ---------------------------------------------------------------- la lista */
const rejilla = $('#rejilla'), estado = $('#estado'), botonMas = $('#mas'), lista = $('#lista'), noticia = $('#noticia');
let pagina = 0, paginas = 1, busqueda = '', anio = null, cargando = false, hondo = 0;   // hondo: noticias abiertas desde la lista sin recargar

function tarjeta(p, grande = false) {
  const f = foto(p, grande);
  return `<article class="ac-tarjeta${grande ? ' ac-tarjeta--grande' : ''}"><a href="${urlNoticia(p.slug)}" data-slug="${esc(p.slug)}">
    <div class="ac-tarjeta__foto">${f ? `<img src="${esc(f.src)}" alt="" loading="${grande ? 'eager' : 'lazy'}" decoding="async"${f.ancho ? ` width="${f.ancho}" height="${f.alto}"` : ''}>` : ''}</div>
    <div><p class="ac-fecha"><time datetime="${esc(p.date)}">${fecha(p.date)}</time></p>
    <h2>${esc(texto(p.title.rendered))}</h2>
    <p class="ac-resumen">${esc(texto(p.excerpt.rendered))}</p>${grande ? `<span class="ac-leer">${t('leer')}</span>` : ''}</div></a></article>`;
}
const esqueletos = (n) => Array.from({ length: n }, () => '<article class="ac-tarjeta ac-esqueleto" aria-hidden="true"><div class="ac-tarjeta__foto"></div><i style="width:40%"></i><i></i><i style="width:80%"></i></article>').join('');

async function carga(reinicia = false) {
  if (cargando) return; cargando = true;
  if (reinicia) { pagina = 0; rejilla.innerHTML = esqueletos(6); }
  else rejilla.insertAdjacentHTML('beforeend', `<div class="ac-esperando" style="display:contents">${esqueletos(3)}</div>`);
  estado.textContent = t('cargando'); botonMas.hidden = true;
  try {
    const params = { per_page: POR_PAGINA, page: pagina + 1, _embed: 'wp:featuredmedia', _fields: CAMPOS, search: busqueda };
    if (anio) { params.after = `${anio - 1}-12-31T23:59:59`; params.before = `${anio + 1}-01-01T00:00:00`; }
    const { datos, total, paginas: tp } = await pide(params);
    pagina += 1; paginas = tp;
    rejilla.querySelector('.ac-esperando')?.remove();
    const html = datos.map((p, i) => tarjeta(p, reinicia && i === 0 && !busqueda)).join('');
    if (reinicia) rejilla.innerHTML = html; else rejilla.insertAdjacentHTML('beforeend', html);
    estado.textContent = total ? (busqueda ? t('totalBusqueda', { n: total, q: busqueda }) : (anio ? `${anio} · ` : '') + t('total', { n: total })) : t('ninguna', { q: busqueda });
    botonMas.hidden = pagina >= paginas;
  } catch {
    rejilla.querySelector('.ac-esperando')?.remove();
    if (reinicia) rejilla.innerHTML = '';
    estado.innerHTML = t('error', { w: WEB });
  }
  cargando = false;
}
botonMas.addEventListener('click', () => carga(false));
$('#buscar').addEventListener('submit', (ev) => { ev.preventDefault(); busqueda = $('#q').value.trim(); anio = null; pintaAnios(); carga(true); });

/* años: del más reciente al de la noticia más antigua */
let anios = [];
function pintaAnios() {
  $('#anios').innerHTML = anios.length ? `<button type="button" data-a="" aria-pressed="${!anio}">${t('todos')}</button>` + anios.map((a) => `<button type="button" data-a="${a}" aria-pressed="${anio === a}">${a}</button>`).join('') : '';
  $('#anios').querySelectorAll('button').forEach((b) => b.addEventListener('click', () => { anio = +b.dataset.a || null; busqueda = ''; $('#q').value = ''; pintaAnios(); carga(true); }));
}
pide({ per_page: 1, order: 'asc', _fields: 'date' }).then(({ datos }) => {
  const desde = datos[0] ? new Date(datos[0].date).getFullYear() : new Date().getFullYear();
  for (let a = new Date().getFullYear(); a >= desde; a--) anios.push(a);
  pintaAnios();
}).catch(() => { /* sin años */ });

/* clics en una tarjeta: se abre aquí mismo, sin recargar */
document.addEventListener('click', (ev) => {
  const a = ev.target.closest('a[data-slug]');
  if (!a || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.button) return;
  ev.preventDefault();
  if (noticia.hidden) { sessionStorage.setItem('ac-scroll', String(scrollY)); hondo = 1; } else if (hondo) hondo += 1;
  history.pushState({ n: a.dataset.slug }, '', urlNoticia(a.dataset.slug));
  abre(a.dataset.slug);
});
addEventListener('popstate', () => { if (!new URLSearchParams(location.search).get('n')) hondo = 0; else if (hondo) hondo = Math.max(1, hondo - 1); enruta(); });

/* ---------------------------------------------------------------- una noticia */
const PERMITIDAS = new Set(['P', 'BR', 'STRONG', 'B', 'EM', 'I', 'A', 'UL', 'OL', 'LI', 'H2', 'H3', 'H4', 'H5', 'BLOCKQUOTE', 'FIGURE', 'FIGCAPTION', 'IMG', 'IFRAME', 'SPAN', 'DIV', 'SUP', 'SUB', 'HR', 'CITE']);
function limpia(html) {
  const d = new DOMParser().parseFromString(`<body>${html}</body>`, 'text/html');
  const recorre = (nodo) => {
    for (const h of [...nodo.children]) {
      if (!PERMITIDAS.has(h.tagName)) {
        if (['SCRIPT', 'STYLE', 'FORM', 'INPUT', 'BUTTON', 'OBJECT', 'EMBED', 'NOSCRIPT'].includes(h.tagName)) { h.remove(); continue; }
        recorre(h); h.replaceWith(...h.childNodes); continue;
      }
      const esGaleria = /wp-block-gallery|gallery/.test(h.className || '');
      for (const at of [...h.attributes]) {
        const n = at.name.toLowerCase();
        const vale = (h.tagName === 'A' && n === 'href' && /^https?:\/\//i.test(at.value))
          || (h.tagName === 'IMG' && ['src', 'alt', 'width', 'height', 'srcset', 'sizes'].includes(n) && (n !== 'src' || /^https:\/\//i.test(at.value)))
          || (h.tagName === 'IFRAME' && n === 'src' && /^https:\/\/(www\.)?(youtube(-nocookie)?\.com|player\.vimeo\.com)\//i.test(at.value))
          || (h.tagName === 'IFRAME' && ['allow', 'allowfullscreen', 'title'].includes(n));
        if (!vale) h.removeAttribute(at.name);
      }
      if (h.tagName === 'IFRAME') {
        if (!h.getAttribute('src')) { h.remove(); continue; }
        h.setAttribute('loading', 'lazy'); const w = d.createElement('div'); w.className = 'ac-video'; h.replaceWith(w); w.append(h); continue;
      }
      if (h.tagName === 'A') { h.target = '_blank'; h.rel = 'noopener'; }
      if (h.tagName === 'IMG') { h.loading = 'lazy'; h.decoding = 'async'; }
      if (esGaleria) h.className = 'ac-galeria';
      recorre(h);
    }
  };
  recorre(d.body);
  d.body.querySelectorAll('p').forEach((p) => { if (!p.textContent.trim() && !p.querySelector('img,iframe')) p.remove(); });
  return d.body.innerHTML;
}

async function abre(slug) {
  lista.hidden = true; noticia.hidden = false;
  noticia.innerHTML = `<p class="ac-estado">${t('cargando')}</p>`;
  scrollTo(0, 0);
  try {
    const { datos } = await pide({ slug, _embed: 'wp:featuredmedia', _fields: CAMPOS + ',content' });
    const p = datos[0]; if (!p) throw new Error('no está');
    const titulo = texto(p.title.rendered), f = foto(p, true);
    document.title = `${titulo} · Revista Tierra Santa`;
    const wa = `https://wa.me/?text=${encodeURIComponent(`${titulo}\n${location.href}`)}`;
    noticia.innerHTML = `<button class="ac-volver" type="button" id="volver">${t('volver')}</button>
      <p class="ac-fecha"><time datetime="${esc(p.date)}">${fecha(p.date)}</time></p>
      <h1 lang="es">${esc(titulo)}</h1>
      ${L !== 'es' ? `<p class="ac-aviso">${t('enEspanol')}</p>` : ''}
      ${f ? `<figure class="ac-portadilla"><img src="${esc(f.src)}" alt="${esc(titulo)}"${f.ancho ? ` width="${f.ancho}" height="${f.alto}"` : ''}></figure>` : ''}
      <div class="ac-cuerpo" lang="es">${limpia(p.content.rendered)}</div>
      <div class="ac-acciones"><a href="${esc(p.link)}" target="_blank" rel="noopener">${t('original')}</a><a href="${wa}" target="_blank" rel="noopener">${t('compartir')}</a></div>
      <section class="ac-siguen"><h2>${t('siguen')}</h2><div class="ac-rejilla" id="siguen">${esqueletos(3)}</div></section>`;
    $('#volver').addEventListener('click', () => { if (hondo) { const n = hondo; hondo = 0; history.go(-n); } else { history.pushState({}, '', `?l=${L}`); enruta(); } });
    noticia.querySelectorAll('.ac-cuerpo img').forEach((im) => im.addEventListener('click', () => {
      const a = im.closest('a'); const grande = a && /\.(jpe?g|png|webp|gif)(\?|$)/i.test(a.href) ? a.href : im.currentSrc || im.src;
      const v = $('#visor'); v.querySelector('img').src = grande; v.querySelector('img').alt = im.alt; v.showModal();
    }));
    noticia.querySelectorAll('.ac-cuerpo a').forEach((a) => { if (a.querySelector('img') && /\.(jpe?g|png|webp|gif)(\?|$)/i.test(a.href)) a.addEventListener('click', (ev) => ev.preventDefault()); });
    pide({ per_page: 4, _embed: 'wp:featuredmedia', _fields: CAMPOS }).then(({ datos: otras }) => {
      const s = $('#siguen'); if (s) s.innerHTML = otras.filter((o) => o.slug !== slug).slice(0, 3).map((o) => tarjeta(o)).join('');
    }).catch(() => $('.ac-siguen')?.remove());
  } catch {
    noticia.innerHTML = `<button class="ac-volver" type="button" id="volver">${t('volver')}</button><p class="ac-estado">${t('error', { w: WEB })}</p>`;
    $('#volver').addEventListener('click', () => { history.pushState({}, '', `?l=${L}`); enruta(); });
  }
}
const v = $('#visor'); v.addEventListener('click', () => v.close());

/* ---------------------------------------------------------------- arranque */
let listaCargada = false;
function enruta() {
  const slug = new URLSearchParams(location.search).get('n');
  if (slug) { abre(slug); return; }
  document.title = `${t('titulo')} · Revista Tierra Santa`;
  noticia.hidden = true; noticia.innerHTML = ''; lista.hidden = false;
  if (!listaCargada) { listaCargada = true; carga(true); }
  const y = +sessionStorage.getItem('ac-scroll') || 0; sessionStorage.removeItem('ac-scroll');
  requestAnimationFrame(() => scrollTo(0, y));
}
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
enruta();
