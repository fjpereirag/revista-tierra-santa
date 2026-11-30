// PIEDRAS QUE HABLAN · los seis lugares para el mapa 3D (textos tomados de arqueologia/index.html)
// camara: [longitud, latitud, zoom, inclinación, orientación]  (orientación 0 = mirando al norte)
window.LUGARES_3D = [
  { id: 'cafarnaum', num: 'I', lugar: 'Cafarnaúm · Galilea', titulo: 'La casa que se hizo iglesia',
    texto: 'Una casa de pescadores junto al lago se convirtió, siglo a siglo, en lugar de oración: de la casa de Simón Pedro a la iglesia octogonal y al memorial de hoy.',
    epocas: 'Siglo I · siglo IV · siglo V · hoy',
    punto: [35.5750, 32.8806], camara: [35.5750, 32.8800, 16.6, 62, 10] },
  { id: 'nazaret', num: 'II', lugar: 'Nazaret · Galilea', titulo: 'La gruta de la Anunciación',
    texto: 'Una aldea de grutas, un primer lugar de culto, dos iglesias superpuestas y la basílica actual: dos mil años alrededor de la casa de María.',
    epocas: 'Siglo I · siglos IV-V · siglo XII · hoy',
    punto: [35.2978, 32.7022], camara: [35.2978, 32.7017, 16.8, 60, -10] },
  { id: 'getsemani', num: 'III', lugar: 'Getsemaní · Jerusalén', titulo: 'El huerto de la Agonía',
    texto: 'Un olivar, una roca venerada y tres iglesias superpuestas: de la iglesia «elegante» que vio Egeria a la basílica de Todas las Naciones.',
    epocas: 'Siglo I · siglo IV · siglo XII · 1924',
    punto: [35.2398, 31.7794], camara: [35.2392, 31.7793, 16.4, 64, -80] },
  { id: 'belen', num: 'IV', lugar: 'Belén · Judea', titulo: 'La gruta de la Natividad',
    texto: 'Una gruta venerada desde el siglo II y dos basílicas superpuestas: de Constantino a Justiniano, la iglesia que sigue en pie desde hace quince siglos.',
    epocas: 'Siglo I · 339 · siglo VI · hoy',
    punto: [35.2076, 31.7043], camara: [35.2076, 31.7037, 16.8, 60, 10] },
  { id: 'tabga', num: 'V', lugar: 'Tabga · Galilea', titulo: 'La roca del Primado',
    texto: 'Una cantera romana, una capilla de basalto en torno a una roca y unos escalones junto al agua: la memoria del Primado de Pedro.',
    epocas: 'Siglo I · siglos II-IV · siglo IV · hoy',
    punto: [35.5489, 32.8722], camara: [35.5487, 32.8716, 17.0, 62, 30] },
  { id: 'nebo', num: 'VI', lugar: 'Monte Nebo · Jordania', titulo: 'La montaña de Moisés',
    texto: 'Una cima frente a Jericó, una iglesia del siglo IV y un monasterio lleno de mosaicos: el Memorial de Moisés en el monte Nebo.',
    epocas: 'Tiempo de Moisés · siglo IV · siglo VI · hoy',
    punto: [35.7254, 31.7680], camara: [35.7215, 31.7690, 14.2, 70, -78] }
];
