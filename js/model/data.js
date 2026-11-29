/* ==========================================================
   data.js — Solo datos de la app (sin lógica ni DOM).
   Exporta: HABITATS, ESTADOS, DATA_VERSION, ESPECIES, PREGUNTAS
   ========================================================== */

// === CONSTANTES ===

// Hábitats principales (la clave se usa en ESPECIES, en filtros y en el juego 1)
export const HABITATS = {
  selva:   { etiqueta: 'Selva' },
  pantano: { etiqueta: 'Pantano' },
  rio:     { etiqueta: 'Río' }
};

// Categorías de la NOM-059 (la clave se usa en el campo estadoNom)
export const ESTADOS = {
  P:  { etiqueta: 'En peligro de extinción',      color: 'rojo' },
  A:  { etiqueta: 'Amenazada',                    color: 'naranja' },
  Pr: { etiqueta: 'Sujeta a protección especial', color: 'amarillo' }
};

// Subir este número cada vez que cambien los datos de ESPECIES.
// Es independiente de APP_VERSION (la del caché del service worker).
export const DATA_VERSION = 1;

// === ESPECIES (8 registros) ===
// Las fotos aún son placeholders: el nombre del archivo ya es el definitivo.
// Pendiente: completar imagenAlt y creditoImagen cuando tengas las fotos reales.
export const ESPECIES = [
  {
    id: 'nutria-de-rio',
    nombreComun: 'Nutria de río',
    nombreCientifico: 'Lontra longicaudis',
    habitat: 'rio',
    estadoNom: 'A',
    dieta: 'Carnívora: peces, cangrejos y camarones de río',
    datoCurioso: 'Cierra las orejas y la nariz cuando se sumerge.',
    imagen: 'img/animales/nutria-de-rio.jpg',
    imagenAlt: 'Fotografía de una nutria de río',
    creditoImagen: 'Pendiente: autor, licencia y fuente'
  },
  {
    id: 'manati',
    nombreComun: 'Manatí',
    nombreCientifico: 'Trichechus manatus',
    habitat: 'rio',
    estadoNom: 'P',
    dieta: 'Herbívoro: plantas acuáticas y pastos',
    datoCurioso: 'Entre sus parientes vivos más cercanos están los elefantes.',
    imagen: 'img/animales/manati.jpg',
    imagenAlt: 'Fotografía de un manatí',
    creditoImagen: 'Pendiente: autor, licencia y fuente'
  },
  {
    id: 'cocodrilo-americano',
    nombreComun: 'Cocodrilo americano',
    nombreCientifico: 'Crocodylus acutus',
    habitat: 'rio',
    estadoNom: 'Pr',
    dieta: 'Carnívoro: peces, aves y pequeños mamíferos',
    datoCurioso: 'Es el cocodrilo más grande de México y tolera el agua salada.',
    imagen: 'img/animales/cocodrilo-americano.jpg',
    imagenAlt: 'Fotografía de un cocodrilo americano',
    creditoImagen: 'Pendiente: autor, licencia y fuente'
  },
  {
    id: 'cocodrilo-de-pantano',
    nombreComun: 'Cocodrilo de pantano',
    nombreCientifico: 'Crocodylus moreletii',
    habitat: 'pantano',
    estadoNom: 'Pr',
    dieta: 'Carnívoro: peces, tortugas, aves y pequeños mamíferos',
    datoCurioso: 'También se le conoce como cocodrilo de Morelet y solo vive en México, Belice y Guatemala.',
    imagen: 'img/animales/cocodrilo-de-pantano.jpg',
    imagenAlt: 'Fotografía de un cocodrilo de pantano',
    creditoImagen: 'Pendiente: autor, licencia y fuente'
  },
  {
    id: 'jaguar',
    nombreComun: 'Jaguar',
    nombreCientifico: 'Panthera onca',
    habitat: 'selva',
    estadoNom: 'P',
    dieta: 'Carnívoro: venados, pecaríes y peces',
    datoCurioso: 'Es el felino más grande de América.',
    imagen: 'img/animales/jaguar.jpg',
    imagenAlt: 'Fotografía de un jaguar',
    creditoImagen: 'Pendiente: autor, licencia y fuente'
  },
  {
    id: 'ocelote',
    nombreComun: 'Ocelote',
    nombreCientifico: 'Leopardus pardalis',
    habitat: 'selva',
    estadoNom: 'P',
    dieta: 'Carnívoro: roedores, aves, reptiles y otros animales pequeños',
    datoCurioso: 'Caza sobre todo de noche y trepa y nada muy bien.',
    imagen: 'img/animales/ocelote.jpg',
    imagenAlt: 'Fotografía de un ocelote',
    creditoImagen: 'Pendiente: autor, licencia y fuente'
  },
  {
    id: 'mono-saraguato',
    nombreComun: 'Mono saraguato de manto',
    nombreCientifico: 'Alouatta palliata mexicana',
    habitat: 'selva',
    estadoNom: 'P',
    dieta: 'Herbívoro: hojas, frutos y flores',
    datoCurioso: 'Su fuerte aullido se escucha desde muy lejos en la selva.',
    imagen: 'img/animales/mono-saraguato.jpg',
    imagenAlt: 'Fotografía de un mono saraguato de manto',
    creditoImagen: 'Pendiente: autor, licencia y fuente'
  },
  {
    id: 'mono-arana',
    nombreComun: 'Mono araña',
    nombreCientifico: 'Ateles geoffroyi',
    habitat: 'selva',
    estadoNom: 'P',
    dieta: 'Herbívoro: sobre todo frutos, también hojas y flores',
    datoCurioso: 'Usa su cola como una quinta mano para sujetarse de las ramas.',
    imagen: 'img/animales/mono-arana.jpg',
    imagenAlt: 'Fotografía de un mono araña',
    creditoImagen: 'Pendiente: autor, licencia y fuente'
  }
];

// === PREGUNTAS DEL EXAMEN (20, escritas a mano) ===
// tema: 'habitat' | 'dieta' | 'curioso' | 'estado'
// correcta: el TEXTO de la opción (no el índice); las opciones se barajan al mostrarlas.
// conFoto: si es true, se muestra la imagen de especieId.
export const PREGUNTAS = [
  // --- Hábitat (5) ---
  { id: 'q01', tema: 'habitat', especieId: 'manati', enunciado: '¿En qué hábitat principal vive el manatí?',
    opciones: ['Selva', 'Pantano', 'Río'], correcta: 'Río', conFoto: true },
  { id: 'q02', tema: 'habitat', especieId: 'jaguar', enunciado: '¿En qué hábitat principal vive el jaguar?',
    opciones: ['Selva', 'Pantano', 'Río'], correcta: 'Selva', conFoto: false },
  { id: 'q03', tema: 'habitat', especieId: 'cocodrilo-de-pantano', enunciado: '¿En qué hábitat principal vive el cocodrilo de pantano?',
    opciones: ['Selva', 'Pantano', 'Río'], correcta: 'Pantano', conFoto: true },
  { id: 'q04', tema: 'habitat', especieId: 'nutria-de-rio', enunciado: '¿En qué hábitat principal vive la nutria de río?',
    opciones: ['Selva', 'Pantano', 'Río'], correcta: 'Río', conFoto: true },
  { id: 'q05', tema: 'habitat', especieId: 'mono-arana', enunciado: '¿En qué hábitat principal vive el mono araña?',
    opciones: ['Selva', 'Pantano', 'Río'], correcta: 'Selva', conFoto: false },

  // --- Dieta (5) ---
  { id: 'q06', tema: 'dieta', especieId: 'manati', enunciado: '¿De qué se alimenta principalmente el manatí?',
    opciones: ['Plantas acuáticas', 'Peces', 'Insectos', 'Cangrejos'], correcta: 'Plantas acuáticas', conFoto: true },
  { id: 'q07', tema: 'dieta', especieId: 'mono-saraguato', enunciado: '¿De qué se alimenta principalmente el mono saraguato?',
    opciones: ['Hojas, frutos y flores', 'Peces y cangrejos', 'Aves y huevos', 'Carne de venado'], correcta: 'Hojas, frutos y flores', conFoto: false },
  { id: 'q08', tema: 'dieta', especieId: 'nutria-de-rio', enunciado: '¿De qué se alimenta principalmente la nutria de río?',
    opciones: ['Peces y cangrejos', 'Hojas y pastos', 'Frutos y semillas', 'Néctar de flores'], correcta: 'Peces y cangrejos', conFoto: true },
  { id: 'q09', tema: 'dieta', especieId: 'jaguar', enunciado: '¿De qué se alimenta el jaguar?',
    opciones: ['Venados, pecaríes y peces', 'Hojas y frutos', 'Plantas acuáticas', 'Insectos y larvas'], correcta: 'Venados, pecaríes y peces', conFoto: true },
  { id: 'q10', tema: 'dieta', especieId: 'ocelote', enunciado: '¿De qué se alimenta el ocelote?',
    opciones: ['Roedores, aves y reptiles', 'Hojas y frutos', 'Plantas acuáticas', 'Pastos y raíces'], correcta: 'Roedores, aves y reptiles', conFoto: false },

  // --- Datos curiosos (5) ---
  { id: 'q11', tema: 'curioso', especieId: 'jaguar', enunciado: '¿Cuál de estos felinos es el más grande de América?',
    opciones: ['Jaguar', 'Ocelote', 'Puma'], correcta: 'Jaguar', conFoto: false },
  { id: 'q12', tema: 'curioso', especieId: 'mono-arana', enunciado: '¿Qué usa el mono araña como una quinta mano?',
    opciones: ['Su cola', 'Su lengua', 'Sus orejas'], correcta: 'Su cola', conFoto: true },
  { id: 'q13', tema: 'curioso', especieId: 'manati', enunciado: '¿Cuál de estos animales es pariente cercano del manatí?',
    opciones: ['Elefante', 'Delfín', 'Cocodrilo'], correcta: 'Elefante', conFoto: true },
  { id: 'q14', tema: 'curioso', especieId: 'cocodrilo-de-pantano', enunciado: '¿Con qué otro nombre se conoce al cocodrilo de pantano?',
    opciones: ['Cocodrilo de Morelet', 'Cocodrilo del Nilo', 'Caimán negro'], correcta: 'Cocodrilo de Morelet', conFoto: true },
  { id: 'q15', tema: 'curioso', especieId: 'mono-saraguato', enunciado: '¿Qué hace el mono saraguato que se escucha desde muy lejos?',
    opciones: ['Aullar', 'Ronronear', 'Silbar como un ave'], correcta: 'Aullar', conFoto: false },

  // --- Estado de conservación (5) ---
  // Las opciones usan exactamente el texto de ESTADOS[...].etiqueta
  { id: 'q16', tema: 'estado', especieId: 'jaguar', enunciado: '¿En qué categoría de la NOM-059 está el jaguar?',
    opciones: ['En peligro de extinción', 'Amenazada', 'Sujeta a protección especial'], correcta: 'En peligro de extinción', conFoto: true },
  { id: 'q17', tema: 'estado', especieId: 'manati', enunciado: '¿En qué categoría de la NOM-059 está el manatí?',
    opciones: ['En peligro de extinción', 'Amenazada', 'Sujeta a protección especial'], correcta: 'En peligro de extinción', conFoto: false },
  { id: 'q18', tema: 'estado', especieId: 'nutria-de-rio', enunciado: '¿En qué categoría de la NOM-059 está la nutria de río?',
    opciones: ['En peligro de extinción', 'Amenazada', 'Sujeta a protección especial'], correcta: 'Amenazada', conFoto: true },
  { id: 'q19', tema: 'estado', especieId: 'cocodrilo-de-pantano', enunciado: '¿En qué categoría de la NOM-059 está el cocodrilo de pantano?',
    opciones: ['En peligro de extinción', 'Amenazada', 'Sujeta a protección especial'], correcta: 'Sujeta a protección especial', conFoto: false },
  { id: 'q20', tema: 'estado', especieId: 'cocodrilo-americano', enunciado: '¿En qué categoría de la NOM-059 está el cocodrilo americano?',
    opciones: ['En peligro de extinción', 'Amenazada', 'Sujeta a protección especial'], correcta: 'Sujeta a protección especial', conFoto: true }
];