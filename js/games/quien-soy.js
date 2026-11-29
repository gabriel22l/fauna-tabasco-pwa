/* ==========================================================
   quien-soy.js — Juego 2: ¿Quién soy?
   8 rondas (una por animal, en orden aleatorio). En cada ronda se muestra una
   pista a la vez (dieta, hábitat, dato curioso, estado de conservación) y el
   usuario elige entre 4 fotos. Con 1 pista se ganan 4 puntos, con 2 → 3,
   con 3 → 2 y con 4 → 1. Un error da 0 y pasa a la siguiente ronda (máximo 32).
   No exporta nada.
   ========================================================== */

import * as navbar from '../utils/navbar.js';
import * as pwa from '../utils/pwa.js';
import * as dom from '../utils/dom.js';
import * as shuffle from '../utils/shuffle.js';
import * as audio from '../utils/audio.js';
import * as data from '../model/data.js';
import * as db from '../model/db.js';
import * as images from '../utils/images.js';

// === LÓGICA ===

const JUEGO = 'quien-soy';                 // clave en el almacén `puntajes`
const PUNTOS_POR_PISTAS = [4, 3, 2, 1];    // puntos si se acierta viendo 1, 2, 3 o 4 pistas
const TOTAL_RONDAS = data.ESPECIES.length; // una ronda por especie
const MAX_PUNTOS = TOTAL_RONDAS * PUNTOS_POR_PISTAS[0]; // 32
const UMBRAL_VICTORIA = MAX_PUNTOS / 2;    // 16: puntos mínimos para que suene la victoria
const PAUSA_MS = 1300;                     // tiempo para ver si acertó antes de la siguiente ronda

// Estado de la partida (null hasta la primera partida):
// { orden, indice, pistasVistas, puntos, bloqueado, timeoutId }
let partida = null;
// Se empieza a cargar las fotos al abrir la página; "Empezar" espera a que terminen
const imagenesListas = images.preload(data.ESPECIES);

/** Las 4 pistas de una especie, en el orden fijo del juego. */
function pistasDe(especie) {
  return [
    { titulo: 'Dieta', texto: especie.dieta },
    { titulo: 'Hábitat principal', texto: data.HABITATS[especie.habitat].etiqueta },
    { titulo: 'Dato curioso', texto: especie.datoCurioso },
    { titulo: 'Estado de conservación', texto: data.ESTADOS[especie.estadoNom].etiqueta }
  ];
}

/** 4 opciones barajadas: la especie correcta y 3 distintas al azar. */
function opcionesDe(especie) {
  const otras = data.ESPECIES.filter((e) => e.id !== especie.id);
  return shuffle.shuffle([especie, ...shuffle.pick(otras, 3)]);
}

function especieActual() {
  return partida.orden[partida.indice];
}

/** Puntos que vale acertar ahora, según las pistas vistas. */
function valorRonda() {
  return PUNTOS_POR_PISTAS[partida.pistasVistas - 1];
}

/** Empieza una partida nueva. */
function startPartida() {
  if (partida) clearTimeout(partida.timeoutId);
  partida = {
    orden: shuffle.shuffle(data.ESPECIES),
    indice: 0,
    pistasVistas: 0,
    puntos: 0,
    bloqueado: false,
    timeoutId: null
  };
  showPantalla('partida');
  startRonda();
}

/** Prepara la ronda actual: opciones nuevas y solo la primera pista. */
function startRonda() {
  partida.bloqueado = false;
  partida.pistasVistas = 0;
  renderRonda(partida.indice + 1, partida.puntos);
  renderOpciones(opcionesDe(especieActual()));
  renderLimpiarPistas();
  showPista();
}

/** Muestra la siguiente pista de la ronda. */
function showPista() {
  const pistas = pistasDe(especieActual());
  partida.pistasVistas += 1;
  renderPista(pistas[partida.pistasVistas - 1]);
  renderValor(valorRonda());
  renderBotonPista(partida.pistasVistas < pistas.length);
}

/** Procesa la foto elegida. */
function answer(idElegido) {
  if (!partida || partida.bloqueado) return;
  partida.bloqueado = true;

  const correcta = especieActual();
  if (idElegido === correcta.id) {
    partida.puntos += valorRonda();
    audio.play('acierto');
  } else {
    audio.play('error'); // error: 0 puntos y se pasa a la siguiente ronda
  }

  renderRespuesta(idElegido, correcta.id);
  renderRonda(partida.indice + 1, partida.puntos);
  partida.timeoutId = setTimeout(nextRonda, PAUSA_MS);
}

/** Pasa a la siguiente ronda o termina si ya fueron las 8. */
function nextRonda() {
  partida.indice += 1;
  if (partida.indice >= TOTAL_RONDAS) endPartida();
  else startRonda();
}

/** Muestra el resultado y guarda el puntaje. */
async function endPartida() {
  const puntos = partida.puntos;
  if (puntos >= UMBRAL_VICTORIA) audio.play('victoria');
  showPantalla('final');
  renderFinal(puntos);

  try {
    const resultado = await db.savePuntaje(JUEGO, puntos);
    renderMejor(resultado.esRecord ? '¡Nuevo récord!' : `Tu mejor puntaje: ${resultado.mejor}`);
  } catch (error) {
    console.error('No se pudo guardar el puntaje:', error);
    renderMejor('No se pudo guardar tu puntaje.');
  }
}

// === RENDER ===

/** Muestra solo una de las tres pantallas: 'inicio', 'partida' o 'final'. */
function showPantalla(nombre) {
  dom.setHidden(dom.$('.js-inicio'), nombre !== 'inicio');
  dom.setHidden(dom.$('.js-partida'), nombre !== 'partida');
  dom.setHidden(dom.$('.js-final'), nombre !== 'final');
}

/** Ronda y puntos de la barra superior. */
function renderRonda(ronda, puntos) {
  dom.setText(dom.$('.js-ronda'), String(ronda));
  dom.setText(dom.$('.js-puntos'), String(puntos));
}

/** Vacía la lista de pistas (inicio de ronda). */
function renderLimpiarPistas() {
  dom.$('.js-pistas').replaceChildren();
}

/** Agrega una pista a la lista (solo se agrega la nueva, para no repetir el aviso a lectores de pantalla). */
function renderPista(pista) {
  const item = dom.create('li', {}, dom.create('strong', { texto: `${pista.titulo}: ` }), pista.texto);
  dom.$('.js-pistas').append(item);
}

/** Cuántos puntos vale la ronda ahora. */
function renderValor(valor) {
  dom.setText(dom.$('.js-valor'), String(valor));
}

/** Muestra u oculta el botón "Ver otra pista". */
function renderBotonPista(hayMas) {
  dom.setHidden(dom.$('.js-otra-pista'), !hayMas);
}

/** Una opción: foto (o recuadro verde si falta) con el nombre común debajo. */
function crearOpcion(especie) {
  return dom.create(
    'button',
    { clase: 'js-opcion', attrs: { type: 'button', 'data-id': especie.id } },
    images.createFoto(especie),
    dom.create('span', { clase: 'opcion__nombre', texto: especie.nombreComun })
  );
}

/** Pone las 4 opciones de la ronda. */
function renderOpciones(especies) {
  dom.$('.js-opciones').replaceChildren(...especies.map(crearOpcion));
}

/** Marca la correcta (✓, verde) y, si falló, la elegida (✗, rojo). No depende solo del color. */
function renderRespuesta(elegido, correcto) {
  for (const boton of dom.$$('.js-opcion')) {
    const id = dom.getData(boton, 'id');
    const nombre = dom.$('.opcion__nombre', boton);
    if (id === correcto) {
      boton.classList.add('acierto');
      dom.setText(nombre, `${nombre.textContent} ✓`);
    } else if (id === elegido) {
      boton.classList.add('error');
      dom.setText(nombre, `${nombre.textContent} ✗`);
    }
  }
}

/** Puntaje final (el mensaje del récord llega después, al guardar). */
function renderFinal(puntos) {
  dom.setText(dom.$('.js-puntos-final'), `${puntos} de ${MAX_PUNTOS}`);
  renderMejor('');
}

/** Mensaje de récord o mejor puntaje. */
function renderMejor(mensaje) {
  dom.setText(dom.$('.js-mejor'), mensaje);
}

// === EVENTOS ===

/** Botones "Empezar" y "Jugar otra vez". */
async function handleEmpezar() {
  audio.unlock(); // dentro del clic, antes de esperar nada (iOS)
  await imagenesListas; // las fotos ya están en memoria: no hay parpadeo al cambiar de ronda
  startPartida();
}

function setupEventos() {
  dom.on(dom.$('.js-empezar'), 'click', handleEmpezar);
  dom.on(dom.$('.js-reiniciar'), 'click', handleEmpezar);

  dom.on(dom.$('.js-otra-pista'), 'click', () => {
    if (partida && !partida.bloqueado) showPista();
  });

  // Un solo listener para las 4 opciones (se vuelven a crear en cada ronda)
  dom.on(dom.$('.js-opciones'), 'click', (evento) => {
    const opcion = evento.target.closest('.js-opcion');
    if (opcion) answer(dom.getData(opcion, 'id'));
  });
}

// === ARRANQUE ===

async function main() {
  navbar.init();
  pwa.registerSW();
  setupEventos(); // el juego funciona aunque la base de datos falle

  try {
    await db.init();
  } catch (error) {
    console.error('Error al abrir la base de datos:', error);
  }
  await audio.init();
}

main();