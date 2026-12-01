// GETSEMANÍ EN CORTE (PRUEBA) · lámina 3D tipo «corte» con las cuatro épocas de la basílica de la Agonía
// Unidades: metros. Ejes: x = eje de la iglesia bizantina (≈ este), z = sur, y = altura. La roca de la Agonía está en el origen.
// Medidas documentadas (CMHL, según Orfali, Bagatti y Corbo): iglesia bizantina 25,5 × 16,35 m; interior 23,30 × 15,16 m; nave 7,82 m;
// naves laterales 3,67 m; dos filas de 7 columnas de caliza rosa (Ø 0,51 m); muros 0,6-0,7 m; ábside central 7 m de cuerda y 4,2 de fondo;
// ábsides laterales internos de 2,8 m; la roca sobresale 0,35 m del suelo. La iglesia cruzada tenía otra orientación (≈13°).
// Medidas de la iglesia cruzada (no publicadas en lo consultado), alturas, cubiertas, nártex y atrio, y proporciones de la basílica de 1924: aproximadas.
import * as THREE from './vendor/three.module.min.js';
import { OrbitControls } from './vendor/OrbitControls.js';
import { RoomEnvironment } from './vendor/RoomEnvironment.js';
import { TEX } from './texturas.js?v=20261130g1';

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
mandos.maxDistance = 260;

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
// aquí el cuadrante se desplaza: se quita lo que queda al este de x = -10 y al sur de z = 0 (pasa justo por la roca de la Agonía)
const CORTE = { x: -10, z: 0 };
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
    mampuesto: conTextura(TEX.mampuesto), relleno: conTextura(TEX.relleno), calizaRosa: conTextura(TEX.caliza, { color: 0xf2c9b6 }),
    hoja: m(0x6f7d4f, { roughness: 0.95, flatShading: true }), corteza: m(0x6b5a48, { roughness: 1 }), cupulas: m(0xb9b4a8, { roughness: 0.6 }),
    mosaicoOro: m(0xd2a849, { roughness: 0.35, metalness: 0.45 }),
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
// muro de piedra seca de una terraza
function bancal(g, M, a, b, h = 0.9) { muro(g, M.mampuesto, a, b, h, 0.7); }

// ---------------------------------------------------------------- terreno: ladera de caliza al pie del monte de los Olivos, con la roca de la Agonía
// La roca queda en el origen, donde se cruzan los dos planos del corte.
const LIM = { x0: -46, x1: 26, z0: -32, z1: 24 };
const terreno = new THREE.Group(); escena.add(terreno);
{
  const honda = conTextura(TEX.rocaHonda, {}, false), roca = conTextura(TEX.rocaCaliza, {}, false), tierra = conTextura(TEX.tierra, {}, false);
  const fuera = (x, z) => x > CORTE.x && z > CORTE.z;
  function bloque(mat, y0, y1) {
    for (const [x0, x1] of [[LIM.x0, CORTE.x], [CORTE.x, LIM.x1]]) for (const [z0, z1] of [[LIM.z0, CORTE.z], [CORTE.z, LIM.z1]]) {
      if (fuera((x0 + x1) / 2, (z0 + z1) / 2)) continue;
      caja(terreno, mat, (x0 + x1) / 2, y0, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0, false);
    }
  }
  bloque(honda, -8, -2.2); bloque(roca, -2.2, -0.4); bloque(tierra, -0.4, 0);
  // la roca de la Agonía: un bloque natural que sobresale unos 0,35 m del suelo de la iglesia bizantina (CMHL)
  const geo = new THREE.DodecahedronGeometry(1.6, 2); const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const k = 1 + 0.12 * Math.sin(p.getX(i) * 3.1 + p.getZ(i) * 2.3) + 0.08 * Math.sin(p.getY(i) * 5.7); p.setXYZ(i, p.getX(i) * k * 1.25, p.getY(i) * k * 0.3, p.getZ(i) * k); }
  geo.computeVertexNormals();
  const rocaAgonia = new THREE.Mesh(geo, conTextura(TEX.rocaCaliza, { color: 0xe6d6b8 }, false)); rocaAgonia.position.set(0, -0.05, 0); rocaAgonia.castShadow = rocaAgonia.receiveShadow = true; terreno.add(rocaAgonia);
  const suelo = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), conTextura(TEX.arena, {}, false));
  suelo.rotation.x = -Math.PI / 2; suelo.position.y = -8.05; suelo.receiveShadow = true; terreno.add(suelo);
}

// ---- I · siglo I: olivar en bancales al pie del monte (disposición hipotética)
const e1 = nuevaEpoca();
{
  const { g, mat } = e1;
  for (const [z, h] of [[-12, 0.9], [-22, 0.8], [9, 0.8]]) bancal(g, mat, [-40, z], [22, z], h);
  bancal(g, mat, [-26, -30], [-26, 22], 0.7);
  let s = 1;
  for (let x = -36; x <= 18; x += 6.5) for (let z = -27; z <= 18; z += 6.5) {
    if (Math.hypot(x, z) < 4.5) continue;
    olivo(g, mat, x + Math.sin(s) * 1.2, z + Math.cos(s * 1.7) * 1.2, 0.9 + (s % 3) * 0.12, 0, s); s++;
  }
  // un lagar de aceite junto a la roca: pila de molienda con su piedra y una prensa de viga (hipótesis; Getsemaní significa «lagar de aceite»)
  const pila = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.2, 0.6, 20), mat.mampuesto); pila.position.set(-6, 0.3, -5); pila.castShadow = true; g.add(pila);
  const muela = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.35, 18), mat.caliza); muela.rotation.z = Math.PI / 2; muela.position.set(-6, 0.95, -5); g.add(muela);
  caja(g, mat.madera, -6, 1.12, -5, 2.6, 0.12, 0.12);
  caja(g, mat.madera, -9.5, 0, -6.5, 0.25, 2.2, 0.25); caja(g, mat.madera, -8.4, 1.6, -6.5, 4.0, 0.25, 0.25);
  caja(g, mat.mampuesto, -8.4, 0, -6.5, 1.0, 0.5, 1.0); for (let i = 0; i < 3; i++) vasija(g, mat.ceramica, -10.6 + i * 0.6, 0, -4.4, 0.7, 0.26);
  e1.rotulos = [
    [[0, 0.7, -0.6], 'Roca', 'en la ladera'],
    [[-6, 1.6, -5], 'Lagar de aceite', '«Getsemaní» = lagar de aceite · hipótesis'],
    [[-20, 3.2, -18], 'Olivar en bancales', 'muros de piedra seca · hipótesis'],
    [[-26, 1, 12], 'Bancal', '']
  ];
}

// ---- II · finales del siglo IV: basílica de tres ábsides sobre la roca (planta según el CMHL)
const e2 = nuevaEpoca();
{
  const { g, mat } = e2;
  const XO = -20, XE = 3.3, ZI = 7.58; // interior 23,30 × 15,16 m
  caja(g, mat.mosaicoBiz, (XO + XE) / 2, 0, 0, XE - XO, 0.05, ZI * 2, false);
  muro(g, mat.caliza, [XO - 0.33, -ZI - 0.33], [XE + 0.33, -ZI - 0.33], 6, 0.65); muro(g, mat.caliza, [XO - 0.33, ZI + 0.33], [XE + 0.33, ZI + 0.33], 6, 0.65);
  muro(g, mat.caliza, [XO - 0.33, -ZI - 0.33], [XO - 0.33, ZI + 0.33], 6, 0.65, 0, 2.2); muro(g, mat.caliza, [XE + 0.33, -ZI - 0.33], [XE + 0.33, ZI + 0.33], 6, 0.65, 0, 7);
  for (const z of [-3.91, 3.91]) muro(g, mat.enlucido, [XO, z], [XE, z], 3.8, 0.5, 5.2);
  muro(g, mat.caliza, [XO - 0.33, -3.91], [XO - 0.33, 3.91], 3.8, 0.65, 6); muro(g, mat.caliza, [XE + 0.33, -3.91], [XE + 0.33, 3.91], 3.8, 0.65, 6);
  // dos filas de siete columnas de caliza rosa (Ø 0,51 m)
  for (let i = 0; i < 7; i++) for (const z of [-3.91, 3.91]) columna(g, mat, -17.4 + i * 2.9, z, 5.2, 0.255, 0, mat.calizaRosa);
  // ábside central saliente (cuerda 7 m, fondo 4,2 m) y dos ábsides laterales internos (cuerda 2,8 m)
  muro(g, mat.caliza, [XE + 0.33, -3.5], [XE + 1.0, -3.5], 6, 0.65); muro(g, mat.caliza, [XE + 0.33, 3.5], [XE + 1.0, 3.5], 6, 0.65);
  const abs = new THREE.Mesh(new THREE.CylinderGeometry(3.5, 3.5, 6, 24, 1, true, 0, Math.PI), mat.caliza); abs.position.set(XE + 0.7, 3, 0); abs.castShadow = true; g.add(abs);
  const bov = new THREE.Mesh(new THREE.SphereGeometry(3.5, 24, 10, Math.PI / 2, Math.PI, 0, Math.PI / 2), mat.teja); bov.position.set(XE + 0.7, 6, 0); g.add(bov); techo(e2, bov);
  caja(g, mat.mosaicoBiz, XE + 1.6, 0, 0, 2.2, 0.05, 6.8, false);
  for (const z of [-5.75, 5.75]) { const a = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 4.2, 16, 1, true, 0, Math.PI), mat.enlucido); a.position.set(XE - 1.4, 2.1, z); g.add(a); }
  // bema en U que entra dos intercolumnios en la nave, con la roca dentro
  for (const z of [-2.6, 2.6]) muro(g, mat.marmol, [-5.8, z], [XE, z], 0.9, 0.15);
  muro(g, mat.marmol, [-5.8, -2.6], [-5.8, 2.6], 0.9, 0.15, 0, 1.2);
  caja(g, mat.marmol, XE + 1.6, 0, 0, 1.2, 0.95, 1.8); caja(g, mat.telaRoja, XE + 1.6, 0.95, 0, 1.25, 0.01, 1.85, false);
  // cubiertas de teja (hipótesis)
  techo(e2, faldon(g, mat.teja, XO - 0.7, XE + 0.7, -4.5, 9.0, 0, 10.6)); techo(e2, faldon(g, mat.teja, XO - 0.7, XE + 0.7, 4.5, 9.0, 0, 10.6));
  techo(e2, faldon(g, mat.teja, XO - 0.7, XE + 0.7, -8.6, 5.8, -3.91, 7.6)); techo(e2, faldon(g, mat.teja, XO - 0.7, XE + 0.7, 8.6, 5.8, 3.91, 7.6));
  // nártex y atrio al oeste (mal conservados: forma hipotética), con cisternas
  caja(g, mat.caliza, -22.4, 0, 0, 3.6, 0.06, 16.3, false);
  muro(g, mat.caliza, [-24.2, -8.2], [-24.2, 8.2], 5, 0.6, 0, 2.2); muro(g, mat.caliza, [-24.2, -8.2], [XO - 0.33, -8.2], 5, 0.6); muro(g, mat.caliza, [-24.2, 8.2], [XO - 0.33, 8.2], 5, 0.6);
  techo(e2, caja(g, mat.teja, -22.3, 5, 0, 4.4, 0.22, 17));
  caja(g, mat.caliza, -30.5, 0, 0, 12.6, 0.06, 16.3, false);
  muro(g, mat.caliza, [-36.8, -8.2], [-24.2, -8.2], 3, 0.6); muro(g, mat.caliza, [-36.8, 8.2], [-24.2, 8.2], 3, 0.6); muro(g, mat.caliza, [-36.8, -8.2], [-36.8, 8.2], 3, 0.6, 0, 2.4);
  for (let i = 0; i < 4; i++) { columna(g, mat, -34.5 + i * 3, -6, 3, 0.2); columna(g, mat, -34.5 + i * 3, 6, 3, 0.2); }
  techo(e2, faldon(g, mat.teja, -36.8, -24.2, -8.4, 3.1, -5.6, 2.8)); techo(e2, faldon(g, mat.teja, -36.8, -24.2, 8.4, 3.1, 5.6, 2.8));
  const brocal = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.6, 0.8, 16, 1, true), mat.caliza); brocal.position.set(-30.5, 0.4, -1.5); brocal.castShadow = true; g.add(brocal);
  e2.rotulos = [
    [[0, 0.9, -0.6], 'Roca de la Agonía', 'sobresale 0,35 m del suelo'],
    [[-13, 9.2, -3.91], 'Nave central', '7,82 m · alturas hipotéticas'],
    [[-11.6, 5.4, -3.91], 'Dos filas de siete columnas', 'caliza rosa · Ø 0,51 m'],
    [[XE + 3.5, 4.5, -2.2], 'Ábside central', 'cuerda 7 m · fondo 4,2 m'],
    [[XE - 1, 4.4, -5.75], 'Ábsides laterales', 'internos · cuerda 2,8 m'],
    [[-4, 1.0, -2.6], 'Bema en U', 'cercaba la roca'],
    [[-15, 0.3, -5.8], 'Suelo de mosaico', ''],
    [[-22.3, 5.4, -6], 'Nártex', 'con cisterna debajo'],
    [[-30.5, 3.4, -6], 'Atrio con pórticos', 'mal conservado · forma hipotética']
  ];
}

// ---- III · siglo XII: la iglesia cruzada del Salvador, con otra orientación (13° más al este); medidas no publicadas: hipótesis
const e3 = nuevaEpoca();
{
  const { mat } = e3; const g = new THREE.Group(); g.rotation.y = -13 * Math.PI / 180; e3.g.add(g);
  const XO = -24, XE = 6, ZI = 9.5;
  caja(g, mat.caliza, (XO + XE) / 2, 0, 0, XE - XO, 0.06, ZI * 2, false);
  muro(g, mat.caliza, [XO, -ZI - 0.7], [XE, -ZI - 0.7], 9, 1.4); muro(g, mat.caliza, [XO, ZI + 0.7], [XE, ZI + 0.7], 9, 1.4);
  muro(g, mat.caliza, [XO - 0.7, -ZI - 1.4], [XO - 0.7, ZI + 1.4], 9, 1.4, 0, 2.8);
  for (const [z0, z1] of [[-ZI - 1.4, -8.4], [8.4, ZI + 1.4]]) muro(g, mat.caliza, [XE + 0.7, z0], [XE + 0.7, z1], 9, 1.4);
  muro(g, mat.caliza, [XE + 0.7, -8.4], [XE + 0.7, 8.4], 1, 1.4, 8);
  for (const [z, r] of [[0, 4], [-6.2, 2.2], [6.2, 2.2]]) {
    const a = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 8, 24, 1, true, 0, Math.PI), mat.caliza); a.position.set(XE + 0.7, 4, z); a.castShadow = true; g.add(a);
    const b = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 10, Math.PI / 2, Math.PI, 0, Math.PI / 2), mat.caliza); b.position.set(XE + 0.7, 8, z); g.add(b); techo(e3, b);
  }
  const PX = [-20, -14.5, -9, -3.5, 2];
  for (const z of [-3.6, 3.6]) { for (const x of PX) caja(g, mat.caliza, x, 0, z, 1.4, 4.5, 1.4); arcada(g, mat.caliza, z, XO, XE, PX, 1.4, 4.5, 12, 1); }
  techo(e3, caja(g, mat.enlucido, (XO + XE) / 2, 9, -6.9, XE - XO + 1.4, 0.4, 6.8)); techo(e3, caja(g, mat.enlucido, (XO + XE) / 2, 9, 6.9, XE - XO + 1.4, 0.4, 6.8));
  techo(e3, caja(g, mat.enlucido, (XO + XE) / 2, 12, 0, XE - XO + 1.4, 0.45, 8.2));
  caja(g, mat.marmol, XE + 2.6, 0, 0, 1.2, 1, 2); for (const z of [-6.2]) caja(g, mat.marmol, XE + 1.6, 0, z, 0.9, 1, 1.2);
  for (const z of [-2.2, 2.2]) muro(g, mat.marmol, [-2.5, z], [2.5, z], 0.8, 0.15);
  e3.g.updateMatrixWorld(true);
  const W = (x, y, z) => new THREE.Vector3(x, y, z).applyMatrix4(g.matrix).toArray();
  e3.rotulos = [
    [[0, 0.9, -0.6], 'Roca de la Agonía', 'dentro de la iglesia'],
    [W(-6, 12.8, -8), 'Iglesia del Salvador', 'planta y medidas hipotéticas'],
    [W(XE + 2.4, 5, -6.2), 'Tres ábsides', 'hipótesis'],
    [W(-12, 4.8, -3.6), 'Pilares y arcos', 'hipótesis'],
    [W(XO - 0.7, 9.6, -6), 'Otra orientación', '13° respecto a la bizantina']
  ];
}

// ---- IV · 1924, hoy: la basílica de Todas las Naciones (A. Barluzzi), sobre la planta bizantina; proporciones aproximadas
const e4 = nuevaEpoca();
{
  const { g, mat } = e4; const XO = -18, XE = 6, ZI = 10.8, H = 12;
  caja(g, mat.marmol, (XO + XE) / 2, 0, 0, XE - XO, 0.06, ZI * 2, false);
  muro(g, mat.caliza, [XO, -ZI - 0.5], [XE, -ZI - 0.5], H, 1); muro(g, mat.caliza, [XO, ZI + 0.5], [XE, ZI + 0.5], H, 1);
  muro(g, mat.caliza, [XO - 0.5, -ZI - 1], [XO - 0.5, ZI + 1], H, 1, 0, 3); muro(g, mat.caliza, [XE + 0.5, -ZI - 1], [XE + 0.5, ZI + 1], H, 1, 0, 7);
  // tres naves iguales separadas por dos filas de columnas finas de piedra rosada
  for (const x of [-12, -6, 0]) for (const z of [-3.6, 3.6]) columna(g, mat, x, z, H - 0.4, 0.38, 0, mat.calizaRosa);
  // tres ábsides
  for (const [z, r, h] of [[0, 3.5, 10], [-7.2, 2.2, 7], [7.2, 2.2, 7]]) {
    const a = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 24, 1, true, 0, Math.PI), mat.caliza); a.position.set(XE + 0.5, h / 2, z); a.castShadow = true; g.add(a);
    const b = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 10, Math.PI / 2, Math.PI, 0, Math.PI / 2), mat.caliza); b.position.set(XE + 0.5, h, z); g.add(b);
  }
  // cubierta con doce cupulitas, una por país donante
  techo(e4, caja(g, mat.hormigon, (XO + XE) / 2, H, 0, XE - XO + 2, 0.5, ZI * 2 + 2));
  for (const x of [-15, -9, -3, 3]) for (const z of [-7.2, 0, 7.2]) { const c = new THREE.Mesh(new THREE.SphereGeometry(2.3, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat.cupulas); c.position.set(x, H + 0.5, z); c.castShadow = true; g.add(c); techo(e4, c); }
  // fachada al oeste: pórtico de cuatro columnas corintias y frontón con mosaico
  caja(g, mat.marmol, XO - 2.5, 0, 0, 4, 0.3, ZI * 2 + 2, false);
  for (const z of [-7.2, -2.4, 2.4, 7.2]) columna(g, mat, XO - 4, z, 9, 0.55, 0.3, mat.calizaRosa);
  caja(g, mat.caliza, XO - 2.5, 9.3, 0, 4, 1.4, ZI * 2 + 2);
  const tri = new THREE.Shape([new THREE.Vector2(-ZI - 1, 0), new THREE.Vector2(ZI + 1, 0), new THREE.Vector2(0, 5)]);
  const frontis = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: 0.6, bevelEnabled: false }), mat.mosaicoOro); frontis.rotation.y = -Math.PI / 2; frontis.position.set(XO - 4.4, 10.7, 0); frontis.castShadow = true; g.add(frontis);
  caja(g, mat.bronce, XO - 4.2, 15.7, 0, 0.2, 1.6, 0.2); caja(g, mat.bronce, XO - 4.2, 16.7, 0, 0.2, 0.2, 1);
  // la roca, delante del altar mayor, rodeada por la corona de espinas de hierro
  const corona = new THREE.Mesh(new THREE.TorusGeometry(2.4, 0.08, 6, 48), mat.bronce); corona.rotation.x = Math.PI / 2; corona.position.set(0, 0.55, 0); g.add(corona);
  for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; caja(g, mat.bronce, Math.cos(a) * 2.4, 0, Math.sin(a) * 2.4, 0.05, 0.55, 0.05, false); }
  caja(g, mat.marmol, XE + 1.8, 0, 0, 1.6, 1, 2.6);
  for (let x = -16.5; x <= -5; x += 1.3) banco(g, mat.madera, x, 0.06, -7.2, 4.6, Math.PI / 2, 0.45, 0.45, true);
  // huerto de olivos al norte, con su cerca
  muro(g, mat.caliza, [-28, -14], [8, -14], 0.6, 0.4, 0, 1.6); muro(g, mat.caliza, [-28, -29], [8, -29], 0.6, 0.4); muro(g, mat.caliza, [-28, -14], [-28, -29], 0.6, 0.4); muro(g, mat.caliza, [8, -14], [8, -29], 0.6, 0.4);
  let s = 3; for (const [x, z] of [[-24, -18], [-18, -24], [-12, -18.5], [-6, -25], [0, -18], [4, -24], [-21, -26.5], [-9, -22]]) olivo(g, mat, x, z, 1.05, 0, s++);
  // restos visibles hoy (solo en la vista «Hoy»): mosaico bizantino bajo cristal y muros de la iglesia cruzada fuera, al sur
  const gR = new THREE.Group(); g.add(gR); e4.ruinas = gR;
  caja(gR, mat.mosaicoBiz, -8, 0.06, -5.6, 4, 0.03, 2.4, false); caja(gR, mat.cristal, -8, 0.1, -5.6, 4.1, 0.03, 2.5, false);
  muro(gR, mat.caliza, [-26, 12.6], [-12, 15.8], 1.0, 1.2); muro(gR, mat.caliza, [-26, 12.6], [-27.2, 17.8], 0.8, 1.2);
  e4.rotulos = [
    [[0, 1.1, -1.6], 'Roca de la Agonía', 'con la corona de espinas'],
    [[XO - 4, 17, 0], 'Basílica de Todas las Naciones', 'Antonio Barluzzi · 1924'],
    [[-9, H + 3, -7.2], 'Doce cupulitas', 'una por cada país donante'],
    [[-6, 6, -3.6], 'Tres naves iguales', 'columnas de piedra rosada'],
    [[XO - 4, 9.5, -7.2], 'Pórtico y frontón de mosaico', ''],
    [[-12, 3.4, -21], 'Huerto de los olivos', 'olivos centenarios'],
    [[-8, 0.6, -5.6], 'Mosaico bizantino', 'visible bajo cristal'],
    [[-20, 1.6, 14.2], 'Restos de la iglesia cruzada', 'fuera, al sur']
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


// ---- mobiliario sencillo (colocación hipotética)
{
  for (let i = 0; i < 3; i++) polycandelon(e2.g, e2, -15 + i * 4.5, 9, -1.8, 4.6);
  for (let i = 0; i < 3; i++) lamparita(e1.g, e1.mat.ceramica, e1.mat.llama, -8.6 + i * 0.5, 0.5, -6.5);
  for (let i = 0; i < 2; i++) polycandelon(e3.g, e3, -16 + i * 6, 12, -6.5, 5.5);
  e2.rotulos.push([[-10.5, 4.9, -1.8], 'Lámparas colgadas', 'hipótesis']);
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
const CAPAS = [[[-40, 1, 18], 'Siglo I', 'un huerto de olivos'], [[-36.8, 3.2, 8.2], 'Siglo IV', 'la iglesia «elegante»'], [[-26, 9, 12], 'Siglo XII', 'la iglesia del Salvador'], [[-22.5, 12, 11.8], '1924 · Hoy', 'Todas las Naciones']];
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
  { fase: 'I · Siglo I', titulo: 'Un huerto de olivos',
    texto: '<p>Al pie del monte de los Olivos había olivares en terrazas, con muros de piedra seca y grutas en la roca. El nombre Getsemaní quiere decir «lagar de aceite».</p><p>Al salir del Cenáculo, Jesús cruzó el torrente Cedrón y entró en un huerto (Jn 18,1). Allí rezó: «Padre, si quieres, aparta de mí este cáliz; pero no se haga mi voluntad, sino la tuya» (Lc 22,42).</p>',
    et: ['biblia', 'tradicion', 'hipotesis'], base: 'Roca en el centro, como hoy. Bancales, olivos y lagar: disposición hipotética.' },
  { fase: 'II · Siglo IV', titulo: 'La iglesia «elegante»',
    texto: '<p>En tiempos del emperador Teodosio I (379-395) se construyó una iglesia sobre una roca natural muy venerada. Egeria la describe como «elegante». Tenía tres naves separadas por dos filas de siete columnas, tres ábsides y, delante del altar, la roca, que sobresalía del suelo de mosaico.</p><p>Las excavaciones confirman un gran incendio, seguramente cuando los persas destruyeron muchas iglesias de Jerusalén, en 614.</p>',
    et: ['dato', 'tradicion', 'hipotesis'], base: 'Interior 23,30 × 15,16 m, nave de 7,82 m, naves laterales de 3,67 m, columnas de Ø 0,51 m, ábside de 7 m de cuerda y 4,2 de fondo (CMHL). Alturas, cubiertas, nártex y atrio: hipótesis.' },
  { fase: 'III · Siglo XII', titulo: 'La iglesia del Salvador',
    texto: '<p>Los cruzados levantaron primero un oratorio sencillo y, en la segunda mitad del siglo, una iglesia nueva dedicada al Salvador, sobre la misma roca pero con otra orientación. La describen Juan de Würzburg (1165) y Teodorico (1172).</p><p>El ejército de Saladino la derribó en parte, pero se siguió visitando: el último testimonio es de un peregrino catalán en 1323.</p>',
    et: ['dato', 'hipotesis'], base: 'Que estaba sobre la roca y con otra orientación: CMHL y Custodia. No he encontrado sus medidas en una fuente fiable: planta, tamaño y alturas son hipótesis.' },
  { fase: 'IV · 1924 · Hoy', titulo: 'La basílica de Todas las Naciones',
    texto: '<p>Al preparar los cimientos, en 1920, apareció la iglesia bizantina, y Antonio Barluzzi rehízo el proyecto para seguir su misma orientación. La pagaron muchos países católicos: por eso se la llama de Todas las Naciones, y sus doce cupulitas llevan los escudos de los donantes. Se inauguró el 15 de junio de 1924, sobre la misma roca de la agonía.</p><p>Dentro, la luz es tenue, como en la noche de la oración. Delante, el huerto de olivos centenarios.</p>',
    et: ['dato'], base: 'Doce cúpulas, tres naves y orientación de la bizantina: fuentes de la Custodia y guías. Medidas del edificio actual: aproximadas.' },
  { fase: 'Las cuatro épocas', titulo: 'Una roca, cuatro capas',
    texto: '<p>Cuatro momentos de la misma memoria alrededor de la misma roca: el olivar del siglo I, la iglesia bizantina, la iglesia cruzada y la basílica de hoy.</p><p>Aquí las capas están separadas para verlas; en la realidad se apoyan unas sobre los restos de las otras. Elige una época abajo.</p>',
    et: ['dato', 'tradicion', 'hipotesis'], base: 'Excavaciones de 1909 y de 1919-1920 (G. Orfali, A. Barluzzi) para la Custodia.' }
];
function ponFicha(i) {
  const f = FICHAS[i];
  $('#f-fase').textContent = f.fase; $('#f-titulo').textContent = f.titulo; $('#f-texto').innerHTML = f.texto;
  $('#f-etiquetas').innerHTML = f.et.map((k) => `<li class="ct-et ct-et--${k}">${ET[k]}</li>`).join('');
  $('#f-base').textContent = f.base;
}

// ---------------------------------------------------------------- estados: todas separadas, o una época en su sitio
const SEPARACION = [0, 9, 22, 38];
let fase = 'todas';
const camObj = { pos: new THREE.Vector3(), mira: new THREE.Vector3() };
const VISTAS = {
  todas: [[105, 70, 120], [-10, 22, 0]],
  0: [[22, 16, 30], [-6, 1, -5]], 1: [[22, 20, 30], [-7, 1, -1]], 2: [[28, 24, 36], [-8, 2, -1]], 3: [[32, 30, 44], [-8, 3, -3]]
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
  todas: 'una lámina de corte arquitectónico «exploded view» con cuatro capas separadas en vertical sobre una roca natural de caliza en la ladera, de abajo arriba: (1) olivar del siglo I en bancales con muros de piedra seca y un lagar de aceite; (2) basílica bizantina de tres naves con dos filas de columnas de caliza rosa, tres ábsides, suelo de mosaico y la roca delante del altar (siglo IV); (3) iglesia cruzada de tres naves con pilares y arcos, girada unos grados respecto a la anterior (siglo XII); (4) arriba, la basílica actual de tres naves iguales con doce cupulitas en el tejado, pórtico de columnas y frontón de mosaico dorado (1924)',
  0: 'un huerto de olivos al pie del monte de los Olivos en el siglo I, en corte: bancales con muros de piedra seca, olivos viejos de troncos retorcidos, una roca de caliza que aflora del suelo, un lagar de aceite con pila de molienda y prensa de viga de madera; Jerusalén al fondo, luz de atardecer',
  1: 'la iglesia bizantina de Getsemaní (finales del siglo IV) en corte: basílica de tres naves con dos filas de siete columnas de caliza rosa con capiteles corintios, muros enlucidos, tres ábsides, suelo de mosaico, y delante del altar una roca natural que sobresale del suelo rodeada por un cancel bajo en forma de U; atrio con pórticos al oeste',
  2: 'la iglesia cruzada del Salvador en Getsemaní (siglo XII) en corte: iglesia de tres naves de sillares de caliza, pilares cuadrados y arcos, tres ábsides al este, cubiertas planas en terraza, con una roca natural delante del altar mayor',
  3: 'la basílica de Todas las Naciones en Getsemaní (1924) en corte: tres naves iguales separadas por columnas finas de piedra rosada, tejado con doce pequeñas cúpulas, tres ábsides, pórtico de cuatro columnas corintias y frontón triangular con mosaico dorado; dentro, una roca natural delante del altar rodeada por una corona de espinas de hierro; al lado, un huerto de olivos centenarios con su cerca'
};


const bCaptura = $('#captura'), dialogo = $('#dialogo');
bCaptura.addEventListener('click', () => {
  document.body.classList.add('sin-rotulos');
  render.render(escena, camara);
  const nombre = `getsemani-corte-${fase === 'todas' ? 'todas' : ['siglo-I', 'siglo-IV', 'siglo-XII', 'hoy'][fase]}.png`;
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

camara.position.set(110, 75, 125); mandos.target.set(-10, 22, 0);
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
