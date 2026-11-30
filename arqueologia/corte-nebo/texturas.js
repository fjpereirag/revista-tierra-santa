// MONTE NEBO EN CORTE · texturas pintadas por código (sin descargar imágenes): color + relieve.
// Cada textura representa «metros» de superficie real; corte.js reparte las coordenadas a escala.
import * as THREE from './vendor/three.module.min.js';

// azar con semilla, para que las texturas salgan siempre iguales
function azar(semilla) { let a = semilla >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const hsl = (h, s, l, a = 1) => `hsla(${h},${s}%,${l}%,${a})`;

function lienzo(n) { const c = document.createElement('canvas'); c.width = c.height = n; return [c, c.getContext('2d')]; }
function aTextura(c, color = true) {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  if (color) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
// dibuja algo repetido en las 9 posiciones, para que la textura empalme sin costuras
function envuelto(n, fn) { for (const dx of [-n, 0, n]) for (const dy of [-n, 0, n]) fn(dx, dy); }
// motas finas (porosidad, polvo)
function motas(g, n, r, cant, colores, rmax = 1.6) {
  for (let i = 0; i < cant; i++) { g.fillStyle = colores[Math.floor(r() * colores.length)]; const s = 0.4 + r() * rmax; g.fillRect(r() * n, r() * n, s, s); }
}
// manchas suaves (variación de tono)
function manchas(g, n, r, cant, color, rmin, rmax) {
  for (let i = 0; i < cant; i++) {
    const x = r() * n, y = r() * n, rad = rmin + r() * (rmax - rmin);
    envuelto(n, (dx, dy) => { const gr = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, rad); gr.addColorStop(0, color); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x + dx - rad, y + dy - rad, rad * 2, rad * 2); });
  }
}
// piedra irregular (polígono con vértices movidos)
function piedra(g, x, y, rx, ry, r, lados = 9) {
  g.beginPath();
  for (let i = 0; i < lados; i++) { const a = (i / lados) * Math.PI * 2; const k = 0.78 + r() * 0.3; const px = x + Math.cos(a) * rx * k, py = y + Math.sin(a) * ry * k; i ? g.lineTo(px, py) : g.moveTo(px, py); }
  g.closePath();
}

// ---------------------------------------------------------------- basalto: mampostería de piedra de campo, negra y porosa
function basalto(semilla = 1, claro = false) {
  const n = 1024, r = azar(semilla);
  const [c, g] = lienzo(n), [cb, gb] = lienzo(n);
  g.fillStyle = claro ? '#6a645d' : '#5a544d'; g.fillRect(0, 0, n, n); // mortero de barro
  gb.fillStyle = '#202020'; gb.fillRect(0, 0, n, n);
  const filas = 9;
  for (let f = 0; f < filas; f++) {
    let x = r() * 60; const y = (f + 0.5) * (n / filas);
    while (x < n + 40) {
      const rx = 32 + r() * 46, ry = n / filas * (0.36 + r() * 0.12);
      const l = claro ? 26 + r() * 12 : 15 + r() * 12;
      const cx = x + rx, cy = y + (r() - 0.5) * 14, sem = r();
      envuelto(n, (dx, dy) => {
        const rr = azar(Math.floor(sem * 1e9));
        piedra(g, cx + dx, cy + dy, rx, ry, rr); const gr = g.createLinearGradient(0, cy + dy - ry, 0, cy + dy + ry);
        gr.addColorStop(0, hsl(28, 6, l + 7)); gr.addColorStop(1, hsl(28, 6, l - 4)); g.fillStyle = gr; g.fill();
        const rb = azar(Math.floor(sem * 1e9)); piedra(gb, cx + dx, cy + dy, rx, ry, rb); gb.fillStyle = hsl(0, 0, 55 + sem * 25); gb.fill();
      });
      x += rx * 2 + 4 + r() * 8;
    }
  }
  motas(g, n, r, 26000, ['rgba(0,0,0,.35)', 'rgba(255,255,255,.06)', 'rgba(20,18,16,.5)'], 2.2); // vesículas del basalto
  motas(gb, n, r, 20000, ['rgba(0,0,0,.4)', 'rgba(255,255,255,.12)'], 2.2);
  manchas(g, n, r, 18, 'rgba(120,100,80,.10)', 60, 160);
  return { map: aTextura(c), bump: aTextura(cb, false), metros: 2.2, bumpScale: 3, roughness: 0.95 };
}

// ---------------------------------------------------------------- caliza: sillares blancos bien escuadrados
function caliza() {
  const n = 1024, r = azar(7);
  const [c, g] = lienzo(n), [cb, gb] = lienzo(n);
  g.fillStyle = '#cfc4ad'; g.fillRect(0, 0, n, n); gb.fillStyle = '#303030'; gb.fillRect(0, 0, n, n);
  const filas = 6, alto = n / filas; // 6 hiladas de ~0,45 m en 2,7 m
  for (let f = 0; f < filas; f++) {
    let x = -r() * 200;
    while (x < n) {
      const w = 150 + r() * 170, l = 84 + r() * 6, h = 38 + r() * 10;
      const x0 = x + 3, y0 = f * alto + 3, ww = w - 6, hh = alto - 6;
      envuelto(n, (dx) => {
        if (dx === 0 || x0 + dx < n) {
          const gr = g.createLinearGradient(0, y0, 0, y0 + hh); gr.addColorStop(0, hsl(h, 26, l + 3)); gr.addColorStop(1, hsl(h, 22, l - 4));
          g.fillStyle = gr; g.fillRect(x0 + dx, y0, ww, hh);
          gb.fillStyle = hsl(0, 0, 70 + r() * 15); gb.fillRect(x0 + dx, y0, ww, hh);
        }
      });
      x += w;
    }
  }
  motas(g, n, r, 18000, ['rgba(120,100,70,.18)', 'rgba(255,255,255,.25)', 'rgba(90,80,60,.12)'], 1.8);
  manchas(g, n, r, 40, 'rgba(160,130,90,.10)', 30, 120); // pátina
  manchas(g, n, r, 12, 'rgba(90,85,75,.08)', 80, 200);
  motas(gb, n, r, 14000, ['rgba(0,0,0,.25)', 'rgba(255,255,255,.2)'], 1.6);
  return { map: aTextura(c), bump: aTextura(cb, false), metros: 2.7, bumpScale: 2, roughness: 0.78 };
}

// ---------------------------------------------------------------- enlucido de cal
function enlucido() {
  const n = 512, r = azar(11);
  const [c, g] = lienzo(n), [cb, gb] = lienzo(n);
  g.fillStyle = '#e6dcc6'; g.fillRect(0, 0, n, n); gb.fillStyle = '#808080'; gb.fillRect(0, 0, n, n);
  manchas(g, n, r, 50, 'rgba(170,150,115,.12)', 20, 90); manchas(g, n, r, 30, 'rgba(255,255,250,.25)', 20, 70);
  motas(g, n, r, 9000, ['rgba(120,100,80,.18)', 'rgba(255,255,255,.3)'], 1.2);
  manchas(gb, n, r, 60, 'rgba(255,255,255,.15)', 10, 50); motas(gb, n, r, 8000, ['rgba(0,0,0,.25)', 'rgba(255,255,255,.25)'], 1.2);
  g.strokeStyle = 'rgba(90,75,55,.35)'; g.lineWidth = 0.8; gb.strokeStyle = 'rgba(0,0,0,.6)';
  for (let i = 0; i < 5; i++) { let x = r() * n, y = r() * n; g.beginPath(); gb.beginPath(); g.moveTo(x, y); gb.moveTo(x, y); for (let k = 0; k < 12; k++) { x += (r() - 0.5) * 30; y += r() * 18; g.lineTo(x, y); gb.lineTo(x, y); } g.stroke(); gb.stroke(); }
  return { map: aTextura(c), bump: aTextura(cb, false), metros: 3, bumpScale: 0.8, roughness: 0.9 };
}

// ---------------------------------------------------------------- enlucido pintado (s. IV): zócalo rojo y paneles, con pérdidas
function pintado() {
  const n = 1024, r = azar(21);
  const [c, g] = lienzo(n), [cb, gb] = lienzo(n);
  // el lienzo cubre 3,4 m de alto: abajo (y alto del lienzo) el zócalo
  g.fillStyle = '#e4d6b8'; g.fillRect(0, 0, n, n); gb.fillStyle = '#808080'; gb.fillRect(0, 0, n, n);
  const zocalo = n * 0.66;
  g.fillStyle = '#a2543a'; g.fillRect(0, zocalo, n, n - zocalo);
  manchas(g, n, r, 40, 'rgba(70,25,15,.18)', 20, 80);
  g.fillStyle = '#3f2a22'; g.fillRect(0, zocalo - 8, n, 8);
  g.fillStyle = '#c8873e'; g.fillRect(0, zocalo - 22, n, 10);
  // paneles con orla roja y verde
  for (let i = 0; i < 4; i++) {
    const x = i * n / 4 + 22, w = n / 4 - 44;
    g.strokeStyle = '#8a3b2a'; g.lineWidth = 7; g.strokeRect(x, 90, w, zocalo - 150);
    g.strokeStyle = '#4f6b4a'; g.lineWidth = 3; g.strokeRect(x + 16, 106, w - 32, zocalo - 182);
    g.fillStyle = 'rgba(160,90,50,.25)'; g.beginPath(); g.arc(x + w / 2, zocalo / 2, 24, 0, Math.PI * 2); g.fill(); // motivo floral sencillo
  }
  // salpicado y grafitos rayados
  motas(g, n, r, 14000, ['rgba(80,40,25,.15)', 'rgba(255,255,240,.25)'], 1.6);
  g.strokeStyle = 'rgba(60,40,30,.45)'; g.lineWidth = 1;
  for (let i = 0; i < 40; i++) { const x = r() * n, y = 120 + r() * (zocalo - 220); g.beginPath(); for (let k = 0; k < 5; k++) { const px = x + k * 6 + r() * 4, py = y + (r() - 0.5) * 10; k ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke(); }
  // pérdidas del enlucido que dejan ver el basalto
  for (let i = 0; i < 9; i++) {
    const x = r() * n, y = r() * n, rx = 20 + r() * 60, ry = 15 + r() * 40, rr = azar(i + 99);
    piedra(g, x, y, rx, ry, rr, 12); g.fillStyle = '#4a4440'; g.fill();
    const rb = azar(i + 99); piedra(gb, x, y, rx, ry, rb, 12); gb.fillStyle = '#404040'; gb.fill();
  }
  motas(gb, n, r, 12000, ['rgba(0,0,0,.2)', 'rgba(255,255,255,.2)'], 1.4);
  const t = { map: aTextura(c), bump: aTextura(cb, false), metros: 3.4, bumpScale: 0.9, roughness: 0.88 };
  t.map.wrapT = t.bump.wrapT = THREE.ClampToEdgeWrapping; // el zócalo no se repite hacia arriba
  return t;
}

// ---------------------------------------------------------------- teja curva
function teja() {
  const n = 512, r = azar(31);
  const [c, g] = lienzo(n), [cb, gb] = lienzo(n);
  g.fillStyle = '#7a3a24'; g.fillRect(0, 0, n, n); gb.fillStyle = '#000'; gb.fillRect(0, 0, n, n);
  const filas = 10, cols = 8, h = n / filas, w = n / cols;
  for (let f = 0; f < filas; f++) for (let k = -1; k <= cols; k++) {
    const x = k * w + (f % 2) * w / 2, y = f * h, l = 38 + r() * 12, hue = 14 + r() * 8;
    const gr = g.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, hsl(hue, 52, l - 12)); gr.addColorStop(0.5, hsl(hue, 55, l + 6)); gr.addColorStop(1, hsl(hue, 52, l - 14));
    g.fillStyle = gr; g.beginPath(); g.ellipse(x + w / 2, y + h, w / 2 - 1, h * 1.05, 0, Math.PI, 0); g.fill();
    const gb2 = gb.createLinearGradient(x, 0, x + w, 0); gb2.addColorStop(0, '#202020'); gb2.addColorStop(0.5, '#f0f0f0'); gb2.addColorStop(1, '#202020');
    gb.fillStyle = gb2; gb.beginPath(); gb.ellipse(x + w / 2, y + h, w / 2 - 1, h * 1.05, 0, Math.PI, 0); gb.fill();
  }
  motas(g, n, r, 6000, ['rgba(0,0,0,.2)', 'rgba(255,220,180,.12)'], 1.4);
  manchas(g, n, r, 14, 'rgba(60,60,50,.18)', 30, 90); // líquenes y suciedad
  return { map: aTextura(c), bump: aTextura(cb, false), metros: 2.2, bumpScale: 3, roughness: 0.8 };
}

// ---------------------------------------------------------------- madera de vigas
function madera() {
  const n = 512, r = azar(41);
  const [c, g] = lienzo(n), [cb, gb] = lienzo(n);
  g.fillStyle = '#5b4029'; g.fillRect(0, 0, n, n); gb.fillStyle = '#808080'; gb.fillRect(0, 0, n, n);
  for (let i = 0; i < 160; i++) {
    const y = r() * n, l = 18 + r() * 18; g.strokeStyle = hsl(28, 40, l, 0.5); gb.strokeStyle = `rgba(${r() > 0.5 ? 255 : 0},${r() > 0.5 ? 255 : 0},0,.25)`;
    g.lineWidth = gb.lineWidth = 0.6 + r() * 2.2; g.beginPath(); gb.beginPath(); g.moveTo(0, y); gb.moveTo(0, y);
    for (let x = 0; x <= n; x += 32) { const yy = y + Math.sin(x * 0.02 + i) * 4; g.lineTo(x, yy); gb.lineTo(x, yy); } g.stroke(); gb.stroke();
  }
  manchas(g, n, r, 10, 'rgba(20,10,5,.25)', 10, 30); // nudos
  return { map: aTextura(c), bump: aTextura(cb, false), metros: 1.6, bumpScale: 1.5, roughness: 0.85 };
}

// ---------------------------------------------------------------- barro con paja (techos)
function barro() {
  const n = 512, r = azar(51);
  const [c, g] = lienzo(n), [cb, gb] = lienzo(n);
  g.fillStyle = '#8a6a48'; g.fillRect(0, 0, n, n); gb.fillStyle = '#808080'; gb.fillRect(0, 0, n, n);
  manchas(g, n, r, 50, 'rgba(60,40,22,.2)', 15, 70); manchas(g, n, r, 30, 'rgba(190,160,110,.15)', 15, 60);
  for (let i = 0; i < 900; i++) { const x = r() * n, y = r() * n, a = r() * Math.PI, L = 6 + r() * 14; g.strokeStyle = hsl(42, 45, 55 + r() * 15, 0.55); g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke(); }
  motas(gb, n, r, 12000, ['rgba(0,0,0,.35)', 'rgba(255,255,255,.3)'], 2); manchas(gb, n, r, 40, 'rgba(255,255,255,.15)', 10, 40);
  return { map: aTextura(c), bump: aTextura(cb, false), metros: 2, bumpScale: 2, roughness: 1 };
}

// ---------------------------------------------------------------- suelo de tierra batida con cantos de basalto
function suelo() {
  const n = 512, r = azar(61);
  const [c, g] = lienzo(n), [cb, gb] = lienzo(n);
  g.fillStyle = '#9b8566'; g.fillRect(0, 0, n, n); gb.fillStyle = '#606060'; gb.fillRect(0, 0, n, n);
  manchas(g, n, r, 40, 'rgba(70,55,35,.15)', 20, 80);
  for (let i = 0; i < 380; i++) {
    const x = r() * n, y = r() * n, rad = 3 + r() * 9, l = 18 + r() * 18, rr = azar(i), rb = azar(i);
    piedra(g, x, y, rad, rad * (0.7 + r() * 0.4), rr, 7); g.fillStyle = hsl(30, 6, l); g.fill();
    piedra(gb, x, y, rad, rad, rb, 7); gb.fillStyle = '#e0e0e0'; gb.fill();
  }
  motas(g, n, r, 9000, ['rgba(40,30,20,.3)', 'rgba(220,200,170,.2)'], 1.5);
  return { map: aTextura(c), bump: aTextura(cb, false), metros: 2.5, bumpScale: 2, roughness: 1 };
}

// ---------------------------------------------------------------- hormigón visto del memorial
function hormigon() {
  const n = 512, r = azar(71);
  const [c, g] = lienzo(n), [cb, gb] = lienzo(n);
  g.fillStyle = '#cfc9bd'; g.fillRect(0, 0, n, n); gb.fillStyle = '#909090'; gb.fillRect(0, 0, n, n);
  for (let i = 0; i < 10; i++) { const y = i * n / 10; g.fillStyle = `rgba(0,0,0,${0.02 + r() * 0.04})`; g.fillRect(0, y, n, n / 10); g.fillStyle = 'rgba(80,75,65,.35)'; g.fillRect(0, y, n, 1.5); gb.fillStyle = '#404040'; gb.fillRect(0, y, n, 2); } // tablas del encofrado
  manchas(g, n, r, 25, 'rgba(90,85,75,.10)', 20, 100);
  for (let i = 0; i < 12; i++) { const x = r() * n; const gr = g.createLinearGradient(0, 0, 0, n); gr.addColorStop(0, 'rgba(70,65,55,.15)'); gr.addColorStop(1, 'rgba(70,65,55,0)'); g.fillStyle = gr; g.fillRect(x, r() * n * 0.5, 3 + r() * 6, n * 0.5); } // chorreones
  motas(g, n, r, 7000, ['rgba(60,55,50,.3)', 'rgba(255,255,255,.3)'], 1.3); motas(gb, n, r, 7000, ['rgba(0,0,0,.4)'], 1.5);
  return { map: aTextura(c), bump: aTextura(cb, false), metros: 3, bumpScale: 1, roughness: 0.85 };
}

// ---------------------------------------------------------------- cobre con pátina verde (cubierta del memorial)
function cobre() {
  const n = 256, r = azar(81);
  const [c, g] = lienzo(n);
  g.fillStyle = '#5f8c80'; g.fillRect(0, 0, n, n);
  manchas(g, n, r, 30, 'rgba(40,70,60,.25)', 10, 50); manchas(g, n, r, 20, 'rgba(150,190,170,.25)', 10, 40);
  for (let i = 0; i < 8; i++) { g.fillStyle = 'rgba(30,50,45,.35)'; g.fillRect(i * n / 8, 0, 2, n); } // juntas alzadas
  return { map: aTextura(c), bump: null, metros: 2.4, bumpScale: 0, roughness: 0.55 };
}

// ---------------------------------------------------------------- estratos del terreno cortado
function estrato(tipo) {
  const n = 512, r = azar({ roca: 91, relleno: 92, tierra: 93 }[tipo]);
  const [c, g] = lienzo(n), [cb, gb] = lienzo(n);
  const base = { roca: '#2f2c2a', relleno: '#6f5f4a', tierra: '#a08a69' }[tipo];
  g.fillStyle = base; g.fillRect(0, 0, n, n); gb.fillStyle = '#606060'; gb.fillRect(0, 0, n, n);
  // bandas horizontales de sedimentación
  for (let i = 0; i < 14; i++) { const y = r() * n; g.fillStyle = `rgba(${r() > 0.5 ? '255,240,210' : '0,0,0'},${0.04 + r() * 0.06})`; g.fillRect(0, y, n, 4 + r() * 22); }
  const cant = { roca: 160, relleno: 260, tierra: 120 }[tipo];
  for (let i = 0; i < cant; i++) {
    const x = r() * n, y = r() * n, rad = tipo === 'roca' ? 12 + r() * 30 : 2 + r() * 9, rr = azar(i * 7 + 1), rb = azar(i * 7 + 1);
    piedra(g, x, y, rad * 1.3, rad, rr, 8);
    g.fillStyle = tipo === 'roca' ? hsl(25, 5, 12 + r() * 12) : r() < 0.12 && tipo === 'relleno' ? hsl(18, 55, 42) : hsl(28, 8, 22 + r() * 25); // cascotes de cerámica en el relleno
    g.fill(); piedra(gb, x, y, rad * 1.3, rad, rb, 8); gb.fillStyle = '#d0d0d0'; gb.fill();
  }
  motas(g, n, r, 9000, ['rgba(0,0,0,.3)', 'rgba(255,255,255,.08)'], 1.6);
  return { map: aTextura(c), bump: aTextura(cb, false), metros: 3, bumpScale: 2.5, roughness: 1 };
}

function arena() {
  const n = 512, r = azar(101);
  const [c, g] = lienzo(n);
  g.fillStyle = '#d8ccb0'; g.fillRect(0, 0, n, n);
  manchas(g, n, r, 40, 'rgba(150,130,95,.12)', 30, 120); manchas(g, n, r, 20, 'rgba(120,125,90,.10)', 30, 90); // matorral seco
  motas(g, n, r, 14000, ['rgba(90,75,55,.25)', 'rgba(255,255,245,.3)'], 1.5);
  return { map: aTextura(c), bump: null, metros: 8, bumpScale: 0, roughness: 1 };
}


// ---------------------------------------------------------------- estera de juncos trenzados
function estera() {
  const n = 256, r = azar(111);
  const [c, g] = lienzo(n), [cb, gb] = lienzo(n);
  g.fillStyle = '#b89a62'; g.fillRect(0, 0, n, n); gb.fillStyle = '#808080'; gb.fillRect(0, 0, n, n);
  const k = 16;
  for (let y = 0; y < n; y += k) for (let x = 0; x < n; x += k) {
    const h = (x / k + y / k) % 2 === 0, l = 48 + r() * 12;
    g.fillStyle = hsl(40, 38, l); g.fillRect(x + 1, y + 1, k - 2, k - 2);
    g.strokeStyle = 'rgba(90,70,40,.5)'; g.lineWidth = 1;
    for (let i = 3; i < k; i += 4) { g.beginPath(); if (h) { g.moveTo(x + i, y + 1); g.lineTo(x + i, y + k - 1); } else { g.moveTo(x + 1, y + i); g.lineTo(x + k - 1, y + i); } g.stroke(); }
    gb.fillStyle = h ? '#c0c0c0' : '#505050'; gb.fillRect(x + 1, y + 1, k - 2, k - 2);
  }
  return { map: aTextura(c), bump: aTextura(cb, false), metros: 0.6, bumpScale: 1.5, roughness: 0.95 };
}

// ---------------------------------------------------------------- red de pesca (con transparencia)
function red() {
  const n = 256;
  const [c, g] = lienzo(n);
  g.clearRect(0, 0, n, n); g.strokeStyle = 'rgba(205,190,150,1)'; g.lineWidth = 2;
  const k = 21;
  for (let i = -n; i < n * 2; i += k) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + n, n); g.stroke(); g.beginPath(); g.moveTo(i, n); g.lineTo(i + n, 0); g.stroke(); }
  const t = aTextura(c);
  return { map: t, bump: null, metros: 0.5, bumpScale: 0, roughness: 1 };
}

// ---------------------------------------------------------------- cestería
function cesto() {
  const n = 256, r = azar(121);
  const [c, g] = lienzo(n);
  g.fillStyle = '#8f6c3e'; g.fillRect(0, 0, n, n);
  for (let y = 0; y < n; y += 8) for (let x = 0; x < n; x += 12) { g.fillStyle = hsl(34, 40, 34 + r() * 14); g.beginPath(); g.ellipse(x + ((y / 8) % 2) * 6, y + 4, 6, 3.4, 0, 0, Math.PI * 2); g.fill(); }
  return { map: aTextura(c), bump: null, metros: 0.4, bumpScale: 0, roughness: 0.95 };
}

// se crean una sola vez y se comparten entre épocas
// ---------------------------------------------------------------- mampuesto de caliza: piedra de campo clara (casas de Nazaret)
function mampuesto() {
  const n = 1024, r = azar(17);
  const [c, g] = lienzo(n), [cb, gb] = lienzo(n);
  g.fillStyle = '#9c8c72'; g.fillRect(0, 0, n, n); gb.fillStyle = '#202020'; gb.fillRect(0, 0, n, n);
  const filas = 9;
  for (let f = 0; f < filas; f++) {
    let x = r() * 60; const y = (f + 0.5) * (n / filas);
    while (x < n + 40) {
      const rx = 30 + r() * 44, ry = n / filas * (0.36 + r() * 0.12), l = 58 + r() * 16, h = 34 + r() * 10;
      const cx = x + rx, cy = y + (r() - 0.5) * 14, sem = r();
      envuelto(n, (dx, dy) => {
        const rr = azar(Math.floor(sem * 1e9));
        piedra(g, cx + dx, cy + dy, rx, ry, rr); const gr = g.createLinearGradient(0, cy + dy - ry, 0, cy + dy + ry);
        gr.addColorStop(0, hsl(h, 20, l + 6)); gr.addColorStop(1, hsl(h, 18, l - 7)); g.fillStyle = gr; g.fill();
        const rb = azar(Math.floor(sem * 1e9)); piedra(gb, cx + dx, cy + dy, rx, ry, rb); gb.fillStyle = hsl(0, 0, 55 + sem * 25); gb.fill();
      });
      x += rx * 2 + 4 + r() * 8;
    }
  }
  motas(g, n, r, 20000, ['rgba(90,70,40,.22)', 'rgba(255,255,255,.18)'], 1.8);
  manchas(g, n, r, 30, 'rgba(120,90,50,.10)', 40, 140);
  motas(gb, n, r, 12000, ['rgba(0,0,0,.25)', 'rgba(255,255,255,.2)'], 1.6);
  return { map: aTextura(c), bump: aTextura(cb, false), metros: 2.6, bumpScale: 3, roughness: 0.9 };
}

// ---------------------------------------------------------------- roca caliza del monte (estratos claros, en corte)
function rocaCaliza(semilla = 94, base = '#b9a88a') {
  const n = 512, r = azar(semilla);
  const [c, g] = lienzo(n), [cb, gb] = lienzo(n);
  g.fillStyle = base; g.fillRect(0, 0, n, n); gb.fillStyle = '#707070'; gb.fillRect(0, 0, n, n);
  for (let i = 0; i < 12; i++) { const y = r() * n; g.fillStyle = `rgba(${r() > 0.5 ? '255,248,230' : '90,70,40'},${0.06 + r() * 0.08})`; g.fillRect(0, y, n, 3 + r() * 18); gb.fillStyle = 'rgba(0,0,0,.25)'; gb.fillRect(0, y, n, 2); }
  for (let i = 0; i < 70; i++) {
    const x = r() * n, y = r() * n, rad = 10 + r() * 34, sem = r();
    envuelto(n, (dx, dy) => { piedra(g, x + dx, y + dy, rad * 1.5, rad, azar(Math.floor(sem * 1e9)), 8); g.fillStyle = hsl(38, 16, 60 + sem * 16, 0.55); g.fill();
      piedra(gb, x + dx, y + dy, rad * 1.5, rad, azar(Math.floor(sem * 1e9)), 8); gb.fillStyle = hsl(0, 0, 70 + sem * 20); gb.fill(); });
  }
  manchas(g, n, r, 20, 'rgba(150,100,50,.12)', 30, 120);
  motas(g, n, r, 9000, ['rgba(80,60,30,.25)', 'rgba(255,255,255,.15)'], 1.6);
  return { map: aTextura(c), bump: aTextura(cb, false), metros: 3, bumpScale: 2.2, roughness: 0.95 };
}

export const TEX = {
  basalto: basalto(1), basaltoClaro: basalto(2, true), caliza: caliza(), enlucido: enlucido(), pintado: pintado(),
  teja: teja(), vigas: madera(), barro: barro(), suelo: suelo(), hormigon: hormigon(), cobre: cobre(),
  roca: estrato('roca'), relleno: estrato('relleno'), tierra: estrato('tierra'), arena: arena(),
  estera: estera(), red: red(), cesto: cesto(),
  mampuesto: mampuesto(), rocaCaliza: rocaCaliza(), rocaHonda: rocaCaliza(95, '#9c8b70'), tierraRoja: rocaCaliza(96, '#94664a')
};
