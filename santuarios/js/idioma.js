// SANTOS LUGARES · idiomas (español, inglés, italiano y portugués de Brasil).
// Mismo criterio que «Caminos hacia Dios»: ?l=en|it|pt|es; si no, el idioma elegido en la portada (localStorage «ts-idioma»); si no, el del navegador.
// Los textos de cada santuario en otros idiomas están en js/idiomas/<idioma>.js.

const VALIDOS = ['es', 'en', 'it', 'pt'];
function detecta() {
  const q = new URLSearchParams(location.search).get('l');
  if (VALIDOS.includes(q)) return q;
  try {
    const g = localStorage.getItem('ts-idioma');
    if (g) return g.slice(0, 2).toLowerCase() === 'pt' ? 'pt' : VALIDOS.includes(g) ? g : 'es';
  } catch { /* sin almacenamiento */ }
  for (const n of navigator.languages || [navigator.language || '']) {
    const c = (n || '').slice(0, 2).toLowerCase();
    if (c === 'es') return 'es';
    if (VALIDOS.includes(c)) return c;
  }
  return 'es';
}
export const L = detecta();
export const HTML_LANG = { es: 'es', en: 'en', it: 'it', pt: 'pt-BR' }[L];

const UI = {
  es: {
    titulo: 'Santos Lugares', antes: 'Custodia de Tierra Santa', h1a: 'Santos', h1b: 'Lugares',
    intro: 'Desde 1217 los franciscanos están en Tierra Santa, y desde 1342 la Iglesia les confía la custodia de los lugares de la vida de Jesús. <b>{n} santuarios</b> sobre el mapa, con un vídeo, su historia, una oración y lo que de ellos ha contado la revista durante un siglo.',
    empezar: 'Ver los santuarios', verTodo: 'Ver todos', mapa: 'Mapa de los santuarios', mapaT: 'Mapa de Tierra Santa con los santuarios que custodian los franciscanos',
    zoom: 'Acercar y alejar', mas: 'Acercar', menos: 'Alejar', idioma: 'Idioma', noJs: 'Esta página necesita JavaScript para mostrar el mapa.',
    desc: 'Los santuarios que custodian los franciscanos en Tierra Santa: Jerusalén, Belén, Nazaret, Galilea y el Jordán, con vídeo, historia, oración y lo que contó de ellos la revista.',
    santuarios: '{n} santuarios', unSantuario: '1 santuario', panelTitulo: 'Custodios de los Santos Lugares',
    panelIntro: 'Los franciscanos cuidan los lugares donde nació, vivió, murió y resucitó Jesús, y acogen a los peregrinos que llegan de todo el mundo. Toca un santuario para verlo.',
    todos: 'Todos', regionAria: 'Ver solo una región', todosLugares: '← Todos los lugares', volver: '← Todos los santuarios',
    aviso: 'Los vídeos son recreaciones animadas creadas con IA a partir de fotografías; no son grabaciones documentales exactas. Textos y vídeos: web «Huellas franciscanas».',
    deN: '{i} de {n}', videoIA: 'Recreación animada creada con IA a partir de fotografías; no es una grabación documental exacta.',
    lugar: 'El lugar', recuerda: 'Qué recordamos', fijate: 'Fíjate en', rezar: 'Para rezar',
    siglo: 'Hace un siglo en la revista', hoy: 'Hoy', deslizar: 'Deslizar entre la foto de la revista y la de hoy', fotoHoy: 'Foto de hoy:', hoyAlt: 'Hoy: {s}', revistaAlt: '{p} · revista Tierra Santa, {f}',
    enRevista: 'En la revista · {n} números hablan de este lugar', revistaNota: 'Los números donde más páginas se le dedican. Cada portada lleva a la revista completa.',
    revistaN: 'Revista nº {n}', portadaN: 'Portada del nº {n}',
    custodia: 'Ficha en la Custodia ↗', compartir: 'Compartir por WhatsApp', anterior: '← Anterior', siguiente: 'Siguiente →',
    whatsapp: 'Santos Lugares custodiados por los franciscanos',
    videoMaqueta: 'Recorrido del peregrino por la basílica, con fotografías de Wikimedia Commons.', historiaT: 'El Santo Sepulcro a lo largo de la historia', historiaX: 'Del huerto con una tumba nueva a la basílica de hoy, en cinco épocas. Gira la maqueta y recorre cada momento.', historiaB: 'Ver cómo se construyó →',
    volverCamino: 'Volver al camino', volverCaminoA: 'Volver al camino «{c}»',
  },
  en: {
    titulo: 'Holy Places', antes: 'Custody of the Holy Land', h1a: 'Holy', h1b: 'Places',
    intro: 'The Franciscans have been in the Holy Land since 1217, and since 1342 the Church has entrusted them with the care of the places of the life of Jesus. <b>{n} sanctuaries</b> on the map, each with a video, its history, a prayer and what the magazine has told about it over a century.',
    empezar: 'See the sanctuaries', verTodo: 'See all', mapa: 'Map of the sanctuaries', mapaT: 'Map of the Holy Land with the sanctuaries cared for by the Franciscans',
    zoom: 'Zoom in and out', mas: 'Zoom in', menos: 'Zoom out', idioma: 'Language', noJs: 'This page needs JavaScript to show the map.',
    desc: 'The sanctuaries cared for by the Franciscans in the Holy Land: Jerusalem, Bethlehem, Nazareth, Galilee and the Jordan, with video, history, prayer and what the magazine told about them.',
    santuarios: '{n} sanctuaries', unSantuario: '1 sanctuary', panelTitulo: 'Guardians of the Holy Places',
    panelIntro: 'The Franciscans care for the places where Jesus was born, lived, died and rose again, and they welcome pilgrims from all over the world. Tap a sanctuary to see it.',
    todos: 'All', regionAria: 'Show only one region', todosLugares: '← All places', volver: '← All sanctuaries',
    aviso: 'The videos are animated recreations made with AI from photographs; they are not exact documentary footage. Texts and videos: «Huellas franciscanas» website.',
    deN: '{i} of {n}', videoIA: 'Animated recreation made with AI from photographs; not exact documentary footage.',
    lugar: 'The place', recuerda: 'What we remember', fijate: 'Look at', rezar: 'To pray',
    siglo: 'A century ago in the magazine', hoy: 'Today', deslizar: 'Slide between the magazine photo and today’s', fotoHoy: 'Today’s photo:', hoyAlt: 'Today: {s}', revistaAlt: '{p} · Tierra Santa magazine, {f}',
    enRevista: 'In the magazine · {n} issues talk about this place', revistaNota: 'The issues that give it the most pages. Each cover opens the full magazine (in Spanish).',
    revistaN: 'Magazine no. {n}', portadaN: 'Cover of no. {n}',
    custodia: 'Custody page ↗', compartir: 'Share on WhatsApp', anterior: '← Previous', siguiente: 'Next →',
    whatsapp: 'Holy Places cared for by the Franciscans',
    videoMaqueta: 'A pilgrim’s route through the basilica, with photographs from Wikimedia Commons.', historiaT: 'The Holy Sepulchre through history', historiaX: 'From a garden with a new tomb to today’s basilica, in five periods. Turn the model and explore each moment (in Spanish).', historiaB: 'See how it was built →',
    volverCamino: 'Back to the journey', volverCaminoA: 'Back to the journey «{c}»',
  },
  it: {
    titulo: 'Luoghi Santi', antes: 'Custodia di Terra Santa', h1a: 'Luoghi', h1b: 'Santi',
    intro: 'Dal 1217 i francescani sono in Terra Santa, e dal 1342 la Chiesa affida loro la custodia dei luoghi della vita di Gesù. <b>{n} santuari</b> sulla mappa, con un video, la loro storia, una preghiera e ciò che ne ha raccontato la rivista nel corso di un secolo.',
    empezar: 'Vedi i santuari', verTodo: 'Vedi tutti', mapa: 'Mappa dei santuari', mapaT: 'Mappa della Terra Santa con i santuari custoditi dai francescani',
    zoom: 'Ingrandisci e riduci', mas: 'Ingrandisci', menos: 'Riduci', idioma: 'Lingua', noJs: 'Questa pagina ha bisogno di JavaScript per mostrare la mappa.',
    desc: 'I santuari custoditi dai francescani in Terra Santa: Gerusalemme, Betlemme, Nazaret, la Galilea e il Giordano, con video, storia, preghiera e ciò che ne raccontò la rivista.',
    santuarios: '{n} santuari', unSantuario: '1 santuario', panelTitulo: 'Custodi dei Luoghi Santi',
    panelIntro: 'I francescani custodiscono i luoghi dove Gesù nacque, visse, morì e risorse, e accolgono i pellegrini che arrivano da tutto il mondo. Tocca un santuario per vederlo.',
    todos: 'Tutti', regionAria: 'Mostra una sola regione', todosLugares: '← Tutti i luoghi', volver: '← Tutti i santuari',
    aviso: 'I video sono ricostruzioni animate create con l’IA a partire da fotografie; non sono riprese documentarie esatte. Testi e video: sito «Huellas franciscanas».',
    deN: '{i} di {n}', videoIA: 'Ricostruzione animata creata con l’IA a partire da fotografie; non è una ripresa documentaria esatta.',
    lugar: 'Il luogo', recuerda: 'Che cosa ricordiamo', fijate: 'Osserva', rezar: 'Per pregare',
    siglo: 'Un secolo fa nella rivista', hoy: 'Oggi', deslizar: 'Scorri tra la foto della rivista e quella di oggi', fotoHoy: 'Foto di oggi:', hoyAlt: 'Oggi: {s}', revistaAlt: '{p} · rivista Tierra Santa, {f}',
    enRevista: 'Nella rivista · {n} numeri parlano di questo luogo', revistaNota: 'I numeri che gli dedicano più pagine. Ogni copertina porta alla rivista completa (in spagnolo).',
    revistaN: 'Rivista n. {n}', portadaN: 'Copertina del n. {n}',
    custodia: 'Scheda della Custodia ↗', compartir: 'Condividi su WhatsApp', anterior: '← Precedente', siguiente: 'Avanti →',
    whatsapp: 'Luoghi Santi custoditi dai francescani',
    videoMaqueta: 'Il percorso del pellegrino nella basilica, con fotografie di Wikimedia Commons.', historiaT: 'Il Santo Sepolcro attraverso la storia', historiaX: 'Dal giardino con una tomba nuova alla basilica di oggi, in cinque epoche. Ruota il plastico e scopri ogni momento (in spagnolo).', historiaB: 'Guarda come è stata costruita →',
    volverCamino: 'Torna al cammino', volverCaminoA: 'Torna al cammino «{c}»',
  },
  pt: {
    titulo: 'Lugares Santos', antes: 'Custódia da Terra Santa', h1a: 'Lugares', h1b: 'Santos',
    intro: 'Desde 1217 os franciscanos estão na Terra Santa, e desde 1342 a Igreja lhes confia a custódia dos lugares da vida de Jesus. <b>{n} santuários</b> no mapa, com um vídeo, a sua história, uma oração e o que a revista contou sobre eles ao longo de um século.',
    empezar: 'Ver os santuários', verTodo: 'Ver todos', mapa: 'Mapa dos santuários', mapaT: 'Mapa da Terra Santa com os santuários cuidados pelos franciscanos',
    zoom: 'Aproximar e afastar', mas: 'Aproximar', menos: 'Afastar', idioma: 'Idioma', noJs: 'Esta página precisa de JavaScript para mostrar o mapa.',
    desc: 'Os santuários que os franciscanos guardam na Terra Santa: Jerusalém, Belém, Nazaré, a Galileia e o Jordão, com vídeo, história, oração e o que a revista contou sobre eles.',
    santuarios: '{n} santuários', unSantuario: '1 santuário', panelTitulo: 'Guardiões dos Lugares Santos',
    panelIntro: 'Os franciscanos cuidam dos lugares onde Jesus nasceu, viveu, morreu e ressuscitou, e acolhem os peregrinos que chegam do mundo inteiro. Toque num santuário para vê-lo.',
    todos: 'Todos', regionAria: 'Ver só uma região', todosLugares: '← Todos os lugares', volver: '← Todos os santuários',
    aviso: 'Os vídeos são recriações animadas feitas com IA a partir de fotografias; não são gravações documentais exatas. Textos e vídeos: site «Huellas franciscanas».',
    deN: '{i} de {n}', videoIA: 'Recriação animada feita com IA a partir de fotografias; não é uma gravação documental exata.',
    lugar: 'O lugar', recuerda: 'O que lembramos', fijate: 'Repare', rezar: 'Para rezar',
    siglo: 'Há um século na revista', hoy: 'Hoje', deslizar: 'Deslizar entre a foto da revista e a de hoje', fotoHoy: 'Foto de hoje:', hoyAlt: 'Hoje: {s}', revistaAlt: '{p} · revista Tierra Santa, {f}',
    enRevista: 'Na revista · {n} números falam deste lugar', revistaNota: 'Os números que lhe dedicam mais páginas. Cada capa leva à revista completa (em espanhol).',
    revistaN: 'Revista nº {n}', portadaN: 'Capa do nº {n}',
    custodia: 'Página da Custódia ↗', compartir: 'Compartilhar no WhatsApp', anterior: '← Anterior', siguiente: 'Seguinte →',
    whatsapp: 'Lugares Santos guardados pelos franciscanos',
    videoMaqueta: 'O percurso do peregrino pela basílica, com fotografias da Wikimedia Commons.', historiaT: 'O Santo Sepulcro ao longo da história', historiaX: 'Do jardim com um túmulo novo à basílica de hoje, em cinco épocas. Gire a maquete e percorra cada momento (em espanhol).', historiaB: 'Ver como foi construída →',
    volverCamino: 'Voltar ao caminho', volverCaminoA: 'Voltar ao caminho «{c}»',
  },
};
export function t(clave, vars = {}) {
  const s = (UI[L] && UI[L][clave]) ?? UI.es[clave] ?? clave;
  return s.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');
}

const NUMEROS = {
  es: ['Cero', 'Un', 'Dos', 'Tres', 'Cuatro', 'Cinco', 'Seis', 'Siete', 'Ocho', 'Nueve', 'Diez'],
  en: ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'],
  it: ['Zero', 'Un', 'Due', 'Tre', 'Quattro', 'Cinque', 'Sei', 'Sette', 'Otto', 'Nove', 'Dieci'],
  pt: ['Zero', 'Um', 'Dois', 'Três', 'Quatro', 'Cinco', 'Seis', 'Sete', 'Oito', 'Nove', 'Dez'],
};
const VEINTIOCHO = { es: 'Veintiocho', en: 'Twenty-eight', it: 'Ventotto', pt: 'Vinte e oito' };
export const numero = (n) => (n === 28 ? VEINTIOCHO[L] : NUMEROS[L][n]) || String(n);

/* nombres de lugares, regiones y rótulos del mapa */
const NOMBRES = {
  en: { 'Jerusalén': 'Jerusalem', 'Belén': 'Bethlehem', 'Ain Karem': 'Ein Karem', 'Nazaret': 'Nazareth', 'Caná': 'Cana', 'Monte Tabor': 'Mount Tabor', 'Lago de Galilea': 'Sea of Galilee', 'Río Jordán': 'Jordan River', 'Jafa': 'Jaffa', 'Emaús': 'Emmaus', 'Ramla': 'Ramla', 'Monte Nebo': 'Mount Nebo',
    'Belén y Judea': 'Bethlehem and Judea', 'Galilea': 'Galilee', 'El Jordán': 'The Jordan',
    'Mar Mediterráneo': 'Mediterranean Sea', 'Mar Muerto': 'Dead Sea', 'Mar de Galilea': 'Sea of Galilee', 'Jordán': 'Jordan', 'Samaría': 'Samaria', 'Judea': 'Judea', 'Jordania': 'Jordan' },
  it: { 'Jerusalén': 'Gerusalemme', 'Belén': 'Betlemme', 'Ain Karem': 'Ain Karem', 'Nazaret': 'Nazaret', 'Caná': 'Cana', 'Monte Tabor': 'Monte Tabor', 'Lago de Galilea': 'Lago di Galilea', 'Río Jordán': 'Fiume Giordano', 'Jafa': 'Giaffa', 'Emaús': 'Emmaus', 'Ramla': 'Ramla', 'Monte Nebo': 'Monte Nebo',
    'Belén y Judea': 'Betlemme e Giudea', 'Galilea': 'Galilea', 'El Jordán': 'Il Giordano',
    'Mar Mediterráneo': 'Mar Mediterraneo', 'Mar Muerto': 'Mar Morto', 'Mar de Galilea': 'Mare di Galilea', 'Jordán': 'Giordano', 'Samaría': 'Samaria', 'Judea': 'Giudea', 'Jordania': 'Giordania' },
  pt: { 'Jerusalén': 'Jerusalém', 'Belén': 'Belém', 'Ain Karem': 'Ain Karem', 'Nazaret': 'Nazaré', 'Caná': 'Caná', 'Monte Tabor': 'Monte Tabor', 'Lago de Galilea': 'Lago da Galileia', 'Río Jordán': 'Rio Jordão', 'Jafa': 'Jafa', 'Emaús': 'Emaús', 'Ramla': 'Ramla', 'Monte Nebo': 'Monte Nebo',
    'Belén y Judea': 'Belém e Judeia', 'Galilea': 'Galileia', 'El Jordán': 'O Jordão',
    'Mar Mediterráneo': 'Mar Mediterrâneo', 'Mar Muerto': 'Mar Morto', 'Mar de Galilea': 'Mar da Galileia', 'Jordán': 'Jordão', 'Samaría': 'Samaria', 'Judea': 'Judeia', 'Jordania': 'Jordânia' },
};
export const nombre = (s) => (NOMBRES[L] && NOMBRES[L][s]) || s;

/* fechas de la hemeroteca («Abril de 1965», «Febrero–marzo de 1961») */
const MESES_ES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const MESES = {
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  it: ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'],
  pt: ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'],
};
export function fecha(f) {
  if (!f || L === 'es') return f;
  const sep = L === 'en' ? ' ' : ' de ';
  return f.replace(/^(.*?) de (\d{4})$/i, (_, m, a) => {
    const t = m.split('–').map((x) => { const i = MESES_ES.indexOf(x.trim().toLowerCase()); return i < 0 ? x : MESES[L][i]; }).join('–');
    return L === 'it' ? `${t} ${a}` : `${t}${sep}${a}`;
  });
}

/* pone los textos traducidos encima de los españoles (datos.js sigue siendo el original) */
export async function aplica(grupos, santuarios, siglo) {
  document.documentElement.lang = HTML_LANG;
  if (L === 'es') return;
  for (const g of grupos) g.nombre = nombre(g.nombre);
  let tr = null;
  try { tr = (await import(`./idiomas/${L}.js`)).default; } catch { return; }   // si falta el archivo, se queda en español
  for (const s of santuarios) {
    const x = tr.s[s.id]; if (!x) continue;
    [s.nombre, s.lugar, s.intro] = x;
    s.recuerda = x[3]; s.fijate = x[4];
    if (s.rezo) s.rezo = { titulo: x[5], textos: x[6] };
  }
  for (const id in siglo) {
    const x = tr.siglo[id]; if (!x) continue;
    const c = siglo[id];
    [c.num, c.fecha, c.pie, c.cita] = x; c.citaNota = x[4] || undefined; c.hoy = x[5];
  }
}

/* adónde vuelve «Revista Tierra Santa» y cambio de idioma */
export const PORTADA = { es: '../', en: '../en/', it: '../it/', pt: '../pt-br/' }[L];
export function cambiaIdioma(nuevo) {
  try { localStorage.setItem('ts-idioma', nuevo === 'pt' ? 'pt-BR' : nuevo); } catch { /* sin almacenamiento */ }
  const u = new URL(location.href); u.searchParams.set('l', nuevo); location.href = u.toString();
}
