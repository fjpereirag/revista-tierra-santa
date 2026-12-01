// BELÉN EN CORTE (PRUEBA) · lámina 3D tipo «corte» con las cuatro épocas de la gruta de la Natividad
// Unidades: metros. Ejes: x = este, z = sur, y = altura. La gruta (≈ 12,3 × 3,15 m) está en el origen; el corte la parte a lo largo.
// Medidas documentadas (CMHL): basílica de Constantino ≈ 26,5-27,7 × 26,8 m, nave 10,4 m, columnatas de 9 columnas, atrio ≈ 27 m con pórticos
// de 3,5 m, octógono de 18,6 m (lado 7,9 m; en debate); basílica de Justiniano 53,2 × 26,8 m, nártex 26,8 × 6 m, 4 filas de 11 columnas a 2,7 m,
// ábsides de 8,4 m de diámetro y 4,5 de fondo, muros de ~1 m. Alturas, cubiertas, cúpula del crucero, casa del s. I y Santa Catalina: aproximados.
import * as THREE from './vendor/three.module.min.js';
import { OrbitControls } from './vendor/OrbitControls.js';
import { RoomEnvironment } from './vendor/RoomEnvironment.js';
import { TEX } from './texturas.js?v=20261130b1';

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
// aquí el cuadrante se desplaza: se quita lo que queda al este de x = -16 y al sur de z = 0 (parte la gruta a lo largo)
const CORTE = { x: -16, z: 0 };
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
    mampuesto: conTextura(TEX.mampuesto), relleno: conTextura(TEX.relleno), calizaRosa: conTextura(TEX.caliza, { color: 0xe8b5a0 }),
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
// ---------------------------------------------------------------- terreno: colina de caliza de Belén con la gruta excavada
// La gruta (12,3 × 3,15 m, eje oeste-este) queda en el origen, bajo la cabecera de las iglesias; el corte la parte a lo largo.
const GRUTA = { x0: -6.15, x1: 6.15, z0: -1.6, z1: 1.6, y0: -3.6, y1: -0.6 };
const HUECOS = [GRUTA, { x0: -10, x1: -6.15, z0: -1.2, z1: 1.2, y0: -3.6, y1: 0.5 }]; // bajada a la gruta desde el oeste (s. I, hipótesis)
const LIM = { x0: -72, x1: 22, z0: -34, z1: 26 };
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
  bloque(honda, -9, -4);
  bloque(roca, -4, -0.35, HUECOS);
  bloque(tierra, -0.35, 0, HUECOS);
  const suelo = new THREE.Mesh(new THREE.PlaneGeometry(700, 700), conTextura(TEX.arena, {}, false));
  suelo.rotation.x = -Math.PI / 2; suelo.position.y = -9.05; suelo.receiveShadow = true; terreno.add(suelo);
}
// semicilindro de ábside: «hacia» = 'E', 'N' o 'S'
function abside(g, mat, x, z, r, h, hacia, y = 0) {
  const th = { E: 0, N: Math.PI / 2, S: -Math.PI / 2 }[hacia];
  const a = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 24, 1, true, th, Math.PI), mat); a.position.set(x, y + h / 2, z); a.castShadow = true; g.add(a);
  const ph = { E: Math.PI / 2, N: Math.PI, S: 0 }[hacia];
  const b = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 10, ph, Math.PI, 0, Math.PI / 2), mat); b.position.set(x, y + h, z); g.add(b); return b;
}

// ---- I · siglo I: una gruta de la aldea, usada como establo o vivienda, con una casa delante (disposición hipotética)
const e1 = nuevaEpoca();
{
  const { g, mat } = e1; const Y = -3.6;
  for (let k = 0; k < 9; k++) caja(g, mat.caliza, -9.8 + k * 0.4, Y, 0, 0.4, 3.6 - (k + 1) * 0.4 + 0.001, 2.4);
  // casa sencilla delante de la bajada
  muro(g, mat.mampuesto, [-18, -6], [-10.5, -6], 2.6, 0.6); muro(g, mat.mampuesto, [-18, -6], [-18, 4], 2.6, 0.6, 0, 1.1);
  muro(g, mat.mampuesto, [-10.5, -6], [-10.5, 4], 2.6, 0.6, 0, 1.2); muro(g, mat.mampuesto, [-18, 4], [-10.5, 4], 2.6, 0.6);
  for (let i = 0; i < 5; i++) caja(g, mat.vigas, -17.2 + i * 1.6, 2.6, -1, 0.18, 0.18, 10.4);
  techo(e1, caja(g, mat.barro, -14.2, 2.78, -3.4, 7.6, 0.24, 5));
  // dentro de la gruta: pesebre tallado en la roca, paja, tinajas, lámpara
  caja(g, mat.caliza, 3.6, Y, -1.05, 1.6, 0.75, 0.75); caja(g, mat.barro, 3.6, Y + 0.6, -1.05, 1.3, 0.12, 0.5, false);
  estera(g, mat.estera, -1.5, -0.8, 1.9, 0.9, 0, Y); estera(g, mat.estera, 0.6, -0.9, 1.9, 0.9, 0.06, Y);
  for (let i = 0; i < 3; i++) vasija(g, mat.ceramica, -4.6 + i * 0.6, Y, -1.1, 0.75, 0.26);
  caja(g, mat.caliza, 5.5, Y, -1.2, 0.5, 0.9, 0.5); lamparita(g, mat.ceramica, mat.llama, 5.5, Y + 0.9, -1.2);
  // olivos y una cisterna en la ladera
  let s = 1; for (const [x, z] of [[-30, -18], [-24, -26], [-36, -8], [8, -18], [14, -10], [-44, -22], [2, -27]]) olivo(g, mat, x, z, 0.9, 0, s++);
  const brocal = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.55, 0.6, 14, 1, true), mat.mampuesto); brocal.position.set(-22, 0.3, -6); g.add(brocal);
  e1.rotulos = [
    [[-1, -1.2, -1.2], 'Gruta excavada en la roca', '≈ 12,3 × 3,15 m'],
    [[3.6, -2.4, -1.05], 'Pesebre', 'Lc 2,7 · forma hipotética'],
    [[-8, -0.4, 0], 'Bajada a la gruta', 'hipótesis'],
    [[-14.2, 3.4, -6], 'Casa delante de la gruta', 'hipótesis'],
    [[-22, 1.2, -6], 'Cisterna', 'hipótesis']
  ];
}

// columnatas de una basílica de cinco naves: cuatro filas de columnas a lo largo de x
function columnatas(g, M, xs, alto, r, fuste) { for (const z of [-9.3, -5.2, 5.2, 9.3]) for (const x of xs) columna(g, M, x, z, alto, r, 0, fuste); }

// ---- II · 339: la basílica de Constantino (atrio, basílica casi cuadrada y octógono sobre la gruta)
const e2 = nuevaEpoca();
{
  const { g, mat } = e2; const XB0 = -37, XB1 = -9.3, ZW = 13.4;
  caja(g, mat.mosaicoBiz, (XB0 + XB1) / 2, 0, 0, XB1 - XB0, 0.05, ZW * 2, false);
  muro(g, mat.caliza, [XB0, -ZW - 0.5], [XB1, -ZW - 0.5], 8, 1); muro(g, mat.caliza, [XB0, ZW + 0.5], [XB1, ZW + 0.5], 8, 1);
  muro(g, mat.caliza, [XB0 - 0.5, -ZW - 1], [XB0 - 0.5, ZW + 1], 8, 1, 0, 3);
  columnatas(g, mat, Array.from({ length: 9 }, (_, i) => -33.8 + i * 2.8), 6, 0.3, mat.calizaRosa);
  for (const z of [-5.2, 5.2]) muro(g, mat.enlucido, [XB0, z], [XB1, z], 5, 0.5, 6);
  techo(e2, faldon(g, mat.teja, XB0 - 0.8, XB1, -5.8, 11, 0, 13)); techo(e2, faldon(g, mat.teja, XB0 - 0.8, XB1, 5.8, 11, 0, 13));
  techo(e2, faldon(g, mat.teja, XB0 - 0.8, XB1, -14.2, 7.8, -5.2, 9.6)); techo(e2, faldon(g, mat.teja, XB0 - 0.8, XB1, 14.2, 7.8, 5.2, 9.6));
  // octógono de 18,6 m (lado 7,9 m) sobre la gruta, según la opinión más extendida
  const V = octogono(18.6);
  losaOctogonal(g, mat.mosaicoBiz, 18.6, 0.06, 0);
  for (let i = 0; i < 8; i++) muro(g, mat.caliza, V[i], V[(i + 1) % 8], 12, 1, 0, i === ARISTA.O ? 10.4 : 0);
  const cub = new THREE.Mesh(new THREE.ConeGeometry(10.2, 5, 8, 1, true), mat.teja); cub.rotation.y = Math.PI / 8; cub.position.y = 14.5; g.add(cub); techo(e2, cub);
  // en el centro, gradas y un pretil alrededor de una abertura sobre la gruta (óculo de 3,85 m, en debate)
  losaOctogonal(g, mat.marmol, 9, 0.3, 0); losaOctogonal(g, mat.marmol, 6.4, 0.3, 0.3, 3.85);
  const pretil = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.1, 0.9, 8, 1, true), mat.marmol); pretil.rotation.y = Math.PI / 8; pretil.position.y = 1.05; g.add(pretil);
  const hueco = new THREE.Mesh(new THREE.CircleGeometry(1.9, 8), mat.oscuro); hueco.rotation.x = -Math.PI / 2; hueco.rotation.z = Math.PI / 8; hueco.position.y = 0.62; g.add(hueco);
  // atrio cuadrado de ~27 m con pórticos de 3,5 m
  const XA0 = -64, XA1 = -37;
  caja(g, mat.caliza, (XA0 + XA1) / 2, 0, 0, XA1 - XA0, 0.06, ZW * 2, false);
  muro(g, mat.caliza, [XA0, -ZW], [XA1, -ZW], 4, 0.8); muro(g, mat.caliza, [XA0, ZW], [XA1, ZW], 4, 0.8); muro(g, mat.caliza, [XA0, -ZW], [XA0, ZW], 4, 0.8, 0, 3);
  for (let i = 0; i < 6; i++) { const x = XA0 + 3.5 + i * 4; columna(g, mat, x, -ZW + 3.5, 3.6, 0.22); columna(g, mat, x, ZW - 3.5, 3.6, 0.22); }
  for (let i = 0; i < 4; i++) { const z = -ZW + 3.5 + i * 6.3; columna(g, mat, XA0 + 3.5, z, 3.6, 0.22); columna(g, mat, XA1 - 3.5, z, 3.6, 0.22); }
  for (const z of [-1, 1]) techo(e2, faldon(g, mat.teja, XA0, XA1, z * (ZW + 0.3), 4.2, z * (ZW - 3.8), 3.6));
  techo(e2, faldon(g, mat.teja, XA0 - 0.3, XA0 + 3.9, 0, 3.6, 0, 3.6));
  e2.rotulos = [
    [[0, -1.6, -1], 'La gruta', 'bajo el octógono'],
    [[0, 15.5, -4], 'Octógono', '18,6 m · lado 7,9 m · según la opinión más extendida'],
    [[0, 1.6, -2.2], 'Abertura sobre la gruta', 'óculo de 3,85 m · en debate'],
    [[-22, 12.4, -5.2], 'Basílica de cinco naves', '≈ 27 m · alturas hipotéticas'],
    [[-24, 0.3, -2.5], 'Mosaicos de suelo', 'hallados en 1934'],
    [[-50, 4.4, -13.4], 'Atrio', '≈ 27 m de lado · pórticos de 3,5 m']
  ];
}

// ---- basílica de Justiniano (s. VI), que es la de hoy: nártex, cinco naves y cabecera en trébol (53,2 × 26,8 m)
function justiniano(e, hoy) {
  const { g, mat } = e; const XN = -43.5, XF = -37.5, XC = -5.2, ZW = 13.4;
  const cubierta = mat.plomo;
  caja(g, hoy ? mat.losas : mat.mosaicoBiz, (XN + XC) / 2, 0, 0, XC - XN, 0.06, ZW * 2, false);
  // nártex de 26,8 × 6 m y fachada con tres puertas (hoy, la «puerta de la Humildad», muy baja)
  muro(g, mat.caliza, [XN - 0.5, -ZW - 1], [XN - 0.5, ZW + 1], 9, 1, 0, hoy ? 0 : 3);
  if (hoy) { caja(g, mat.oscuro, XN - 1.02, 0, 0, 0.05, 1.3, 0.8, false); }
  muro(g, mat.caliza, [XF, -ZW - 1], [XF, ZW + 1], 9, 1, 0, 3);
  techo(e, caja(g, cubierta, (XN + XF) / 2 - 0.5, 9, 0, 7.2, 0.3, ZW * 2 + 2));
  // muros laterales (originales) y columnatas: cuatro filas de 11 columnas de piedra rojiza, a 2,7 m
  muro(g, mat.caliza, [XN - 1, -ZW - 0.5], [XC, -ZW - 0.5], 9, 1); muro(g, mat.caliza, [XN - 1, ZW + 0.5], [XC, ZW + 0.5], 9, 1);
  columnatas(g, mat, Array.from({ length: 11 }, (_, i) => -34.4 + i * 2.7), 6, 0.3, mat.calizaRosa);
  for (const z of [-9.3, -5.2, 5.2, 9.3]) caja(g, mat.madera, (XF + XC) / 2, 6, z, XC - XF, 0.45, 0.5); // arquitrabes de cedro
  for (const z of [-5.2, 5.2]) muro(g, mat.caliza, [XF, z], [XC, z], 6, 0.6, 6.45);
  techo(e, faldon(g, cubierta, XF, 5.7, -5.9, 12.4, 0, 14.6)); techo(e, faldon(g, cubierta, XF, 5.7, 5.9, 12.4, 0, 14.6));
  techo(e, faldon(g, cubierta, XF, XC, -14.4, 8.8, -5.2, 10.6)); techo(e, faldon(g, cubierta, XF, XC, 14.4, 8.8, 5.2, 10.6));
  // cabecera en trébol: crucero sobre la gruta, brazos norte y sur, tres ábsides de 8,4 m de diámetro
  caja(g, mat.marmol, 0.25, 0, 0, 10.9, 0.35, 10.4, false); // bema, dos peldaños sobre la nave
  caja(g, mat.marmol, 0, 0, -9.3, 10.4, 0.3, 8.2, false); caja(g, mat.marmol, 0, 0, 9.3, 10.4, 0.3, 8.2, false);
  muro(g, mat.caliza, [5.7, -ZW - 1], [5.7, ZW + 1], 12, 1, 0, 8.4);
  for (const s of [-1, 1]) muro(g, mat.caliza, [XC, s * (ZW + 0.5)], [5.7, s * (ZW + 0.5)], 12, 1, 0, 8.4);
  techo(e, abside(g, mat.caliza, 6.2, 0, 4.2, 9, 'E')); techo(e, abside(g, mat.caliza, 0.25, -ZW - 1, 4.2, 9, 'N')); techo(e, abside(g, mat.caliza, 0.25, ZW + 1, 4.2, 9, 'S'));
  for (const [x, z] of [[-5.2, -5.2], [5.2, -5.2], [-5.2, 5.2], [5.2, 5.2]]) columna(g, mat, x, z, 6, 0.45, 0, mat.calizaRosa);
  for (const s of [-1, 1]) for (const x of [-2.6, 2.6]) columna(g, mat, x, s * 9.3, 6, 0.3, 0, mat.calizaRosa);
  techo(e, faldon(g, cubierta, -5.7, 5.7, -ZW - 1, 12.4, 0, 14.6)); techo(e, faldon(g, cubierta, -5.7, 5.7, ZW + 1, 12.4, 0, 14.6));
  caja(g, mat.marmol, 6.6, 0.35, 0, 1.2, 1, 2.2); // altar sobre la cuerda del ábside
}
const e3 = nuevaEpoca();
justiniano(e3, false);
{
  const { g, mat } = e3;
  const cup = new THREE.Mesh(new THREE.SphereGeometry(5.2, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat.plomo); cup.position.set(0, 12.4, 0); g.add(cup); techo(e3, cup);
  e3.rotulos = [
    [[0, -1.6, -1], 'La gruta', 'se baja desde los brazos norte y sur'],
    [[-20, 12.8, -5.2], 'Cinco naves', 'cuatro filas de 11 columnas de piedra rojiza'],
    [[0.25, 9.6, -14.4], 'Cabecera en trébol', 'ábsides de 8,4 m de diámetro'],
    [[-40.5, 9.6, -6], 'Nártex', '26,8 × 6 m · añadido ahora'],
    [[0, 17.8, 0], 'Cúpula del crucero', 'forma hipotética'],
    [[-20, 6.6, -9.3], 'Arquitrabes de cedro', 'de hacia el año 605']
  ];
}

// ---- IV · hoy: la misma basílica, restaurada (2013-2020), con la iglesia franciscana de Santa Catalina al norte
const e4 = nuevaEpoca();
justiniano(e4, true);
{
  const { g, mat } = e4;
  // iconostasio ante el ábside y lámparas
  caja(g, mat.madera, -4.6, 0.35, 0, 0.3, 5, 10.2); caja(g, mat.mosaicoOro, -4.78, 1.2, 0, 0.05, 3.2, 9.4, false);
  for (let i = 0; i < 5; i++) lamparita(g, mat.ceramicaClara, mat.llama, -20 + i * 3, 3, -1.5);
  // plaza del Pesebre al oeste
  caja(g, mat.losas, -58, 0, -4, 28, 0.06, 36, false);
  // iglesia franciscana de Santa Catalina, al norte (forma simplificada)
  const z0 = -31, z1 = -17.5;
  caja(g, mat.losas, -18, 0, (z0 + z1) / 2, 28, 0.06, z1 - z0, false);
  muro(g, mat.caliza, [-32, z0], [-4, z0], 13, 1); muro(g, mat.caliza, [-32, z1], [-4, z1], 13, 1, 0, 2.4);
  muro(g, mat.caliza, [-32, z0], [-32, z1], 13, 1, 0, 2.6); muro(g, mat.caliza, [-4, z0], [-4, z1], 13, 1);
  for (const x of [-26, -20, -14, -8]) for (const z of [-27.5, -21]) caja(g, mat.caliza, x, 0, z, 1, 10, 1);
  techo(e4, faldon(g, mat.teja, -32.5, -3.5, z0 - 0.6, 13, (z0 + z1) / 2, 16.4)); techo(e4, faldon(g, mat.teja, -32.5, -3.5, z1 + 0.6, 13, (z0 + z1) / 2, 16.4));
  for (let x = -29; x <= -7; x += 1.4) banco(g, mat.madera, x, 0.06, -24.25, 8, Math.PI / 2, 0.45, 0.45, true);
  // los mosaicos de Constantino, visibles bajo trampillas (solo en la vista «Hoy»)
  const gR = new THREE.Group(); g.add(gR); e4.ruinas = gR;
  caja(gR, mat.mosaicoBiz, -22, 0.07, -2.4, 6, 0.03, 2.6, false); caja(gR, mat.madera, -22, 0.1, -3.8, 6.2, 0.04, 0.12, false);
  e4.rotulos = [
    [[0, -1.6, -1], 'Gruta de la Natividad', 'la estrella de plata marca el lugar'],
    [[-44, 1.6, 0], 'Puerta de la Humildad', 'la entrada, rebajada'],
    [[-20, 14.8, -2.5], 'Basílica de la Natividad', 'la de Justiniano, restaurada en 2013-2020'],
    [[-4.6, 5.6, -3], 'Iconostasio', ''],
    [[-22, 0.4, -2.4], 'Mosaicos de Constantino', 'bajo trampillas'],
    [[-18, 16.8, -24.25], 'Santa Catalina', 'iglesia franciscana · forma simplificada'],
    [[-58, 0.6, -14], 'Plaza del Pesebre', '']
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


// ---- lámparas colgadas (colocación hipotética)
{
  for (let i = 0; i < 4; i++) polycandelon(e2.g, e2, -33 + i * 6, 11, -2.6, 5);
  for (let i = 0; i < 4; i++) polycandelon(e3.g, e3, -33 + i * 7, 12.4, -2.6, 5.5);
  for (let i = 0; i < 4; i++) polycandelon(e4.g, e4, -33 + i * 7, 12.4, -2.6, 5.5);
  for (const x of [-3, 0, 3]) polycandelon(e4.g, e4, x, -0.6, -0.8, -1.6);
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
const CAPAS = [[[-30, 0.5, 14], 'Siglo I', 'una gruta en la aldea'], [[-64, 4, 13.4], '339', 'la basílica de Constantino'], [[-44, 9, 14.4], 'Siglo VI', 'la basílica de Justiniano'], [[-44, 9, 14.4], 'Hoy', 'la basílica de la Natividad']];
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
  { fase: 'I · Siglo I', titulo: 'Una gruta en la aldea',
    texto: '<p>Belén era una aldea de Judea. Como en muchas casas de la zona, se usaban grutas como establo o vivienda. Desde el siglo II la tradición señala una de ellas como el lugar del nacimiento: la recogen san Justino y el Protoevangelio de Santiago.</p><p>María «lo acostó en un pesebre, porque no había sitio para ellos en la posada» (Lc 2,7).</p>',
    et: ['biblia', 'tradicion', 'hipotesis'], base: 'Gruta: ≈ 12,3 × 3,15 m hoy. Casa, bajada, pesebre y ajuar: disposición hipotética.' },
  { fase: 'II · 339', titulo: 'La basílica de Constantino',
    texto: '<p>Poco después de 325 se construyó sobre la gruta una basílica de cinco naves, con un gran atrio delante. Se consagró el 31 de mayo de 339. Sus mosaicos de suelo aparecieron en 1934.</p><p>Sobre la gruta se alzaba, según la opinión más extendida, un octógono con una abertura para mirar abajo. Bagatti y Weber veían más bien un ábside poligonal amplio: está en debate. Fue destruida en la revuelta samaritana de 529.</p>',
    et: ['dato', 'hipotesis'], base: 'Basílica ≈ 27 m de lado, nave de 10,4 m, columnatas de 9 columnas, atrio ≈ 27 m con pórticos de 3,5 m, octógono de 18,6 m (CMHL, según Avi-Yonah y Ovadiah). Alturas y cubiertas: hipótesis.' },
  { fase: 'III · Siglo VI', titulo: 'La basílica de Justiniano',
    texto: '<p>En el mismo lugar se levantó una basílica más grande, de unos 53 × 27 m, con nártex, cinco naves y la cabecera en forma de trébol sobre la gruta. A la gruta se baja por dos escaleras, desde los brazos norte y sur. Es la que ha llegado hasta hoy: sus muros laterales son los originales.</p><p>Según la tradición, en 614 los persas la respetaron al ver a los Magos vestidos a la persa en un mosaico.</p>',
    et: ['dato', 'tradicion', 'hipotesis'], base: 'Medidas, columnas (4 filas de 11, a 2,7 m), arquitrabes de cedro y ábsides de 8,4 m: CMHL. Cúpula del crucero y alturas: hipótesis.' },
  { fase: 'IV · Hoy', titulo: 'La basílica de la Natividad',
    texto: '<p>Es la misma basílica de Justiniano, decorada por los cruzados en el siglo XII y restaurada entre 2013 y 2020. La custodian juntos franciscanos, griegos ortodoxos y armenios. Se entra por una puerta muy baja, la de la Humildad.</p><p>Al lado está la iglesia franciscana de Santa Catalina, y delante, la plaza del Pesebre.</p><p class="ct-cita">«Lo acostó en un pesebre, porque no había sitio para ellos en la posada».<br><small>Lucas 2,7</small></p>',
    et: ['dato'], base: 'Basílica: medidas del CMHL. Santa Catalina y la plaza: forma y tamaño simplificados.' },
  { fase: 'Las cuatro épocas', titulo: 'Una gruta, cuatro capas',
    texto: '<p>Cuatro momentos de la misma memoria sobre la misma gruta: la aldea del siglo I, la basílica de Constantino, la de Justiniano y la de hoy, que es la misma de Justiniano.</p><p>Aquí las capas están separadas para verlas; en la realidad se apoyan unas sobre los restos de las otras. Elige una época abajo.</p>',
    et: ['dato', 'tradicion', 'hipotesis'], base: 'Excavaciones de R. Hamilton (1932), W. Harvey (1934) y B. Bagatti (SBF, 1949).' }
];
function ponFicha(i) {
  const f = FICHAS[i];
  $('#f-fase').textContent = f.fase; $('#f-titulo').textContent = f.titulo; $('#f-texto').innerHTML = f.texto;
  $('#f-etiquetas').innerHTML = f.et.map((k) => `<li class="ct-et ct-et--${k}">${ET[k]}</li>`).join('');
  $('#f-base').textContent = f.base;
}

// ---------------------------------------------------------------- estados: todas separadas, o una época en su sitio
const SEPARACION = [0, 8, 27, 48];
let fase = 'todas';
const camObj = { pos: new THREE.Vector3(), mira: new THREE.Vector3() };
const VISTAS = {
  todas: [[150, 100, 175], [-22, 30, 0]],
  0: [[13, 9, 19], [-4, -2.2, -1]], 1: [[42, 38, 56], [-18, 3, -2]], 2: [[42, 38, 56], [-16, 3, -2]], 3: [[48, 44, 64], [-18, 3, -6]]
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
  todas: 'una lámina de corte arquitectónico «exploded view» con cuatro capas separadas en vertical sobre una gruta alargada excavada en roca caliza, de abajo arriba: (1) la gruta del siglo I con un pesebre de piedra y una casa baja delante; (2) la basílica de Constantino (339) de cinco naves con atrio porticado y un octógono sobre la gruta; (3) la basílica de Justiniano (siglo VI) de cinco naves con columnas rojizas, nártex y cabecera en trébol con tres ábsides; (4) arriba, la misma basílica hoy, con tejado de plomo, la iglesia de Santa Catalina al lado y la plaza delante',
  0: 'una gruta de Belén del siglo I en corte: cueva alargada excavada en la roca caliza usada como establo, con un pesebre tallado en la piedra, paja, tinajas de barro y una lámpara de aceite; una bajada con escalones y una casa baja de piedra delante; olivos en la ladera, luz cálida de noche',
  1: 'la basílica de Constantino en Belén (año 339) en corte: atrio cuadrado con pórticos de columnas, basílica de cinco naves con cuatro filas de columnas y suelo de mosaico geométrico, tejado de teja a dos aguas, y al este un gran octógono de piedra sobre la gruta, con gradas y una abertura central desde la que se mira la gruta',
  2: 'la basílica de Justiniano en Belén (siglo VI) en corte: nártex, cinco naves con cuatro filas de columnas monolíticas de piedra rojiza con capiteles corintios y arquitrabes de madera de cedro, cabecera en forma de trébol con tres ábsides semicirculares sobre la gruta, tejado de plomo; la gruta debajo, alargada, excavada en la roca',
  3: 'la basílica de la Natividad de Belén hoy en corte: la basílica de cinco naves de Justiniano con columnas rojizas, iconostasio dorado, lámparas colgadas, tejado de plomo, entrada por una puerta muy baja; al lado, una iglesia franciscana de piedra clara; delante, una plaza enlosada; la gruta debajo, con una estrella de plata'
};


const bCaptura = $('#captura'), dialogo = $('#dialogo');
bCaptura.addEventListener('click', () => {
  document.body.classList.add('sin-rotulos');
  render.render(escena, camara);
  const nombre = `belen-corte-${fase === 'todas' ? 'todas' : ['siglo-I', '339', 'siglo-VI', 'hoy'][fase]}.png`;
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

camara.position.set(155, 105, 180); mandos.target.set(-22, 30, 0);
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
