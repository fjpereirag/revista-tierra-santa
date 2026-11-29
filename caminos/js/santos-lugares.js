// CAMINOS HACIA DIOS · paradas que hoy tienen un santuario custodiado por los franciscanos (sección «Santos Lugares»).
// Clave: «camino/número de parada»; valor: santuarios de ../santuarios (el primero es el principal).
import { L } from './idioma.js';

export const ENLACES = {
  'exodo/8': ['monte-nebo'],
  'rut/1': ['natividad'],
  'rut/3': ['campo-pastores'],
  'elias/7': ['jordan-bautismo'],
  'jonas/1': ['jafa-san-pedro'],
  'maria/1': ['anunciacion', 'nazaret-san-jose'],
  'maria/2': ['visitacion'],
  'maria/3': ['natividad', 'gruta-leche'],
  'maria/5': ['cana-bodas'],
  'maria/6': ['sepulcro'],
  'magos/3': ['natividad'],
  'jesus/1': ['anunciacion', 'nazaret-san-jose'],
  'jesus/2': ['natividad', 'campo-pastores'],
  'jesus/4': ['jordan-bautismo'],
  'jesus/6': ['cana-bodas'],
  'jesus/7': ['cafarnaun-santuario'],
  'jesus/8': ['tabor-transfiguracion'],
  'jesus/10': ['getsemani', 'sepulcro'],
  'jesus/11': ['emaus-qubeibeh'],
  'iglesia/1': ['cenaculo'],
  'iglesia/5': ['jafa-san-pedro'],
  'pedro/1': ['cafarnaun-santuario'],
  'pedro/4': ['tabgha-santuario'],
  'andres/1': ['jordan-bautismo'],
  'santiago/1': ['cafarnaun-santuario'],
  'santiago/2': ['tabor-transfiguracion'],
  'juan/1': ['cafarnaun-santuario'],
  'juan/2': ['sepulcro'],
  'juan/3': ['tabgha-santuario'],
};

/* nombres de los santuarios en el idioma elegido (se leen de la propia sección) */
let NOMBRES = {};
try {
  const { SANTUARIOS } = await import('../../santuarios/js/datos.js');
  for (const s of SANTUARIOS) NOMBRES[s.id] = [s.nombre, s.lugar];
  if (L !== 'es') {
    const tr = (await import(`../../santuarios/js/idiomas/${L}.js`)).default;
    for (const id in tr.s) NOMBRES[id] = [tr.s[id][0], tr.s[id][1]];
  }
} catch { NOMBRES = {}; }   // si la sección no está, no se ponen enlaces

export function santuariosDe(camino, parada) {
  return (ENLACES[`${camino}/${parada}`] || []).filter((id) => NOMBRES[id])
    .map((id) => ({ id, nombre: NOMBRES[id][0], lugar: NOMBRES[id][1], href: `../santuarios/?l=${L}&desde=${camino}/${parada}#${id}`, foto: `../santuarios/media/${id}.webp` }));
}
