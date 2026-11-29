// CAMINOS HACIA DIOS · el mapa, los caminos y las fichas de cada parada.
import { CAMINOS, GRUPOS, LUGARES, MONTES } from './datos.js';
import { MAPA } from './mapa.js';
import { creaRelieve } from './relieve.js';
import { L, t, numero, aplica, biblia, PORTADA, cambiaIdioma } from './idioma.js';
import { santuariosDe } from './santos-lugares.js';

await aplica(CAMINOS, GRUPOS, LUGARES);   // en inglés, italiano o portugués se ponen sus textos
/* los textos fijos de la página, en el idioma elegido */
document.title = `${t('titulo')} · Revista Tierra Santa`;
document.querySelector('meta[name="description"]')?.setAttribute('content', t('desc'));
document.querySelectorAll('[data-t]').forEach((e) => { e.innerHTML = t(e.dataset.t, { n: numero(CAMINOS.length) }); });
document.querySelectorAll('[data-t-aria]').forEach((e) => e.setAttribute('aria-label', t(e.dataset.tAria)));
document.querySelector('.cm-marca')?.setAttribute('href', PORTADA);
document.querySelectorAll('.cm-idiomas [data-l]').forEach((a) => {
  if (a.dataset.l === L) a.setAttribute('aria-current', 'true');
  a.addEventListener('click', (e) => { e.preventDefault(); if (a.dataset.l !== L) cambiaIdioma(a.dataset.l); });
});

const NS = 'http://www.w3.org/2000/svg';
const $ = (s) => document.querySelector(s);
const svg = $('#mapa'), panel = $('#panel'), intro = $('#intro'), tiempo = $('#tiempo');
const W = MAPA.w, H = MAPA.h;
const YW = (lat) => (1 - Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) / Math.PI) / 2;   // Mercator web
const P = ([lon, lat]) => [((lon + 180) / 360 - MAPA.x0) * MAPA.s, (YW(lat) - MAPA.y0) * MAPA.s];
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function el(tag, at = {}, padre) {
  const e = document.createElementNS(NS, tag);
  for (const k in at) e.setAttribute(k, at[k]);
  if (padre) padre.append(e);
  return e;
}

/* ================================================================ el mapa de fondo */
const [ex0, ey0, ex1, ey1] = MAPA.extremos;
el('rect', { class: 'm-mar', x: ex0 - 2000, y: ey0 - 2000, width: ex1 - ex0 + 4000, height: ey1 - ey0 + 4000 }, svg);
MAPA.fondos.forEach((d, i) => el('path', { class: `m-fondo f${i + 1}`, d }, svg));
const ret = el('g', { class: 'm-reticula' }, svg);
for (let lon = -12; lon <= 56; lon += 2) { const [x] = P([lon, 0]); el('path', { d: `M${x} ${ey0}V${ey1}` }, ret); }
for (let lat = 14; lat <= 52; lat += 2) { const [, y] = P([30, lat]); el('path', { d: `M${ex0} ${y}H${ex1}` }, ret); }
const tierra = el('path', { class: 'm-tierra', d: MAPA.tierra }, svg);
const defs = el('defs', {}, svg), clip = el('clipPath', { id: 'clip-tierra' }, defs);
el('path', { d: MAPA.tierra }, clip);
const capaRelieve = el('g', { class: 'm-relieve', 'clip-path': 'url(#clip-tierra)' }, svg);
let relieve = null;
try { relieve = creaRelieve({ svg, capa: capaRelieve, MAPA }); } catch { /* sin relieve */ }
const lagos = el('path', { class: 'm-lago', d: MAPA.lagos }, svg);
const rios = el('path', { class: 'm-rio', d: MAPA.rios }, svg);
const montes = MONTES.map((p) => { const [x, y] = P(p); const g = el('g', { class: 'm-monte', 'data-x': x, 'data-y': y }, svg); el('path', { d: 'M0 -7L6 3H-6Z' }, g); return g; });
const etiquetas = LUGARES.map(([n, lon, lat, tipo]) => { const [x, y] = P([lon, lat]); const t = el('text', { class: `m-et ${tipo}`, x, y, 'text-anchor': 'middle' }, svg); t.textContent = n; t.dataset.tipo = tipo; return t; });
const gRutas = el('g', {}, svg), gAvance = el('g', {}, svg), gParadas = el('g', {}, svg), gNombres = el('g', {}, svg);
const halo = el('circle', { class: 'm-halo', r: 1, cx: -1e5, cy: -1e5 }, svg);
const viajero = el('circle', { class: 'm-viajero', r: 1, cx: -1e5, cy: -1e5 }, svg);

/* cada camino: su trazo completo (tenue) y la distancia recorrida en cada parada */
for (const c of CAMINOS) {
  const pts = [], hasta = [];
  c.paradas.forEach((p) => { (p.paso || []).forEach((q) => pts.push(P(q))); pts.push(P(p.p)); });
  let total = 0; const acum = [0];
  for (let i = 1; i < pts.length; i++) { total += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); acum.push(total); }
  let k = 0; c.paradas.forEach((p) => { k += (p.paso || []).length; hasta.push(acum[k]); k++; });
  c._d = 'M' + pts.map((q) => q.join(' ')).join('L');
  c._total = total; c._hasta = hasta; c._pts = pts;
  c._ruta = el('path', { class: 'm-ruta tenue', d: c._d, stroke: c.color }, gRutas);
  const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]);
  c._caja = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
}

/* los caminos agrupados (patriarcas, Israel, profetas, Jesús y María, apóstoles) y por orden en el tiempo dentro de cada grupo */
const ORDENADOS = GRUPOS.flatMap((g) => CAMINOS.filter((c) => c.grupo === g.id).sort((a, b) => a.orden - b.orden));
let grupoVisto = null;   // en la vista general se puede mirar un solo grupo
const cajaDe = (lista) => [Math.min(...lista.map((c) => c._caja[0])), Math.min(...lista.map((c) => c._caja[1])), Math.max(...lista.map((c) => c._caja[2])), Math.max(...lista.map((c) => c._caja[3]))];

/* ================================================================ vista: acercar, alejar, arrastrar */
let vb = { x: 0, y: 0, w: W, h: H }, animando = null;
const lado = () => ({ cw: svg.clientWidth || 1, ch: svg.clientHeight || 1 });
const u = () => vb.w / lado().cw;                     // unidades del mapa por píxel de pantalla
/* el mapa llega de Hispania a Mesopotamia; la vista «todo» es la zona principal (Egipto–Mesopotamia), pero se puede alejar hasta los bordes */
const anchoPrincipal = () => { const { cw, ch } = lado(); return Math.max(W * 1.04, H * 1.04 * cw / ch); };
function maxW() { const { cw, ch } = lado(); return Math.min(ex1 - ex0, (ey1 - ey0) * cw / ch); }
function ajusta(v) {
  const { cw, ch } = lado();
  const cx = v.x + v.w / 2, cy = v.y + (v.h ?? v.w * ch / cw) / 2;   // si hay que limitar el tamaño, se conserva el centro
  v.w = Math.min(Math.max(v.w, 22), maxW()); v.h = v.w * ch / cw; v.x = cx - v.w / 2; v.y = cy - v.h / 2;
  v.x = Math.min(Math.max(v.x, ex0), ex1 - v.w); v.y = Math.min(Math.max(v.y, ey0), ey1 - v.h);   // nunca se ve el borde del mapa
  return v;
}
function pon(v) { vb = ajusta({ ...v }); svg.setAttribute('viewBox', `${vb.x} ${vb.y} ${vb.w} ${vb.h}`); redibuja(); }
function vuela(cx, cy, w, ms = 1100) {
  cancelAnimationFrame(animando);
  const a = { ...vb }, b = ajusta({ x: cx - w / 2, y: cy - (w * lado().ch / lado().cw) / 2, w });
  if (quieto) return pon(b);
  const t0 = performance.now(), la = Math.log(a.w), lb = Math.log(b.w);
  const ax = a.x + a.w / 2, ay = a.y + a.h / 2, bx = b.x + b.w / 2, by = b.y + b.h / 2;
  const paso = (t) => {
    const f = Math.min(1, (t - t0) / ms), e = f < .5 ? 4 * f * f * f : 1 - Math.pow(-2 * f + 2, 3) / 2;
    const w2 = Math.exp(la + (lb - la) * e), h2 = w2 * lado().ch / lado().cw;
    pon({ x: ax + (bx - ax) * e - w2 / 2, y: ay + (by - ay) * e - h2 / 2, w: w2 });
    if (f < 1) animando = requestAnimationFrame(paso);
  };
  animando = requestAnimationFrame(paso);
}
/* lo que queda libre del mapa en píxeles: abajo tapa la barra de caminos; a la derecha van los nombres */
function huecos() {
  const { cw } = lado(), movil = cw < 600;
  return { izq: movil ? 22 : 40, der: movil ? 112 : 150, arr: movil ? 26 : 40, aba: (tiempo.offsetHeight || 50) + (movil ? 30 : 40) };
}
function anchoPara(caja, minimo = 70) {
  const { cw, ch } = lado(), h = huecos();
  const bw = Math.max(caja[2] - caja[0], 1), bh = Math.max(caja[3] - caja[1], 1);
  return Math.max(bw * cw / Math.max(cw - h.izq - h.der, 80), bh * cw / Math.max(ch - h.arr - h.aba, 80), minimo);
}
function encuadra(caja, minimo = 70, ms) {
  const { cw } = lado(), h = huecos();
  const w = Math.min(anchoPara(caja, minimo), maxW());
  const k = w / cw;   // unidades por píxel al final del vuelo
  vuela((caja[0] + caja[2]) / 2 + ((h.der - h.izq) / 2) * k, (caja[1] + caja[3]) / 2 + ((h.aba - h.arr) / 2) * k, w, ms);
}
const todo = () => vuela(W / 2, H / 2, anchoPrincipal());

/* rueda, arrastre y pellizco */
const dedos = new Map(); let arrastrado = false, inicio = null;
function zoomEn(px, py, f) {
  const r = svg.getBoundingClientRect(), mx = vb.x + (px - r.left) * u(), my = vb.y + (py - r.top) * u();
  const w = Math.min(Math.max(vb.w * f, 22), maxW()), k = w / vb.w;
  cancelAnimationFrame(animando);
  pon({ x: mx - (mx - vb.x) * k, y: my - (my - vb.y) * k, w });
}
svg.addEventListener('wheel', (e) => { e.preventDefault(); escondeIntro(); zoomEn(e.clientX, e.clientY, Math.exp(e.deltaY * .0015)); }, { passive: false });
svg.addEventListener('pointerdown', (e) => {
  dedos.set(e.pointerId, { x: e.clientX, y: e.clientY }); arrastrado = false;
  inicio = { vb: { ...vb }, p: [...dedos.values()].map((q) => ({ ...q })) };
  svg.setPointerCapture(e.pointerId); svg.classList.add('es-arrastre');
});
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
$('#ver-todo').addEventListener('click', () => { escondeIntro(); const cj = CAMINOS.map((c) => c._caja), x0 = Math.min(...cj.map((b) => b[0])), x1 = Math.max(...cj.map((b) => b[2])), y0 = Math.min(...cj.map((b) => b[1])), y1 = Math.max(...cj.map((b) => b[3]));
  vuela((x0 + x1) / 2, (y0 + y1) / 2 + 30, Math.max((x1 - x0) * 1.06, (y1 - y0) * 1.3 * lado().cw / lado().ch)); });   // todos los caminos, de Compostela a Mesopotamia
addEventListener('resize', () => pon(vb));

/* ================================================================ estado: qué camino y qué parada */
let actual = null, parada = 0, recorrido = 0;   // recorrido: distancia ya dibujada del camino actual
let avance = null;

/* grosores y tamaños de letra constantes en pantalla, sea cual sea el acercamiento */
function redibuja() {
  const k = u();
  relieve?.actualiza(vb, lado().cw);
  tierra.setAttribute('stroke-width', .8 * k); lagos.setAttribute('stroke-width', .6 * k); rios.setAttribute('stroke-width', 1.3 * k);
  ret.setAttribute('stroke-width', .7 * k);
  montes.forEach((g) => g.setAttribute('transform', `translate(${g.dataset.x} ${g.dataset.y}) scale(${k})`));
  etiquetas.forEach((t) => {
    const tipo = t.dataset.tipo, tam = { region: 12, mar: 13, lago: 10.5, rio: 11 }[tipo];
    t.setAttribute('font-size', tam * k);
    const ver = tipo === 'region' ? vb.w > 260 : tipo === 'mar' ? vb.w > 120 : vb.w < 520;
    t.style.display = ver ? '' : 'none';
  });
  for (const c of CAMINOS) c._ruta.setAttribute('stroke-width', (actual === c ? 3.4 : 3.2) * k);
  if (avance) avance.setAttribute('stroke-width', 6 * k);
  viajero.setAttribute('r', 6 * k); viajero.setAttribute('stroke-width', 2 * k);
  halo.setAttribute('r', 13 * k); halo.setAttribute('stroke-width', 2 * k);
  gParadas.querySelectorAll('.m-parada').forEach((g) => {
    const c = g.querySelector('circle'), t = g.querySelector('text');
    c.setAttribute('r', (actual ? 10 : 5) * k); c.setAttribute('stroke-width', 1.6 * k);
    if (t) t.setAttribute('font-size', 10 * k);
  });
  colocaNombres();
}

/* nombres de las paradas: el de la actual siempre; los demás si caben sin montarse */
function colocaNombres() {
  const k = u(), puestos = [];
  const lista = [...gNombres.children].sort((a, b) => (b.dataset.prio || 0) - (a.dataset.prio || 0));
  for (const t of lista) {
    const x = +t.dataset.x, y = +t.dataset.y, dx = (actual ? 14 : 8) * k;
    t.setAttribute('font-size', 12.5 * k); t.setAttribute('stroke-width', 3.5 * k);
    const ancho = t.textContent.length * 8 * k, alto = 16 * k;
    let caja = null;
    const dentro = (cj) => cj[0] >= vb.x + 4 * k && cj[2] <= vb.x + vb.w - 4 * k;   // que no quede cortado por el borde
    for (const lado of [1, -1]) {   // primero a la derecha; si choca o se sale, a la izquierda
      const x0 = lado > 0 ? x + dx : x - dx - ancho, cj = [x0, y - alto / 2, x0 + ancho, y + alto / 2];
      if (dentro(cj) && !puestos.some((p) => !(cj[2] < p[0] || p[2] < cj[0] || cj[3] < p[1] || p[3] < cj[1]))) { caja = cj; t.setAttribute('text-anchor', lado > 0 ? 'start' : 'end'); t.setAttribute('x', lado > 0 ? x + dx : x - dx); break; }
    }
    if (!caja && t.classList.contains('es-actual')) {   // el nombre de la parada actual se ve siempre: hacia el lado con más sitio
      const der = x < vb.x + vb.w / 2;
      const x0 = Math.max(vb.x + 4 * k, Math.min(der ? x + dx : x - dx - ancho, vb.x + vb.w - 4 * k - ancho));   // y si no cabe a ningún lado, se mete dentro
      t.setAttribute('text-anchor', 'start'); t.setAttribute('x', x0);
      caja = [x0, y - alto / 2, x0 + ancho, y + alto / 2];
    }
    t.setAttribute('y', y + 4.2 * k);
    t.style.display = caja ? '' : 'none';
    if (caja) puestos.push(caja);
  }
}

function pintaParadas() {
  gParadas.replaceChildren(); gNombres.replaceChildren(); gAvance.replaceChildren(); avance = null;
  if (!actual) {   // vista general: un punto pequeño por parada y el nombre de cada camino
    for (const c of CAMINOS) {
      if (grupoVisto && c.grupo !== grupoVisto) continue;
      c.paradas.forEach((p, i) => {
        const [x, y] = P(p.p), g = el('g', { class: 'm-parada' }, gParadas);
        el('circle', { cx: x, cy: y, fill: c.color }, g);
        g.addEventListener('click', () => { if (!arrastrado) abre(c, i); });
      });
      const medio = c.paradas[Math.floor(c.paradas.length / 2)], [x, y] = P(medio.p);
      const t = el('text', { class: 'm-nombre', 'data-x': x, 'data-y': y, 'data-prio': 1, style: `fill:${c.color}` }, gNombres); t.textContent = c.nombre;
    }
    return;
  }
  const c = actual;
  avance = el('path', { class: 'm-avance', d: c._d, stroke: c.color, 'stroke-dasharray': `${c._total} ${c._total}`, 'stroke-dashoffset': c._total - recorrido }, gAvance);
  c.paradas.forEach((p, i) => {
    const [x, y] = P(p.p), g = el('g', { class: 'm-parada', role: 'button', tabindex: -1, 'aria-label': `${i + 1}. ${p.lugar}` }, gParadas);
    el('circle', { cx: x, cy: y, fill: i <= parada ? c.color : '#fff', stroke: i <= parada ? '#fff' : c.color }, g);
    const t = el('text', { x, y, style: i <= parada ? '' : `fill:${c.color}` }, g); t.textContent = i + 1;
    g.addEventListener('click', () => { if (!arrastrado) ir(i); });
    const n = el('text', { class: 'm-nombre' + (i === parada ? ' es-actual' : ''), 'data-x': x, 'data-y': y, 'data-prio': i === parada ? 9 : (Math.abs(i - parada) === 1 ? 5 : 1) }, gNombres);
    n.textContent = p.lugar;
  });
}

/* el trazo avanza hasta la parada elegida y un punto rojo hace el camino */
let anVia = null;
function avanza(hasta) {
  cancelAnimationFrame(anVia);
  const c = actual, desde = recorrido, t0 = performance.now(), ms = quieto ? 1 : Math.min(2200, 500 + Math.abs(hasta - desde) * 4);
  const paso = (t) => {
    const f = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - f, 3), L = desde + (hasta - desde) * e;
    recorrido = L;
    if (avance) avance.setAttribute('stroke-dashoffset', c._total - L);
    const q = c._ruta.getPointAtLength(Math.max(0, Math.min(L, c._total)));
    viajero.setAttribute('cx', q.x); viajero.setAttribute('cy', q.y);
    if (f < 1) anVia = requestAnimationFrame(paso);
    else { halo.setAttribute('cx', q.x); halo.setAttribute('cy', q.y); }
  };
  halo.setAttribute('cx', -1e5);
  anVia = requestAnimationFrame(paso);
}

/* ================================================================ panel */
/* fotos de Wikimedia Commons (licencias libres): miniatura en la ficha y grande al pulsar */
const foto = (f, ancho) => `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(f[0])}?width=${ancho}`;
const fichaFoto = (f) => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(f[0].replace(/ /g, '_'))}`;
const licencia = (l) => l.replace(/^Public domain$/i, t('dominio'));
function creditoFoto(f) { return `${t('foto')}: ${esc(f[1])} · ${esc(licencia(f[2]))} · <a href="${fichaFoto(f)}" target="_blank" rel="noopener">Wikimedia Commons</a>`; }
const visor = document.createElement('div');
visor.className = 'cm-visor'; visor.hidden = true; visor.setAttribute('role', 'dialog'); visor.setAttribute('aria-modal', 'true');
visor.innerHTML = '<button type="button" class="cm-visor__cerrar" aria-label="' + t('cerrar') + '">×</button><img alt=""><p class="cm-visor__pie"></p>';
document.body.append(visor);
let volverA = null;
function abreVisor(p) {
  const img = visor.querySelector('img');
  img.src = foto(p.foto, 1920); img.alt = p.lugar;
  visor.querySelector('.cm-visor__pie').innerHTML = `<b>${esc(p.lugar)}</b> ${creditoFoto(p.foto)}`;
  volverA = document.activeElement; visor.hidden = false; document.body.classList.add('con-visor');
  visor.querySelector('.cm-visor__cerrar').focus();
}
function cierraVisor() { visor.hidden = true; document.body.classList.remove('con-visor'); visor.querySelector('img').removeAttribute('src'); volverA?.focus?.(); }
visor.addEventListener('click', (e) => { if (!e.target.closest('a')) cierraVisor(); });
const enlace = (c, i) => `${location.href.split('#')[0]}#${c.id}/${i + 1}`;

function pintaLista() {
  const cuantos = numero(CAMINOS.length);
  const tarjeta = (c) => `<li><button class="p-camino" type="button" data-c="${c.id}" style="--c:${c.color}">
      <i></i><b>${esc(c.nombre)}</b><small>${esc(c.epoca)}<br>${c.paradas.length} ${t('paradas')}</small><span>${esc(c.subtitulo)}</span></button></li>`;
  const grupos = GRUPOS.filter((g) => !grupoVisto || g.id === grupoVisto);
  panel.innerHTML = `<p class="p-antes">${t('caminos', { n: cuantos })}</p><h2 class="p-titulo">${t('elige')}</h2>
    <p class="p-intro">${t('panelIntro')}</p>
    <div class="p-grupos" role="group" aria-label="${t('grupoAria')}">
      <button type="button" data-g="" aria-pressed="${!grupoVisto}">${t('todos')}</button>
      ${GRUPOS.map((g) => `<button type="button" data-g="${g.id}" aria-pressed="${grupoVisto === g.id}">${esc(g.corto)}</button>`).join('')}
    </div>
    ${grupos.map((g) => `<section class="p-grupo"><h3>${esc(g.nombre)}<small>${esc(g.frase)}</small></h3>
      <ul class="p-lista">${ORDENADOS.filter((c) => c.grupo === g.id).map(tarjeta).join('')}</ul></section>`).join('')}`;
  panel.querySelectorAll('[data-c]').forEach((b) => b.addEventListener('click', () => abre(CAMINOS.find((c) => c.id === b.dataset.c), 0)));
  panel.querySelectorAll('[data-g]').forEach((b) => b.addEventListener('click', () => verGrupo(b.dataset.g || null)));
}
/* mirar un solo grupo: en el mapa se apagan los demás caminos y se encuadran los suyos */
function verGrupo(id) {
  grupoVisto = id; escondeIntro();
  pintaLista(); marcaRutas(); pintaParadas(); redibuja();
  if (id) encuadra(cajaDe(CAMINOS.filter((c) => c.grupo === id)), 80); else todo();
  const primero = ORDENADOS.find((c) => !id || c.grupo === id);   // la barra de abajo salta al grupo
  const bt = tiempo.querySelector(`[data-c="${primero.id}"]`);
  if (bt) tiempo.scrollTo({ left: Math.max(0, bt.offsetLeft - 150), behavior: quieto ? 'auto' : 'smooth' });
}

function pintaFicha() {
  const c = actual, p = c.paradas[parada], ult = parada === c.paradas.length - 1;
  const wa = `https://wa.me/?text=${encodeURIComponent(`${p.lugar} · ${c.nombre}\n${p.cita[1]} (${p.cita[0]})\n\n${t('titulo')}: ${enlace(c, parada)}`)}`;
  panel.style.setProperty('--color', c.color);
  panel.innerHTML = `<button class="p-volver" type="button" id="volver">${t('volver')}</button>
    <div class="p-cab"><h2 class="p-titulo">${esc(c.nombre)}</h2><p>${esc(c.subtitulo)} · ${esc(c.epoca)}</p></div>
    <p class="p-resumen">${esc(c.resumen)}</p>
    <ol class="p-puntos" aria-label="${t('puntos')}">${c.paradas.map((q, i) => `<li><button type="button" data-i="${i}" title="${esc(q.lugar)}" aria-label="${i + 1}. ${esc(q.lugar)}"
      ${i === parada ? 'aria-current="step"' : ''} class="${i < parada ? 'es-hecha' : ''}">${i + 1}</button></li>`).join('')}</ol>
    <article class="p-ficha">
      <p class="p-ficha__num">${t('parada', { i: parada + 1, n: c.paradas.length })}</p>
      <h3 class="p-ficha__lugar">${esc(p.lugar)}</h3>
      ${p.foto ? `<figure class="p-foto"><button type="button" id="ver-foto" aria-label="${esc(t('ampliar', { l: p.lugar }))}">
        <img src="${foto(p.foto, 960)}" alt="${esc(p.lugar)}" loading="lazy" decoding="async"><span aria-hidden="true">⤢</span></button>
        <figcaption>${creditoFoto(p.foto)}</figcaption></figure>` : ''}
      <blockquote class="p-cita">${esc(p.cita[1])}<cite>${esc(p.cita[0])}</cite></blockquote>
      <p class="p-texto">${esc(p.texto)}</p>
      ${p.ayuda ? `<section class="p-ayuda"><small>${t('ayuda')}</small><h4>${esc(p.ayuda[0])}</h4><p>${esc(p.ayuda[1])}</p></section>` : ''}
      <div class="p-rezar"><small>${t('rezar')}</small><p>${esc(p.pregunta)}</p></div>
      ${(() => { const sl = santuariosDe(c.id, parada + 1); return sl.length ? `<section class="p-santos"><small>${t('santos')}</small>
        ${sl.map((s) => `<a href="${s.href}"><img src="${s.foto}" alt="" loading="lazy" decoding="async" width="96" height="54"><span><b>${esc(s.nombre)}</b><i>${esc(s.lugar)}</i></span><em aria-hidden="true">→</em></a>`).join('')}</section>` : ''; })()}
      <div class="p-acciones">
        <a href="${biblia(p.biblia)}" target="_blank" rel="noopener">${t('leer')}</a>
        <a href="${wa}" target="_blank" rel="noopener">${t('compartir')}</a>
        ${p.web ? `<a href="${p.web}" target="_blank" rel="noopener">${t('verMas')}</a>` : ''}
      </div>
      <div class="p-nav">
        <button type="button" id="ant" ${parada === 0 ? 'disabled' : ''}>${t('anterior')}</button>
        ${ult ? `<button type="button" class="siguiente" id="otro">${t('otro')}</button>` : `<button type="button" class="siguiente" id="sig">${t('siguiente')}</button>`}
      </div>
      ${ult ? `<div class="p-final"><p>${esc(t('final', { c: c.nombre }))}</p>${c.web ? `<a href="${c.web}" target="_blank" rel="noopener">${esc(t('completo', { w: c.webNombre }))}</a>` : ''}</div>` : ''}
    </article>`;
  $('#volver').addEventListener('click', cierra);
  $('#ver-foto')?.addEventListener('click', () => abreVisor(p));
  const im = panel.querySelector('.p-foto img');   // si una foto no carga, se quita sin dejar hueco
  im?.addEventListener('error', () => im.closest('.p-foto').remove());
  panel.querySelectorAll('[data-i]').forEach((b) => b.addEventListener('click', () => ir(+b.dataset.i)));
  $('#ant').addEventListener('click', () => ir(parada - 1));
  $('#sig')?.addEventListener('click', () => ir(parada + 1));
  $('#otro')?.addEventListener('click', cierra);
}

function pintaTiempo() {
  tiempo.innerHTML = ORDENADOS.map((c, i) => {
    const g = GRUPOS.find((x) => x.id === c.grupo), nuevo = !i || ORDENADOS[i - 1].grupo !== c.grupo;
    return `${nuevo ? `<span class="t-grupo">${esc(g.nombre)}</span>` : '<span class="flecha" aria-hidden="true">→</span>'}<button type="button" data-c="${c.id}" style="--c:${c.color}"
    aria-pressed="${actual === c}"><i></i>${esc(c.nombre)} <small>${esc(c.epoca)}</small></button>`;
  }).join('');
  tiempo.querySelectorAll('[data-c]').forEach((b) => b.addEventListener('click', () => abre(CAMINOS.find((c) => c.id === b.dataset.c), 0)));
  tiempo.querySelector('[aria-pressed="true"]')?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: quieto ? 'auto' : 'smooth' });
}

/* ================================================================ acciones */
function escondeIntro() { intro.classList.add('es-fuera'); }
function marcaRutas() { for (const c of CAMINOS) c._ruta.setAttribute('class', 'm-ruta ' + (actual ? (actual === c ? 'tenue' : 'apagada') : (grupoVisto && c.grupo !== grupoVisto ? 'apagada' : 'tenue'))); }

function abre(c, i) {
  escondeIntro();
  const nuevo = actual !== c;
  actual = c; parada = i;
  if (nuevo) recorrido = 0;
  marcaRutas(); pintaParadas(); pintaTiempo(); pintaFicha();
  const cabe = anchoPara(c._caja, 80) <= maxW();   // los caminos largos (hasta Roma o Compostela) empiezan cerca de la primera parada
  if (nuevo && i === 0 && cabe) encuadra(c._caja, 80);
  avanza(c._hasta[i]); redibuja();
  history.replaceState(null, '', `#${c.id}/${i + 1}`);
  colocaPanel(nuevo && i === 0 ? panel : panel.querySelector('.p-ficha'));
  if (!nuevo || i > 0 || !cabe) acercaParada();
}
function ir(i) {
  if (!actual || i < 0 || i >= actual.paradas.length) return;
  parada = i; pintaParadas(); pintaFicha(); avanza(actual._hasta[i]); redibuja(); acercaParada();
  history.replaceState(null, '', `#${actual.id}/${i + 1}`);
  colocaPanel(panel.querySelector('.p-ficha'));
}
/* en el móvil el mapa se queda fijo arriba: subimos la página para que lo que hay que leer empiece justo debajo */
function colocaPanel(objetivo) {
  if (!matchMedia('(max-width: 860px)').matches) { panel.scrollTo({ top: 0, behavior: quieto ? 'auto' : 'smooth' }); return; }
  const tapa = $('.cm-mapa').getBoundingClientRect().bottom;
  const y = scrollY + objetivo.getBoundingClientRect().top - tapa - 10;
  scrollTo({ top: Math.max(0, y), behavior: quieto ? 'auto' : 'smooth' });
}
/* al cambiar de parada, el mapa la centra sin perder de vista el resto del camino */
function acercaParada() {
  const c = actual, ps = c.paradas.map((q) => P(q.p)), [x, y] = ps[parada];
  // tan cerca como pidan las paradas vecinas: en Galilea se acerca mucho, en el camino a Egipto se aleja
  const vis = [ps[parada - 1], ps[parada], ps[parada + 1]].filter(Boolean);
  const xs = vis.map((q) => q[0]), ys = vis.map((q) => q[1]);
  const caja = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  // si las vecinas quedan demasiado lejos (de Antioquía a Roma), se centra la parada con su entorno
  if (anchoPara(caja, 42) > maxW() * .98) encuadra([x, y, x, y], Math.min(maxW() * .55, 700), 1000);
  else encuadra(caja, 42, 1000);
  
}
function cierra() {
  actual = null; parada = 0; recorrido = 0; cancelAnimationFrame(anVia);
  viajero.setAttribute('cx', -1e5); halo.setAttribute('cx', -1e5);
  marcaRutas(); pintaParadas(); pintaLista(); pintaTiempo();
  if (grupoVisto) encuadra(cajaDe(CAMINOS.filter((c) => c.grupo === grupoVisto)), 80); else todo();
  history.replaceState(null, '', location.pathname + location.search);
}
$('#empezar').addEventListener('click', () => { escondeIntro(); panel.focus(); if (matchMedia('(max-width: 860px)').matches) panel.scrollIntoView({ behavior: 'smooth' }); });
addEventListener('keydown', (e) => {
  if (!visor.hidden) { if (e.key === 'Escape') cierraVisor(); return; }
  if (!actual || /input|textarea/i.test(document.activeElement?.tagName || '')) return;
  if (e.key === 'ArrowRight') ir(parada + 1);
  if (e.key === 'ArrowLeft') ir(parada - 1);
  if (e.key === 'Escape') cierra();
});

/* ================================================================ arranque */
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';   // que el navegador no nos mueva la página al recargar
pon({ x: W / 2 - anchoPrincipal() / 2, y: H / 2 - (anchoPrincipal() * lado().ch / lado().cw) / 2, w: anchoPrincipal() });
pintaLista(); pintaTiempo(); pintaParadas(); marcaRutas(); redibuja();
const [id, n] = decodeURIComponent(location.hash.slice(1)).split('/');
const inicial = CAMINOS.find((c) => c.id === id);
if (inicial) abre(inicial, Math.min(Math.max((parseInt(n, 10) || 1) - 1, 0), inicial.paradas.length - 1));
document.body.classList.add('cm-listo');
