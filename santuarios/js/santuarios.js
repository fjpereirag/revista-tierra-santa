// SANTOS LUGARES · mapa de los santuarios que custodian los franciscanos, con la ficha de cada uno.
// Usa el mismo mapa (y el mismo relieve) que «Caminos hacia Dios».
import { MAPA } from '../../caminos/js/mapa.js';
import { creaRelieve } from '../../caminos/js/relieve.js';
import { GRUPOS, SANTUARIOS, SIGLO } from './datos.js';
import { L, t, numero, nombre, fecha, aplica, PORTADA, cambiaIdioma } from './idioma.js';

await aplica(GRUPOS, SANTUARIOS, SIGLO);

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
/* si se llega desde una parada de «Caminos hacia Dios» (?desde=camino/parada), un botón lleva de vuelta a ella */
const DESDE = (() => { const d = new URLSearchParams(location.search).get('desde') || ''; return /^[\w-]+\/\d{1,2}$/.test(d) ? d : null; })();
const ORIGEN = DESDE ? await (async () => {
  const [cid, n] = DESDE.split('/'), o = { href: `../caminos/?l=${L}#${DESDE}`, camino: '', lugar: '' };
  try {
    const { CAMINOS } = await import('../../caminos/js/datos.js');
    const c = CAMINOS.find((x) => x.id === cid); if (!c) return null;
    o.camino = c.nombre; o.lugar = c.paradas[n - 1]?.lugar || '';
    if (L !== 'es') { const x = (await import(`../../caminos/js/idiomas/${L}.js`)).default[cid]; if (x) { o.camino = x.n; o.lugar = x.p[n - 1]?.[0] || o.lugar; } }
  } catch { /* sin nombres: el botón sigue funcionando */ }
  return o;
})() : null;
const bloqueOrigen = () => ORIGEN ? `<a class="sl-origen" href="${ORIGEN.href}"><span aria-hidden="true">←</span><span><b>${esc(ORIGEN.camino ? t('volverCaminoA', { c: ORIGEN.camino }) : t('volverCamino'))}</b>${ORIGEN.lugar ? `<small>${esc(ORIGEN.lugar)}</small>` : ''}</span></a>` : '';
document.title = `${t('titulo')} · Revista Tierra Santa`;
document.querySelector('meta[name="description"]')?.setAttribute('content', t('desc'));
document.querySelectorAll('[data-t]').forEach((e) => { e.innerHTML = t(e.dataset.t, { n: numero(SANTUARIOS.length) }); });
document.querySelectorAll('[data-t-aria]').forEach((e) => e.setAttribute('aria-label', t(e.dataset.tAria)));
document.querySelector('.cm-marca')?.setAttribute('href', PORTADA);
document.querySelectorAll('.cm-idiomas [data-l]').forEach((a) => {
  if (a.dataset.l === L) a.setAttribute('aria-current', 'true');
  a.addEventListener('click', (e) => { e.preventDefault(); if (a.dataset.l !== L) cambiaIdioma(a.dataset.l); });
});

const NS = 'http://www.w3.org/2000/svg';
const $ = (s) => document.querySelector(s);
const svg = $('#mapa'), panel = $('#panel'), intro = $('#intro');
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const movil = () => matchMedia('(max-width: 860px)').matches;
const YW = (lat) => (1 - Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) / Math.PI) / 2;
const P = ([lon, lat]) => [((lon + 180) / 360 - MAPA.x0) * MAPA.s, (YW(lat) - MAPA.y0) * MAPA.s];
function el(tag, at = {}, padre) { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); if (padre) padre.append(e); return e; }
const REVISTA = 'https://revistatierrasanta.com/revistas/';

/* regiones para filtrar la lista */
const REGIONES = [
  { id: 'jerusalen', nombre: nombre('Jerusalén'), grupos: ['jerusalen'] },
  { id: 'judea', nombre: nombre('Belén y Judea'), grupos: ['belen', 'ainkarem', 'emaus', 'ramla', 'jafa'] },
  { id: 'galilea', nombre: nombre('Galilea'), grupos: ['nazaret', 'cana', 'tabor', 'galilea'] },
  { id: 'jordan', nombre: nombre('El Jordán'), grupos: ['jordan', 'nebo'] },
];
const grupoDe = Object.fromEntries(GRUPOS.flatMap((g) => g.santuarios.map((id) => [id, g])));
const ORDEN = GRUPOS.flatMap((g) => g.santuarios.map((id) => SANTUARIOS.find((s) => s.id === id)));

/* ================================================================ el mapa */
const [ex0, ey0, ex1, ey1] = MAPA.extremos;
el('rect', { class: 'm-mar', x: ex0 - 2000, y: ey0 - 2000, width: ex1 - ex0 + 4000, height: ey1 - ey0 + 4000 }, svg);
MAPA.fondos.forEach((d, i) => el('path', { class: `m-fondo f${i + 1}`, d }, svg));
const ret = el('g', { class: 'm-reticula' }, svg);
for (let lon = 32; lon <= 38; lon += 0.5) { const [x] = P([lon, 0]); el('path', { d: `M${x} ${ey0}V${ey1}` }, ret); }
for (let lat = 29; lat <= 35; lat += 0.5) { const [, y] = P([30, lat]); el('path', { d: `M${ex0} ${y}H${ex1}` }, ret); }
const tierra = el('path', { class: 'm-tierra', d: MAPA.tierra }, svg);
const defs = el('defs', {}, svg), clip = el('clipPath', { id: 'clip-tierra' }, defs);
el('path', { d: MAPA.tierra }, clip);
const capaRelieve = el('g', { class: 'm-relieve', 'clip-path': 'url(#clip-tierra)' }, svg);
let relieve = null;
try { relieve = creaRelieve({ svg, capa: capaRelieve, MAPA, fuerza: .7 }); } catch { /* sin relieve */ }
const lagos = el('path', { class: 'm-lago', d: MAPA.lagos }, svg);
const rios = el('path', { class: 'm-rio', d: MAPA.rios }, svg);
const ROTULOS = [['Mar Mediterráneo', 34.25, 32.2, 'mar'], ['Mar Muerto', 35.5, 31.45, 'lago'], ['Mar de Galilea', 35.6, 32.77, 'lago'], ['Jordán', 35.6, 32.3, 'rio'],
  ['Galilea', 35.25, 32.98, 'region'], ['Samaría', 35.15, 32.3, 'region'], ['Judea', 35.0, 31.45, 'region'], ['Jordania', 36.0, 31.95, 'region']];
const rotulos = ROTULOS.map(([n, lon, lat, tipo]) => { const [x, y] = P([lon, lat]); const r = el('text', { class: `m-et ${tipo}`, x, y, 'text-anchor': 'middle' }, svg); r.textContent = nombre(n); r.dataset.tipo = tipo; return r; });

/* un alfiler por lugar, con el número de santuarios */
const gPins = el('g', {}, svg), gNombres = el('g', {}, svg);
for (const g of GRUPOS) {
  const [x, y] = P(g.p);
  g._xy = [x, y];
  const pin = el('g', { class: 'sl-pin', role: 'button', tabindex: 0, 'aria-label': `${g.nombre}: ${t('santuarios', { n: g.santuarios.length })}` }, gPins);
  el('circle', { cx: x, cy: y }, pin);
  const n = el('text', { x, y }, pin); n.textContent = g.santuarios.length;
  pin.addEventListener('click', () => { if (!arrastrado) verLugar(g.id); });
  pin.addEventListener('keydown', (e) => { if (e.key === 'Enter') verLugar(g.id); });
  g._pin = pin;
  const et = el('text', { class: 'm-nombre', 'data-x': x, 'data-y': y }, gNombres); et.textContent = g.nombre; g._nombre = et;
}

/* ================================================================ vista: acercar, alejar, arrastrar (como en «Caminos hacia Dios») */
const CAJA = (() => { const xy = GRUPOS.map((g) => g._xy); return [Math.min(...xy.map((q) => q[0])), Math.min(...xy.map((q) => q[1])), Math.max(...xy.map((q) => q[0])), Math.max(...xy.map((q) => q[1]))]; })();
let vb = { x: CAJA[0], y: CAJA[1], w: 100, h: 100 }, animando = null;
const lado = () => ({ cw: svg.clientWidth || 1, ch: svg.clientHeight || 1 });
const u = () => vb.w / lado().cw;
function maxW() { const { cw, ch } = lado(); return Math.min(ex1 - ex0, (ey1 - ey0) * cw / ch, 900); }
function ajusta(v) {
  const { cw, ch } = lado();
  const cx = v.x + v.w / 2, cy = v.y + (v.h ?? v.w * ch / cw) / 2;
  v.w = Math.min(Math.max(v.w, 14), maxW()); v.h = v.w * ch / cw; v.x = cx - v.w / 2; v.y = cy - v.h / 2;
  v.x = Math.min(Math.max(v.x, ex0), ex1 - v.w); v.y = Math.min(Math.max(v.y, ey0), ey1 - v.h);
  return v;
}
function pon(v) { vb = ajusta({ ...v }); svg.setAttribute('viewBox', `${vb.x} ${vb.y} ${vb.w} ${vb.h}`); redibuja(); }
function vuela(cx, cy, w, ms = 1000) {
  cancelAnimationFrame(animando);
  const a = { ...vb }, b = ajusta({ x: cx - w / 2, y: cy - (w * lado().ch / lado().cw) / 2, w });
  if (quieto) return pon(b);
  const t0 = performance.now(), la = Math.log(a.w), lb = Math.log(b.w);
  const ax = a.x + a.w / 2, ay = a.y + a.h / 2, bx = b.x + b.w / 2, by = b.y + b.h / 2;
  const paso = (t) => {
    const f = Math.min(1, Math.max(0, (t - t0) / ms)), e = f < .5 ? 4 * f * f * f : 1 - Math.pow(-2 * f + 2, 3) / 2;
    const w2 = Math.exp(la + (lb - la) * e), h2 = w2 * lado().ch / lado().cw;
    pon({ x: ax + (bx - ax) * e - w2 / 2, y: ay + (by - ay) * e - h2 / 2, w: w2 });
    if (f < 1) animando = requestAnimationFrame(paso);
  };
  animando = requestAnimationFrame(paso);
}
function huecos() { const m = lado().cw < 600; return { izq: m ? 20 : 40, der: m ? 100 : 130, arr: m ? 24 : 40, aba: m ? 24 : 40 }; }
function encuadra(caja, minimo = 40, ms) {
  const { cw, ch } = lado(), h = huecos();
  const bw = Math.max(caja[2] - caja[0], 1), bh = Math.max(caja[3] - caja[1], 1);
  const w = Math.min(Math.max(bw * cw / Math.max(cw - h.izq - h.der, 80), bh * cw / Math.max(ch - h.arr - h.aba, 80), minimo), maxW());
  const k = w / cw;
  vuela((caja[0] + caja[2]) / 2 + ((h.der - h.izq) / 2) * k, (caja[1] + caja[3]) / 2 + ((h.aba - h.arr) / 2) * k, w, ms);
}
const todo = (ms) => encuadra(CAJA, 40, ms);

const dedos = new Map(); let arrastrado = false, inicio = null;
function zoomEn(px, py, f) {
  const r = svg.getBoundingClientRect(), mx = vb.x + (px - r.left) * u(), my = vb.y + (py - r.top) * u();
  const w = Math.min(Math.max(vb.w * f, 14), maxW()), k = w / vb.w;
  cancelAnimationFrame(animando);
  pon({ x: mx - (mx - vb.x) * k, y: my - (my - vb.y) * k, w });
}
svg.addEventListener('wheel', (e) => { e.preventDefault(); escondeIntro(); zoomEn(e.clientX, e.clientY, Math.exp(e.deltaY * .0015)); }, { passive: false });
svg.addEventListener('pointerdown', (e) => { dedos.set(e.pointerId, { x: e.clientX, y: e.clientY }); arrastrado = false; inicio = { vb: { ...vb }, p: [...dedos.values()].map((q) => ({ ...q })) }; svg.setPointerCapture(e.pointerId); svg.classList.add('es-arrastre'); });
svg.addEventListener('pointermove', (e) => {
  if (!dedos.has(e.pointerId)) return;
  dedos.set(e.pointerId, { x: e.clientX, y: e.clientY });
  const ps = [...dedos.values()];
  if (ps.length === 1 && inicio.p.length === 1) {
    const dx = ps[0].x - inicio.p[0].x, dy = ps[0].y - inicio.p[0].y;
    if (!arrastrado && Math.hypot(dx, dy) < 6) return;
    arrastrado = true; escondeIntro(); cancelAnimationFrame(animando);
    const k = inicio.vb.w / lado().cw;
    pon({ x: inicio.vb.x - dx * k, y: inicio.vb.y - dy * k, w: inicio.vb.w });
  } else if (ps.length === 2) {
    if (inicio.p.length !== 2) inicio = { vb: { ...vb }, p: ps.map((q) => ({ ...q })) };
    arrastrado = true; escondeIntro();
    const d0 = Math.hypot(inicio.p[0].x - inicio.p[1].x, inicio.p[0].y - inicio.p[1].y), d1 = Math.hypot(ps[0].x - ps[1].x, ps[0].y - ps[1].y);
    vb = { ...inicio.vb }; zoomEn((ps[0].x + ps[1].x) / 2, (ps[0].y + ps[1].y) / 2, d0 / Math.max(d1, 1));
  }
});
const suelta = (e) => { dedos.delete(e.pointerId); if (!dedos.size) svg.classList.remove('es-arrastre'); inicio = { vb: { ...vb }, p: [...dedos.values()].map((q) => ({ ...q })) }; };
svg.addEventListener('pointerup', suelta); svg.addEventListener('pointercancel', suelta);
$('#mas').addEventListener('click', () => { escondeIntro(); vuela(vb.x + vb.w / 2, vb.y + vb.h / 2, vb.w / 1.7, 500); });
$('#menos').addEventListener('click', () => { escondeIntro(); vuela(vb.x + vb.w / 2, vb.y + vb.h / 2, vb.w * 1.7, 500); });
$('#ver-todo').addEventListener('click', () => { escondeIntro(); regionVista = null; lugarVisto = null; actual = null; pintaLista(); marca(); todo(); colocaPanel(panel); });
addEventListener('resize', () => pon(vb));

/* tamaños constantes en pantalla y nombres sin montarse */
function redibuja() {
  const k = u();
  relieve?.actualiza(vb, lado().cw);
  tierra.setAttribute('stroke-width', .8 * k); lagos.setAttribute('stroke-width', .6 * k); rios.setAttribute('stroke-width', 1.3 * k);
  ret.setAttribute('stroke-width', .7 * k);
  rotulos.forEach((t) => {
    const tipo = t.dataset.tipo; t.setAttribute('font-size', { region: 11, mar: 13, lago: 10.5, rio: 10.5 }[tipo] * k);
    t.style.display = tipo === 'region' ? (vb.w < 160 ? '' : 'none') : '';
  });
  for (const g of GRUPOS) {
    const c = g._pin.querySelector('circle'), n = g._pin.querySelector('text');
    const r = (g.santuarios.length > 1 ? 11 : 8) * (g._activo ? 1.25 : 1);
    c.setAttribute('r', r * k); c.setAttribute('stroke-width', 2 * k); n.setAttribute('font-size', 10.5 * k); n.setAttribute('dy', 3.8 * k);
  }
  colocaNombres();
}
function colocaNombres() {
  const k = u(), puestos = [];
  const pinDe = (g) => { const r = (g.santuarios.length > 1 ? 11 : 8) * k; return [g._xy[0] - r, g._xy[1] - r, g._xy[0] + r, g._xy[1] + r, g]; };
  const pins = GRUPOS.map(pinDe);
  const lista = [...GRUPOS].sort((a, b) => (b._activo ? 9 : b.santuarios.length) - (a._activo ? 9 : a.santuarios.length));
  for (const g of lista) {
    const t = g._nombre, [x, y] = g._xy, dx = 15 * k;
    t.setAttribute('font-size', 12.5 * k); t.setAttribute('stroke-width', 3.5 * k); t.classList.toggle('es-actual', !!g._activo);
    const ancho = t.textContent.length * 8 * k, alto = 16 * k; let caja = null;
    for (const s of [1, -1]) {
      const x0 = s > 0 ? x + dx : x - dx - ancho, cj = [x0, y - alto / 2, x0 + ancho, y + alto / 2];
      const dentro = cj[0] >= vb.x && cj[2] <= vb.x + vb.w;
      const choca = (p) => !(cj[2] < p[0] || p[2] < cj[0] || cj[3] < p[1] || p[3] < cj[1]);
      if (dentro && !puestos.some(choca) && !pins.some((p) => p[4] !== g && choca(p))) { caja = cj; t.setAttribute('text-anchor', s > 0 ? 'start' : 'end'); t.setAttribute('x', s > 0 ? x + dx : x - dx); break; }
    }
    t.setAttribute('y', y + 4.2 * k); t.style.display = caja ? '' : 'none';
    if (caja) puestos.push(caja);
  }
}

/* ================================================================ estado y panel */
let regionVista = null, lugarVisto = null, actual = null;
function escondeIntro() { intro.classList.add('es-fuera'); }
function marca() {
  const activo = actual ? grupoDe[actual.id].id : lugarVisto;
  const visibles = regionVista ? REGIONES.find((r) => r.id === regionVista).grupos : null;
  for (const g of GRUPOS) {
    g._activo = g.id === activo;
    g._pin.classList.toggle('es-activo', g._activo);
    g._pin.classList.toggle('es-apagado', !!visibles && !visibles.includes(g.id));
  }
  redibuja();
}
const cajaDe = (ids) => { const xy = GRUPOS.filter((g) => ids.includes(g.id)).map((g) => g._xy); return [Math.min(...xy.map((q) => q[0])), Math.min(...xy.map((q) => q[1])), Math.max(...xy.map((q) => q[0])), Math.max(...xy.map((q) => q[1]))]; };

function tarjeta(s) {
  return `<li><button class="sl-tarjeta" type="button" data-s="${s.id}"><img src="${s.poster}" alt="" loading="lazy" decoding="async" width="160" height="90">
    <span><b>${esc(s.nombre)}</b><small>${esc(s.lugar)}</small></span></button></li>`;
}
function pintaLista() {
  const grupos = GRUPOS.filter((g) => (!regionVista || REGIONES.find((r) => r.id === regionVista).grupos.includes(g.id)) && (!lugarVisto || g.id === lugarVisto));
  panel.innerHTML = `${bloqueOrigen()}<p class="p-antes">${t('santuarios', { n: numero(SANTUARIOS.length) })}</p><h2 class="p-titulo">${t('panelTitulo')}</h2>
    <p class="p-intro">${t('panelIntro')}</p>
    <div class="p-grupos" role="group" aria-label="${t('regionAria')}">
      <button type="button" data-r="" aria-pressed="${!regionVista && !lugarVisto}">${t('todos')}</button>
      ${REGIONES.map((r) => `<button type="button" data-r="${r.id}" aria-pressed="${regionVista === r.id}">${esc(r.nombre)}</button>`).join('')}
    </div>
    ${lugarVisto ? `<button class="p-volver" type="button" id="quita-lugar">${t('todosLugares')}</button>` : ''}
    ${grupos.map((g) => `<section class="p-grupo"><h3>${esc(g.nombre)}<small>${g.santuarios.length === 1 ? t('unSantuario') : t('santuarios', { n: numero(g.santuarios.length).toLowerCase() })}</small></h3>
      <ul class="sl-lista">${g.santuarios.map((id) => tarjeta(SANTUARIOS.find((s) => s.id === id))).join('')}</ul></section>`).join('')}
    <p class="sl-aviso">${t('aviso')}</p>`;
  panel.querySelectorAll('[data-s]').forEach((b) => b.addEventListener('click', () => abre(b.dataset.s)));
  panel.querySelectorAll('[data-r]').forEach((b) => b.addEventListener('click', () => verRegion(b.dataset.r || null)));
  $('#quita-lugar')?.addEventListener('click', () => verRegion(null));
}
function verRegion(id) {
  regionVista = id; lugarVisto = null; actual = null; escondeIntro();
  pintaLista(); marca();
  if (id) encuadra(cajaDe(REGIONES.find((r) => r.id === id).grupos), 40); else todo();
  history.replaceState(null, '', location.pathname + location.search);
}
function verLugar(id) {
  const g = GRUPOS.find((x) => x.id === id);
  if (g.santuarios.length === 1) return abre(g.santuarios[0]);
  regionVista = null; lugarVisto = id; actual = null; escondeIntro();
  pintaLista(); marca(); vuela(g._xy[0] + 10 * u(), g._xy[1], 30);
  colocaPanel(panel);
}

/* la ficha de un santuario */
function bloqueSiglo(s) {
  const c = SIGLO[s.id]; if (!c) return '';
  return `<section class="sl-siglo"><h4>${t('siglo')}</h4>
    <div class="sl-comp" style="--corte:50%">
      <img src="media/siglo-${s.id}-hoy.webp" alt="${esc(t('hoyAlt', { s: s.nombre }))}" loading="lazy">
      <div class="sl-antes"><img src="media/siglo-${s.id}-antes.webp" alt="${esc(t('revistaAlt', { p: c.pie, f: c.fecha }))}" loading="lazy"></div>
      <span class="sl-et e1" aria-hidden="true">${esc(c.fecha.replace(/.* /, ''))}</span><span class="sl-et e2" aria-hidden="true">${t('hoy')}</span>
      <input type="range" min="0" max="100" value="50" aria-label="${t('deslizar')}">
    </div>
    <blockquote>«${esc(c.cita)}»<cite>${esc(c.num)} · ${esc(c.fecha)}${c.citaNota ? ` · ${esc(c.citaNota)}` : ''}</cite></blockquote>
    <p>${esc(c.hoy)}</p>
    <small>${t('fotoHoy')} <a href="${c.credUrl}" target="_blank" rel="noopener">${esc(c.cred)}</a></small></section>`;
}
function bloqueRevista(s) {
  const r = s.revista; if (!r) return '';
  return `<section class="sl-revista"><h4>${t('enRevista', { n: r.total })}</h4>
    <div class="sl-portadas">${r.numeros.map((m) => `<a href="${REVISTA}${m.s}/" target="_blank" rel="noopener" title="${esc(t('revistaN', { n: m.l }))}${m.fecha ? ' · ' + esc(fecha(m.fecha)) : ''}">
      <img src="../${m.i}" alt="${esc(t('portadaN', { n: m.l }))}" loading="lazy" decoding="async"><span>nº ${esc(m.l)}</span></a>`).join('')}</div>
    <small>${t('revistaNota')}</small></section>`;
}
function pintaFicha() {
  const s = actual, g = grupoDe[s.id], i = ORDEN.indexOf(s);
  const wa = `https://wa.me/?text=${encodeURIComponent(`${s.nombre} · ${s.lugar}\n${t('whatsapp')}: ${location.href.split('#')[0]}#${s.id}`)}`;
  panel.innerHTML = `${bloqueOrigen()}<button class="p-volver" type="button" id="volver">${t('volver')}</button>
    <article class="p-ficha sl-ficha">
      <p class="p-ficha__num">${esc(g.nombre)} · ${t('deN', { i: g.santuarios.indexOf(s.id) + 1, n: g.santuarios.length })}</p>
      <h2 class="p-ficha__lugar">${esc(s.nombre)}</h2>
      <figure class="sl-video"><video src="${s.video}" poster="${s.poster}" playsinline muted loop preload="metadata" ${quieto ? 'controls' : 'autoplay controls'}></video>
        <figcaption>${t(s.videoTipo === 'recorrido' ? 'videoMaqueta' : 'videoIA')}</figcaption></figure>
      ${s.historia ? `<a class="sl-historia" href="${s.historia}${location.search}"><small>${t('historiaT')}</small><span>${t('historiaX')}</span><b>${t('historiaB')}</b></a>` : ''}
      <h4>${t('lugar')}</h4><p class="p-texto">${esc(s.intro)}</p>
      ${s.recuerda ? `<h4>${t('recuerda')}</h4><p class="p-texto">${esc(s.recuerda)}</p>` : ''}
      ${s.fijate ? `<h4>${t('fijate')}</h4><p class="p-texto">${esc(s.fijate)}</p>` : ''}
      ${bloqueSiglo(s)}
      ${s.rezo ? `<section class="p-ayuda"><small>${t('rezar')}</small><h4>${esc(s.rezo.titulo)}</h4>${s.rezo.textos.map((t) => `<p>${esc(t)}</p>`).join('')}</section>` : ''}
      ${bloqueRevista(s)}
      <div class="p-acciones">
        ${s.custodia ? `<a href="${s.custodia}" target="_blank" rel="noopener">${t('custodia')}</a>` : ''}
        <a href="${wa}" target="_blank" rel="noopener">${t('compartir')}</a>
      </div>
      ${bloqueOrigen()}
      <div class="p-nav">
        <button type="button" id="ant" ${i === 0 ? 'disabled' : ''}>${t('anterior')}</button>
        <button type="button" class="siguiente" id="sig" ${i === ORDEN.length - 1 ? 'disabled' : ''}>${t('siguiente')}</button>
      </div>
    </article>`;
  $('#volver').addEventListener('click', () => { actual = null; pintaLista(); marca(); if (lugarVisto) verLugar(lugarVisto); else if (regionVista) verRegion(regionVista); else { todo(); colocaPanel(panel); } history.replaceState(null, '', location.pathname + location.search); });
  $('#ant').addEventListener('click', () => abre(ORDEN[i - 1].id));
  $('#sig').addEventListener('click', () => abre(ORDEN[i + 1].id));
  const comp = panel.querySelector('.sl-comp');
  comp?.querySelector('input').addEventListener('input', (e) => comp.style.setProperty('--corte', e.target.value + '%'));
  panel.querySelectorAll('.sl-portadas img').forEach((im) => im.addEventListener('error', () => im.closest('a').classList.add('sin-portada')));
}
function abre(id) {
  const s = SANTUARIOS.find((x) => x.id === id); if (!s) return;
  escondeIntro(); actual = s;
  pintaFicha(); marca();
  const g = grupoDe[id], [x, y] = g._xy;
  vuela(x + 12 * u() * (vb.w > 60 ? 0 : 1), y, g.santuarios.length > 1 ? 26 : 34);
  history.replaceState(null, '', `#${id}`);
  colocaPanel(panel.querySelector('.sl-origen') || panel.querySelector('.p-ficha'));
}
/* en el móvil el mapa se queda arriba: lo que hay que leer empieza justo debajo */
function colocaPanel(objetivo) {
  if (!movil()) { panel.scrollTo({ top: 0, behavior: quieto ? 'auto' : 'smooth' }); return; }
  const tapa = $('.cm-mapa').getBoundingClientRect().bottom;
  scrollTo({ top: Math.max(0, scrollY + objetivo.getBoundingClientRect().top - tapa - 10), behavior: quieto ? 'auto' : 'smooth' });
}
$('#empezar').addEventListener('click', () => { escondeIntro(); panel.focus(); colocaPanel(panel); });
addEventListener('keydown', (e) => {
  if (!actual || /input|textarea/i.test(document.activeElement?.tagName || '')) return;
  const i = ORDEN.indexOf(actual);
  if (e.key === 'ArrowRight' && i < ORDEN.length - 1) abre(ORDEN[i + 1].id);
  if (e.key === 'ArrowLeft' && i > 0) abre(ORDEN[i - 1].id);
});

/* ================================================================ arranque */
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
pon({ x: CAJA[0], y: CAJA[1], w: 120 });
todo(1);
pintaLista(); marca();
const inicial = decodeURIComponent(location.hash.slice(1));
if (SANTUARIOS.some((s) => s.id === inicial)) setTimeout(() => abre(inicial), 50);
document.body.classList.add('cm-listo');
