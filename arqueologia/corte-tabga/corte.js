// TABGA EN CORTE (PRUEBA) · lámina 3D tipo «corte» con las cuatro épocas de la roca del Primado (Mensa Christi)
// Unidades: metros. Ejes: x = este, z = sur (el lago), y = altura. La roca está en el origen.
// Medidas documentadas (S. Loffreda 1969, según M. Luca, SBF 2024): capilla de finales del s. IV de una nave, 6,45 m de ancho interior y ~12 m de largo,
// muros de basalto, puerta oeste y puertas norte y sur, dos pilares a 6,85 m de la puerta oeste; cinco escalones tallados junto a la puerta sur;
// seis piedras en forma de corazón («doce tronos») a ~5 m al sur, alineadas oeste-este. Muro este, alturas, cubiertas y capilla de 1933: aproximados.
import * as THREE from './vendor/three.module.min.js';
import { OrbitControls } from './vendor/OrbitControls.js';
import { RoomEnvironment } from './vendor/RoomEnvironment.js';
import { TEX } from './texturas.js?v=20261130t1';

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
// aquí el cuadrante se desplaza: se quita lo que queda al este de x = -4 y al sur de z = 0 (pasa por la roca)
const CORTE = { x: -4, z: 0 };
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
// ---------------------------------------------------------------- terreno: repisa de roca sobre la orilla norte del lago, con la Mensa Christi
// La roca está en el origen. Al sur (z > 4,5) baja la playa y, más allá, el lago.
const PLAYA = { x0: -40, x1: 40, z0: 4.5, z1: 40, y0: -1.6, y1: 0.5 };
const LIM = { x0: -22, x1: 14, z0: -18, z1: 11 };
const terreno = new THREE.Group(); escena.add(terreno);
{
  const honda = conTextura(TEX.rocaHonda, {}, false), roca = conTextura(TEX.rocaCaliza, {}, false), tierra = conTextura(TEX.tierra, {}, false), arena = conTextura(TEX.arena, {}, false);
  const fuera = (x, z) => x > CORTE.x && z > CORTE.z;
  function bloque(mat, y0, y1, huecos = []) {
    const xs = new Set([LIM.x0, LIM.x1, CORTE.x]), zs = new Set([LIM.z0, LIM.z1, CORTE.z]), ys = new Set([y0, y1]);
    for (const h of huecos) { for (const v of [h.x0, h.x1]) if (v > LIM.x0 && v < LIM.x1) xs.add(v); for (const v of [h.z0, h.z1]) if (v > LIM.z0 && v < LIM.z1) zs.add(v); if (h.y0 > y0 && h.y0 < y1) ys.add(h.y0); if (h.y1 > y0 && h.y1 < y1) ys.add(h.y1); }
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
  bloque(honda, -7, -3); bloque(roca, -3, -1.8); bloque(arena, -1.8, -1.6); bloque(roca, -1.6, -0.3, [PLAYA]); bloque(tierra, -0.3, 0, [PLAYA]);
  // escalones tallados en la roca, que bajan de la repisa a la orilla junto a la puerta sur (Egeria; hoy se ven cinco)
  for (let k = 0; k < 5; k++) caja(terreno, roca, -7, -1.6, 4.5 + k * 0.42 + 0.21, 2.2, 1.6 - (k + 1) * 0.3, 0.42, false);
  // la Mensa Christi: roca natural plana dentro de las capillas
  const geo = new THREE.DodecahedronGeometry(1.6, 2); const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const k = 1 + 0.1 * Math.sin(p.getX(i) * 2.7 + p.getZ(i) * 1.9) + 0.07 * Math.sin(p.getY(i) * 6.1); p.setXYZ(i, p.getX(i) * k * 1.15, p.getY(i) * k * 0.45, p.getZ(i) * k * 0.95); }
  geo.computeVertexNormals();
  const mensa = new THREE.Mesh(geo, conTextura(TEX.rocaCaliza, { color: 0xd9ccb2 }, false)); mensa.position.set(0.3, 0.05, 0); mensa.castShadow = mensa.receiveShadow = true; terreno.add(mensa);
  // rocas de la orilla
  const mb = conTextura(TEX.basalto, {}, false);
  for (const [x, z, s] of [[-14, 6.5, 0.9], [-11, 8.4, 0.6], [6, 7.6, 0.8], [9, 6.2, 0.5], [-18, 9, 0.7]]) { const r = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), mb); r.position.set(x, -1.6 + s * 0.4, z); r.castShadow = true; terreno.add(r); }
  const lago = new THREE.Mesh(new THREE.PlaneGeometry(400, 200), new THREE.MeshStandardMaterial({ color: 0x7fa6b0, roughness: 0.15, metalness: 0.1 }));
  lago.rotation.x = -Math.PI / 2; lago.position.set(0, -1.75, 111); terreno.add(lago);
  const suelo = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), conTextura(TEX.arena, {}, false));
  suelo.rotation.x = -Math.PI / 2; suelo.position.y = -7.05; suelo.receiveShadow = true; terreno.add(suelo);
}

// ---- I · siglo I: la orilla, sin construcciones; brasas con pescado y pan (Jn 21,9) como ilustración
const e1 = nuevaEpoca();
{
  const { g, mat } = e1;
  for (let i = 0; i < 9; i++) { const b = new THREE.Mesh(new THREE.DodecahedronGeometry(0.14, 0), mat.basalto); b.position.set(-11 + Math.cos(i) * 0.5, -1.5, 6.2 + Math.sin(i) * 0.5); g.add(b); }
  const brasas = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.42, 0.08, 14), mat.llama); brasas.position.set(-11, -1.55, 6.2); g.add(brasas);
  for (let i = 0; i < 3; i++) { const pez = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), mat.marmol); pez.scale.set(1.8, 0.4, 0.6); pez.position.set(-11.15 + i * 0.15, -1.45, 6.2); pez.rotation.y = i; g.add(pez); }
  for (let i = 0; i < 2; i++) { const pan = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), mat.barro); pan.scale.y = 0.4; pan.position.set(-12 + i * 0.4, -1.55, 7.2); g.add(pan); }
  const red = new THREE.Mesh(new THREE.SphereGeometry(0.8, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), mat.red); red.scale.set(1.3, 0.3, 1); red.position.set(-15, -1.6, 7.6); g.add(red);
  let s = 1; for (const [x, z] of [[-17, -10], [-8, -13], [4, -12], [10, -6], [-19, -3]]) olivo(g, mat, x, z, 0.8, 0, s++);
  e1.rotulos = [
    [[0.3, 0.8, -0.6], 'Roca plana', 'junto al agua'],
    [[-11, -0.9, 6.2], 'Brasas, pescado y pan', 'Jn 21,9 · ilustración'],
    [[-6, -0.3, 8.5], 'Orilla del lago', 'basalto y caliza'],
    [[-7, 0.3, 4.9], 'Repisa de roca', 'sobre el lago']
  ];
}

// ---- II · siglos II-IV: cantera de piedra caliza (cortes, bloques y cuñas de hierro)
const e2 = nuevaEpoca();
{
  const { g, mat } = e2;
  for (const [x, z, w, d] of [[-12, -6, 6, 4], [-6, -9, 5, 3], [4, -7, 4, 5], [-15, 1, 4, 3]]) {
    caja(g, mat.oscuro, x, 0, z - d / 2, w, 0.02, 0.08, false); caja(g, mat.oscuro, x, 0, z + d / 2, w, 0.02, 0.08, false);
    caja(g, mat.oscuro, x - w / 2, 0, z, 0.08, 0.02, d, false); caja(g, mat.oscuro, x + w / 2, 0, z, 0.08, 0.02, d, false);
    for (let i = 1; i < w; i += 1.1) caja(g, mat.oscuro, x - w / 2 + i, 0, z, 0.05, 0.02, d, false);
  }
  // escalones de extracción, bloques sacados y bloques a medio cortar
  for (let k = 0; k < 3; k++) caja(g, mat.caliza, -12 - k * 1.2, 0, -6, 1.2, 0.6 + k * 0.5, 4);
  for (const [x, z, r] of [[-8, -3.5, 0.2], [-9.4, -3.2, -0.1], [-8.8, -4.6, 0.4], [2, -3.5, 0.1], [3.4, -3.1, -0.3]]) { const b = caja(g, mat.caliza, x, 0, z, 1.1, 0.55, 0.6); b.rotation.y = r; }
  caja(g, mat.caliza, -8.6, 0.55, -3.9, 1.1, 0.55, 0.6).rotation.y = 0.15;
  for (let i = 0; i < 4; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.25, 4), mat.bronce); c.rotation.x = Math.PI; c.position.set(-6.8 + i * 0.5, 0.1, -9 + 1.5); g.add(c); }
  for (let i = 0; i < 2; i++) vasija(g, mat.ceramica, -16 + i * 0.6, 0, -2, 0.6, 0.24);
  e2.rotulos = [
    [[-12, 1.8, -6], 'Cortes de cantera', 'bloques de caliza · quizá para Cafarnaúm'],
    [[-6.2, 0.6, -7.5], 'Cuñas de hierro', 'halladas en 1969'],
    [[-8.6, 1.4, -3.9], 'Bloques sacados', ''],
    [[0.3, 0.8, -0.6], 'La roca, respetada', ''],
    [[-15.7, 0.9, -2], 'Cerámica romana', 'y una moneda de Trajano (108-109)']
  ];
}

// ---- III · finales del siglo IV: capilla de una nave de basalto, 6,45 m de ancho y ~12 m de largo, en torno a la roca
const e3 = nuevaEpoca();
{
  const { g, mat } = e3; const XO = -9.5, XE = 2.5, ZI = 3.225;
  caja(g, mat.suelo, (XO + XE) / 2, 0, 0, XE - XO, 0.06, ZI * 2, false);
  for (const s of [-1, 1]) { const z = s * (ZI + 0.35); muro(g, mat.basalto, [XO, z], [-7.55, z], 3.6, 0.7); muro(g, mat.basalto, [-6.45, z], [XE, z], 3.6, 0.7); muro(g, mat.basalto, [-7.55, z], [-6.45, z], 1.4, 0.7, 2.2); }
  muro(g, mat.basalto, [XO - 0.35, -ZI - 0.7], [XO - 0.35, ZI + 0.7], 3.6, 0.7, 0, 1.4);
  muro(g, mat.basaltoClaro, [XE + 0.35, -ZI - 0.7], [XE + 0.35, ZI + 0.7], 3.6, 0.7); // muro este: no se conserva, hipótesis
  // dos pilares a 6,85 m de la puerta oeste, que sostenían probablemente un arco
  for (const s of [-1, 1]) caja(g, mat.basalto, XO + 6.85, 0, s * (ZI - 0.3), 0.7, 2.6, 0.6);
  const arco = new THREE.Mesh(new THREE.TorusGeometry(ZI - 0.3, 0.3, 8, 20, Math.PI), mat.basalto); arco.rotation.y = Math.PI / 2; arco.position.set(XO + 6.85, 2.6, 0); arco.castShadow = true; g.add(arco);
  techo(e3, faldon(g, mat.teja, XO - 0.8, XE + 0.8, -ZI - 1, 3.6, 0, 5.4)); techo(e3, faldon(g, mat.teja, XO - 0.8, XE + 0.8, ZI + 1, 3.6, 0, 5.4));
  for (let i = 0; i < 5; i++) caja(g, mat.vigas, XO + 0.6 + i * 2.6, 3.5, 0, 0.2, 0.2, ZI * 2 + 0.6);
  // tegami (cazuelas) en el suelo de uso y lámparas
  for (let i = 0; i < 4; i++) { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.16, 0.1, 14), mat.ceramica); t.position.set(-8.4 + i * 0.55, 0.11, -2.6); g.add(t); }
  for (const x of [-1.4, 1.4]) lamparita(g, mat.ceramica, mat.llama, x, 0.6, -1.4);
  e3.rotulos = [
    [[0.3, 0.9, -0.6], 'Mensa Christi', 'la roca, dentro de la capilla'],
    [[-4, 3.8, -ZI - 0.35], 'Capilla de una nave', 'basalto · 6,45 m de ancho, ~12 m de largo'],
    [[XO + 6.85, 3.4, -2.4], 'Dos pilares', 'a 6,85 m de la puerta · sostenían un arco'],
    [[XE + 0.35, 3.8, -1.6], 'Muro este', 'no se conserva · hipótesis'],
    [[XO - 0.35, 2.4, -1.8], 'Puerta principal', 'al oeste'],
    [[-7.6, 0.4, -2.6], 'Cazuelas', 'en el suelo de uso'],
    [[-7, -0.6, 5.4], 'Escalones tallados', 'junto a la puerta sur']
  ];
}

// ---- IV · hoy: la capilla franciscana del Primado (1933), de basalto, sobre los cimientos antiguos; proporciones aproximadas
const e4 = nuevaEpoca();
{
  const { g, mat } = e4; const XO = -10, XE = 3, ZI = 3.6, H = 6.5;
  caja(g, mat.losas, (XO + XE) / 2, 0, 0, XE - XO, 0.06, ZI * 2, false);
  muro(g, mat.basalto, [XO, -ZI - 0.4], [XE, -ZI - 0.4], H, 0.8); muro(g, mat.basalto, [XO, ZI + 0.4], [XE, ZI + 0.4], H, 0.8);
  muro(g, mat.basalto, [XO - 0.4, -ZI - 0.8], [XO - 0.4, ZI + 0.8], H, 0.8, 0, 1.6); muro(g, mat.basalto, [XE + 0.4, -ZI - 0.8], [XE + 0.4, ZI + 0.8], H, 0.8);
  muro(g, mat.basalto, [XO - 0.4, -1.6], [XO - 0.4, 1.6], 2.4, 0.8, H);
  for (const z of [-1, 1]) for (let i = 0; i < 3; i++) caja(g, mat.vidrio, XO + 2.5 + i * 4, 3.2, z * (ZI + 0.42), 0.8, 2.2, 0.05, false);
  techo(e4, caja(g, mat.hormigon, (XO + XE) / 2, H, 0, XE - XO + 1.6, 0.35, ZI * 2 + 1.6));
  caja(g, mat.bronce, XO - 0.4, H + 2.4, 0, 0.15, 1.2, 0.15); caja(g, mat.bronce, XO - 0.4, H + 3.1, 0, 0.15, 0.15, 0.7);
  for (let x = -9; x <= -4; x += 1.2) banco(g, mat.madera, x, 0.06, -1.8, 2.2, Math.PI / 2, 0.45, 0.45, true);
  caja(g, mat.marmol, -1.8, 0.06, -1.2, 0.8, 0.95, 1.6);
  // los «doce tronos»: seis piedras en forma de corazón, a unos 5 m al sur, alineadas de oeste a este
  const cor = new THREE.Shape(); cor.moveTo(0, -0.45); cor.bezierCurveTo(0.55, -0.05, 0.5, 0.4, 0.22, 0.4); cor.bezierCurveTo(0.08, 0.4, 0, 0.3, 0, 0.2); cor.bezierCurveTo(0, 0.3, -0.08, 0.4, -0.22, 0.4); cor.bezierCurveTo(-0.5, 0.4, -0.55, -0.05, 0, -0.45);
  for (let i = 0; i < 6; i++) { const t = new THREE.Mesh(new THREE.ExtrudeGeometry(cor, { depth: 0.6, bevelEnabled: false }), mat.caliza); t.rotation.x = -Math.PI / 2; t.position.set(-14 + i * 1.6, -1.6, 8.8); t.castShadow = true; g.add(t); }
  // restos visibles hoy (solo en la vista «Hoy»): la base de los muros antiguos asoma junto a la capilla
  const gR = new THREE.Group(); g.add(gR); e4.ruinas = gR;
  muro(gR, mat.basaltoClaro, [-9.5, -4.25], [2.5, -4.25], 0.5, 0.5);
  e4.rotulos = [
    [[0.3, 0.9, -0.6], 'Mensa Christi', 'delante del altar'],
    [[-3.5, H + 0.6, -ZI - 0.4], 'Capilla del Primado', 'franciscana · basalto · proporciones aproximadas'],
    [[-11.2, -0.8, 8.8], '«Doce tronos»', 'seis piedras en forma de corazón · en debate'],
    [[-7, -0.6, 5.4], 'Escalones tallados', 'cinco visibles'],
    [[-4, 0.6, -4.25], 'Base de los muros antiguos', ''],
    [[-6.5, 1.0, -1.8], 'Bancos', 'disposición aproximada']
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
const CAPAS = [[[-20, 0.4, 4], 'Siglo I', 'la orilla'], [[-18, 1.5, -2], 'Siglos II-IV', 'la cantera'], [[-9.85, 3.6, 3.6], 'Finales del s. IV', 'la capilla de la roca'], [[-10.4, 6.5, 4], 'Hoy', 'la capilla del Primado']];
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
  { fase: 'I · Siglo I', titulo: 'La orilla',
    texto: '<p>Rocas de basalto y caliza junto al agua, cerca de las fuentes que dan nombre al lugar: Tabga viene del griego Heptapegon, «siete fuentes». Ninguna construcción.</p><p>Al amanecer, Jesús esperaba a los discípulos en la orilla con brasas, pescado y pan (Jn 21,1-14). Después preguntó tres veces a Pedro si lo amaba: «Apacienta mis ovejas» (Jn 21,15-19).</p>',
    et: ['biblia', 'hipotesis'], base: 'Roca, repisa y orilla: forma aproximada. Brasas, pescado y pan: ilustración del relato.' },
  { fase: 'II · Siglos II-IV', titulo: 'La cantera',
    texto: '<p>La zona se usó como cantera de piedra caliza, quizá para Cafarnaúm. Todavía se ven los cortes regulares para sacar los bloques.</p><p>Se hallaron cuñas de hierro, cerámica romana y una moneda de Trajano (108-109).</p>',
    et: ['dato', 'hipotesis'], base: 'Hallazgos: S. Loffreda (1969), según M. Luca (SBF, 2024). Situación de los cortes y los bloques: hipótesis.' },
  { fase: 'III · Finales del siglo IV', titulo: 'La capilla de la roca',
    texto: '<p>Tras un edificio modesto, se levantó una capilla de una nave, de basalto, de unos 6,45 por 12 metros, en torno a la roca llamada Mensa Christi. Tenía la puerta principal al oeste y otras dos al norte y al sur; dos pilares sostenían probablemente un arco. Junto al lago, escalones tallados en la roca.</p><p>Las otras iglesias de la zona cayeron, pero esta siguió en uso hasta 1263: hay cerámica cruzada en el último suelo.</p><p class="ct-cita">«Unos escalones de piedra donde estuvo el Señor».<br><small>Egeria · 381-384</small></p>',
    et: ['dato', 'tradicion', 'hipotesis'], base: 'Ancho 6,45 m, largo ~12 m, pilares a 6,85 m de la puerta oeste, cinco escalones (Loffreda, según M. Luca, SBF 2024). Muro este, alturas y cubierta: hipótesis.' },
  { fase: 'IV · Hoy', titulo: 'La capilla del Primado',
    texto: '<p>La capilla franciscana de basalto, de 1933, se alza sobre los cimientos de la antigua y guarda dentro la misma roca, delante del altar.</p><p>Al lado, los escalones y las seis piedras en forma de corazón llamadas «doce tronos». Son piedras reutilizadas, y el relato habla de siete discípulos, no de doce: está en debate.</p><p class="ct-cita">«Apacienta mis ovejas».<br><small>Juan 21,17</small></p>',
    et: ['dato', 'tradicion'], base: '«Doce tronos» a unos 5 m al sur, alineados de oeste a este (M. Luca, SBF 2024). Medidas de la capilla actual: aproximadas.' },
  { fase: 'Las cuatro épocas', titulo: 'Una roca, cuatro capas',
    texto: '<p>Cuatro momentos alrededor de la misma roca: la orilla del siglo I, la cantera romana, la capilla bizantina y la capilla de hoy.</p><p>Aquí las capas están separadas para verlas; en la realidad se apoyan unas sobre los restos de las otras. Elige una época abajo.</p>',
    et: ['dato', 'tradicion', 'hipotesis'], base: 'Excavación de S. Loffreda (SBF) para la Custodia, 1969.' }
];
function ponFicha(i) {
  const f = FICHAS[i];
  $('#f-fase').textContent = f.fase; $('#f-titulo').textContent = f.titulo; $('#f-texto').innerHTML = f.texto;
  $('#f-etiquetas').innerHTML = f.et.map((k) => `<li class="ct-et ct-et--${k}">${ET[k]}</li>`).join('');
  $('#f-base').textContent = f.base;
}

// ---------------------------------------------------------------- estados: todas separadas, o una época en su sitio
const SEPARACION = [0, 3, 7, 14];
let fase = 'todas';
const camObj = { pos: new THREE.Vector3(), mira: new THREE.Vector3() };
const VISTAS = {
  todas: [[52, 32, 62], [-5, 8, 1]],
  0: [[12, 8, 20], [-6, -0.8, 2]], 1: [[12, 11, 18], [-7, 0, -3]], 2: [[11, 11, 16], [-4.5, 0.6, -0.5]], 3: [[14, 14, 20], [-4.5, 1.5, 0]]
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
  todas: 'una lámina de corte arquitectónico «exploded view» con cuatro capas separadas en vertical sobre una repisa de roca a la orilla del lago de Galilea, con una gran roca plana en el centro, de abajo arriba: (1) la orilla del siglo I sin construcciones, con brasas, pescado y pan; (2) una cantera romana de caliza con cortes y bloques; (3) una pequeña capilla bizantina de una nave de basalto en torno a la roca, con escalones tallados que bajan al agua; (4) arriba, la capilla franciscana actual de basalto y, en la playa, seis piedras en forma de corazón',
  0: 'la orilla norte del lago de Galilea al amanecer en el siglo I, en corte: una repisa de roca caliza con una gran roca plana, playa de cantos de basalto, unas brasas con pescado y pan sobre piedras, una red de pesca, el lago en calma y las colinas al fondo; sin construcciones',
  1: 'una cantera romana de piedra caliza junto al lago de Galilea (siglos II-IV) en corte: cortes rectos y escalonados en la roca, bloques a medio sacar, cuñas de hierro, bloques apilados, una gran roca plana respetada en el centro; el lago al fondo',
  2: 'una pequeña capilla bizantina de finales del siglo IV junto al lago de Galilea, en corte: una sola nave de muros de basalto negro, puerta al oeste y puertas laterales, dos pilares con un arco, tejado de teja a dos aguas, suelo de tierra batida, y dentro una gran roca plana natural; fuera, escalones tallados en la roca que bajan a la orilla',
  3: 'la capilla franciscana del Primado de Pedro en Tabga, en corte: pequeña iglesia rectangular de muros de basalto negro con ventanas de colores, tejado plano, una gran roca natural plana dentro delante del altar, bancos; fuera, escalones tallados en la roca y, en la playa de la orilla, seis piedras talladas en forma de corazón en fila'
};


const bCaptura = $('#captura'), dialogo = $('#dialogo');
bCaptura.addEventListener('click', () => {
  document.body.classList.add('sin-rotulos');
  render.render(escena, camara);
  const nombre = `tabga-corte-${fase === 'todas' ? 'todas' : ['siglo-I', 'cantera', 'siglo-IV', 'hoy'][fase]}.png`;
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

camara.position.set(55, 34, 66); mandos.target.set(-5, 8, 1);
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
