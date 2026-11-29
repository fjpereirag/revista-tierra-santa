// CAMINOS HACIA DIOS · relieve del terreno.
// Usa los mosaicos de elevación abiertos «Terrain Tiles» (AWS Open Data, formato Terrarium, sin clave)
// y calcula en el navegador un sombreado de montaña que se pinta sobre la tierra del mapa.
// Si no se pueden cargar, el mapa sigue funcionando igual, solo que sin relieve.

const URL_MOSAICO = 'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png';
const Z_BASE = 5, Z_MAX = 11, A_LA_VEZ = 6;
const SOL_AZ = (315 * Math.PI) / 180, SOL_ALT = (40 * Math.PI) / 180;   // luz del noroeste, como en los atlas

export function creaRelieve({ svg, capa, MAPA, url = URL_MOSAICO, fuerza = 1 }) {   // fuerza < 1: relieve más suave (mapas de detalle)
  const NS = 'http://www.w3.org/2000/svg';
  const S = MAPA.s, cache = new Map(), cola = [];
  let activos = 0, gDetalle = null, zDetalle = 0, fallos = 0;
  const gBase = document.createElementNS(NS, 'g'); capa.append(gBase);

  const caja = (z, x, y) => { const n = 2 ** z; return [(x / n - MAPA.x0) * S, (y / n - MAPA.y0) * S, S / n]; };
  const latDe = (z, y) => { const n = Math.PI - (2 * Math.PI * (y + .5)) / 2 ** z; return Math.atan(Math.sinh(n)); };

  function sombrea(datos, z, y) {
    const d = datos.data, N = 256, e = new Float32Array(N * N);
    for (let i = 0; i < N * N; i++) e[i] = d[i * 4] * 256 + d[i * 4 + 1] + d[i * 4 + 2] / 256 - 32768;
    for (let i = 0; i < N * N; i++) if (e[i] < 0) e[i] = 0;   // el fondo del mar no cuenta: el relieve solo va en tierra
    const metros = (40075016 * Math.cos(latDe(z, y))) / (N * 2 ** z);
    const exag = [7, 7, 7, 7, 7, 7, 5.5, 4.5, 3.5, 2.8, 2.2, 2][z] ?? 2;   // más exagerado cuanto más lejos se mira
    const k = exag * fuerza / (8 * metros), cz = Math.cos(Math.PI / 2 - SOL_ALT), sz = Math.sin(Math.PI / 2 - SOL_ALT);
    const at = (x, yy) => e[Math.min(N - 1, Math.max(0, yy)) * N + Math.min(N - 1, Math.max(0, x))];
    for (let yy = 0; yy < N; yy++) for (let x = 0; x < N; x++) {
      const a = at(x - 1, yy - 1), b = at(x, yy - 1), c = at(x + 1, yy - 1), dd = at(x - 1, yy), f = at(x + 1, yy), g = at(x - 1, yy + 1), h = at(x, yy + 1), ii = at(x + 1, yy + 1);
      const dx = ((c + 2 * f + ii) - (a + 2 * dd + g)) * k, dy = ((g + 2 * h + ii) - (a + 2 * b + c)) * k;
      const pend = Math.atan(Math.hypot(dx, dy)), asp = Math.atan2(dy, -dx);
      let luz = cz * Math.cos(pend) + sz * Math.sin(pend) * Math.cos(SOL_AZ - Math.PI / 2 - asp);
      luz = Math.max(0, Math.min(1, luz / cz));                       // 1 = llano: no oscurece
      const alto = Math.max(0, Math.min(1, e[yy * N + x] / 2400));      // un poco más oscuro cuanto más alto
      const sombra = Math.min(1, (1 - luz) * 1.05 + alto * .28);
      const o = (yy * N + x) * 4;
      d[o] = 255 - sombra * 175; d[o + 1] = 255 - sombra * 192; d[o + 2] = 255 - sombra * 215; d[o + 3] = 255;
    }
    return datos;
  }

  async function carga(z, x, y) {
    const r = await fetch(url.replace('{z}', z).replace('{x}', x).replace('{y}', y), { mode: 'cors' });
    if (!r.ok) throw new Error(r.status);
    const bmp = await createImageBitmap(await r.blob());
    const cv = document.createElement('canvas'); cv.width = cv.height = 256;
    const cx = cv.getContext('2d', { willReadFrequently: true }); cx.drawImage(bmp, 0, 0);
    cx.putImageData(sombrea(cx.getImageData(0, 0, 256, 256), z, y), 0, 0);
    const blob = await new Promise((ok) => cv.toBlob(ok, 'image/webp', .82));
    return URL.createObjectURL(blob);
  }
  function siguiente() {
    while (activos < A_LA_VEZ && cola.length) {
      const t = cola.shift(); activos++;
      carga(t.z, t.x, t.y).then((src) => { t.img.setAttribute('href', src); t.img.style.opacity = 1; t.listo = true; })
        .catch(() => { fallos++; t.error = true; })
        .finally(() => { activos--; t.alTerminar?.(); siguiente(); });
    }
  }
  function pide(z, x, y, grupo) {
    const n = 2 ** z; if (y < 0 || y >= n) return null;
    x = ((x % n) + n) % n;
    const clave = `${z}/${x}/${y}`;
    let t = cache.get(clave);
    if (!t) {
      const [px, py, lado] = caja(z, x, y), sol = .6 / (256 / lado);   // un pelín más grande para que no se vean costuras
      const img = document.createElementNS(NS, 'image');
      img.setAttribute('x', px - sol); img.setAttribute('y', py - sol); img.setAttribute('width', lado + 2 * sol); img.setAttribute('height', lado + 2 * sol);
      img.setAttribute('preserveAspectRatio', 'none'); img.style.opacity = 0; img.style.transition = 'opacity .5s';
      t = { z, x, y, img }; cache.set(clave, t); cola.push(t);
    }
    if (t.img.parentNode !== grupo) grupo.append(t.img);
    return t;
  }
  function rango(z, vb) {
    const n = 2 ** z;
    const x0 = Math.floor((vb.x / S + MAPA.x0) * n), x1 = Math.floor(((vb.x + vb.w) / S + MAPA.x0) * n);
    const y0 = Math.floor((vb.y / S + MAPA.y0) * n), y1 = Math.floor(((vb.y + vb.h) / S + MAPA.y0) * n);
    return { x0, x1, y0, y1 };
  }

  // el fondo: toda la zona a poca resolución, una sola vez
  const [e0, f0, e1, f1] = MAPA.extremos;
  const rb = rango(Z_BASE, { x: e0, y: f0, w: e1 - e0, h: f1 - f0 });
  for (let y = rb.y0; y <= rb.y1; y++) for (let x = rb.x0; x <= rb.x1; x++) pide(Z_BASE, x, y, gBase);
  siguiente();

  // el detalle: según lo cerca que se mire
  let espera = null;
  function actualiza(vb, anchoPantalla) {
    clearTimeout(espera);
    espera = setTimeout(() => {
      if (fallos > 12) return;   // sin conexión con los mosaicos: nos quedamos con lo que haya
      let z = Math.max(Z_BASE + 1, Math.min(Z_MAX, Math.round(Math.log2(((anchoPantalla / vb.w) * S) / 256) + .4)));
      let r = rango(z, vb);
      while (z > Z_BASE + 1 && (r.x1 - r.x0 + 1) * (r.y1 - r.y0 + 1) > 48) { z -= 1; r = rango(z, vb); }   // demasiados mosaicos: un nivel menos, pero nunca sin detalle
      if ((r.x1 - r.x0 + 1) * (r.y1 - r.y0 + 1) > 48) return;
      let grupo = gDetalle;
      if (z !== zDetalle || !grupo) {
        grupo = document.createElementNS(NS, 'g'); capa.append(grupo);
        const viejo = gDetalle; gDetalle = grupo; zDetalle = z;
        if (viejo) setTimeout(() => viejo.remove(), 1600);
      }
      cola.length = 0;   // lo que ya no se ve no se pide
      for (let y = r.y0; y <= r.y1; y++) for (let x = r.x0; x <= r.x1; x++) { const t = pide(z, x, y, grupo); if (t && !t.listo && !t.error && !cola.includes(t)) cola.push(t); }
      siguiente();
    }, 160);
  }
  return { actualiza };
}
