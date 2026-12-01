// NAZARET EN CORTE (PRUEBA) · lámina 3D tipo «corte» con las cuatro épocas de la gruta de la Anunciación
// Unidades: metros. Ejes: x = este, z = sur (el norte es -z), y = altura. La gruta está en el origen, donde se cruzan los planos del corte.
// Medidas documentadas: gruta ~5,5 (N-S) × 6,14 (O-E) m (Custodia); pila escalonada ~2 m de lado y 1,6 de hondo (Custodia);
// iglesia bizantina 39,6 × 19,5 m con el atrio, nave de 8 m, ábside de radio 3,06 m, sacristía norte 7,92 × 4,20 m (CMHL, según Bagatti);
// conjunto con el monasterio ~48 × 27 m (Custodia); catedral cruzada ~70 × 30 m (F. Patton, 2026); cúpula actual ~55 m.
// Alturas, cubiertas, casas del s. I, monasterio, pilares cruzados, edículo y proporciones de la basílica actual: aproximados (recreación hipotética).
import * as THREE from './vendor/three.module.min.js';
import { OrbitControls } from './vendor/OrbitControls.js';
import { RoomEnvironment } from './vendor/RoomEnvironment.js';
import { TEX } from './texturas.js?v=20261130n1';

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
// aquí el cuadrante se desplaza: se quita lo que queda al este de x = -12 y al sur de z = 2,5 (pasa justo por la gruta y junto a la nave norte)
const CORTE = { x: -12, z: 2.5 };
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
    mampuesto: conTextura(TEX.mampuesto), relleno: conTextura(TEX.relleno),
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

// ---------------------------------------------------------------- terreno: colina de caliza con la gruta, y una terraza baja al oeste
// La gruta (6,14 × 5,50 m, Custodia) queda en el centro, justo donde se cruzan los dos planos del corte.
const GRUTA = { x0: -3.07, x1: 3.07, z0: -2.75, z1: 2.75, y0: -2.8, y1: -0.45 };
const HUECOS = [GRUTA,
  { x0: 6, x1: 9.2, z0: -0.7, z1: 2.5, y0: -2.5, y1: -0.6 },   // cisterna excavada (se ve en el corte)
  { x0: 12, x1: 13.6, z0: 0.9, z1: 2.5, y0: -2.6, y1: -0.5 },  // silo excavado (se ve en el corte)
  { x0: 3, x1: 5, z0: -7.5, z1: -5.5, y0: -1.6, y1: 0.5 }];   // pila escalonada, anterior a la iglesia (~2 m de lado, 1,6 de hondo)
const LIM = { x0: -60, x1: 34, z0: -24, z1: 36 };
const terreno = new THREE.Group(); escena.add(terreno);
{
  const mt = juegoMateriales();
  const roca = conTextura(TEX.rocaCaliza, {}, false), honda = conTextura(TEX.rocaHonda, {}, false), tierra = conTextura(TEX.tierra, {}, false);
  const fuera = (x, z) => x > CORTE.x && z > CORTE.z; // cuadrante sureste, cortado
  // bloque en forma de L entre dos alturas, partiendo en celdas para dejar los huecos excavados
  function bloque(mat, x0, x1, y0, y1, huecos = []) {
    const xs = new Set([x0, x1, CORTE.x]), zs = new Set([LIM.z0, LIM.z1, CORTE.z]), ys = new Set([y0, y1]);
    for (const h of huecos) { xs.add(h.x0); xs.add(h.x1); zs.add(h.z0); zs.add(h.z1); if (h.y0 > y0 && h.y0 < y1) ys.add(h.y0); if (h.y1 > y0 && h.y1 < y1) ys.add(h.y1); }
    const ord = (s, a, b) => [...s].filter((v) => v >= a && v <= b).sort((p, q) => p - q);
    const X = ord(xs, x0, x1), Z = ord(zs, LIM.z0, LIM.z1), Y = ord(ys, y0, y1);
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
  bloque(honda, LIM.x0, LIM.x1, -9, -3.2);
  bloque(tierra, LIM.x0, GRUTA.x0, -3.2, -2.8);
  bloque(roca, GRUTA.x0, LIM.x1, -3.2, -0.35, HUECOS);
  bloque(tierra, GRUTA.x0, LIM.x1, -0.35, 0, HUECOS);
  // cisterna enlucida con agua; peldaños de la pila; brocal
  const enl = conTextura(TEX.enlucido, {}, false);
  caja(terreno, enl, 7.6, -2.5, -0.65, 3.2, 1.9, 0.05, false); caja(terreno, enl, 6.03, -2.5, 0.9, 0.05, 1.9, 3.2, false); caja(terreno, enl, 9.17, -2.5, 0.9, 0.05, 1.9, 3.2, false);
  const agua = new THREE.Mesh(new THREE.PlaneGeometry(3.1, 3.1), mt.agua); agua.material.clippingPlanes = []; agua.rotation.x = -Math.PI / 2; agua.position.set(7.6, -1.9, 0.9); terreno.add(agua);
  caja(terreno, roca, 7.6, 0, 0.1, 0.9, 0.3, 0.9, false);
  for (let k = 0; k < 6; k++) caja(terreno, enl, 4, -1.6, -5.5 - 0.14 * (k + 0.5), 2, 1.6 - 0.24 * (k + 1), 0.14, false);
  for (const [x, z, w, d] of [[4, -7.48, 2, 0.04], [3.02, -6.5, 0.04, 2], [4.98, -6.5, 0.04, 2]]) caja(terreno, enl, x, -1.6, z, w, 1.6, d, false);
  const pozo = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.02, 16), new THREE.MeshStandardMaterial({ color: 0x2a241c })); pozo.position.set(4.65, -1.58, -7.15); terreno.add(pozo);
  const suelo = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), conTextura(TEX.arena, {}, false));
  suelo.rotation.x = -Math.PI / 2; suelo.position.y = -9.05; suelo.receiveShadow = true; terreno.add(suelo);
}

// ---- I · siglo I: una casa delante de la gruta, en la terraza; silos y cisterna en la roca (disposición hipotética)
const e1 = nuevaEpoca();
{
  const { g, mat } = e1; const Y = -2.8;
  caja(g, mat.suelo, -10.5, Y - 0.02, 0, 15, 0.04, 16, false);
  // casa de mampuesto de caliza adosada a la roca: dos estancias y la gruta como estancia del fondo
  muro(g, mat.mampuesto, [-3.07, -4.4], [-11.5, -4.4], 2.6, 0.6, Y); muro(g, mat.mampuesto, [-11.5, -4.4], [-11.5, 4.4], 2.5, 0.6, Y, 1.1);
  muro(g, mat.mampuesto, [-11.5, 4.4], [-3.07, 4.4], 2.5, 0.6, Y, 1.0); muro(g, mat.mampuesto, [-7.2, -4.4], [-7.2, 4.4], 2.5, 0.5, Y, 1.0);
  for (let i = 0; i < 6; i++) caja(g, mat.vigas, -11.2 + i * 0.75, Y + 2.5, 0, 0.18, 0.18, 9.2);
  techo(e1, caja(g, mat.barro, -9.35, Y + 2.68, -2.2, 4.6, 0.24, 4.4));
  techo(e1, caja(g, mat.barro, -5.1, Y + 2.6, -2.6, 4.1, 0.24, 3.8));
  // escalones tallados que suben de la terraza a la colina
  for (let k = 0; k < 9; k++) caja(g, mat.mampuesto, -3.6 - k * 0.42, Y, -8.6, 0.42, 2.8 - k * 0.31, 1.4);
  // patio al oeste: horno, piedra de moler y bocas de silos con su tapa
  const horno = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.7, 0.8, 16), mat.barro); horno.position.set(-14.5, Y + 0.4, -2.5); horno.castShadow = true; g.add(horno);
  const muela = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.25, 14), mat.basaltoClaro); muela.position.set(-13.6, Y + 0.12, 1.6); g.add(muela);
  for (const [x, z] of [[-16.2, 1.2], [-15.4, 4.8], [-17.2, -3.8]]) {
    const b = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.12, 8, 18), mat.mampuesto); b.rotation.x = Math.PI / 2; b.position.set(x, Y + 0.06, z); g.add(b);
    const tapa = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.1, 14), mat.caliza); tapa.position.set(x + 0.5, Y + 0.05, z + 0.3); g.add(tapa);
  }
  // otra casa en lo alto de la colina
  muro(g, mat.mampuesto, [5, -16], [13, -16], 2.4); muro(g, mat.mampuesto, [13, -16], [13, -10], 2.4, 0.6, 0, 1.0);
  muro(g, mat.mampuesto, [13, -10], [5, -10], 2.4, 0.6, 0, 1.2); muro(g, mat.mampuesto, [5, -10], [5, -16], 2.4);
  for (let i = 0; i < 5; i++) caja(g, mat.vigas, 6 + i * 1.4, 2.4, -13, 0.18, 0.18, 6.6);
  techo(e1, caja(g, mat.barro, 10.2, 2.58, -13, 5.2, 0.24, 6.4));
  e1.rotulos = [
    [[-2.2, -0.9, 2.2], 'Gruta excavada en la roca', '6,14 × 5,50 m'],
    [[-9.3, 0.2, -4.4], 'Casa delante de la gruta', 'planta hipotética'],
    [[7.6, -0.7, 1.2], 'Cisterna', 'excavada y enlucida'],
    [[12.8, -0.6, 1.7], 'Silo', 'para el grano'],
    [[-15.4, -1.6, 0.6], 'Patio', 'horno, muela y silos'],
    [[9, 2.8, -13], 'Casas en la ladera', 'muros de piedra de campo']
  ];
}

// ---- II · siglos IV-V: basílica de tres naves con atrio y monasterio; la gruta bajo la nave norte
const e2 = nuevaEpoca();
{
  const { g, mat } = e2;
  rellenoTerraza(g, mat, -38.5, -4, 23);
  escaleraGruta(g, mat);
  // suelos de mosaico
  caja(g, mat.mosaicoBiz, -5, 0, 5.75, 22, 0.06, 8, false);                 // nave
  caja(g, mat.mosaicoBiz, -5, 0, 12.6, 22, 0.05, 5.7, false);               // nave sur
  caja(g, mat.mosaicoBiz, -14, 0, -1.0, 4, 0.05, 5.5, false); caja(g, mat.mosaicoBiz, -7.5, 0, -3.1, 9, 0.05, 0.7, false);
  caja(g, mat.mosaicoBiz, 1.5, 0, -1.0, 9, 0.05, 5.5, false);               // nave norte, sobre la roca de la gruta
  caja(g, mat.mosaicoBiz, -7.5, 0, 1.475, 9, 0.05, 0.55, false);
  const med = new THREE.Mesh(new THREE.CircleGeometry(1.6, 32), mat.medallon); med.rotation.x = -Math.PI / 2; med.position.set(-14, 0.07, 5.75); g.add(med);
  // muros exteriores de caliza
  muro(g, mat.caliza, [-16, -4], [6, -4], 6, 0.75); muro(g, mat.caliza, [-16, 15.5], [6, 15.5], 6, 0.75);
  muro(g, mat.caliza, [-16, -4], [-16, 15.5], 6, 0.75, 0, 2.2); muro(g, mat.caliza, [6, -4], [6, 15.5], 6, 0.75, 0, 6.2);
  muro(g, mat.caliza, [6, 2.6], [6, 8.9], 4, 0.75, 6);
  // columnas y muros altos de la nave central (alturas: hipótesis)
  for (let i = 0; i < 7; i++) for (const z of [1.75, 9.75]) columna(g, mat, -13.5 + i * 3, z, 5, 0.32);
  for (const z of [1.75, 9.75]) muro(g, mat.caliza, [-16, z], [6, z], 4.2, 0.55, 5);
  muro(g, mat.caliza, [-16, 1.75], [-16, 9.75], 4.2, 0.75, 6);
  // ábside semicircular exterior (radio 3,06 m) con su bóveda
  const abs = new THREE.Mesh(new THREE.CylinderGeometry(3.06, 3.06, 6, 20, 1, true, 0, Math.PI), mat.caliza); abs.position.set(6, 3, 5.75); abs.castShadow = true; g.add(abs);
  const boveda = new THREE.Mesh(new THREE.SphereGeometry(3.06, 20, 10, Math.PI / 2, Math.PI, 0, Math.PI / 2), mat.teja); boveda.position.set(6, 6, 5.75); g.add(boveda); techo(e2, boveda);
  caja(g, mat.caliza, 7.2, 0, 5.75, 1.6, 0.4, 4.8);
  // sacristía norte, 7,92 × 4,20 m, que sale al este más allá del ábside
  muro(g, mat.caliza, [2, 0.2], [9.92, 0.2], 4.6, 0.6); muro(g, mat.caliza, [9.92, -4], [9.92, 0.2], 4.6, 0.6); muro(g, mat.caliza, [6, -4], [9.92, -4], 4.6, 0.6);
  muro(g, mat.caliza, [2, -4], [2, 0.2], 4.6, 0.5, 0, 1.2);
  techo(e2, caja(g, mat.teja, 6, 4.6, -1.9, 8.2, 0.22, 4.6));
  // cubiertas de teja (hipótesis)
  techo(e2, faldon(g, mat.teja, -16.4, 6.4, 1.2, 9.4, 5.75, 11.4)); techo(e2, faldon(g, mat.teja, -16.4, 6.4, 10.3, 9.4, 5.75, 11.4));
  techo(e2, faldon(g, mat.teja, -16.4, 6.4, -4.6, 5.8, 1.75, 7.6)); techo(e2, faldon(g, mat.teja, -16.4, 6.4, 16.1, 5.8, 9.75, 7.6));
  // atrio al oeste con pórtico
  caja(g, mat.caliza, -23.25, 0, 5.75, 14.5, 0.08, 19.5, false);
  muro(g, mat.caliza, [-30.5, -4], [-16, -4], 3.2, 0.6); muro(g, mat.caliza, [-30.5, 15.5], [-16, 15.5], 3.2, 0.6); muro(g, mat.caliza, [-30.5, -4], [-30.5, 15.5], 3.2, 0.6, 0, 2.4);
  for (let i = 0; i < 4; i++) { columna(g, mat, -28 + i * 3.6, -1.6, 3, 0.22); columna(g, mat, -28 + i * 3.6, 13.1, 3, 0.22); }
  techo(e2, faldon(g, mat.teja, -30.5, -16, -4.2, 3.3, -1.2, 2.9)); techo(e2, faldon(g, mat.teja, -30.5, -16, 15.7, 3.3, 12.7, 2.9));
  const brocal = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.6, 0.8, 16, 1, true), mat.caliza); brocal.position.set(-17.6, 0.4, 9); brocal.castShadow = true; g.add(brocal);
  // pequeño monasterio al sur (planta no publicada: crujía de celdas, hipótesis)
  caja(g, mat.mosaicoBiz, -14.5, 0, 19.25, 48, 0.05, 7.5, false);
  muro(g, mat.caliza, [-38.5, 23], [9.5, 23], 3.6, 0.6); muro(g, mat.caliza, [-38.5, 15.5], [-38.5, 23], 3.6, 0.6); muro(g, mat.caliza, [9.5, 15.5], [9.5, 23], 3.6, 0.6);
  muro(g, mat.caliza, [-38.5, 15.5], [-16, 15.5], 3.6, 0.6, 0, 1.4); muro(g, mat.caliza, [6, 15.5], [9.5, 15.5], 3.6, 0.6);
  for (let x = -32; x <= 4; x += 6) muro(g, mat.caliza, [x, 15.5], [x, 23], 3.4, 0.45, 0, 1.0);
  for (let x = -38.5; x < 9; x += 12) techo(e2, faldon(g, mat.teja, x, Math.min(x + 6, 9.5), 23.3, 3.6, 15.5, 4.6));
  // grafitos en el enlucido del vestíbulo de la gruta
  for (let i = 0; i < 16; i++) caja(g, mat.basalto, -6.9 + (i % 8) * 0.45, -1.6 + Math.floor(i / 8) * 0.5 + (i % 3) * 0.08, -2.73, 0.22, 0.04, 0.02, false);
  e2.rotulos = [
    [[-2.2, -0.9, 2.2], 'La gruta', 'bajo la nave norte'],
    [[-9.6, -0.6, -1], 'Escalera a la gruta', 'disposición aproximada'],
    [[-9, 9.6, 1.75], 'Nave central', '8 m de ancho · alturas hipotéticas'],
    [[-14, 0.4, 5.75], 'Mosaico con cruz en una corona', 'fragmento conservado'],
    [[-23.5, 3.4, -1], 'Atrio', 'al oeste'],
    [[-17.6, 1.2, 9], 'Cisterna', 'anterior a la iglesia'],
    [[-24, 4.4, 19.2], 'Pequeño monasterio', 'planta aproximada'],
    [[7.8, 5, -2], 'Sacristía norte', '7,92 × 4,20 m'],
    [[4, 0.6, -6.5], 'Pila con escalones', 'anterior a la iglesia · en debate']
  ];
}

// ---- III · siglo XII: la gran basílica cruzada (~70 × 30 m), con la gruta en la nave norte
const e3 = nuevaEpoca();
{
  const { g, mat } = e3;
  rellenoTerraza(g, mat, -50, -8.5, 21.5);
  escaleraGruta(g, mat);
  caja(g, mat.caliza, -31, 0, 6.5, 38, 0.08, 30, false); caja(g, mat.caliza, 8.465, 0, 6.5, 23.07, 0.08, 30, false);
  caja(g, mat.caliza, -7.5, 0, -5.6, 9, 0.08, 5.8, false); caja(g, mat.caliza, -7.5, 0, 11.35, 9, 0.08, 20.3, false);
  // muros perimetrales (grosor y altura: hipótesis)
  muro(g, mat.caliza, [-50, -8.5], [20, -8.5], 11, 1.6); muro(g, mat.caliza, [-50, 21.5], [20, 21.5], 11, 1.6);
  muro(g, mat.caliza, [-50, -8.5], [-50, 21.5], 11, 1.6, 0, 3.2); muro(g, mat.caliza, [-50, 1.5], [-50, 11.5], 7, 1.6, 11);
  // cabecera: tres ábsides al este
  for (const [z0, z1] of [[-8.5, -5.8], [0.2, 2.3], [10.7, 12.8], [18.8, 21.5]]) muro(g, mat.caliza, [20, z0], [20, z1], 11, 1.6);
  muro(g, mat.caliza, [20, 1.5], [20, 11.5], 6, 1.6, 11);
  for (const [z, r] of [[-2.8, 3], [6.5, 4.2], [15.8, 3]]) {
    const a = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 9, 24, 1, true, 0, Math.PI), mat.caliza); a.position.set(19.2, 4.5, z); a.castShadow = true; g.add(a);
    const b = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 10, Math.PI / 2, Math.PI, 0, Math.PI / 2), mat.caliza); b.position.set(19.2, 9, z); g.add(b); techo(e3, b);
    caja(g, mat.caliza, 20.2, 0, z, 1.4, 1, 2.2);
  }
  // pilares cuadrados y arcos entre la nave central y las laterales; muro alto con ventanas (hipótesis)
  const PX = Array.from({ length: 9 }, (_, i) => -42.6 + i * 7.3);
  for (const z of [1.5, 11.5]) {
    for (const x of PX) caja(g, mat.caliza, x, 0, z, 1.8, 6.2, 1.8);
    arcada(g, mat.caliza, z, -50, 20, PX, 1.8, 6.2, 17, 1.2);
  }
  // cubiertas en terraza sobre bóvedas, como era habitual en Tierra Santa (hipótesis)
  techo(e3, caja(g, mat.enlucido, -15, 11, -3.5, 70, 0.4, 10)); techo(e3, caja(g, mat.enlucido, -15, 11, 16.5, 70, 0.4, 10));
  techo(e3, caja(g, mat.enlucido, -15, 17, 6.5, 70, 0.45, 11.2));
  // edículo sobre la gruta, en la nave norte (forma hipotética)
  for (const [x, z] of [[-2.6, -4.8], [2.6, -4.8], [-2.6, 0], [2.6, 0]]) columna(g, mat, x, z, 4.2, 0.28, 0, mat.marmol);
  techo(e3, caja(g, mat.caliza, 0, 4.2, -2.4, 6, 0.6, 5.8));
  const cup = new THREE.Mesh(new THREE.SphereGeometry(2.2, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat.caliza); cup.position.set(0, 4.8, -2.4); g.add(cup); techo(e3, cup);
  caja(g, mat.marmol, 0, 0, -5.2, 5.6, 0.9, 0.25);
  e3.rotulos = [
    [[-31, 17.6, -2], 'Basílica cruzada', '≈ 70 × 30 m · alturas hipotéticas'],
    [[0, 5.6, -2.4], 'Edículo sobre la gruta', 'en la nave norte · forma hipotética'],
    [[-2.2, -0.9, 2.2], 'La gruta', 'en la cripta'],
    [[20.5, 6, -2.8], 'Tres ábsides', 'al este'],
    [[-38, 8.6, 1.5], 'Pilares y arcos', 'hipótesis'],
    [[-50, 12, 13], 'Fachada oeste', 'con la puerta principal']
  ];
}

// ---- IV · hoy: la basílica de la Anunciación (Giovanni Muzio, 1969), en dos pisos sobre el perímetro cruzado
const e4 = nuevaEpoca();
{
  const { g, mat } = e4; const YS = 9; // suelo de la iglesia superior (aproximado)
  const H = { x: 0, z: 1.2, ancho: 10 };  // abertura octogonal sobre la gruta (posición aproximada)
  rellenoTerraza(g, mat, -50, -8.5, 21.5);
  escaleraGruta(g, mat);
  caja(g, mat.suelo, -31, 0, 6.5, 38, 0.06, 30, false); caja(g, mat.suelo, 8.465, 0, 6.5, 23.07, 0.06, 30, false); caja(g, mat.suelo, -7.5, 0, 11.35, 9, 0.06, 20.3, false);
  caja(g, mat.suelo, -7.5, 0, -5.6, 9, 0.06, 5.8, false);
  // piso inferior: muros cruzados conservados (caliza) y muros nuevos encima
  muro(g, mat.caliza, [-50, -8.5], [20, -8.5], 4, 1.6); muro(g, mat.caliza, [-50, 21.5], [20, 21.5], 4, 1.6); muro(g, mat.caliza, [20, -8.5], [20, 21.5], 4, 1.6);
  muro(g, mat.caliza, [-50, -8.5], [-50, 21.5], 4, 1.6, 0, 4);
  // pilares de hormigón que sostienen el piso superior
  for (let x = -44; x <= 16; x += 6) for (const z of [1.5, 11.5]) if (Math.hypot(x - H.x, z - H.z) > 6) caja(g, mat.hormigon, x, 0, z, 1, YS, 1);
  losaConHueco(g, mat.hormigon, -50, 20, -8.5, 21.5, 0.7, YS - 0.7, H);
  const barandilla = new THREE.Mesh(new THREE.CylinderGeometry(6.0, 6.0, 1, 8, 1, true), mat.cristal); barandilla.rotation.y = Math.PI / 8; barandilla.position.set(H.x, YS + 0.5, H.z); g.add(barandilla);
  // piso superior: muros de piedra y fachada oeste más alta
  muro(g, mat.caliza, [-50, -8.5], [20, -8.5], 15, 1.2, 4); muro(g, mat.caliza, [-50, 21.5], [20, 21.5], 15, 1.2, 4);
  muro(g, mat.caliza, [20, -8.5], [20, 21.5], 15, 1.2, 4); muro(g, mat.caliza, [-50, -8.5], [-50, 21.5], 15, 1.2, 4);
  muro(g, mat.caliza, [-50, -4], [-50, 17], 8, 1.6, 19);
  techo(e4, losaConHueco(g, mat.hormigon, -50, 20, -8.5, 21.5, 0.6, 19, { x: 0, z: 6.5, ancho: 19 }));
  // cúpula: tambor octogonal y linterna en forma de lirio invertido (proporciones aproximadas, ~55 m)
  const tambor = new THREE.Mesh(new THREE.CylinderGeometry(9.8, 9.8, 7, 8, 1, true), mat.caliza); tambor.rotation.y = Math.PI / 8; tambor.position.set(0, 23, 6.5); tambor.castShadow = true; g.add(tambor); cupula(e4, tambor);
  const lirio = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 9.4, 22, 8, 1, true), mat.hormigon); lirio.rotation.y = Math.PI / 8; lirio.position.set(0, 37.5, 6.5); lirio.castShadow = true; g.add(lirio); cupula(e4, lirio);
  const lint = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.6, 3.5, 8), mat.cobre); lint.position.set(0, 50.2, 6.5); g.add(lint); cupula(e4, lint);
  cupula(e4, caja(g, mat.bronce, 0, 51.9, 6.5, 0.25, 3.1, 0.25)); cupula(e4, caja(g, mat.bronce, 0, 53.8, 6.5, 1.4, 0.25, 0.25));
  // restos visibles hoy (solo en la vista «Hoy»): muros bajos de la iglesia bizantina y sus mosaicos
  const gR = new THREE.Group(); g.add(gR); e4.ruinas = gR;
  for (const [a, b] of [[[-16, -4], [6, -4]], [[-16, 15.5], [6, 15.5]], [[-16, -4], [-16, 15.5]], [[-16, 1.75], [6, 1.75]], [[-16, 9.75], [6, 9.75]], [[2, -4], [2, 0.2]]]) muro(gR, mat.caliza, a, b, 0.5, 0.7, 0.06);
  caja(gR, mat.mosaicoBiz, -5, 0.06, 5.75, 21, 0.04, 7.4, false);
  e4.rotulos = [
    [[-50, 27.5, 6.5], 'Basílica de la Anunciación', 'Giovanni Muzio · 1969'],
    [[0, 54.5, 6.5], 'Cúpula', '≈ 55 m de altura'],
    [[-8, YS + 0.6, 0], 'Iglesia superior', 'parroquia de Nazaret'],
    [[H.x, YS + 1.2, H.z], 'Abertura sobre la gruta', 'posición aproximada'],
    [[-4.8, -1.6, 0.4], 'Vestíbulo de la gruta', 'iglesia inferior'],
    [[-9, 0.8, 1.75], 'Restos de la iglesia bizantina', 'muros y mosaicos'],
    [[8, 4.2, -8.5], 'Muros cruzados conservados', 'base del piso inferior']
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

// ---- siglo I: ajuar de una casa de aldea (piezas de la época; su colocación es hipotética)
{
  const g = e1.g, M = e1.mat, Y = -2.8;
  // en la gruta: esteras, tinajas, cesto, poyo con lámpara
  estera(g, M.estera, -1.4, -1.3, 0.9, 1.9, 0.05, Y); estera(g, M.estera, -0.3, -1.5, 0.9, 1.9, -0.06, Y);
  caja(g, M.tela, -1.4, Y + 0.03, -2.1, 0.7, 0.12, 0.35, false);
  for (let i = 0; i < 4; i++) vasija(g, M.ceramica, 1.5 + (i % 2) * 0.62, Y, -2.15 + Math.floor(i / 2) * 0.68, 0.8, 0.28);
  cilindro(g, M.cesto, 2.3, Y, -0.6, 0.3, 0.25, 0.35);
  caja(g, M.caliza, -2.4, Y, 2.1, 1.3, 0.45, 0.45); lamparita(g, M.ceramica, M.llama, -2.5, Y + 0.45, 2.1);
  // en la casa: hogar, banco, cántaros y telar de pesas
  for (let i = 0; i < 7; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), M.mampuesto); const a = i / 7 * Math.PI * 2; p.position.set(-5.2 + Math.cos(a) * 0.45, Y + 0.08, 1.8 + Math.sin(a) * 0.45); g.add(p); }
  caja(g, M.madera, -9.4, Y, -3.7, 1.4, 0.45, 0.45);
  for (let i = 0; i < 3; i++) vasija(g, M.ceramicaClara, -10.7 + i * 0.5, Y, 3.6, 0.6, 0.22);
  const telar = new THREE.Group(); telar.position.set(-8.4, Y, 1.4); g.add(telar);
  for (const sx of [-0.8, 0.8]) caja(telar, M.madera, sx, 0, 0, 0.1, 2.0, 0.1);
  caja(telar, M.madera, 0, 1.95, 0, 1.8, 0.1, 0.1); caja(telar, M.tela, 0, 0.75, 0.02, 1.4, 1.2, 0.02, false);
  for (let i = 0; i < 10; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), M.ceramica); p.position.set(-0.63 + i * 0.14, 0.62, 0.04); telar.add(p); }
  // patio: cántaros junto al horno
  for (let i = 0; i < 3; i++) vasija(g, M.ceramica, -15.6 + i * 0.5, Y, -3.6, 0.7, 0.26);
  e1.rotulos.push([[0.6, -1.9, -1.4], 'Esteras, tinajas y lámpara', 'ajuar hipotético'], [[-8.4, -0.6, 1.4], 'Telar de pesas', 'hipótesis']);
}

// ---- siglos IV-V: un altar en la gruta, lámparas colgadas y el monasterio
{
  const g = e2.g, M = e2.mat, Y = -2.8;
  caja(g, M.marmol, 2.55, Y, -1.0, 0.8, 0.95, 1.4); caja(g, M.telaRoja, 2.55, Y + 0.95, -1.0, 0.85, 0.01, 1.45, false);
  for (const z of [-2.0, 0.2]) lamparita(g, M.ceramica, M.llama, 2.55, Y + 0.96, z * 0.45 - 0.9);
  for (let i = 0; i < 4; i++) polycandelon(g, e2, -13 + i * 3.6, 6.6, -1.0, 3.9);
  polycandelon(g, e2, -1.4, -0.45, -1.2, -1.2);
  // en el monasterio: mesa, banco y tinajas
  caja(g, M.madera, -29, 0.75, 19.3, 2.4, 0.08, 0.9); for (const [dx, dz] of [[-1.1, -0.35], [1.1, -0.35], [-1.1, 0.35], [1.1, 0.35]]) caja(g, M.madera, -29 + dx, 0, 19.3 + dz, 0.08, 0.75, 0.08);
  banco(g, M.madera, -29, 0, 20.5, 2.4, 0, 0.45, 0.4);
  for (let i = 0; i < 4; i++) vasija(g, M.ceramica, -36.5 + i * 0.6, 0, 21.8, 0.85, 0.3);
  e2.rotulos.push([[2.55, -1.5, -1.0], 'Altar en la gruta', 'Egeria ya habla de un altar'], [[-9.4, 4.4, -1.0], 'Lámparas colgadas', 'hipótesis']);
}

// ---- siglo XII: altar en el ábside norte y lámparas en la nave
{
  const g = e3.g, M = e3.mat;
  caja(g, M.telaRoja, 20.2, 1, -2.8, 1.45, 0.01, 2.25, false);
  for (const dz of [-0.8, 0.8]) { cilindro(g, M.bronce, 19.9, 1, -2.8 + dz, 0.05, 0.07, 0.6); lamparita(g, M.ceramicaClara, M.llama, 19.9, 1.6, -2.8 + dz); }
  for (let i = 0; i < 5; i++) polycandelon(g, e3, -40 + i * 7.3, 11, -3.5, 5);
  caja(g, M.marmol, 2.55, -2.8, -1.0, 0.8, 0.95, 1.4);
  e3.rotulos.push([[20, 2, -2.8], 'Altar del ábside norte', 'disposición aproximada']);
}

// ---- hoy: bancos de la iglesia superior y altar de la gruta
{
  const g = e4.g, M = e4.mat, Y = 9;
  for (let x = -46; x <= -12; x += 1.3) for (const zc of [3.6, 9.4]) if (x < -14) banco(g, M.madera, x, Y, zc, 4.2, Math.PI / 2, 0.45, 0.45, true);
  caja(g, M.marmol, 2.55, -2.8, -1.0, 0.8, 0.95, 1.6);
  for (let i = 0; i < 3; i++) banco(g, M.madera, -9 + i * 1.3, 0.06, -5.8, 3.2, Math.PI / 2, 0.45, 0.45, true);
  e4.rotulos.push([[2.55, -1.5, -1.0], 'Altar de la gruta', '«Verbum caro hic factum est»'], [[-24, Y + 1.2, 3.6], 'Bancos', 'disposición aproximada']);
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
const CAPAS = [[[-18, 0.2, 8], 'Siglo I', 'una aldea entre grutas'], [[-30.5, 3.6, 15.5], 'Siglos IV y V', 'iglesia y monasterio'], [[-50, 11.5, 21.5], 'Siglo XII', 'la basílica cruzada'], [[-50, 27, 21.5], 'Hoy', 'la basílica (1969)']];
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
  { fase: 'I · Siglo I', titulo: 'Una aldea entre grutas',
    texto: '<p>Nazaret era una aldea agrícola en la ladera. Las casas se apoyaban en grutas excavadas en la roca caliza, y alrededor había silos, cisternas y túneles que servían de almacén, de taller y de vivienda.</p><p>La gruta que hoy se venera, de unos 6,14 × 5,50 m, formaba parte de una de esas casas. La tradición la identifica como la casa de María, a la que fue enviado el ángel Gabriel (Lc 1,26-38).</p>',
    et: ['dato', 'biblia', 'tradicion', 'hipotesis'], base: 'Gruta: medidas de la Custodia. Casa, silos y cisterna: disposición hipotética, según el tipo de aldea que describen las excavaciones de Bagatti.' },
  { fase: 'II · Siglos IV y V', titulo: 'La iglesia sobre la gruta',
    texto: '<p>Antes de la iglesia ya hubo aquí un lugar de culto: sus restos, con revoques pintados y grafitos, aparecieron reutilizados como relleno. Junto a la gruta queda una pila con escalones; si era un bautisterio (Bagatti) o un lagar (J. Taylor) está en debate.</p><p>Después se levantó una basílica de tres naves con atrio al oeste y un pequeño monasterio al sur. La gruta quedó bajo la nave norte.</p><p class="ct-cita">«Una gran y espléndida gruta».<br><small>Egeria, peregrina · hacia 383</small></p>',
    et: ['dato', 'tradicion', 'hipotesis'], base: 'Iglesia 39,6 × 19,5 m con el atrio, nave de 8 m, ábside de 3,06 m de radio, sacristía norte 7,92 × 4,20 m (CMHL, según Bagatti). Conjunto ~48 × 27 m (Custodia). Alturas, cubiertas y monasterio: hipótesis.' },
  { fase: 'III · Siglo XII', titulo: 'La basílica cruzada',
    texto: '<p>Los cruzados levantaron una gran catedral de tres naves, de unos 70 × 30 m, con tres ábsides al este. La gruta quedó en la nave norte, bajo un pequeño edículo.</p><p>Resistió incluso tras la batalla de Hattin, en 1187, pero en abril de 1263 un emir del sultán Baibars la destruyó. Sus capiteles esculpidos se escondieron al final del periodo cruzado.</p>',
    et: ['dato', 'hipotesis'], base: 'Tamaño: F. Patton, Vatican News (2026). Tres naves y ábsides: Custodia y CMHL. Pilares, alturas, cubiertas y forma del edículo: hipótesis.' },
  { fase: 'IV · Hoy', titulo: 'La basílica de la Anunciación',
    texto: '<p>La iglesia franciscana de 1730 se derribó en 1955 para excavar y levantar la basílica actual, obra de Giovanni Muzio, consagrada en 1969. Tiene dos pisos: abajo, la gruta rodeada por los restos de las iglesias anteriores; arriba, la iglesia parroquial.</p><p>Una abertura en el suelo de la iglesia superior deja ver la gruta. Encima se alza la cúpula, de unos 55 m.</p><p class="ct-cita">«Verbum caro hic factum est» · Aquí el Verbo se hizo carne.<br><small>Inscripción del altar de la gruta</small></p>',
    et: ['dato'], base: 'El piso inferior sigue el perímetro de la iglesia cruzada. Altura de la cúpula: ~55 m. Posición de la abertura y de la cúpula y resto de proporciones: aproximadas.' },
  { fase: 'Las cuatro épocas', titulo: 'Una gruta, cuatro capas',
    texto: '<p>Cuatro momentos de la misma memoria alrededor de la misma gruta: la aldea del siglo I, la iglesia bizantina, la catedral cruzada y la basílica de hoy.</p><p>Aquí las capas están separadas para verlas; en la realidad se apoyan unas sobre los restos de las otras. Elige una época abajo.</p>',
    et: ['dato', 'tradicion', 'hipotesis'], base: 'Excavaciones de B. Bagatti (SBF), desde 1955.' }
];
function ponFicha(i) {
  const f = FICHAS[i];
  $('#f-fase').textContent = f.fase; $('#f-titulo').textContent = f.titulo; $('#f-texto').innerHTML = f.texto;
  $('#f-etiquetas').innerHTML = f.et.map((k) => `<li class="ct-et ct-et--${k}">${ET[k]}</li>`).join('');
  $('#f-base').textContent = f.base;
}

// ---------------------------------------------------------------- estados: todas separadas, o una época en su sitio
const SEPARACION = [0, 8, 23, 44];
let fase = 'todas';
const camObj = { pos: new THREE.Vector3(), mira: new THREE.Vector3() };
const VISTAS = {
  todas: [[165, 100, 185], [-12, 40, 2]],
  0: [[6, 7.5, 13], [-4.5, -2.4, 0.3]], 1: [[24, 24, 40], [-6, 0, 0]], 2: [[42, 40, 62], [-10, 3, 1]], 3: [[66, 58, 90], [-10, 14, 1]]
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
  todas: 'una lámina de corte arquitectónico «exploded view» con cuatro capas separadas en vertical sobre una gruta excavada en roca caliza, de abajo arriba: (1) aldea del siglo I con una casa baja de piedra de campo clara adosada a la boca de la gruta, techo de vigas y barro, silos y cisterna en la roca; (2) basílica bizantina de tres naves de caliza con columnas, suelo de mosaico, atrio al oeste y un pequeño monasterio al sur (siglos IV-V); (3) gran catedral cruzada de tres naves con pilares, arcos y tres ábsides al este (siglo XII); (4) arriba, la basílica moderna de dos pisos con cúpula alta en forma de lirio invertido (1969)',
  0: 'una aldea de Nazaret del siglo I en corte: una gruta excavada en la roca caliza que hace de estancia del fondo de una casa baja de piedra de campo clara, con techo de vigas y barro; esteras, tinajas y una lámpara de aceite dentro de la gruta; patio con horno de barro, muela de piedra y bocas de silos; una cisterna y un silo excavados en la roca, vistos en sección; colinas de Galilea al fondo',
  1: 'la basílica bizantina de Nazaret (siglos IV-V) en corte: tres naves separadas por columnas de piedra, muros de caliza, cubierta de teja a dos aguas, suelo de mosaico geométrico con una cruz dentro de una corona, atrio con pórtico al oeste, pequeño monasterio al sur; la gruta, más baja, bajo la nave norte, con una escalera para bajar y un altar dentro',
  2: 'la catedral cruzada de Nazaret (siglo XII) en corte: gran iglesia de tres naves de sillares de caliza, pilares cuadrados y arcos de medio punto, tres ábsides al este, cubiertas planas en terraza; en la nave norte un pequeño edículo con columnas sobre la gruta, que queda en una cripta más baja',
  3: 'la basílica de la Anunciación de Nazaret (1969) en corte: edificio de dos pisos de piedra y hormigón sobre el perímetro de la iglesia cruzada; abajo, la gruta rodeada de ruinas y mosaicos; arriba, la iglesia con bancos y una abertura octogonal en el suelo que deja ver la gruta; encima, una cúpula alta en forma de lirio invertido con linterna'
};

const bCaptura = $('#captura'), dialogo = $('#dialogo');
bCaptura.addEventListener('click', () => {
  document.body.classList.add('sin-rotulos');
  render.render(escena, camara);
  const nombre = `nazaret-corte-${fase === 'todas' ? 'todas' : ['siglo-I', 'siglos-IV-V', 'siglo-XII', 'hoy'][fase]}.png`;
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

camara.position.set(175, 110, 195); mandos.target.set(-12, 40, 2);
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
