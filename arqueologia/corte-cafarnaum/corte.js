// CAFARNAÚM EN CORTE (PRUEBA) · lámina 3D tipo «corte» con las cuatro épocas de la casa de Pedro
// Unidades: metros. Ejes: x = este, z = sur (el norte es -z), y = altura.
// Medidas documentadas: sala venerada 5,80 × 6,45 m; muros de basalto ~0,6 m; recinto del s. IV ~27 × 27 m;
// octógono interior 7,9 m (lados 3,30 m, 8 pilares en V); octógono medio 16,53 m (lados 6,90 m); pórtico exterior con eje de 22,50 m;
// entradas al oeste, ábside y baptisterio al este. Alturas, cubiertas y memorial: aproximados (recreación hipotética).
import * as THREE from './vendor/three.module.min.js';
import { OrbitControls } from './vendor/OrbitControls.js';
import { RoomEnvironment } from './vendor/RoomEnvironment.js';
import { TEX } from './texturas.js?v=20261130h';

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
mandos.minDistance = 18;
mandos.maxDistance = 160;

// luz ambiental suave de «estudio» (reflejos realistas) + cielo y sol de tarde
const pmrem = new THREE.PMREMGenerator(render);
escena.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
escena.environmentIntensity = 0.45;
escena.add(new THREE.HemisphereLight(0xfff6e6, 0x7a6a52, 0.55));
const sol = new THREE.DirectionalLight(0xfff1dc, 2.4);
sol.position.set(-30, 55, 25);
sol.castShadow = true;
sol.shadow.mapSize.set(2048, 2048);
Object.assign(sol.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40, near: 1, far: 160 });
sol.shadow.bias = -0.0004;
escena.add(sol);

// corte: se quita el cuadrante sureste (x > 0 y z > 0), como en las láminas
const planos = [new THREE.Plane(new THREE.Vector3(-1, 0, 0), 0), new THREE.Plane(new THREE.Vector3(0, 0, -1), 0)];
let cortado = true;

// ---------------------------------------------------------------- materiales (uno por época, para poder hacerlos «fantasma»)
function texturaMosaico() {
  const c = document.createElement('canvas'); c.width = c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#efe6d2'; g.fillRect(0, 0, 512, 512);
  // retícula de teselas
  g.strokeStyle = 'rgba(120,100,70,.12)';
  for (let i = 0; i < 512; i += 8) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.moveTo(0, i); g.lineTo(512, i); g.stroke(); }
  // orla
  g.strokeStyle = '#8a3b2a'; g.lineWidth = 14; g.strokeRect(24, 24, 464, 464);
  g.strokeStyle = '#2f4a5c'; g.lineWidth = 6; g.strokeRect(44, 44, 424, 424);
  for (let i = 0; i < 12; i++) { g.fillStyle = i % 2 ? '#8a3b2a' : '#2f4a5c'; g.fillRect(60 + i * 33, 60, 16, 16); g.fillRect(60 + i * 33, 436, 16, 16); }
  // medallón con pavo real (estilizado)
  g.fillStyle = '#e2d6bb'; g.beginPath(); g.arc(256, 256, 120, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#8a3b2a'; g.lineWidth = 6; g.stroke();
  for (let i = 0; i < 9; i++) {
    const a = Math.PI * (1.1 + i * 0.1); const x = 256 + Math.cos(a) * 78, y = 270 + Math.sin(a) * 78;
    g.fillStyle = '#2f6b5c'; g.beginPath(); g.arc(x, y, 15, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#1f3f63'; g.beginPath(); g.arc(x, y, 7, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#d8a93a'; g.beginPath(); g.arc(x, y, 3, 0, Math.PI * 2); g.fill();
  }
  g.fillStyle = '#1f4f7a'; g.beginPath(); g.ellipse(256, 290, 22, 40, 0, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.ellipse(256, 238, 9, 22, 0, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.arc(256, 216, 10, 0, Math.PI * 2); g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
const MOSAICO = texturaMosaico();

// material con textura: «metros» dice cuánta superficie real cubre una repetición (se usa al repartir las coordenadas)
function conTextura(t, extra = {}, recorte = true) {
  const m = new THREE.MeshStandardMaterial({ map: t.map, bumpMap: t.bump || null, bumpScale: t.bumpScale, roughness: t.roughness, metalness: 0,
    clippingPlanes: recorte ? planos : [], clipIntersection: true, side: THREE.DoubleSide, ...extra });
  m.userData.metros = t.metros; return m;
}
function juegoMateriales() {
  const m = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.92, metalness: 0, clippingPlanes: planos, clipIntersection: true, side: THREE.DoubleSide, ...extra });
  const mosaico = m(0xffffff, { map: MOSAICO, roughness: 0.55 }); mosaico.userData = { metros: 16.53, centrar: true };
  return {
    basalto: conTextura(TEX.basalto), basaltoClaro: conTextura(TEX.basaltoClaro), suelo: conTextura(TEX.suelo), barro: conTextura(TEX.barro), vigas: conTextura(TEX.vigas),
    enlucido: conTextura(TEX.enlucido), pintado: conTextura(TEX.pintado), caliza: conTextura(TEX.caliza), mosaico,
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

// Terreno: bloque cortado con estratos (va con el siglo I)
const terreno = new THREE.Group(); escena.add(terreno);
{
  const mt = juegoMateriales();
  const estratos = [[TEX.roca, -6, 2.2], [TEX.relleno, -3.8, 2.2], [TEX.tierra, -1.6, 1.6]]; // roca basáltica, rellenos, suelo
  for (const [tex, y, h] of estratos) {
    const mat = conTextura(tex, {}, false);
    caja(terreno, mat, 0, y, -15, 44, h, 30, false);   // mitad norte entera
    caja(terreno, mat, -11, y, 7.5, 22, h, 15, false); // cuarto suroeste (el sureste está cortado)
  }
  const orilla = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), conTextura(TEX.arena, {}, false));
  orilla.rotation.x = -Math.PI / 2; orilla.position.y = -6.05; orilla.receiveShadow = true; terreno.add(orilla);
  const lago = new THREE.Mesh(new THREE.PlaneGeometry(400, 200), mt.agua);
  lago.material.clippingPlanes = []; lago.rotation.x = -Math.PI / 2; lago.position.set(0, -6.0, 130); terreno.add(lago);
}

// ---- I · siglo I: casas de basalto alrededor de patios (planta simplificada)
const e1 = nuevaEpoca();
{
  const { g, mat } = e1;
  caja(g, mat.suelo, 0, -0.05, -2, 26, 0.05, 22, false);
  // sala venerada 5,80 × 6,45 (x de -2,9 a 2,9; z de -3,2 a 3,2)
  const V = [[-2.9, -3.22], [2.9, -3.22], [2.9, 3.22], [-2.9, 3.22]];
  muro(g, mat.basalto, V[0], V[1], 2.6); muro(g, mat.basalto, V[1], V[2], 2.6, 0.6, 0, 1.0);
  muro(g, mat.basalto, V[2], V[3], 2.6); muro(g, mat.basalto, V[3], V[0], 2.6, 0.6, 0, 1.0);
  caja(g, mat.suelo, 0, 0, 0, 5.8, 0.06, 6.45, false);
  // vigas y techo de barro (Mc 2,4) sobre la sala
  for (let i = -2; i <= 2; i++) caja(g, mat.vigas, i * 1.2, 2.6, 0, 0.22, 0.22, 7.0);
  techo(e1, caja(g, mat.barro, 0, 2.82, -2.2, 6.6, 0.25, 2.6)); // techo de barro solo en parte, para ver el interior (convención de las láminas)
  // estancias y patio al norte y al este
  muro(g, mat.basalto, [-2.9, -3.22], [-2.9, -10], 2.4); muro(g, mat.basalto, [2.9, -3.22], [2.9, -10], 2.4, 0.6, 0, 1.2);
  muro(g, mat.basalto, [-8, -10], [9, -10], 2.4); muro(g, mat.basalto, [-8, -10], [-8, 3.22], 2.2, 0.6, 0, 1.4);
  muro(g, mat.basalto, [-8, 3.22], [-2.9, 3.22], 2.2);
  muro(g, mat.basalto, [2.9, -6.5], [9, -6.5], 2.4, 0.6, 0, 1.0); muro(g, mat.basalto, [9, -10], [9, 3.22], 2.4, 0.6, 0, 1.2);
  muro(g, mat.basalto, [2.9, 3.22], [9, 3.22], 2.2);
  // techos de las estancias del este (en parte)
  techo(e1, caja(g, mat.barro, 7.6, 2.4, -8.25, 3.0, 0.22, 3.6));
  // patio con horno y piedras de moler
  const horno = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.7, 0.8, 16), mat.barro); horno.position.set(-5.4, 0.4, -7.5); horno.castShadow = true; g.add(horno);
  const piedra = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.25, 14), mat.basaltoClaro); piedra.position.set(-4.2, 0.12, -5.6); g.add(piedra);
  for (let i = 0; i < 3; i++) { const a = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.16, 0.7, 10), mat.barro); a.position.set(6.8 + i * 0.6, 0.35, 1.6); g.add(a); } // tinajas
  e1.rotulos = [
    [[0, 3.2, 0], 'Sala venerada', '5,80 × 6,45 m'],
    [[-5.4, 1.2, -7.5], 'Patio común', 'horno y piedra de moler'],
    [[-8, 2.4, -1], 'Muros de basalto', 'piedra sin labrar, ~0,6 m'],
    [[1.2, 3.2, 2.8], 'Techo de vigas y barro', 'hipótesis · cf. Mc 2,4']
  ];
}

// ---- II · siglo IV: domus ecclesiae dentro de un recinto
const e2 = nuevaEpoca();
{
  const { g, mat } = e2;
  caja(g, mat.enlucido, 0, -0.04, -1, 26.4, 0.04, 26.4, false);
  // recinto ~27 × 27 m, muro alto de basalto
  const r = 13.5;
  muro(g, mat.basalto, [-r, -r], [r, -r], 3.2, 0.7); muro(g, mat.basalto, [r, -r], [r, r], 3.2, 0.7, 0, 2.4);
  muro(g, mat.basalto, [r, r], [-r, r], 3.2, 0.7); muro(g, mat.basalto, [-r, r], [-r, -r], 3.2, 0.7, 0, 2.4);
  // la sala venerada, enlucida y pintada
  const V = [[-2.9, -3.22], [2.9, -3.22], [2.9, 3.22], [-2.9, 3.22]];
  muro(g, mat.pintado, V[0], V[1], 3.4); muro(g, mat.pintado, V[1], V[2], 3.4, 0.6, 0, 1.4);
  muro(g, mat.pintado, V[2], V[3], 3.4); muro(g, mat.pintado, V[3], V[0], 3.4, 0.6, 0, 1.2);
  caja(g, mat.enlucido, 0, 0, 0, 5.8, 0.08, 6.45, false);
  // arco central norte-sur que sostiene el techo plano
  const arco = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.32, 10, 24, Math.PI), mat.enlucido);
  arco.rotation.y = Math.PI / 2; arco.position.set(0, 0.8, 0); arco.castShadow = true; g.add(arco);
  caja(g, mat.enlucido, 0, 0, -2.75, 0.6, 0.8, 0.6); caja(g, mat.enlucido, 0, 0, 2.75, 0.6, 0.8, 0.6);
  techo(e2, caja(g, mat.barro, 0, 3.4, 0, 6.5, 0.28, 7.1));
  // atrio añadido al este y estancias anejas
  muro(g, mat.basalto, [2.9, -3.22], [7.5, -3.22], 2.6); muro(g, mat.basalto, [2.9, 3.22], [7.5, 3.22], 2.6); muro(g, mat.basalto, [7.5, -3.22], [7.5, 3.22], 2.6, 0.6, 0, 1.6);
  muro(g, mat.basalto, [-2.9, -3.22], [-2.9, -9], 2.6); muro(g, mat.basalto, [-9, -9], [6, -9], 2.6);
  // grafitos (pequeñas marcas en el enlucido)
  for (let i = 0; i < 14; i++) caja(g, mat.basalto, -2.6 + Math.random() * 0.1, 1.0 + Math.random() * 1.5, -2.4 + i * 0.35, 0.05, 0.05, 0.22, false);
  e2.rotulos = [
    [[0, 3.8, 0], 'Domus ecclesiae', 'la sala se vuelve lugar de oración'],
    [[0, 3.3, -2.6], 'Arco central', 'sostiene el techo plano'],
    [[-2.9, 2.0, -1.2], 'Muros enlucidos y pintados', 'con grafitos de peregrinos'],
    [[-13.5, 3.2, -8], 'Recinto sagrado', '~27 × 27 m'],
    [[5.2, 2.6, -2.6], 'Atrio', 'añadido al este']
  ];
}

// ---- III · siglo V: iglesia octogonal de caliza blanca
const e3 = nuevaEpoca();
{
  const { g, mat } = e3;
  // suelos: mosaico en el octógono central, losas en el deambulatorio
  losaOctogonal(g, mat.caliza, 22.5, 0.25, -0.25);
  losaOctogonal(g, mat.mosaico, 16.53, 0.06, 0.0);
  const centro = new THREE.Mesh(new THREE.CircleGeometry(3.7, 8), mat.mosaico); // medallón con el pavo real
  centro.rotation.x = -Math.PI / 2; centro.rotation.z = Math.PI / 8; centro.position.y = 0.08; centro.receiveShadow = true;
  g.add(centro);
  // octógono interior: 8 pilares en V (lados de 3,30 m) con arcos
  const Vi = octogono(7.9);
  for (const [x, z] of Vi) {
    const p = caja(g, mat.caliza, x, 0, z, 0.9, 4.6, 0.9); p.rotation.y = Math.atan2(z, x);
  }
  for (let i = 0; i < 8; i++) {
    const [x1, z1] = Vi[i], [x2, z2] = Vi[(i + 1) % 8];
    const arc = new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.3, 8, 18, Math.PI), mat.caliza);
    arc.position.set((x1 + x2) / 2, 4.6, (z1 + z2) / 2); arc.rotation.y = -Math.atan2(z2 - z1, x2 - x1); arc.castShadow = true; g.add(arc);
  }
  // tambor y cubierta del octógono central (hipótesis)
  for (let i = 0; i < 8; i++) muro(g, mat.caliza, Vi[i], Vi[(i + 1) % 8], 1.6, 0.5, 5.9);
  const cub = new THREE.Mesh(new THREE.ConeGeometry(4.9, 2.2, 8, 1, true), mat.teja); cub.rotation.y = Math.PI / 8; cub.position.y = 8.6; cub.castShadow = true; g.add(cub); techo(e3, cub);
  // octógono medio: muros de 6,90 m; puertas en los tres lados del oeste y dos accesos al este
  const Vm = octogono(16.53);
  for (let i = 0; i < 8; i++) {
    const puerta = [ARISTA.O, ARISTA.NO, ARISTA.SO].includes(i) ? 1.8 : [ARISTA.NE, ARISTA.SE].includes(i) ? 1.2 : 0;
    muro(g, mat.caliza, Vm[i], Vm[(i + 1) % 8], 4.2, 0.65, 0, puerta);
  }
  // cubierta inclinada del deambulatorio (hipótesis): anillo de teja entre el medio y el tambor
  const anillo = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 9.0, 1.8, 8, 1, true), mat.teja);
  anillo.rotation.y = Math.PI / 8; anillo.position.y = 5.1; anillo.castShadow = true; g.add(anillo); techo(e3, anillo);
  // pórtico exterior (semi-octógono al N, O y S) con columnas
  const Ve = octogono(22.5);
  for (const i of [ARISTA.N, ARISTA.NO, ARISTA.O, ARISTA.SO, ARISTA.S]) {
    const [x1, z1] = Ve[i], [x2, z2] = Ve[(i + 1) % 8];
    for (let k = 0; k <= 3; k++) { const t = k / 3; const c = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 3.2, 10), mat.caliza); c.position.set(x1 + (x2 - x1) * t, 1.6, z1 + (z2 - z1) * t); c.castShadow = true; g.add(c); }
    muro(g, mat.caliza, [x1, z1], [x2, z2], 0.35, 0.6, 3.2);
  }
  // ábside al este con el baptisterio
  const abside = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 4.2, 16, 1, true, 0, Math.PI), mat.caliza);
  abside.position.set(Vm[7][0] + 0.2, 2.1, 0); abside.castShadow = true; g.add(abside);
  const pila = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.5, 12), mat.basaltoClaro); pila.position.set(Vm[7][0] + 1.4, 0.0, 0); g.add(pila);
  // basas de basalto reutilizadas
  for (let i = 0; i < 8; i++) muro(g, mat.basalto, Vi[i], Vi[(i + 1) % 8], 0.25, 0.75, -0.25);
  e3.rotulos = [
    [[0, 0.3, 0], 'Mosaico con pavo real', 'justo sobre la sala venerada'],
    [[Vi[3][0], 4.6, Vi[3][1]], 'Octógono interior', '7,9 m · 8 pilares en V'],
    [[Vm[3][0], 4.2, Vm[3][1] - 1], 'Octógono medio', '16,53 m · caliza blanca'],
    [[Ve[4][0], 3.5, Ve[4][1]], 'Pórtico exterior', 'eje de 22,50 m'],
    [[Vm[7][0] + 1.4, 2.0, -1.2], 'Ábside y baptisterio', 'al este'],
    [[0, 9.7, 0], 'Cubierta', 'hipótesis']
  ];
}

// ---- IV · hoy: el Memorial de San Pedro (1990), sobre pilares, con suelo de cristal
const e4 = nuevaEpoca();
{
  const { g, mat } = e4;
  const yLosa = 5.6;
  const Vp = octogono(19);
  for (const [x, z] of Vp) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, yLosa, 12), mat.hormigon); p.position.set(x, yLosa / 2, z); p.castShadow = true; g.add(p); }
  losaOctogonal(g, mat.hormigon, 26, 0.7, yLosa, 8.5);
  losaOctogonal(g, mat.cristal, 8.5, 0.08, yLosa + 0.62);
  // muros: franja baja de hormigón y franja alta de cristal
  const Va = octogono(26);
  for (let i = 0; i < 8; i++) { muro(g, mat.hormigon, Va[i], Va[(i + 1) % 8], 1.2, 0.4, yLosa + 0.7, i === ARISTA.O ? 3 : 0); muro(g, mat.cristal, Va[i], Va[(i + 1) % 8], 2.2, 0.1, yLosa + 1.9); }
  techo(e4, losaOctogonal(g, mat.hormigon, 28, 0.5, yLosa + 4.1, 10));
  const linterna = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 5.4, 1.6, 8, 1, true), mat.cobre); linterna.rotation.y = Math.PI / 8; linterna.position.y = yLosa + 5.4; g.add(linterna); techo(e4, linterna);
  techo(e4, losaOctogonal(g, mat.cobre, 9.8, 0.3, yLosa + 6.2));
  // las ruinas tal como se ven hoy: cimientos de basalto de la casa y bases de caliza del octógono, con el mosaico
  const gR = new THREE.Group(); g.add(gR); e4.ruinas = gR; // solo se ve en la vista «Hoy»
  const V = [[-2.9, -3.22], [2.9, -3.22], [2.9, 3.22], [-2.9, 3.22]];
  for (let i = 0; i < 4; i++) muro(gR, mat.basalto, V[i], V[(i + 1) % 4], 0.7);
  for (const [a, b] of [[[-2.9, -3.22], [-2.9, -10]], [[-8, -10], [9, -10]], [[-8, -10], [-8, 3.22]], [[2.9, -6.5], [9, -6.5]], [[9, -10], [9, 3.22]], [[-8, 3.22], [-2.9, 3.22]], [[2.9, 3.22], [9, 3.22]]]) muro(gR, mat.basalto, a, b, 0.5);
  const Vr = octogono(16.53), Vri = octogono(7.9);
  for (let i = 0; i < 8; i++) { muro(gR, mat.caliza, Vr[i], Vr[(i + 1) % 8], 0.6, 0.65); muro(gR, mat.caliza, Vri[i], Vri[(i + 1) % 8], 0.4, 0.7); }
  losaOctogonal(gR, mat.suelo, 26.4, 0.04, -0.04);
  losaOctogonal(gR, mat.mosaico, 16.0, 0.05, 0.0);
  e4.rotulos = [
    [[-6, 0.6, -8], 'Ruinas excavadas', 'cimientos de basalto y caliza'],
    [[0, yLosa + 0.8, 0], 'Suelo de cristal', 'se ven las ruinas debajo'],
    [[Vp[3][0], yLosa * 0.5, Vp[3][1]], 'Pilares', 'el edificio no toca las ruinas'],
    [[Va[4][0], yLosa + 4.4, Va[4][1]], 'Memorial de San Pedro', 'Ildo Avetta · 1990'],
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

// ---- siglo I: la casa, con lo que dejan ver las excavaciones y los evangelios
{
  const g = e1.g, M = e1.mat;
  // en la sala venerada: esteras para dormir, un arcón y lámparas en el poyo
  estera(g, M.estera, -1.6, 1.6, 0.9, 1.9, 0.05); estera(g, M.estera, -0.5, 1.8, 0.9, 1.9, -0.08);
  esteraEnrollada(g, M.estera, -2.35, -0.6, 1.0, Math.PI / 2);
  caja(g, M.tela, -1.6, 0.03, 0.85, 0.7, 0.12, 0.35, false); // manta doblada
  const arca = caja(g, M.madera, -2.2, 0, -2.2, 0.55, 0.5, 1.0); // arcón de madera
  caja(g, M.bronce, -2.2, 0.5, -2.2, 0.57, 0.03, 0.12, false);
  caja(g, M.basaltoClaro, 1.6, 0, -2.75, 2.2, 0.45, 0.35); // poyo de piedra junto al muro
  lamparita(g, M.ceramica, M.llama, 1.0, 0.45, -2.75); lamparita(g, M.ceramica, M.llama, 2.1, 0.45, -2.75);
  vasija(g, M.ceramicaClara, -0.4, 0, -2.6, 0.55, 0.2); cilindro(g, M.cesto, 0.4, 0, -2.5, 0.25, 0.2, 0.3);
  // patio: telar de pesas, redes y aparejos de pesca, cestos con peces
  const telar = new THREE.Group(); telar.position.set(-7.4, 0, -3.8); telar.rotation.y = Math.PI / 2; g.add(telar);
  for (const sx of [-0.8, 0.8]) caja(telar, M.madera, sx, 0, 0, 0.1, 2.0, 0.1);
  caja(telar, M.madera, 0, 1.95, 0, 1.8, 0.1, 0.1); caja(telar, M.tela, 0, 0.75, 0.02, 1.4, 1.2, 0.02, false);
  for (let i = 0; i < 10; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), M.ceramica); p.position.set(-0.63 + i * 0.14, 0.62, 0.04); telar.add(p); } // pesas de telar
  const redA = caja(g, M.red, -5.2, 0.4, -9.62, 2.6, 1.6, 0.02, false); // red colgada del muro norte del patio
  redA.material.side = THREE.DoubleSide;
  for (let i = 0; i < 8; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.045, 6, 4), M.basaltoClaro); p.position.set(-6.4 + i * 0.34, 0.42, -9.58); g.add(p); } // pesas de red
  const redB = new THREE.Mesh(new THREE.SphereGeometry(0.6, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), M.red); redB.scale.set(1.3, 0.35, 1); redB.position.set(-3.9, 0, -8.2); g.add(redB); // red amontonada
  cilindro(g, M.cesto, -6.6, 0, -5.8, 0.32, 0.26, 0.35); cilindro(g, M.cesto, -6.0, 0, -6.2, 0.26, 0.22, 0.3);
  for (let i = 0; i < 4; i++) { const pez = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), M.marmol); pez.scale.set(1.8, 0.4, 0.6); pez.position.set(-6.6 + (i % 2) * 0.12, 0.38, -5.8 + (i - 1.5) * 0.08); pez.rotation.y = i; g.add(pez); }
  for (let i = 0; i < 3; i++) vasija(g, M.ceramica, -3.5 + i * 0.5, 0, -9.3, 0.7, 0.26); // cántaros de agua
  caja(g, M.madera, -7.2, 0, -8.8, 1.2, 0.35, 0.5); // banco bajo junto al horno
  // almacén del este: tinajas y cestos
  for (let i = 0; i < 4; i++) vasija(g, M.ceramica, 4.2 + i * 0.6, 0, -8.6, 0.85, 0.3);
  for (let i = 0; i < 3; i++) vasija(g, M.ceramicaClara, 4.4 + i * 0.7, 0, -7.4, 0.6, 0.24);
  cilindro(g, M.cesto, 7.8, 0, -8.6, 0.35, 0.3, 0.45);
  e1.rotulos.push([[-1.2, 0.2, 1.7], 'Esteras para dormir', 'y un arcón de madera'], [[-7.4, 2.0, -3.8], 'Telar de pesas', 'hipótesis'], [[-5.2, 1.9, -9.6], 'Redes de pesca', 'en el suelo se hallaron anzuelos']);
}

// ---- siglo IV: la sala de reunión de la comunidad
{
  const g = e2.g, M = e2.mat;
  banco(g, M.enlucido, -2.35, 0, 0, 5.2, Math.PI / 2, 0.42, 0.5); // poyo enlucido a lo largo del muro oeste
  banco(g, M.enlucido, 0, 0, -2.7, 4.2, 0, 0.42, 0.5);           // y del muro norte
  const mesa = caja(g, M.madera, 0.9, 0.82, -0.4, 1.3, 0.08, 0.75); // mesa de madera (hipótesis)
  for (const [dx, dz] of [[-0.55, -0.3], [0.55, -0.3], [-0.55, 0.3], [0.55, 0.3]]) caja(g, M.madera, 0.9 + dx, 0, -0.4 + dz, 0.07, 0.82, 0.07);
  caja(g, M.telaRoja, 0.9, 0.9, -0.4, 1.36, 0.01, 0.5, false); // paño
  // lampadario de bronce y lámparas en los poyos
  cilindro(g, M.bronce, -1.4, 0, 1.9, 0.18, 0.22, 0.06); cilindro(g, M.bronce, -1.4, 0.06, 1.9, 0.025, 0.025, 1.3); cilindro(g, M.bronce, -1.4, 1.36, 1.9, 0.12, 0.08, 0.05);
  lamparita(g, M.ceramica, M.llama, -1.4, 1.41, 1.9);
  for (let i = 0; i < 4; i++) lamparita(g, M.ceramica, M.llama, -2.35, 0.42, -2 + i * 1.2);
  // atrio: esteras para sentarse y un cántaro con agua
  estera(g, M.estera, 5.2, -1.4, 2.6, 1.3); vasija(g, M.ceramicaClara, 6.9, 0, -2.6, 0.6, 0.22);
  e2.rotulos.push([[0.9, 1.0, -0.4], 'Mesa de madera', 'hipótesis'], [[-2.35, 0.5, -1.6], 'Poyos enlucidos', 'para sentarse · hipótesis']);
}

// ---- siglo V: lámparas colgadas en el octógono
{
  const g = e3.g, Vi = octogono(7.9), Vm = octogono(16.53);
  for (let i = 0; i < 8; i += 2) { const a = Vi[i], b = Vi[(i + 1) % 8]; polycandelon(g, e3, (a[0] + b[0]) / 2 * 0.95, 5.9, (a[1] + b[1]) / 2 * 0.95, 3.6); }
  polycandelon(g, e3, 0, 7.6, 0, 4.2);
  for (const k of [3, 4, 5]) { const a = Vm[k], b = Vm[(k + 1) % 8]; polycandelon(g, e3, (a[0] + b[0]) / 2 * 0.86, 4.6, (a[1] + b[1]) / 2 * 0.86, 3.1); }
  e3.rotulos.push([[0, 4.3, 0], 'Polykandelon', 'aro de bronce con lámparas de vidrio · hipótesis']);
}

// ---- hoy: bancos, altar y ambón del memorial
{
  const g = e4.g, M = e4.mat, y = 5.6 + 0.7;
  for (let x = -9; x <= 5; x += 1.25) for (const zc of [-7.2, 7.2]) {
    const R = 13 / Math.cos(Math.PI / 8) - 1.2, largo = Math.min(4.2, Math.sqrt(Math.max(0, R * R - x * x)) - 4.8);
    if (largo > 1.2) banco(g, M.madera, x, y, zc + Math.sign(zc) * (largo / 2 - 2.1), largo, Math.PI / 2, 0.45, 0.45, true);
  }
  caja(g, M.marmol, 8.6, y, -1.8, 0.9, 0.95, 1.8); // altar
  caja(g, M.telaRoja, 8.6, y + 0.95, -1.8, 0.95, 0.01, 1.85, false);
  caja(g, M.maderaClara, 8.0, y, -5.0, 0.55, 1.15, 0.55); // ambón
  e4.rotulos.push([[8.6, y + 1.0, -1.8], 'Altar', 'disposición aproximada'], [[-5, y + 0.5, -7.2], 'Bancos', 'alrededor del suelo de cristal']);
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
const CAPAS = [[[-8, 2.2, 3.2], 'Siglo I', 'la casa de basalto'], [[-13.5, 3.2, 13.5], 'Siglo IV', 'casa-iglesia en su recinto'], [[-8.1, 3.6, 8.1], 'Siglo V', 'la iglesia octogonal'], [[-9.6, 9.8, 9.6], 'Hoy', 'el Memorial (1990)']];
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
  { fase: 'I · Siglo I', titulo: 'Una casa de pescadores',
    texto: '<p>Casas bajas de basalto negro, sin labrar, agrupadas alrededor de patios comunes. Una de sus salas, de 5,80 × 6,45 m, es la que después se veneró.</p><p>Los techos eran de vigas y barro: así se entiende que pudieran «abrir el techo» para bajar al paralítico (Mc 2,1-12).</p>',
    et: ['dato', 'biblia', 'hipotesis'], base: 'Medidas: panel del sitio (Custodia) y CMHL. Planta del resto de la casa simplificada.' },
  { fase: 'II · Siglo IV', titulo: 'La casa se hace iglesia',
    texto: '<p>La sala se enluce, se pinta y se le pone un arco central para un techo plano. Se añade un atrio al este y todo queda dentro de un recinto de unos 27 × 27 m.</p><p class="ct-cita">«Se hizo una iglesia sobre la casa del Príncipe de los Apóstoles, pero los muros de la casa siguen en pie como eran».<br><small>Egeria, peregrina · finales del s. IV</small></p>',
    et: ['dato', 'tradicion'], base: 'Según V. Corbo, Cafarnao I (1975), y la ficha del CMHL. Grafitos en griego, siríaco, arameo y latín.' },
  { fase: 'III · Segunda mitad del siglo V', titulo: 'La iglesia octogonal',
    texto: '<p>Se derriba la casa-iglesia y sobre sus cimientos se alza un octógono de caliza blanca: el centro, de 7,9 m, queda justo encima de la sala venerada. Alrededor, otro octógono de 16,53 m y un pórtico al norte, oeste y sur.</p><p>Al este, un ábside con baptisterio. En el suelo, un mosaico con un pavo real, símbolo de la inmortalidad.</p>',
    et: ['dato', 'hipotesis'], base: 'Planta según Corbo y Ritmeyer (2022). Alturas y cubiertas: hipótesis, solo se conservan las bases.' },
  { fase: 'IV · Hoy', titulo: 'El Memorial de San Pedro',
    texto: '<p>Desde 1990, el edificio del arquitecto Ildo Avetta protege el lugar sin tocarlo: se apoya en pilares y, en el centro, un suelo de cristal deja ver las ruinas.</p><p>Se consagró el 29 de junio de 1990, fiesta de san Pedro y san Pablo.</p>',
    et: ['dato'], base: 'Custodia de Tierra Santa. Proporciones del memorial aproximadas.' },
  { fase: 'Las cuatro épocas', titulo: 'Una memoria, cuatro capas',
    texto: '<p>Cuatro momentos de la misma memoria, uno encima de otro, en el mismo lugar: la casa del siglo I, la casa-iglesia del IV, el octógono del V y el memorial de hoy.</p><p>Aquí las capas están separadas para verlas; en la realidad se apoyan unas sobre los cimientos de las otras. Elige una época abajo.</p>',
    et: ['dato', 'tradicion', 'hipotesis'], base: 'Excavaciones de V. Corbo y S. Loffreda (SBF), 1968-1986.' }
];
function ponFicha(i) {
  const f = FICHAS[i];
  $('#f-fase').textContent = f.fase; $('#f-titulo').textContent = f.titulo; $('#f-texto').innerHTML = f.texto;
  $('#f-etiquetas').innerHTML = f.et.map((k) => `<li class="ct-et ct-et--${k}">${ET[k]}</li>`).join('');
  $('#f-base').textContent = f.base;
}

// ---------------------------------------------------------------- estados: todas separadas, o una época en su sitio
const SEPARACION = [0, 8, 17, 26];
let fase = 'todas';
const camObj = { pos: new THREE.Vector3(), mira: new THREE.Vector3() };
const VISTAS = {
  todas: [[66, 34, 74], [0, 14, 0]],
  0: [[11, 19, 12], [-2, 0, -3]], 1: [[13, 19, 15], [-0.5, 0.5, -1.5]], 2: [[19, 26, 22], [0, 1.5, 0]], 3: [[22, 27, 25], [0, 4, 0]]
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
  const op = e.opacidad * e.opTecho, fantasma = op < 0.99;
  e.techos.forEach((o) => { const m = o.material; if (m.transparent !== fantasma) { m.transparent = fantasma; m.depthWrite = !fantasma; m.needsUpdate = true; } m.opacity = op; o.castShadow = !fantasma; });
}

// ---------------------------------------------------------------- herramientas
const bCortar = $('#cortar');
bCortar.addEventListener('click', () => {
  cortado = !cortado; bCortar.setAttribute('aria-pressed', String(cortado));
  epocas.forEach((e) => [...Object.values(e.mat), ...e.techos.map((o) => o.material)].forEach((m) => { m.clippingPlanes = cortado ? planos : []; m.needsUpdate = true; }));
});
const bEtiquetas = $('#etiquetas');
bEtiquetas.addEventListener('click', () => { const ver = bEtiquetas.getAttribute('aria-pressed') !== 'true'; bEtiquetas.setAttribute('aria-pressed', String(ver)); document.body.classList.toggle('sin-etiquetas', !ver); });
const bTejados = $('#tejados');
bTejados.addEventListener('click', () => { tejados = !tejados; bTejados.setAttribute('aria-pressed', String(tejados)); if (fase !== 'todas') epocas.forEach((e) => { e.opTechoMeta = tejados ? 1 : 0.1; }); });
let girar = false; const bGirar = $('#girar');
bGirar.addEventListener('click', () => { girar = !girar; bGirar.setAttribute('aria-pressed', String(girar)); mandos.autoRotate = girar; mandos.autoRotateSpeed = 0.6; });

const PROMPT = {
  todas: 'una lámina de corte arquitectónico «exploded view» con cuatro capas separadas en vertical, de abajo arriba: (1) casas de basalto negro del siglo I alrededor de un patio, con techo de vigas y barro; (2) la misma sala enlucida y pintada en tonos ocre, con un arco central, dentro de un recinto cuadrado de basalto (siglo IV); (3) iglesia octogonal bizantina de piedra caliza blanca con mosaico en el suelo, pilares en el octógono central, pórtico de columnas y ábside al este (siglo V); (4) arriba, el memorial moderno octogonal de hormigón sobre pilares, con suelo de cristal en el centro (1990)',
  0: 'una casa de pescadores de Cafarnaúm del siglo I en corte: muros bajos de basalto negro sin labrar, patio común con horno de barro y piedra de moler, techo de vigas de madera cubiertas de barro y ramas, tinajas de barro; luz de tarde y el lago de Galilea al fondo',
  1: 'la misma sala convertida en casa-iglesia en el siglo IV, en corte: muros de basalto enlucidos y pintados en ocre y rojo con grafitos de peregrinos, un arco central de piedra que sostiene un techo plano, un atrio al este, todo dentro de un recinto cuadrado de muros altos de basalto',
  2: 'iglesia octogonal bizantina del siglo V en corte: tres octógonos concéntricos de piedra caliza blanca, pilares en el octógono central con arcos, suelo de mosaico con un pavo real en el centro, pórtico de columnas al norte, oeste y sur, ábside con baptisterio al este, cubierta de teja',
  3: 'el Memorial de San Pedro en Cafarnaúm (1990) en corte: edificio octogonal moderno de hormigón claro y cristal elevado sobre pilares por encima de las ruinas de basalto y caliza, con un suelo de cristal en el centro desde el que se ven las ruinas'
};
const bCaptura = $('#captura'), dialogo = $('#dialogo');
bCaptura.addEventListener('click', () => {
  document.body.classList.add('sin-rotulos');
  render.render(escena, camara);
  const nombre = `cafarnaum-corte-${fase === 'todas' ? 'todas' : ['siglo-I', 'siglo-IV', 'siglo-V', 'hoy'][fase]}.png`;
  const a = document.createElement('a'); a.download = nombre; a.href = render.domElement.toDataURL('image/png'); a.click();
  document.body.classList.remove('sin-rotulos');
  $('#d-nombre').textContent = nombre;
  $('#d-prompt').value = `Convierte esta maqueta 3D en una ilustración de corte arquitectónico al estilo de las láminas de National Geographic: ${PROMPT[fase]}. Mantén exactamente la misma forma, planta, proporciones, posición y punto de vista de la maqueta; no añadas edificios, torres, cúpulas ni elementos que no estén en ella. Estilo: ilustración técnica pintada a mano, hiperrealista, luz cálida de tarde, fondo claro neutro, el terreno cortado mostrando los estratos de tierra y roca basáltica. Sin texto, sin rótulos, sin personas en primer plano. Nada anacrónico.`;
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

camara.position.set(70, 55, 80); mandos.target.set(0, 8, 0);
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
