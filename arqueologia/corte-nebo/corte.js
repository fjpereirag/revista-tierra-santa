// MONTE NEBO EN CORTE (PRUEBA) · lámina 3D tipo «corte» con las cuatro épocas del Memorial de Moisés
// Unidades: metros. Ejes: x = este, z = sur, y = altura. Origen: centro de la primera iglesia de tres ábsides (luego presbiterio).
// Fases y disposición según M. Piccirillo (SBF) y D. Bianchi (2021): iglesia del s. IV cuadrada por fuera con tres ábsides internos, vestíbulo con
// salas funerarias y patio porticado al oeste; en el s. VI, basílica de tres naves sobre el patio, diakonikon-baptisterio al norte (1 m más bajo,
// mosaico de 530), baptisterio de 597 y monasterio. No he encontrado medidas publicadas: todas las dimensiones son aproximadas.
import * as THREE from './vendor/three.module.min.js';
import { OrbitControls } from './vendor/OrbitControls.js';
import { RoomEnvironment } from './vendor/RoomEnvironment.js';
import { TEX } from './texturas.js?v=20261130e1';

const $ = (s) => document.querySelector(s);
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const contenedor = $('#escena');

// ---------------------------------------------------------------- escena
const render = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
render.setPixelRatio(Math.min(devicePixelRatio, 2));
render.shadowMap.enabled = true;
render.shadowMap.type = THREE.PCFSoftShadowMap;
render.localClippingEnabled = true;
render.outputColorSpace = THREE.SRGBColorSpace;
render.toneMapping = THREE.ACESFilmicToneMapping;
render.toneMappingExposure = 1.05;
contenedor.appendChild(render.domElement);

const escena = new THREE.Scene();
const camara = new THREE.PerspectiveCamera(32, 1, 0.5, 600);
const mandos = new OrbitControls(camara, render.domElement);
mandos.enableDamping = true;
mandos.maxPolarAngle = Math.PI * 0.49;
mandos.minDistance = 12;
mandos.maxDistance = 380;

// luz ambiental suave de «estudio» (reflejos realistas) + cielo y sol de tarde
const pmrem = new THREE.PMREMGenerator(render);
escena.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
escena.environmentIntensity = 0.45;
escena.add(new THREE.HemisphereLight(0xfff6e6, 0x7a6a52, 0.55));
const sol = new THREE.DirectionalLight(0xfff1dc, 2.4);
sol.position.set(-60, 110, 50);
sol.castShadow = true;
sol.shadow.mapSize.set(4096, 4096);
Object.assign(sol.shadow.camera, { left: -80, right: 80, top: 80, bottom: -80, near: 1, far: 320 });
sol.shadow.bias = -0.0004;
escena.add(sol);

// corte: se quita el cuadrante sureste, como en las láminas
// aquí el cuadrante se desplaza: se quita lo que queda al este de x = -8 y al sur de z = 0 (pasa por la primera iglesia)
const CORTE = { x: -8, z: 0 };
const planos = [new THREE.Plane(new THREE.Vector3(-1, 0, 0), CORTE.x), new THREE.Plane(new THREE.Vector3(0, 0, -1), CORTE.z)];
let cortado = true;

// ---------------------------------------------------------------- materiales (uno por época, para poder hacerlos «fantasma»)
// mosaico bizantino geométrico (teselas blancas con círculos entrelazados), que se repite cada 2,4 m
function texturaMosaicoBiz() {
  const n = 512, c = document.createElement('canvas'); c.width = c.height = n;
  const g = c.getContext('2d');
  g.fillStyle = '#ece3cf'; g.fillRect(0, 0, n, n);
  g.strokeStyle = 'rgba(120,100,70,.10)'; for (let i = 0; i < n; i += 6) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, n); g.moveTo(0, i); g.lineTo(n, i); g.stroke(); }
  g.lineWidth = 7;
  for (const [x, y] of [[0, 0], [256, 0], [512, 0], [0, 256], [256, 256], [512, 256], [0, 512], [256, 512], [512, 512], [128, 128], [384, 128], [128, 384], [384, 384]]) {
    g.strokeStyle = (x + y) % 256 ? '#8a3b2a' : '#2f3f4c'; g.beginPath(); g.arc(x, y, 128, 0, Math.PI * 2); g.stroke();
  }
  g.fillStyle = '#b98a3e'; for (const [x, y] of [[128, 128], [384, 128], [128, 384], [384, 384]]) { g.beginPath(); g.arc(x, y, 14, 0, Math.PI * 2); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
// medallón: cruz dentro de una corona (fragmento hallado en la nave)
function texturaMedallon() {
  const n = 512, c = document.createElement('canvas'); c.width = c.height = n;
  const g = c.getContext('2d');
  g.fillStyle = '#efe7d4'; g.fillRect(0, 0, n, n);
  for (let i = 0; i < 36; i++) { const a = i / 36 * Math.PI * 2; g.save(); g.translate(256 + Math.cos(a) * 180, 256 + Math.sin(a) * 180); g.rotate(a + 0.6); g.fillStyle = i % 2 ? '#3f6b48' : '#5e8a4e'; g.beginPath(); g.ellipse(0, 0, 32, 13, 0, 0, Math.PI * 2); g.fill(); g.restore(); }
  g.fillStyle = '#8a3b2a'; g.fillRect(232, 110, 48, 292); g.fillRect(110, 232, 292, 48);
  g.strokeStyle = '#2f3f4c'; g.lineWidth = 10; g.beginPath(); g.arc(256, 256, 236, 0, Math.PI * 2); g.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
const MOSAICO = texturaMosaicoBiz(), MEDALLON = texturaMedallon();


// material con textura: «metros» dice cuánta superficie real cubre una repetición (se usa al repartir las coordenadas)
function conTextura(t, extra = {}, recorte = true) {
  const m = new THREE.MeshStandardMaterial({ map: t.map, bumpMap: t.bump || null, bumpScale: t.bumpScale, roughness: t.roughness, metalness: 0,
    clippingPlanes: recorte ? planos : [], clipIntersection: true, side: THREE.DoubleSide, ...extra });
  m.userData.metros = t.metros; return m;
}
function juegoMateriales() {
  const m = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.92, metalness: 0, clippingPlanes: planos, clipIntersection: true, side: THREE.DoubleSide, ...extra });
  const mosaicoBiz = m(0xffffff, { map: MOSAICO, roughness: 0.6 }); mosaicoBiz.userData = { metros: 2.4 };
  const medallon = m(0xffffff, { map: MEDALLON, roughness: 0.6 });
  return {
    basalto: conTextura(TEX.basalto), basaltoClaro: conTextura(TEX.basaltoClaro), suelo: conTextura(TEX.suelo), barro: conTextura(TEX.barro), vigas: conTextura(TEX.vigas),
    enlucido: conTextura(TEX.enlucido), pintado: conTextura(TEX.pintado), caliza: conTextura(TEX.caliza), mosaicoBiz, medallon,
    mampuesto: conTextura(TEX.mampuesto), relleno: conTextura(TEX.relleno), calizaRosa: conTextura(TEX.caliza, { color: 0xe8b5a0 }), tierra: conTextura(TEX.tierra),
    hoja: m(0x6f7d4f, { roughness: 0.95, flatShading: true }), corteza: m(0x6b5a48, { roughness: 1 }), plomo: m(0x8e949b, { roughness: 0.55, metalness: 0.4 }),
    losas: conTextura(TEX.caliza, { color: 0xf3ecdc }), oscuro: m(0x2a221a), mosaicoOro: m(0xd2a849, { roughness: 0.35, metalness: 0.45 }),
    teja: conTextura(TEX.teja), hormigon: conTextura(TEX.hormigon), cobre: conTextura(TEX.cobre, { metalness: 0.35 }),
    estera: conTextura(TEX.estera), cesto: conTextura(TEX.cesto), red: conTextura(TEX.red, { transparent: true, alphaTest: 0.3, depthWrite: false }),
    madera: conTextura(TEX.vigas, { color: 0xc9a27a }), maderaClara: conTextura(TEX.vigas, { color: 0xf0d2a8 }),
    ceramica: m(0xa9623c, { roughness: 0.75 }), ceramicaClara: m(0xc79a6a, { roughness: 0.8 }),
    bronce: m(0x8c6a36, { roughness: 0.35, metalness: 0.85 }), tela: m(0x7d5e44, { roughness: 1 }), telaRoja: m(0x8a3b2a, { roughness: 1 }),
    vidrio: m(0xd9e8c8, { transparent: true, opacity: 0.6, roughness: 0.1 }), llama: new THREE.MeshBasicMaterial({ color: 0xffc46b, clippingPlanes: planos, clipIntersection: true }),
    marmol: m(0xf2efe8, { roughness: 0.35 }),
    cristal: m(0xb9d6de, { transparent: true, opacity: 0.22, roughness: 0.04, metalness: 0.1, depthWrite: false }), agua: m(0x7fa6b0, { roughness: 0.15, metalness: 0.1 })
  };
}

// ---------------------------------------------------------------- utilidades de construcción
function caja(g, mat, x, y, z, w, h, d, sombra = true) {
  const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  o.position.set(x, y + h / 2, z); o.castShadow = sombra; o.receiveShadow = true; g.add(o); return o;
}
// muro recto entre dos puntos (planta), con hueco opcional en el centro
function muro(g, mat, a, b, h, t = 0.6, y = 0, hueco = 0) {
  const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz);
  const tramos = hueco > 0 ? [[0, (L - hueco) / 2], [(L + hueco) / 2, L]] : [[0, L]];
  for (const [s, e] of tramos) {
    const l = e - s; if (l <= 0.01) continue;
    const mid = (s + e) / 2 / L;
    const o = new THREE.Mesh(new THREE.BoxGeometry(l, h, t), mat);
    o.position.set(a[0] + dx * mid, y + h / 2, a[1] + dz * mid);
    o.rotation.y = -Math.atan2(dz, dx); o.castShadow = o.receiveShadow = true; g.add(o);
  }
}
// vértices de un octógono con lados orientados a los puntos cardinales; «ancho» = de lado a lado
function octogono(ancho) {
  const R = ancho / 2 / Math.cos(Math.PI / 8);
  return Array.from({ length: 8 }, (_, i) => { const a = Math.PI / 8 + i * Math.PI / 4; return [Math.cos(a) * R, Math.sin(a) * R]; });
}
function losaOctogonal(g, mat, ancho, espesor, y, hueco = 0) {
  const s = new THREE.Shape(octogono(ancho).map(([x, z]) => new THREE.Vector2(x, z)));
  if (hueco) s.holes.push(new THREE.Path(octogono(hueco).map(([x, z]) => new THREE.Vector2(x, z)).reverse()));
  const geo = new THREE.ExtrudeGeometry(s, { depth: espesor, bevelEnabled: false });
  geo.rotateX(Math.PI / 2); geo.translate(0, y + espesor, 0);
  const o = new THREE.Mesh(geo, mat); o.castShadow = o.receiveShadow = true; g.add(o); return o;
}
// lado del octógono que mira a cada punto cardinal (índices de arista i → i+1)
const ARISTA = { E: 7, SE: 0, S: 1, SO: 2, O: 3, NO: 4, N: 5, NE: 6 };

// ---------------------------------------------------------------- las cuatro épocas
const epocas = [];
function nuevaEpoca() { const g = new THREE.Group(); const mat = juegoMateriales(); escena.add(g); const e = { g, mat, base: 0, y: 0, objetivo: 0, opacidad: 1, rotulos: [], techos: [], opTecho: 1, opTechoMeta: 1 }; epocas.push(e); return e; }
// las cubiertas llevan material propio, para poder volverlas transparentes y ver el interior
function techo(e, o) { o.material = o.material.clone(); e.techos.push(o); return o; }

// muro de arcadas: pared con huecos de arco entre pilares (en el plano x-y, a la altura z)
function arcada(g, mat, z, x0, x1, pilares, ancho, yArranque, alto, grueso) {
  const s = new THREE.Shape(); s.moveTo(x0, 0); s.lineTo(x1, 0); s.lineTo(x1, alto); s.lineTo(x0, alto); s.closePath();
  for (let i = 0; i < pilares.length - 1; i++) {
    const a = pilares[i] + ancho / 2, b = pilares[i + 1] - ancho / 2, r = (b - a) / 2, c = (a + b) / 2;
    const h = new THREE.Path(); h.moveTo(a, 0.02); h.lineTo(b, 0.02); h.lineTo(b, yArranque); h.absarc(c, yArranque, r, 0, Math.PI, false); h.lineTo(a, 0.02); s.holes.push(h);
  }
  const geo = new THREE.ExtrudeGeometry(s, { depth: grueso, bevelEnabled: false, curveSegments: 16 }); geo.translate(0, 0, z - grueso / 2);
  const o = new THREE.Mesh(geo, mat); o.castShadow = o.receiveShadow = true; g.add(o); return o;
}
// la cúpula de hoy no se corta y queda medio transparente: se ve entera sin tapar el interior
function cupula(e, o) { techo(e, o); o.material.clippingPlanes = []; o.material.userData.sinCorte = true; o.userData.min = 0.45; return o; }
// faldón de tejado: losa inclinada entre dos líneas paralelas al eje x (A y B en el plano z-y)
function faldon(g, mat, x0, x1, zA, yA, zB, yB, grueso = 0.22) {
  const dz = zB - zA, dy = yB - yA, w = Math.hypot(dz, dy);
  const o = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, grueso, w), mat);
  o.position.set((x0 + x1) / 2, (yA + yB) / 2, (zA + zB) / 2); o.rotation.x = Math.atan2(-dy, dz);
  o.castShadow = o.receiveShadow = true; g.add(o); return o;
}
// losa rectangular con un hueco octogonal (suelos con abertura)
function losaConHueco(g, mat, x0, x1, z0, z1, espesor, y, hueco) {
  const s = new THREE.Shape([[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map(([x, z]) => new THREE.Vector2(x, z)));
  if (hueco) s.holes.push(new THREE.Path(octogono(hueco.ancho).map(([x, z]) => new THREE.Vector2(x + hueco.x, z + hueco.z)).reverse()));
  const geo = new THREE.ExtrudeGeometry(s, { depth: espesor, bevelEnabled: false });
  geo.rotateX(Math.PI / 2); geo.translate(0, y + espesor, 0);
  const o = new THREE.Mesh(geo, mat); o.castShadow = o.receiveShadow = true; g.add(o); return o;
}
function columna(g, M, x, z, alto, r = 0.3, y = 0, fuste = M.caliza) {
  const c = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.9, r, alto - 0.5, 14), fuste); c.position.set(x, y + 0.25 + (alto - 0.5) / 2, z); c.castShadow = c.receiveShadow = true; g.add(c);
  caja(g, M.caliza, x, y, z, r * 2.6, 0.25, r * 2.6); caja(g, M.caliza, x, y + alto - 0.25, z, r * 2.8, 0.25, r * 2.8);
}
// relleno de tierra bajo las iglesias, en la terraza baja del oeste; deja libre la escalera y el vestíbulo de la gruta
function rellenoTerraza(g, M, x0, z0, z1) {
  caja(g, M.relleno, (x0 - 12) / 2, -2.8, (z0 + z1) / 2, -12 - x0, 2.8, z1 - z0);
  caja(g, M.relleno, -7.535, -2.8, (z0 - 2.75) / 2, 8.93, 2.8, -2.75 - z0);
  caja(g, M.relleno, -7.535, -2.8, (1.2 + z1) / 2, 8.93, 2.8, z1 - 1.2);
}
// escalera que baja del suelo de la iglesia (y = 0) al vestíbulo de la gruta (y = -2,8), hacia el este
function escaleraGruta(g, M) {
  for (let k = 0; k < 10; k++) caja(g, M.caliza, -11.75 + k * 0.5, -2.8, -0.8, 0.5, 2.8 - 0.28 * (k + 1) + 0.001, 3.4);
  caja(g, M.suelo, -5.05, -2.82, -0.77, 3.96, 0.04, 3.9, false);
}

// olivo: tronco retorcido y copa de varias masas (forma neutra)
function olivo(g, M, x, z, s = 1, y = 0, semilla = 1) {
  const r = (k) => { const v = Math.sin(semilla * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
  const t = new THREE.Mesh(new THREE.CylinderGeometry(0.22 * s, 0.45 * s, 1.7 * s, 7), M.corteza); t.position.set(x, y + 0.85 * s, z); t.rotation.set((r(1) - 0.5) * 0.4, r(2) * 3, (r(3) - 0.5) * 0.4); t.castShadow = true; g.add(t);
  const t2 = new THREE.Mesh(new THREE.CylinderGeometry(0.12 * s, 0.2 * s, 1.2 * s, 6), M.corteza); t2.position.set(x + 0.3 * s, y + 1.7 * s, z - 0.2 * s); t2.rotation.z = -0.5; t2.castShadow = true; g.add(t2);
  for (let i = 0; i < 5; i++) {
    const c = new THREE.Mesh(new THREE.IcosahedronGeometry((0.8 + r(i + 4) * 0.5) * s, 1), M.hoja);
    c.position.set(x + (r(i + 10) - 0.5) * 2.2 * s, y + (2.1 + r(i + 20) * 0.9) * s, z + (r(i + 30) - 0.5) * 2.2 * s); c.scale.y = 0.7; c.castShadow = true; g.add(c);
  }
}
// ---------------------------------------------------------------- terreno: la cima de Siyagha (unos 710 m), sobre el valle del Jordán
// Origen: centro de la primera iglesia (la de tres ábsides), que luego fue el presbiterio. NO hay medidas publicadas a mano: todo es aproximado.
const LIM = { x0: -46, x1: 22, z0: -28, z1: 26 };
const DIAK = { x0: -22.35, x1: -4.65, z0: -12.65, z1: -7.1, y0: -1, y1: 0.5 }; // hueco del diakonikon, un metro más bajo
const terreno = new THREE.Group(); escena.add(terreno);
{
  const honda = conTextura(TEX.rocaHonda, {}, false), roca = conTextura(TEX.rocaCaliza, {}, false), tierra = conTextura(TEX.tierra, {}, false);
  const fuera = (x, z) => x > CORTE.x && z > CORTE.z;
  function bloque(mat, y0, y1, huecos = []) {
    const xs = new Set([LIM.x0, LIM.x1, CORTE.x]), zs = new Set([LIM.z0, LIM.z1, CORTE.z]), ys = new Set([y0, y1]);
    for (const h of huecos) { xs.add(h.x0); xs.add(h.x1); zs.add(h.z0); zs.add(h.z1); if (h.y0 > y0 && h.y0 < y1) ys.add(h.y0); if (h.y1 > y0 && h.y1 < y1) ys.add(h.y1); }
    const ord = (s) => [...s].sort((p, q) => p - q);
    const X = ord(xs), Z = ord(zs), Y = ord(ys);
    for (let j = 0; j < Z.length - 1; j++) for (let k = 0; k < Y.length - 1; k++) {
      let inicio = null;
      for (let i = 0; i <= X.length - 1; i++) {
        const ok = i < X.length - 1 && (() => { const cx = (X[i] + X[i + 1]) / 2, cz = (Z[j] + Z[j + 1]) / 2, cy = (Y[k] + Y[k + 1]) / 2;
          return !fuera(cx, cz) && !huecos.some((h) => cx > h.x0 && cx < h.x1 && cz > h.z0 && cz < h.z1 && cy > h.y0 && cy < h.y1); })();
        if (ok && inicio === null) inicio = X[i];
        if (!ok && inicio !== null) { caja(terreno, mat, (inicio + X[i]) / 2, Y[k], (Z[j] + Z[j + 1]) / 2, X[i] - inicio, Y[k + 1] - Y[k], Z[j + 1] - Z[j], false); inicio = null; }
      }
    }
  }
  bloque(honda, -12, -3); bloque(roca, -3, -0.3, [DIAK]); bloque(tierra, -0.3, 0, [DIAK]);
  // el valle, muy abajo, al oeste
  const valle = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), conTextura(TEX.arena, { color: 0xd8c9a8 }, false));
  valle.rotation.x = -Math.PI / 2; valle.position.y = -40; valle.receiveShadow = true; terreno.add(valle);
  const mar = new THREE.Mesh(new THREE.PlaneGeometry(260, 160), new THREE.MeshStandardMaterial({ color: 0x7fa6b0, roughness: 0.2 })); mar.rotation.x = -Math.PI / 2; mar.position.set(-260, -39.9, 120); terreno.add(mar);
}
function abside(g, mat, x, z, r, h, hacia, y = 0) {
  const th = { E: 0, N: Math.PI / 2, S: -Math.PI / 2 }[hacia];
  const a = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 24, 1, true, th, Math.PI), mat); a.position.set(x, y + h / 2, z); a.castShadow = true; g.add(a); return a;
}
// la primera iglesia: cuadrada por fuera, con tres ábsides por dentro (norte, este y sur)
function trichora(g, M, h = 7) {
  for (const [a, b, hueco] of [[[-5, -5], [5, -5], 0], [[5, -5], [5, 5], 0], [[5, 5], [-5, 5], 0], [[-5, 5], [-5, -5], 2.4]]) muro(g, M.caliza, a, b, h, 0.9, 0, hueco);
  abside(g, M.enlucido, 2.6, 0, 1.9, h - 1.5, 'E'); abside(g, M.enlucido, 0, -2.6, 1.9, h - 1.5, 'N'); abside(g, M.enlucido, 0, 2.6, 1.9, h - 1.5, 'S');
}

// ---- I · tiempo de Moisés: la cima desnuda
const e1 = nuevaEpoca();
{
  const { g, mat } = e1;
  let s = 1;
  for (let i = 0; i < 26; i++) { const x = -40 + ((i * 37) % 58), z = -24 + ((i * 53) % 46); const r = new THREE.Mesh(new THREE.DodecahedronGeometry(0.3 + (i % 4) * 0.25, 0), mat.caliza); r.position.set(x, 0.1, z); r.rotation.set(i, i * 2, 0); r.castShadow = true; g.add(r); }
  for (const [x, z] of [[-30, 14], [-12, -18], [8, 12], [14, -14], [-38, -10]]) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.7, 0), mat.hoja); m.scale.y = 0.5; m.position.set(x, 0.3, z); g.add(m); }
  caja(g, mat.tierra, -13.5, -1, -9.875, 17.7, 1, 5.55, false);
  e1.rotulos = [
    [[0, 1, -3], 'La cima', 'unos 710 m · roca y matorral'],
    [[-40, 1, 0], 'Mirando al oeste', 'el valle del Jordán y Jericó, abajo'],
    [[-20, 0.6, -14], 'Dt 34,1-6', '«Te la he hecho ver con tus ojos»']
  ];
}

// ---- II · siglo IV: la pequeña iglesia de tres ábsides, con vestíbulo y patio porticado al oeste (forma según Piccirillo; medidas aproximadas)
const e2 = nuevaEpoca();
{
  const { g, mat } = e2;
  caja(g, mat.mosaicoBiz, 0, 0, 0, 10, 0.05, 10, false);
  caja(g, mat.tierra, -13.5, -1, -9.875, 17.7, 1, 5.55, false);
  trichora(g, mat);
  techo(e2, caja(g, mat.teja, 0, 7, 0, 11, 0.3, 11));
  // vestíbulo con salas funerarias; en la sala sur, el cenotafio de Moisés que enseñaban los monjes
  caja(g, mat.suelo, -7, 0, 0, 4, 0.05, 10, false);
  muro(g, mat.caliza, [-9, -5], [-5, -5], 4, 0.7); muro(g, mat.caliza, [-9, 5], [-5, 5], 4, 0.7); muro(g, mat.caliza, [-9, -5], [-9, 5], 4, 0.7, 0, 2);
  muro(g, mat.caliza, [-9, -2], [-5, -2], 4, 0.5, 0, 1); muro(g, mat.caliza, [-9, 2], [-5, 2], 4, 0.5, 0, 1);
  caja(g, mat.marmol, -7, 0, 3.4, 2, 0.7, 0.9);
  techo(e2, caja(g, mat.teja, -7, 4, 0, 4.6, 0.25, 10.6));
  // patio porticado (donde luego se construyó la basílica)
  caja(g, mat.caliza, -15.5, 0, 0, 13, 0.05, 15, false);
  muro(g, mat.caliza, [-22, -7.5], [-9, -7.5], 2.8, 0.6); muro(g, mat.caliza, [-22, 7.5], [-9, 7.5], 2.8, 0.6); muro(g, mat.caliza, [-22, -7.5], [-22, 7.5], 2.8, 0.6, 0, 2);
  for (let i = 0; i < 4; i++) { columna(g, mat, -19.5 + i * 3, -4.8, 2.8, 0.18); columna(g, mat, -19.5 + i * 3, 4.8, 2.8, 0.18); }
  techo(e2, faldon(g, mat.teja, -22, -9, -7.8, 3.0, -4.3, 2.7)); techo(e2, faldon(g, mat.teja, -22, -9, 7.8, 3.0, 4.3, 2.7));
  e2.rotulos = [
    [[2.6, 6, -1], 'Iglesia de tres ábsides', 'cuadrada por fuera · medidas aproximadas'],
    [[-7, 1.3, 3.4], 'Cenotafio de Moisés', 'en la sala sur del vestíbulo'],
    [[-7, 4.5, -3.5], 'Vestíbulo', 'con salas funerarias'],
    [[-15.5, 3.2, -6], 'Patio porticado', ''],
    [[0, 0.3, -3.2], 'Suelo de mosaico', '']
  ];
}

// ---- III · siglo VI: basílica de tres naves sobre el patio, baptisterios al norte y al sur, y el monasterio alrededor
const e3 = nuevaEpoca();
{
  const { g, mat } = e3;
  trichora(g, mat, 8);
  caja(g, mat.mosaicoBiz, -13.5, 0, 0, 17, 0.05, 15, false); caja(g, mat.marmol, 0, 0, 0, 10, 0.3, 10, false);
  muro(g, mat.caliza, [-22, -7.5], [-5, -7.5], 6, 0.8, 0, 2); muro(g, mat.caliza, [-22, 7.5], [-5, 7.5], 6, 0.8, 0, 2); muro(g, mat.caliza, [-22, -7.5], [-22, 7.5], 8, 0.8, 0, 2.2);
  for (let i = 0; i < 5; i++) for (const z of [-3.6, 3.6]) columna(g, mat, -19.5 + i * 3.2, z, 5, 0.25, 0, mat.calizaRosa);
  for (const z of [-3.6, 3.6]) muro(g, mat.caliza, [-22, z], [-5, z], 3, 0.5, 5);
  techo(e3, faldon(g, mat.teja, -22.4, 5.4, -4.2, 8, 0, 9.6)); techo(e3, faldon(g, mat.teja, -22.4, 5.4, 4.2, 8, 0, 9.6));
  techo(e3, faldon(g, mat.teja, -22.4, -5, -8.2, 5.8, -3.6, 7)); techo(e3, faldon(g, mat.teja, -22.4, -5, 8.2, 5.8, 3.6, 7));
  // al norte, el diakonikon-baptisterio, un metro más bajo, con mosaico terminado en agosto de 530
  caja(g, mat.mosaicoBiz, -13.5, -1, -10, 17, 0.05, 4.2, false);
  muro(g, mat.caliza, [-22, -12.3], [-5, -12.3], 5.5, 0.7, -1); muro(g, mat.caliza, [-22, -12.3], [-22, -7.5], 5.5, 0.7, -1); muro(g, mat.caliza, [-5, -12.3], [-5, -7.5], 5.5, 0.7, -1);
  for (let k = 0; k < 4; k++) caja(g, mat.caliza, -19, -1 + k * 0.25, -7.9 - k * 0.3, 1.6, 0.25, 0.3);
  const pila = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.7, 12), mat.enlucido); pila.position.set(-8, -0.65, -10); g.add(pila);
  techo(e3, caja(g, mat.teja, -13.5, 4.5, -9.9, 17.6, 0.25, 5.2));
  // al sur, la capilla del nuevo baptisterio («fotisterion», 597) y, al oeste, la capilla de la Theotokos (forma y situación aproximadas)
  caja(g, mat.mosaicoBiz, -13.5, 0, 10, 17, 0.05, 4.2, false);
  muro(g, mat.caliza, [-22, 12.3], [-5, 12.3], 5, 0.7); muro(g, mat.caliza, [-5, 7.5], [-5, 12.3], 5, 0.7); muro(g, mat.caliza, [-14, 7.5], [-14, 12.3], 5, 0.5, 0, 1);
  const pila2 = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.6, 12), mat.marmol); pila2.position.set(-9, 0.3, 10); g.add(pila2);
  techo(e3, caja(g, mat.teja, -13.5, 5, 9.9, 17.6, 0.25, 5.2));
  // el monasterio alrededor: celdas y patios (planta muy simplificada)
  for (const [a, b] of [[[-40, -22], [16, -22]], [[-40, -22], [-40, 20]], [[16, -22], [16, 20]], [[-40, 20], [16, 20]], [[-40, -15], [-22, -15]], [[-40, 13], [-22, 13]], [[5, -15], [16, -15]], [[5, 13], [16, 13]], [[-30, -22], [-30, 20]], [[9, -22], [9, 20]]]) muro(g, mat.mampuesto, a, b, 3.2, 0.6, 0, 1.2);
  for (const [x, z, w, d] of [[-35, -18.5, 10, 7], [-35, 16.5, 10, 7], [12.5, -18.5, 7, 7], [12.5, 16.5, 7, 7]]) techo(e3, caja(g, mat.barro, x, 3.2, z, w, 0.25, d));
  const cist = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.55, 0.6, 14, 1, true), mat.caliza); cist.position.set(-27, 0.3, 0); g.add(cist);
  e3.rotulos = [
    [[3, 8.6, -4.6], 'La primera iglesia', 'ahora es el presbiterio'],
    [[-13.5, 10, -3.6], 'Basílica de tres naves', 'sobre el antiguo patio'],
    [[-13.5, 0.5, -10], 'Diakonikon-baptisterio', 'un metro más bajo · mosaico de 530'],
    [[-9, 1.1, 10], 'Nuevo baptisterio', 'terminado en 597 · situación aproximada'],
    [[-35, 3.8, -18.5], 'Monasterio', 'celdas y patios · planta simplificada'],
    [[-27, 1, 0], 'Atrio con cisterna', '']
  ];
}

// ---- IV · 2016, hoy: el Memorial de Moisés, un edificio moderno que protege la basílica antigua y sus mosaicos
const e4 = nuevaEpoca();
{
  const { g, mat } = e4;
  caja(g, mat.mosaicoBiz, -13.5, 0, 0, 17, 0.05, 15, false); caja(g, mat.mosaicoBiz, -13.5, -1, -10, 17, 0.05, 4.2, false); caja(g, mat.mosaicoBiz, -13.5, 0, 10, 17, 0.05, 4.2, false);
  caja(g, mat.marmol, 0, 0, 0, 10, 0.3, 10, false);
  for (let i = 0; i < 5; i++) for (const z of [-3.6, 3.6]) columna(g, mat, -19.5 + i * 3.2, z, 5, 0.25, 0, mat.calizaRosa);
  abside(g, mat.enlucido, 2.6, 0, 1.9, 6, 'E'); abside(g, mat.enlucido, 0, -2.6, 1.9, 6, 'N'); abside(g, mat.enlucido, 0, 2.6, 1.9, 6, 'S');
  caja(g, mat.marmol, 2.4, 0.3, 0, 0.9, 1, 1.8);
  // el edificio que protege: muros de piedra y una cubierta a dos aguas con una franja de luz (proporciones aproximadas)
  muro(g, mat.caliza, [-24, -13.5], [7, -13.5], 8, 0.8); muro(g, mat.caliza, [-24, 13.5], [7, 13.5], 8, 0.8); muro(g, mat.caliza, [7, -13.5], [7, 13.5], 8, 0.8);
  muro(g, mat.caliza, [-24, -13.5], [-24, 13.5], 8, 0.8, 0, 3); muro(g, mat.caliza, [-24, -6], [-24, 6], 4, 0.8, 8);
  muro(g, mat.vidrio, [-24, -13.5], [7, -13.5], 1.2, 0.1, 8); muro(g, mat.vidrio, [-24, 13.5], [7, 13.5], 1.2, 0.1, 8);
  techo(e4, faldon(g, mat.hormigon, -24.5, 7.5, -14.3, 9.2, 0, 13.2)); techo(e4, faldon(g, mat.hormigon, -24.5, 7.5, 14.3, 9.2, 0, 13.2));
  for (let x = -21; x <= -10; x += 1.3) banco(g, mat.madera, x, 0.06, -1.8, 3, Math.PI / 2, 0.45, 0.45, true);
  // en la explanada: la serpiente de bronce en forma de cruz, y el olivo que plantó Juan Pablo II (2000)
  caja(g, mat.losas, -33, 0, 0, 18, 0.05, 26, false);
  caja(g, mat.caliza, -36, 0, -6, 2.4, 1.2, 2.4); caja(g, mat.bronce, -36, 1.2, -6, 0.22, 6, 0.22); caja(g, mat.bronce, -36, 5.6, -6, 0.2, 0.2, 2.6);
  const sierpe = new THREE.Mesh(new THREE.TorusKnotGeometry(0.45, 0.08, 64, 6, 2, 5), mat.bronce); sierpe.scale.set(1, 4.5, 1); sierpe.position.set(-36, 4, -6); g.add(sierpe);
  olivo(g, mat, -30, 8, 0.9, 0, 7);
  // restos visibles hoy (solo en la vista «Hoy»): muros bajos de la primera iglesia y del vestíbulo
  const gR = new THREE.Group(); g.add(gR); e4.ruinas = gR;
  for (const [a, b] of [[[-5, -5], [5, -5]], [[5, -5], [5, 5]], [[-9, -5], [-5, -5]], [[-9, 5], [-5, 5]], [[-9, -5], [-9, 5]]]) muro(gR, mat.caliza, a, b, 0.6, 0.7, 0.05);
  e4.rotulos = [
    [[-8.5, 13.6, 0], 'Memorial de Moisés', 'reabierto en octubre de 2016'],
    [[-13.5, 0.5, -8.5], 'Mosaicos del siglo VI', 'el del baptisterio, hacia 530'],
    [[2.6, 6.4, -1], 'Presbiterio', 'la primera iglesia, de tres ábsides'],
    [[-36, 7.2, -6], 'Serpiente de bronce', 'en forma de cruz (Nm 21,9; Jn 3,14)'],
    [[-30, 3.4, 8], 'Olivo de Juan Pablo II', 'plantado en 2000'],
    [[-8.5, 9.6, -13.5], 'Franja de luz', 'proporciones aproximadas']
  ];
}

// ---------------------------------------------------------------- mobiliario de cada época (piezas sencillas y documentadas en la época; su colocación es hipotética)
function cilindro(g, mat, x, y, z, r1, r2, h, seg = 16) { const o = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), mat); o.position.set(x, y + h / 2, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; }
// tinaja o cántaro: perfil girado
function vasija(g, mat, x, y, z, alto = 0.7, ancho = 0.28) {
  const pts = [[0, 0], [ancho * 0.55, 0.02], [ancho, alto * 0.35], [ancho * 0.92, alto * 0.7], [ancho * 0.45, alto * 0.88], [ancho * 0.4, alto], [ancho * 0.48, alto * 1.03]].map(([a, b]) => new THREE.Vector2(a, b));
  const o = new THREE.Mesh(new THREE.LatheGeometry(pts, 18), mat); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o;
}
// lámpara de aceite de barro con su llama
function lamparita(g, mat, llama, x, y, z) {
  const o = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), mat); o.scale.set(1.4, 0.55, 1); o.position.set(x, y + 0.035, z); g.add(o);
  const f = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.06, 8), llama); f.position.set(x + 0.09, y + 0.08, z); g.add(f);
}
function estera(g, mat, x, z, w, d, rot = 0, y = 0) { const o = caja(g, mat, x, y, z, w, 0.025, d, false); o.rotation.y = rot; return o; }
function esteraEnrollada(g, mat, x, z, largo, rot = 0) { const o = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, largo, 14), mat); o.rotation.set(0, rot, Math.PI / 2); o.position.set(x, 0.16, z); o.castShadow = true; g.add(o); }
function banco(g, mat, x, y, z, largo, rot = 0, alto = 0.45, fondo = 0.4, respaldo = false) {
  const b = new THREE.Group(); b.position.set(x, y, z); b.rotation.y = rot; g.add(b);
  caja(b, mat, 0, alto - 0.07, 0, largo, 0.07, fondo);
  for (const sx of [-1, 1]) caja(b, mat, sx * (largo / 2 - 0.12), 0, 0, 0.08, alto - 0.07, fondo - 0.06);
  if (respaldo) { caja(b, mat, 0, alto + 0.15, fondo / 2 - 0.04, largo, 0.35, 0.05); for (const sx of [-1, 1]) caja(b, mat, sx * (largo / 2 - 0.12), alto, fondo / 2 - 0.04, 0.08, 0.5, 0.06); }
  return b;
}
// candelero de bronce para muchas lámparas (polykandelon), colgado de una cadena
function polycandelon(g, e, x, yTecho, z, yAro = 3.4) {
  const { bronce, vidrio, llama } = e.mat;
  const cad = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, yTecho - yAro, 4), bronce); cad.position.set(x, (yTecho + yAro) / 2, z); g.add(cad);
  const aro = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.025, 6, 24), bronce); aro.rotation.x = Math.PI / 2; aro.position.set(x, yAro, z); g.add(aro);
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4, px = x + Math.cos(a) * 0.42, pz = z + Math.sin(a) * 0.42;
    const v = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.03, 0.13, 10), vidrio); v.position.set(px, yAro - 0.03, pz); g.add(v);
    const f = new THREE.Mesh(new THREE.ConeGeometry(0.015, 0.05, 6), llama); f.position.set(px, yAro + 0.06, pz); g.add(f);
  }
}


// ---------------------------------------------------------------- texturas a escala real (proyección según la cara)
// Cada cara toma las coordenadas del mundo en el plano al que mira: así la piedra tiene el mismo tamaño en todos los muros.
escena.updateMatrixWorld(true);
{
  const p = new THREE.Vector3(), nn = new THREE.Vector3(), mN = new THREE.Matrix3();
  escena.traverse((o) => {
    if (!o.isMesh || !o.material.map || !o.material.userData.metros) return;
    const geo = o.geometry, pos = geo.attributes.position, nor = geo.attributes.normal;
    if (!nor) geo.computeVertexNormals();
    const { metros, centrar } = o.material.userData, k = centrar ? metros / 2 : 0;
    const uv = new Float32Array(pos.count * 2); mN.getNormalMatrix(o.matrixWorld);
    for (let i = 0; i < pos.count; i++) {
      p.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld);
      nn.fromBufferAttribute(geo.attributes.normal, i).applyMatrix3(mN);
      const ax = Math.abs(nn.x), ay = Math.abs(nn.y), az = Math.abs(nn.z);
      let u, v;
      if (ay >= ax && ay >= az) { u = p.x; v = -p.z; } else if (ax >= az) { u = p.z; v = p.y; } else { u = p.x; v = p.y; }
      uv[i * 2] = (u + k) / metros; uv[i * 2 + 1] = (v + k) / metros;
    }
    geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  });
}

// ---------------------------------------------------------------- rótulos HTML
const capaRotulos = $('#rotulos');
// en «Todas», un solo rótulo por capa; en cada época, sus rótulos de detalle
const CAPAS = [[[-40, 0.5, 16], 'Tiempo de Moisés', 'la cima'], [[-22, 3, 7.5], 'Siglo IV', 'el primer memorial'], [[-40, 3.2, 20], 'Siglo VI', 'el monasterio'], [[-24, 8, 13.5], '2016 · Hoy', 'el Memorial de Moisés']];
epocas.forEach((e, i) => { e.rotulos = [...e.rotulos.map((r) => [...r, false]), [...CAPAS[i], true]].map(([p, t, s, capa]) => {
  const el = document.createElement('div'); el.className = 'ct-rotulo';
  el.innerHTML = `<span>${t}${s ? `<i>${s}</i>` : ''}</span>`; capaRotulos.appendChild(el);
  if (capa) el.classList.add('ct-rotulo--capa');
  return { p: new THREE.Vector3(...p), el, capa };
}); });
const v = new THREE.Vector3();
function colocaRotulos() {
  const w = contenedor.clientWidth, h = contenedor.clientHeight;
  epocas.forEach((e, i) => e.rotulos.forEach((r) => {
    const visible = e.g.visible && e.opacidad > 0.6 && (fase === 'todas' ? r.capa : !r.capa && i === fase);
    v.copy(r.p); v.y += e.y; v.project(camara);
    const dentro = v.z < 1 && Math.abs(v.x) < 1.05 && Math.abs(v.y) < 1.05;
    r.el.classList.toggle('es-oculto', !(visible && dentro));
    r.el.style.transform = `translate(${((v.x + 1) / 2) * w}px, ${((1 - v.y) / 2) * h}px)`;
  }));
}

// ---------------------------------------------------------------- textos de cada época
const ET = { dato: 'Dato arqueológico', biblia: 'Texto bíblico', tradicion: 'Tradición', hipotesis: 'Hipótesis' };
const FICHAS = [
  { fase: 'I · Tiempo de Moisés', titulo: 'La cima',
    texto: '<p>Una montaña desnuda que mira al valle del Jordán y a la tierra prometida.</p><p>Moisés subió al monte Nebo y el Señor le mostró toda la tierra. Allí murió, y «nadie conoce su sepulcro hasta hoy» (Dt 34,1-6).</p><p class="ct-cita">«Te la he hecho ver con tus ojos, pero no entrarás en ella».<br><small>Deuteronomio 34,4</small></p>',
    et: ['biblia', 'tradicion'], base: 'Cima y matorral: forma aproximada.' },
  { fase: 'II · Siglo IV', titulo: 'El primer memorial',
    texto: '<p>En la segunda mitad del siglo IV se levantó en la cima una pequeña iglesia en recuerdo de Moisés: cuadrada por fuera, con tres ábsides por dentro. Delante tenía un vestíbulo con salas funerarias y un patio con pórticos. En una sala del vestíbulo los monjes enseñaban a los peregrinos un cenotafio de Moisés.</p><p>La peregrina Egeria la visitó.</p>',
    et: ['dato', 'tradicion', 'hipotesis'], base: 'Planta según la descripción de M. Piccirillo (SBF). No he encontrado medidas publicadas a mano: tamaños, alturas y cubiertas son aproximados.' },
  { fase: 'III · Siglo VI', titulo: 'El monasterio',
    texto: '<p>La primera iglesia se convirtió en el presbiterio de una basílica de tres naves, construida sobre el antiguo patio. Al norte se añadió una capilla baptismal, un metro más baja, cuyo mosaico se terminó en agosto de 530; al sur, un nuevo baptisterio, terminado en 597. Alrededor creció un gran monasterio con patios.</p><p>Las excavaciones de 2012-2014 muestran que los monjes siguieron allí en época omeya y abasí (siglos VII-IX).</p>',
    et: ['dato', 'hipotesis'], base: 'Orden de las fases y fechas: M. Piccirillo (SBF) y D. Bianchi (2021). Medidas, situación exacta de las capillas y planta del monasterio: aproximadas.' },
  { fase: 'IV · 2016 · Hoy', titulo: 'El Memorial de Moisés',
    texto: '<p>Un edificio moderno protege la basílica antigua y sus mosaicos. Reabrió en octubre de 2016, tras unos diez años de obras. Michele Piccirillo, que trabajó aquí desde 1976, está enterrado en el lugar.</p><p>En la explanada, la escultura de la serpiente de bronce en forma de cruz mira al valle (Nm 21,9; Jn 3,14). Juan Pablo II plantó un olivo junto a la iglesia en el año 2000.</p>',
    et: ['dato'], base: 'Forma y proporciones del edificio actual y situación de la escultura y el olivo: aproximadas.' },
  { fase: 'Las cuatro épocas', titulo: 'Una cima, cuatro capas',
    texto: '<p>Cuatro momentos en la misma cima: la montaña de Moisés, el primer memorial del siglo IV, la basílica y el monasterio del VI, y el Memorial de hoy.</p><p>Aquí las capas están separadas para verlas; en la realidad se apoyan unas sobre los restos de las otras. Elige una época abajo.</p>',
    et: ['dato', 'tradicion', 'hipotesis'], base: 'Excavaciones del SBF: S. Saller y B. Bagatti (1933-1937), V. Corbo, M. Piccirillo; D. Bianchi (2012-2014).' }
];
function ponFicha(i) {
  const f = FICHAS[i];
  $('#f-fase').textContent = f.fase; $('#f-titulo').textContent = f.titulo; $('#f-texto').innerHTML = f.texto;
  $('#f-etiquetas').innerHTML = f.et.map((k) => `<li class="ct-et ct-et--${k}">${ET[k]}</li>`).join('');
  $('#f-base').textContent = f.base;
}

// ---------------------------------------------------------------- estados: todas separadas, o una época en su sitio
const SEPARACION = [0, 4, 15, 30];
let fase = 'todas';
const camObj = { pos: new THREE.Vector3(), mira: new THREE.Vector3() };
const VISTAS = {
  todas: [[105, 68, 120], [-12, 18, 0]],
  0: [[30, 26, 42], [-12, 0, -2]], 1: [[22, 20, 30], [-8, 1, -1]], 2: [[42, 40, 56], [-12, 2, -2]], 3: [[34, 32, 46], [-12, 3, -2]]
};
let vuelo = 0, tejados = false;
function ponFase(f) {
  fase = f;
  document.querySelectorAll('[data-fase]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.fase === String(f))));
  epocas.forEach((e, i) => {
    if (f === 'todas') { e.objetivo = SEPARACION[i]; e.opMeta = 1; e.opTechoMeta = 1; }
    else { const k = Number(f); e.objetivo = 0; e.opMeta = i === k ? 1 : 0; e.opTechoMeta = tejados ? 1 : 0.1; }
  });
  e4.ruinas.visible = f === 3;
  ponFicha(f === 'todas' ? 4 : Number(f));
  const [p, m] = VISTAS[f]; camObj.pos.set(...p); camObj.mira.set(...m); camObj.pos.sub(camObj.mira).multiplyScalar(factorVista()).add(camObj.mira); vuelo = quieto ? 0.001 : 1.6;
}
document.querySelectorAll('[data-fase]').forEach((b) => b.addEventListener('click', () => ponFase(b.dataset.fase === 'todas' ? 'todas' : Number(b.dataset.fase))));
mandos.addEventListener('start', () => { vuelo = 0; });

function aplicaOpacidad(e) {
  e.g.visible = e.opacidad > 0.01;
  const fantasma = e.opacidad < 0.99;
  Object.values(e.mat).forEach((m) => {
    if (m === e.mat.cristal) { m.opacity = 0.22 * e.opacidad; return; }
    if (m === e.mat.vidrio) { m.opacity = 0.6 * e.opacidad; return; }
    if (m === e.mat.red) { m.opacity = e.opacidad; return; }
    if (m.transparent !== fantasma) { m.transparent = fantasma; m.depthWrite = !fantasma; m.needsUpdate = true; }
    m.opacity = e.opacidad;
  });
  e.g.traverse((o) => { if (o.isMesh) o.castShadow = !fantasma; });
  aplicaTechos(e);
}
function aplicaTechos(e) {
  e.techos.forEach((o) => { const op = e.opacidad * Math.max(e.opTecho, o.userData.min || 0), fantasma = op < 0.99; const m = o.material; if (m.transparent !== fantasma) { m.transparent = fantasma; m.depthWrite = !fantasma; m.needsUpdate = true; } m.opacity = op; o.castShadow = !fantasma; });
}

// ---------------------------------------------------------------- herramientas
const bCortar = $('#cortar');
bCortar.addEventListener('click', () => {
  cortado = !cortado; bCortar.setAttribute('aria-pressed', String(cortado));
  epocas.forEach((e) => [...Object.values(e.mat), ...e.techos.map((o) => o.material)].forEach((m) => { m.clippingPlanes = cortado && !m.userData.sinCorte ? planos : []; m.needsUpdate = true; }));
});
const bEtiquetas = $('#etiquetas');
bEtiquetas.addEventListener('click', () => { const ver = bEtiquetas.getAttribute('aria-pressed') !== 'true'; bEtiquetas.setAttribute('aria-pressed', String(ver)); document.body.classList.toggle('sin-etiquetas', !ver); });
const bTejados = $('#tejados');
bTejados.addEventListener('click', () => { tejados = !tejados; bTejados.setAttribute('aria-pressed', String(tejados)); if (fase !== 'todas') epocas.forEach((e) => { e.opTechoMeta = tejados ? 1 : 0.1; }); });
let girar = false; const bGirar = $('#girar');
bGirar.addEventListener('click', () => { girar = !girar; bGirar.setAttribute('aria-pressed', String(girar)); mandos.autoRotate = girar; mandos.autoRotateSpeed = 0.6; });

const PROMPT = {
  todas: 'una lámina de corte arquitectónico «exploded view» con cuatro capas separadas en vertical sobre la cima rocosa del monte Nebo, de abajo arriba: (1) la cima desnuda con rocas y matorral; (2) una pequeña iglesia cuadrada del siglo IV con tres ábsides interiores, vestíbulo y patio porticado; (3) una basílica de tres naves del siglo VI con capillas baptismales a los lados, suelos de mosaico y un monasterio de celdas alrededor; (4) arriba, el edificio moderno de piedra que protege la basílica, y en la explanada una escultura de bronce de una serpiente enroscada en una cruz',
  0: 'la cima rocosa del monte Nebo en corte, sin construcciones: roca caliza, piedras sueltas y matorral bajo, y al fondo, muy abajo, el valle del Jordán, el mar Muerto y Jericó, con luz de atardecer',
  1: 'una pequeña iglesia del siglo IV en la cima del monte Nebo, en corte: cuadrada por fuera, de piedra caliza, con tres ábsides semicirculares por dentro, suelo de mosaico, un vestíbulo con salas funerarias y una tumba simbólica, y un patio con pórticos de columnas; el valle del Jordán al fondo',
  2: 'el monasterio bizantino del monte Nebo en el siglo VI, en corte: basílica de tres naves con columnas y la vieja iglesia de tres ábsides como presbiterio, una capilla baptismal más baja al norte con pila y suelos de mosaico con escenas de caza y pastoreo, otro baptisterio al sur, y alrededor celdas y patios de monjes con muros de piedra',
  3: 'el Memorial de Moisés en el monte Nebo hoy, en corte: un edificio moderno de piedra clara con tejado a dos aguas y una franja de ventanas que cubre la basílica antigua, con sus columnas y suelos de mosaico bizantinos; en la explanada, una escultura de bronce de una serpiente enroscada en un bastón en forma de cruz, y un olivo'
};


const bCaptura = $('#captura'), dialogo = $('#dialogo');
bCaptura.addEventListener('click', () => {
  document.body.classList.add('sin-rotulos');
  render.render(escena, camara);
  const nombre = `nebo-corte-${fase === 'todas' ? 'todas' : ['cima', 'siglo-IV', 'siglo-VI', 'hoy'][fase]}.png`;
  const a = document.createElement('a'); a.download = nombre; a.href = render.domElement.toDataURL('image/png'); a.click();
  document.body.classList.remove('sin-rotulos');
  $('#d-nombre').textContent = nombre;
  $('#d-prompt').value = `Convierte esta maqueta 3D en una ilustración de corte arquitectónico al estilo de las láminas de National Geographic: ${PROMPT[fase]}. Mantén exactamente la misma forma, planta, proporciones, posición y punto de vista de la maqueta; no añadas edificios, torres, cúpulas ni elementos que no estén en ella. Estilo: ilustración técnica pintada a mano, hiperrealista, luz cálida de tarde, fondo claro neutro, el terreno cortado mostrando los estratos de tierra rojiza y roca caliza. Sin texto, sin rótulos, sin personas en primer plano. Nada anacrónico.`;
  dialogo.showModal();
});
$('#d-cerrar').addEventListener('click', () => dialogo.close());
$('#d-copiar').addEventListener('click', async () => { try { await navigator.clipboard.writeText($('#d-prompt').value); $('#d-copiar').textContent = 'Copiado'; } catch { $('#d-prompt').select(); } setTimeout(() => { $('#d-copiar').textContent = 'Copiar el texto'; }, 1800); });

// ---------------------------------------------------------------- bucle
function ajusta() {
  const w = contenedor.clientWidth, h = contenedor.clientHeight;
  render.setSize(w, h, false); render.domElement.style.width = w + 'px'; render.domElement.style.height = h + 'px';
  camara.aspect = w / h;
  camara.fov = w < 900 ? 44 : 32; // en el móvil, más campo
  if (w < 900 && !document.documentElement.classList.contains('incrustado') && !document.documentElement.classList.contains('sin-ficha')) camara.setViewOffset(w, h, 0, h * 0.16, w, h); else camara.clearViewOffset();
  camara.updateProjectionMatrix();
}
// las vistas están pensadas para una pantalla ancha: en el móvil (vertical) la cámara se aleja y en el artículo (sin paneles) se acerca
function factorVista() { const k = 0.51 / (Math.tan(camara.fov * Math.PI / 360) * camara.aspect); return Math.pow(Math.min(2.6, Math.max(0.72, k)), 0.9) * (k > 1 && document.documentElement.classList.contains('sin-ficha') ? 0.8 : 1); }
addEventListener('resize', ajusta); ajusta();

camara.position.set(108, 70, 124); mandos.target.set(-12, 18, 0);
epocas.forEach((e) => { e.opacidad = 1; e.opMeta = 1; });
ponFase('todas');

// ---------------------------------------------------------------- dentro del artículo de «Piedras que hablan» (?incrustado=1&l=xx)
// El artículo manda la época que se está leyendo con postMessage({ corte: 0..3 | 'todas' }).
const PARAM = new URLSearchParams(location.search), INCRUSTADO = PARAM.has('incrustado');
if (INCRUSTADO || matchMedia('(max-width: 900px)').matches) { render.setPixelRatio(Math.min(devicePixelRatio, 1.5)); sol.shadow.mapSize.set(2048, 2048); } // más ligero en el móvil
if (PARAM.has('pagina')) mandos.enableZoom = false; // dentro del artículo, la rueda baja por la página
if (INCRUSTADO) {
  document.body.classList.add('incrustado');
  if ((PARAM.get('l') || 'es') !== 'es') document.body.classList.add('sin-etiquetas'); // los rótulos están en español
  mandos.enableZoom = false; // la rueda del ratón mueve la página, no la cámara
  if (matchMedia('(pointer: coarse)').matches) { mandos.enabled = false; render.domElement.style.touchAction = 'pan-y'; } // en el móvil, el dedo desplaza la página
  ajusta();
}

// el artículo manda la época que se está leyendo
addEventListener('message', (ev) => {
  if (ev.origin !== location.origin || !ev.data || ev.data.corte === undefined) return;
  const f = ev.data.corte === 'todas' ? 'todas' : Number(ev.data.corte);
  if (f !== fase && (f === 'todas' || epocas[f])) ponFase(f);
});

const reloj = new THREE.Clock();
render.setAnimationLoop(() => {
  const dt = Math.min(reloj.getDelta(), 0.05);
  const k = quieto ? 1 : 1 - Math.pow(0.002, dt);
  epocas.forEach((e, i) => {
    e.y += (e.objetivo - e.y) * k; e.g.position.y = e.y;
    const antes = e.opacidad; e.opacidad += (e.opMeta - e.opacidad) * k;
    if (Math.abs(antes - e.opacidad) > 0.001 || (e.opMeta === 0 && e.g.visible && e.opacidad < 0.02)) aplicaOpacidad(e);
    const tAntes = e.opTecho; e.opTecho += (e.opTechoMeta - e.opTecho) * k;
    if (Math.abs(tAntes - e.opTecho) > 0.001) aplicaTechos(e);
    if (i === 0) terreno.position.y = 0;
  });
  if (vuelo > 0) {
    const kk = quieto ? 1 : 1 - Math.pow(0.02, dt);
    camara.position.lerp(camObj.pos, kk); mandos.target.lerp(camObj.mira, kk);
    vuelo -= dt; if (camara.position.distanceTo(camObj.pos) < 0.1) vuelo = 0;
  }
  mandos.update();
  render.render(escena, camara);
  colocaRotulos();
});
