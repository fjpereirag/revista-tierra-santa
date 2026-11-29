// CAMINOS HACIA DIOS · idiomas (español, inglés, italiano y portugués de Brasil).
// El idioma sale de ?l=en|it|pt|es; si no, del que el visitante eligió en la portada (localStorage «ts-idioma»);
// si no, del navegador. Los textos de las paradas en otros idiomas están en js/idiomas/<idioma>.js.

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
    titulo: 'Caminos hacia Dios', h1a: 'Caminos', h1b: 'hacia Dios', antes: 'Un atlas de la Biblia',
    intro: 'Abrahán sale de Ur. Israel cruza el mar. Jonás huye y es encontrado. María dice sí, y Dios mismo se hace caminante. Sus apóstoles llevan la noticia hasta Roma y Compostela. {n} caminos sobre el mapa, una misma certeza: <b>Dios siempre va delante</b>.',
    empezar: 'Elegir un camino', verTodo: 'Ver todo el mapa', mapa: 'Mapa de los caminos', mapaT: 'Mapa del Mediterráneo, de Hispania a Mesopotamia, con los caminos de la Biblia',
    zoom: 'Acercar y alejar', mas: 'Acercar', menos: 'Alejar', tiempo: 'Los caminos en el tiempo', idioma: 'Idioma',
    caminos: '{n} caminos', elige: 'Elige un camino', panelIntro: 'Cada camino es una manera de buscar a Dios, o de dejarse encontrar por Él. Toca uno para recorrerlo parada a parada.',
    todos: 'Todos', grupoAria: 'Ver solo un grupo', paradas: 'paradas', volver: '← Todos los caminos', puntos: 'Paradas',
    parada: 'Parada {i} de {n}', ayuda: 'Cómo te ayuda a ti', rezar: 'Para rezar', leer: 'Leer en la Biblia ↗', compartir: 'Compartir por WhatsApp',
    verMas: 'Ver más de este lugar ↗', anterior: '← Anterior', siguiente: 'Siguiente →', otro: 'Otro camino',
    final: 'Has llegado al final del camino de {c}.', completo: 'Recorrer el camino completo en «{w}» ↗',
    foto: 'Foto', dominio: 'Dominio público', ampliar: 'Ampliar la foto de {l}', cerrar: 'Cerrar', noJs: 'Esta página necesita JavaScript para mostrar el mapa.',
    desc: 'Un atlas de los caminos de la Biblia, de Abrahán a los apóstoles, sobre el mapa del Mediterráneo.',
    santos: 'Hoy, en los Santos Lugares', santosNota: 'Santuario que custodian los franciscanos',
  },
  en: {
    titulo: 'Paths to God', h1a: 'Paths', h1b: 'to God', antes: 'A Bible atlas',
    intro: 'Abraham leaves Ur. Israel crosses the sea. Jonah runs away and is found. Mary says yes, and God himself becomes a traveller. His apostles carry the news as far as Rome and Compostela. {n} journeys on the map, one and the same certainty: <b>God always goes ahead</b>.',
    empezar: 'Choose a journey', verTodo: 'See the whole map', mapa: 'Map of the journeys', mapaT: 'Map of the Mediterranean, from Hispania to Mesopotamia, with the journeys of the Bible',
    zoom: 'Zoom in and out', mas: 'Zoom in', menos: 'Zoom out', tiempo: 'The journeys through time', idioma: 'Language',
    caminos: '{n} journeys', elige: 'Choose a journey', panelIntro: 'Each journey is a way of seeking God, or of letting yourself be found by him. Tap one to follow it stop by stop.',
    todos: 'All', grupoAria: 'Show only one group', paradas: 'stops', volver: '← All journeys', puntos: 'Stops',
    parada: 'Stop {i} of {n}', ayuda: 'How it helps you', rezar: 'To pray', leer: 'Read in the Bible ↗', compartir: 'Share on WhatsApp',
    verMas: 'More about this place (in Spanish) ↗', anterior: '← Previous', siguiente: 'Next →', otro: 'Another journey',
    final: 'You have reached the end of the journey: {c}.', completo: 'Follow the whole journey in «{w}» (in Spanish) ↗',
    foto: 'Photo', dominio: 'Public domain', ampliar: 'Enlarge the photo of {l}', cerrar: 'Close', noJs: 'This page needs JavaScript to show the map.',
    desc: 'An atlas of the journeys of the Bible, from Abraham to the apostles, on the map of the Mediterranean.',
    santos: 'Today, in the Holy Places', santosNota: 'Sanctuary cared for by the Franciscans',
  },
  it: {
    titulo: 'Cammini verso Dio', h1a: 'Cammini', h1b: 'verso Dio', antes: 'Un atlante della Bibbia',
    intro: 'Abramo parte da Ur. Israele attraversa il mare. Giona fugge e viene trovato. Maria dice sì, e Dio stesso si fa viandante. I suoi apostoli portano la notizia fino a Roma e a Compostela. {n} cammini sulla mappa, una stessa certezza: <b>Dio va sempre avanti a noi</b>.',
    empezar: 'Scegli un cammino', verTodo: 'Vedi tutta la mappa', mapa: 'Mappa dei cammini', mapaT: 'Mappa del Mediterraneo, dall’Hispania alla Mesopotamia, con i cammini della Bibbia',
    zoom: 'Ingrandisci e riduci', mas: 'Ingrandisci', menos: 'Riduci', tiempo: 'I cammini nel tempo', idioma: 'Lingua',
    caminos: '{n} cammini', elige: 'Scegli un cammino', panelIntro: 'Ogni cammino è un modo di cercare Dio, o di lasciarsi trovare da lui. Toccane uno per percorrerlo tappa dopo tappa.',
    todos: 'Tutti', grupoAria: 'Mostra un solo gruppo', paradas: 'tappe', volver: '← Tutti i cammini', puntos: 'Tappe',
    parada: 'Tappa {i} di {n}', ayuda: 'Come ti aiuta', rezar: 'Per pregare', leer: 'Leggi nella Bibbia ↗', compartir: 'Condividi su WhatsApp',
    verMas: 'Di più su questo luogo (in spagnolo) ↗', anterior: '← Precedente', siguiente: 'Avanti →', otro: 'Un altro cammino',
    final: 'Sei arrivato alla fine del cammino: {c}.', completo: 'Percorri il cammino completo in «{w}» (in spagnolo) ↗',
    foto: 'Foto', dominio: 'Pubblico dominio', ampliar: 'Ingrandisci la foto di {l}', cerrar: 'Chiudi', noJs: 'Questa pagina ha bisogno di JavaScript per mostrare la mappa.',
    desc: 'Un atlante dei cammini della Bibbia, da Abramo agli apostoli, sulla mappa del Mediterraneo.',
    santos: 'Oggi, nei Luoghi Santi', santosNota: 'Santuario custodito dai francescani',
  },
  pt: {
    titulo: 'Caminhos para Deus', h1a: 'Caminhos', h1b: 'para Deus', antes: 'Um atlas da Bíblia',
    intro: 'Abraão sai de Ur. Israel atravessa o mar. Jonas foge e é encontrado. Maria diz sim, e o próprio Deus se faz caminhante. Os seus apóstolos levam a notícia até Roma e Compostela. {n} caminhos no mapa, uma mesma certeza: <b>Deus sempre vai à frente</b>.',
    empezar: 'Escolher um caminho', verTodo: 'Ver o mapa inteiro', mapa: 'Mapa dos caminhos', mapaT: 'Mapa do Mediterrâneo, da Hispânia à Mesopotâmia, com os caminhos da Bíblia',
    zoom: 'Aproximar e afastar', mas: 'Aproximar', menos: 'Afastar', tiempo: 'Os caminhos no tempo', idioma: 'Idioma',
    caminos: '{n} caminhos', elige: 'Escolha um caminho', panelIntro: 'Cada caminho é uma maneira de procurar Deus, ou de se deixar encontrar por ele. Toque num deles para percorrê-lo parada por parada.',
    todos: 'Todos', grupoAria: 'Ver só um grupo', paradas: 'paradas', volver: '← Todos os caminhos', puntos: 'Paradas',
    parada: 'Parada {i} de {n}', ayuda: 'Como isso ajuda você', rezar: 'Para rezar', leer: 'Ler na Bíblia ↗', compartir: 'Compartilhar no WhatsApp',
    verMas: 'Mais sobre este lugar (em espanhol) ↗', anterior: '← Anterior', siguiente: 'Seguinte →', otro: 'Outro caminho',
    final: 'Você chegou ao fim do caminho: {c}.', completo: 'Percorrer o caminho completo em «{w}» (em espanhol) ↗',
    foto: 'Foto', dominio: 'Domínio público', ampliar: 'Ampliar a foto de {l}', cerrar: 'Fechar', noJs: 'Esta página precisa de JavaScript para mostrar o mapa.',
    desc: 'Um atlas dos caminhos da Bíblia, de Abraão aos apóstolos, no mapa do Mediterrâneo.',
    santos: 'Hoje, nos Lugares Santos', santosNota: 'Santuário guardado pelos franciscanos',
  },
};
export function t(clave, vars = {}) {
  const s = (UI[L] && UI[L][clave]) ?? UI.es[clave] ?? clave;
  return s.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');
}

const NUMEROS = {
  es: ['Cero', 'Un', 'Dos', 'Tres', 'Cuatro', 'Cinco', 'Seis', 'Siete', 'Ocho', 'Nueve', 'Diez', 'Once', 'Doce', 'Trece', 'Catorce', 'Quince', 'Dieciséis', 'Diecisiete', 'Dieciocho', 'Diecinueve', 'Veinte'],
  en: ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen', 'Twenty'],
  it: ['Zero', 'Un', 'Due', 'Tre', 'Quattro', 'Cinque', 'Sei', 'Sette', 'Otto', 'Nove', 'Dieci', 'Undici', 'Dodici', 'Tredici', 'Quattordici', 'Quindici', 'Sedici', 'Diciassette', 'Diciotto', 'Diciannove', 'Venti'],
  pt: ['Zero', 'Um', 'Dois', 'Três', 'Quatro', 'Cinco', 'Seis', 'Sete', 'Oito', 'Nove', 'Dez', 'Onze', 'Doze', 'Treze', 'Catorze', 'Quinze', 'Dezesseis', 'Dezessete', 'Dezoito', 'Dezenove', 'Vinte'],
};
export const numero = (n) => NUMEROS[L][n] || String(n);

/* nombres de las marcas fijas del mapa */
const LUGARES = {
  en: { 'Mar Mediterráneo': 'Mediterranean Sea', 'Mar Rojo': 'Red Sea', 'Mar Muerto': 'Dead Sea', 'Mar de Galilea': 'Sea of Galilee', 'Egipto': 'Egypt', 'Sinaí': 'Sinai', 'Canaán': 'Canaan', 'Mesopotamia': 'Mesopotamia', 'Desierto de Arabia': 'Arabian Desert', 'Asia Menor': 'Asia Minor', 'Grecia': 'Greece', 'Italia': 'Italy', 'Hispania': 'Hispania', 'Mar Egeo': 'Aegean Sea', 'Mar Negro': 'Black Sea', 'Nilo': 'Nile', 'Éufrates': 'Euphrates', 'Tigris': 'Tigris', 'Jordán': 'Jordan' },
  it: { 'Mar Mediterráneo': 'Mar Mediterraneo', 'Mar Rojo': 'Mar Rosso', 'Mar Muerto': 'Mar Morto', 'Mar de Galilea': 'Mare di Galilea', 'Egipto': 'Egitto', 'Sinaí': 'Sinai', 'Canaán': 'Canaan', 'Mesopotamia': 'Mesopotamia', 'Desierto de Arabia': 'Deserto arabico', 'Asia Menor': 'Asia Minore', 'Grecia': 'Grecia', 'Italia': 'Italia', 'Hispania': 'Hispania', 'Mar Egeo': 'Mar Egeo', 'Mar Negro': 'Mar Nero', 'Nilo': 'Nilo', 'Éufrates': 'Eufrate', 'Tigris': 'Tigri', 'Jordán': 'Giordano' },
  pt: { 'Mar Mediterráneo': 'Mar Mediterrâneo', 'Mar Rojo': 'Mar Vermelho', 'Mar Muerto': 'Mar Morto', 'Mar de Galilea': 'Mar da Galileia', 'Egipto': 'Egito', 'Sinaí': 'Sinai', 'Canaán': 'Canaã', 'Mesopotamia': 'Mesopotâmia', 'Desierto de Arabia': 'Deserto da Arábia', 'Asia Menor': 'Ásia Menor', 'Grecia': 'Grécia', 'Italia': 'Itália', 'Hispania': 'Hispânia', 'Mar Egeo': 'Mar Egeu', 'Mar Negro': 'Mar Negro', 'Nilo': 'Nilo', 'Éufrates': 'Eufrates', 'Tigris': 'Tigre', 'Jordán': 'Jordão' },
};
const GRUPOS = {
  en: { patriarcas: ['Patriarchs', 'The patriarchs', 'God calls a family'], israel: ['Israel', 'The people of Israel', 'From slavery to the promised land'], profetas: ['Prophets', 'The prophets', 'God does not abandon his people'], jesus: ['Jesus and Mary', 'Jesus and Mary', 'God himself becomes a traveller'], apostoles: ['Apostles', 'The apostles', 'To the ends of the earth'] },
  it: { patriarcas: ['Patriarchi', 'I patriarchi', 'Dio chiama una famiglia'], israel: ['Israele', 'Il popolo d’Israele', 'Dalla schiavitù alla terra promessa'], profetas: ['Profeti', 'I profeti', 'Dio non abbandona il suo popolo'], jesus: ['Gesù e Maria', 'Gesù e Maria', 'Dio stesso si fa viandante'], apostoles: ['Apostoli', 'Gli apostoli', 'Fino ai confini della terra'] },
  pt: { patriarcas: ['Patriarcas', 'Os patriarcas', 'Deus chama uma família'], israel: ['Israel', 'O povo de Israel', 'Da escravidão à terra prometida'], profetas: ['Profetas', 'Os profetas', 'Deus não abandona o seu povo'], jesus: ['Jesus e Maria', 'Jesus e Maria', 'O próprio Deus se faz caminhante'], apostoles: ['Apóstolos', 'Os apóstolos', 'Até os confins da terra'] },
};

/* pone los textos traducidos encima de los españoles (datos.js sigue siendo el original) */
export async function aplica(caminos, grupos, lugares) {
  document.documentElement.lang = HTML_LANG;
  if (L === 'es') return;
  for (const g of grupos) { const x = GRUPOS[L][g.id]; if (x) [g.corto, g.nombre, g.frase] = x; }
  for (const m of lugares) m[0] = LUGARES[L][m[0]] || m[0];
  let tr = null;
  try { tr = (await import(`./idiomas/${L}.js`)).default; } catch { return; }   // si falta el archivo, se queda en español
  for (const c of caminos) {
    const x = tr[c.id]; if (!x) continue;
    c.nombre = x.n; c.subtitulo = x.s; c.epoca = x.e; c.resumen = x.r;
    c.paradas.forEach((p, i) => {
      const q = x.p[i]; if (!q) return;
      [p.lugar, p.cita[0], p.cita[1], p.texto, p.pregunta, p.ayuda[0], p.ayuda[1]] = q;
    });
  }
}

/* enlace a la Biblia en BibleGateway, con una traducción del idioma elegido */
const VERSION = { es: 'BLP', en: 'NRSVCE', it: 'CEI', pt: 'NVI-PT' };
const LIBROS = [['1 Corintios', '1 Corinthians'], ['2 Corintios', '2 Corinthians'], ['1 Reyes', '1 Kings'], ['2 Reyes', '2 Kings'], ['1 Pedro', '1 Peter'], ['2 Timoteo', '2 Timothy'], ['1 Juan', '1 John'],
  ['Génesis', 'Genesis'], ['Éxodo', 'Exodus'], ['Números', 'Numbers'], ['Deuteronomio', 'Deuteronomy'], ['Josué', 'Joshua'], ['Rut', 'Ruth'], ['Jonás', 'Jonah'], ['Lamentaciones', 'Lamentations'],
  ['Isaías', 'Isaiah'], ['Jeremías', 'Jeremiah'], ['Ezequiel', 'Ezekiel'], ['Nehemías', 'Nehemiah'], ['Salmos', 'Psalms'], ['Mateo', 'Matthew'], ['Marcos', 'Mark'], ['Lucas', 'Luke'], ['Juan', 'John'],
  ['Hechos', 'Acts'], ['Gálatas', 'Galatians'], ['Filipenses', 'Philippians'], ['Apocalipsis', 'Revelation']];
export function biblia(ref) {
  let r = ref.replace(/(\d+),(\d+)/g, '$1:$2');
  if (L !== 'es') for (const [es, en] of LIBROS) r = r.split(es).join(en);
  return `https://www.biblegateway.com/passage/?search=${encodeURIComponent(r)}&version=${VERSION[L]}`;
}

/* adónde vuelve «Revista Tierra Santa» y cambio de idioma dentro del atlas */
export const PORTADA = { es: '../', en: '../en/', it: '../it/', pt: '../pt-br/' }[L];
export function cambiaIdioma(nuevo) {
  try { localStorage.setItem('ts-idioma', nuevo === 'pt' ? 'pt-BR' : nuevo); } catch { /* sin almacenamiento */ }
  const u = new URL(location.href); u.searchParams.set('l', nuevo); location.href = u.toString();
}
