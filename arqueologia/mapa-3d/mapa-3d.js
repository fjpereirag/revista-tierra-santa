// PIEDRAS QUE HABLAN · mapa 3D de los lugares (PRUEBA)
// Relieve real y fondos públicos sin clave, como en Nepsis Ministries (MIT): https://github.com/benja-admin/nepsis-interactive-maps
(() => {
  'use strict';
  const L = window.LUGARES_3D;
  const $ = (s) => document.querySelector(s);
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const movil = () => matchMedia('(max-width: 900px)').matches;

  const FONDOS = {
    satelite: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    relieve: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Shaded_Relief/MapServer/tile/{z}/{y}/{x}'
  };
  const CONJUNTO = { center: [35.47, 32.29], zoom: 7.75, pitch: 58, bearing: 12 };
  let exag = 1.8;

  const mapa = new maplibregl.Map({
    container: 'mapa',
    style: {
      version: 8,
      sources: {
        dem: { type: 'raster-dem', tiles: ['https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'],
          encoding: 'terrarium', tileSize: 256, maxzoom: 14,
          attribution: 'Relieve: <a href="https://github.com/tilezen/joerd/blob/master/docs/attribution.md" target="_blank" rel="noopener">Tilezen</a> (NASA SRTM)' },
        fondo: { type: 'raster', tiles: [FONDOS.satelite], tileSize: 256, maxzoom: 18,
          attribution: 'Imágenes &copy; <a href="https://www.esri.com/" target="_blank" rel="noopener">Esri</a>, Maxar, Earthstar Geographics' }
      },
      sky: {
        'sky-color': '#142131', 'horizon-color': '#cdb48f', 'fog-color': '#e9e1cf',
        'fog-ground-blend': 0.5, 'horizon-fog-blend': 0.55, 'sky-horizon-blend': 0.6,
        'atmosphere-blend': ['interpolate', ['linear'], ['zoom'], 0, 1, 7, 0.55, 12, 0]
      },
      layers: [
        { id: 'base', type: 'background', paint: { 'background-color': '#142131' } },
        { id: 'fondo', type: 'raster', source: 'fondo', paint: { 'raster-saturation': -0.15, 'raster-contrast': 0.05, 'raster-fade-duration': 250 } },
        { id: 'sombras', type: 'hillshade', source: 'dem', paint: {
          'hillshade-exaggeration': 0.35, 'hillshade-shadow-color': '#142131',
          'hillshade-highlight-color': '#faf9f1', 'hillshade-accent-color': '#7d6142', 'hillshade-illumination-direction': 315 } }
      ]
    },
    center: [35.2, 31.2], zoom: 6.2, pitch: 20, bearing: 0,
    maxPitch: 85, minZoom: 5, maxZoom: 18.5, attributionControl: false
  });
  mapa.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'bottom-right');
  mapa.addControl(new maplibregl.AttributionControl({ compact: true }), 'bottom-right');
  // De cerca, el relieve se ve a escala real (×1): con exageración la cámara acabaría «dentro» de las laderas
  const exagEfectiva = () => { const z = mapa.getZoom(); const t = Math.min(1, Math.max(0, (z - 11) / 3)); return exag + (1 - exag) * t; };
  let ultimaExag = null;
  const ponRelieve = () => { const e = Math.round(exagEfectiva() * 20) / 20; if (e !== ultimaExag) { ultimaExag = e; mapa.setTerrain({ source: 'dem', exaggeration: e }); } };
  mapa.on('style.load', ponRelieve);
  mapa.on('zoom', ponRelieve);

  // ---------- marcadores y lista
  const lista = $('#lista');
  const marcas = {};
  L.forEach((l, i) => {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'm3-marca-mapa';
    el.innerHTML = `<b>${l.num}</b><span>${l.lugar.split(' · ')[0]}</span>`;
    el.setAttribute('aria-label', `${l.lugar}: ${l.titulo}`);
    el.addEventListener('click', (e) => { e.stopPropagation(); para(); ir(i); });
    marcas[l.id] = new maplibregl.Marker({ element: el, anchor: 'bottom' }).setLngLat(l.punto).addTo(mapa);

    const li = document.createElement('li');
    li.innerHTML = `<button type="button" data-i="${i}"><span class="m3-lista__num">${l.num}</span>
      <span><span class="m3-lista__lugar">${l.lugar}</span><span class="m3-lista__titulo">${l.titulo}</span></span>
      <img src="../media/${l.id}-4-720.webp" alt="" loading="lazy" width="720" height="405"></button>`;
    li.querySelector('button').addEventListener('click', () => { para(); ir(i); });
    lista.appendChild(li);
  });

  // ---------- ficha
  const ficha = $('#ficha');
  let actual = -1;
  function altura(l) {
    const h = mapa.queryTerrainElevation(l.punto);
    if (h == null || !isFinite(h)) return '';
    const real = Math.round(h / (ultimaExag || 1)); // queryTerrainElevation devuelve la altura ya exagerada
    return `${real.toLocaleString('es-ES')} m ${real < 0 ? 'bajo el nivel del mar' : 'de altitud'}`;
  }
  function rellena(i) {
    const l = L[i];
    $('#f-foto').src = `../media/${l.id}-4-720.webp`;
    $('#f-foto').alt = `Recreación de ${l.lugar.split(' · ')[0]} hoy`;
    $('#f-num').textContent = l.num;
    $('#f-lugar').textContent = l.lugar;
    $('#f-titulo').textContent = l.titulo;
    $('#f-texto').textContent = l.texto;
    $('#f-epocas').textContent = l.epocas;
    $('#f-altura').textContent = '';
    $('#f-ir').href = `../${l.id}/`;
    ficha.hidden = false;
    requestAnimationFrame(() => ficha.classList.add('es-visible'));
  }
  function ir(i) {
    actual = i;
    const l = L[i];
    document.querySelectorAll('.m3-lista button').forEach((b) => b.classList.toggle('es-actual', Number(b.dataset.i) === i));
    Object.values(marcas).forEach((m) => m.getElement().classList.remove('es-actual'));
    marcas[l.id].getElement().classList.add('es-actual');
    rellena(i);
    const [lng, lat, zoom, pitch, bearing] = l.camara;
    const pad = movil() ? { top: 60, bottom: Math.round(innerHeight * 0.45), left: 0, right: 0 } : { top: 0, bottom: 0, left: Math.min(380, innerWidth * 0.3), right: Math.min(360, innerWidth * 0.28) };
    mapa.flyTo({ center: [lng, lat], zoom, pitch, bearing, padding: pad, duration: quieto ? 0 : 6500, curve: 1.6, essential: true });
    mapa.once('moveend', () => { if (actual === i) $('#f-altura').textContent = altura(l); });
  }
  function cierra() {
    ficha.classList.remove('es-visible');
    setTimeout(() => { ficha.hidden = true; }, 300);
  }
  $('#cerrar').addEventListener('click', () => { para(); cierra(); });

  function conjunto(dur) {
    actual = -1;
    cierra();
    document.querySelectorAll('.m3-lista button').forEach((b) => b.classList.remove('es-actual'));
    Object.values(marcas).forEach((m) => m.getElement().classList.remove('es-actual'));
    const pad = movil() ? { top: 40, bottom: Math.round(innerHeight * 0.4), left: 0, right: 0 } : { top: 0, bottom: 0, left: Math.min(380, innerWidth * 0.3), right: 0 };
    mapa.flyTo({ ...CONJUNTO, padding: pad, duration: quieto ? 0 : dur, essential: true });
  }
  $('#conjunto').addEventListener('click', () => { para(); conjunto(3500); });

  // ---------- recorrido automático por los seis
  let reloj = null;
  const bRec = $('#recorrer');
  function para() {
    if (!reloj) return;
    clearTimeout(reloj); reloj = null;
    bRec.innerHTML = 'Recorrer los seis <span aria-hidden="true">→</span>';
  }
  bRec.addEventListener('click', () => {
    if (reloj) { para(); return; }
    let i = 0;
    bRec.textContent = 'Detener el recorrido';
    const paso = () => { ir(i); i += 1; reloj = setTimeout(i < L.length ? paso : () => { para(); conjunto(4000); }, 11000); };
    paso();
  });
  mapa.on('dragstart', para);

  // ---------- ajustes
  document.querySelectorAll('[data-fondo]').forEach((b) => b.addEventListener('click', () => {
    document.querySelectorAll('[data-fondo]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    mapa.getSource('fondo').setTiles([FONDOS[b.dataset.fondo]]);
  }));
  $('#exag').addEventListener('input', (e) => {
    exag = Number(e.target.value);
    $('#exag-v').textContent = '×' + exag.toLocaleString('es-ES');
    ultimaExag = null; ponRelieve();
  });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') { para(); cierra(); } });

  // ---------- entrada: de la vista lejana a la de conjunto
  mapa.on('load', () => {
    $('#velo').classList.add('es-ido');
    setTimeout(() => conjunto(4200), quieto ? 0 : 400);
  });
})();
