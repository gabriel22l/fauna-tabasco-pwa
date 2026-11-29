/* ==========================================================
   guardianes.js — Juego 1: Guardianes del Hábitat.
   Aparece un animal y el usuario toca su hábitat principal.
   Cada animal aparece una sola vez (8 en total). La partida termina
   cuando se contestan los 8 o se acaban los 60 segundos.
   +10 puntos por acierto, 0 por error (máximo 80).
   No exporta nada.
   ========================================================== */

import * as navbar from '../utils/navbar.js';
import * as pwa from '../utils/pwa.js';
import * as dom from '../utils/dom.js';
import * as shuffle from '../utils/shuffle.js';
import * as audio from '../utils/audio.js';
import * as data from '../model/data.js';
import * as db from '../model/db.js';

// === LÓGICA ===

const JUEGO = 'guardianes';          // clave en el almacén `puntajes`
const DURACION_SEG = 60;
const PUNTOS_POR_ACIERTO = 10;
const UMBRAL_VICTORIA = 50;          // puntos mínimos para que suene la victoria
const TOTAL_ANIMALES = data.ESPECIES.length;

// Estado de la partida en curso (null hasta la primera partida):
// { puntos, finEn, cola, actual, timerId, terminada }
// `cola` son los animales que faltan DESPUÉS del actual.
let partida = null;

/** Número del animal actual (1 a 8). */
function animalNumero() {
  return TOTAL_ANIMALES - partida.cola.length;
}

/** Segundos que quedan, calculados con la hora real (no se desfasa si la pestaña se alenta). */
function secondsLeft() {
  return Math.max(0, Math.ceil((partida.finEn - Date.now()) / 1000));
}

/** Empieza una partida nueva con los 8 animales en orden aleatorio. */
function startPartida() {
  if (partida) clearInterval(partida.timerId);
  const cola = shuffle.shuffle(data.ESPECIES);
  partida = {
    puntos: 0,
    finEn: Date.now() + DURACION_SEG * 1000,
    cola,
    actual: cola.shift(),
    timerId: null,
    terminada: false
  };
  partida.timerId = setInterval(tick, 250);

  showPantalla('partida');
  renderEstado(DURACION_SEG, 0, animalNumero());
  renderEspecie(partida.actual);
}

/** Se ejecuta 4 veces por segundo: actualiza el reloj y detecta el final por tiempo. */
function tick() {
  const restante = secondsLeft();
  renderEstado(restante, partida.puntos, animalNumero());
  if (restante <= 0) endPartida('tiempo');
}

/** Procesa la respuesta del usuario y pasa al siguiente animal (o termina). */
function answer(habitatElegido) {
  if (!partida || partida.terminada) return;

  const habitatCorrecto = partida.actual.habitat;
  const acierto = habitatElegido === habitatCorrecto;
  if (acierto) partida.puntos += PUNTOS_POR_ACIERTO;

  const siguiente = partida.cola.shift(); // undefined si era el último animal
  const terminaAhora = siguiente === undefined;

  // Si la partida termina con victoria, suena solo la victoria (la reproduce endPartida)
  const sonaraVictoria = terminaAhora && partida.puntos >= UMBRAL_VICTORIA;
  if (!sonaraVictoria) audio.play(acierto ? 'acierto' : 'error');

  renderRespuesta(habitatElegido, habitatCorrecto);

  if (terminaAhora) {
    endPartida('completo');
    return;
  }
  partida.actual = siguiente;
  renderEstado(secondsLeft(), partida.puntos, animalNumero());
  renderEspecie(partida.actual);
}

/**
 * Termina la partida, muestra el resultado y guarda el puntaje.
 * motivo: 'tiempo' (se acabaron los 60 s) o 'completo' (se contestaron los 8 animales).
 */
async function endPartida(motivo) {
  if (partida.terminada) return;
  partida.terminada = true;
  clearInterval(partida.timerId);
  const puntos = partida.puntos;

  if (puntos >= UMBRAL_VICTORIA) audio.play('victoria');
  showPantalla('final');
  renderFinal(motivo === 'tiempo' ? '¡Se acabó el tiempo!' : '¡Completaste los 8 animales!', puntos);

  try {
    const resultado = await db.savePuntaje(JUEGO, puntos);
    renderMejor(resultado.esRecord ? '¡Nuevo récord!' : `Tu mejor puntaje: ${resultado.mejor}`);
  } catch (error) {
    console.error('No se pudo guardar el puntaje:', error);
    renderMejor('No se pudo guardar tu puntaje.');
  }
}

// === RENDER ===

// Imagen transparente de 1x1: se usa cuando falta la foto para que se vea el fondo verde
const PIXEL = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

/** Muestra solo una de las tres pantallas: 'inicio', 'partida' o 'final'. */
function showPantalla(nombre) {
  dom.setHidden(dom.$('.js-inicio'), nombre !== 'inicio');
  dom.setHidden(dom.$('.js-partida'), nombre !== 'partida');
  dom.setHidden(dom.$('.js-final'), nombre !== 'final');
}

/** Tiempo, puntos y número de animal de la barra superior. */
function renderEstado(tiempo, puntos, animal) {
  dom.setText(dom.$('.js-tiempo'), String(tiempo));
  dom.setText(dom.$('.js-puntos'), String(puntos));
  dom.setText(dom.$('.js-animal'), String(animal));
}

/** Foto y nombre común del animal actual. */
function renderEspecie(especie) {
  const foto = dom.$('.js-foto');
  foto.onerror = () => {
    foto.onerror = null; // evita un ciclo si el PIXEL fallara
    foto.src = PIXEL;
  };
  foto.alt = especie.imagenAlt;
  foto.src = especie.imagen;
  dom.setText(dom.$('.js-nombre'), especie.nombreComun);
}

/** Destello breve en los botones: verde el hábitat correcto, rojo el elegido si falló. */
function renderRespuesta(elegido, correcto) {
  for (const boton of dom.$$('.js-habitat')) {
    const habitat = dom.getData(boton, 'habitat');
    let clase = '';
    if (habitat === correcto) clase = 'acierto';
    else if (habitat === elegido) clase = 'error';
    if (!clase) continue;

    boton.classList.add(clase);
    setTimeout(() => boton.classList.remove(clase), 450);
  }
}

/** Título y puntaje final (el mensaje del récord llega después, al guardar). */
function renderFinal(titulo, puntos) {
  dom.setText(dom.$('.js-titulo-final'), titulo);
  dom.setText(dom.$('.js-puntos-final'), String(puntos));
  renderMejor('');
}

/** Mensaje de récord o mejor puntaje. */
function renderMejor(mensaje) {
  dom.setText(dom.$('.js-mejor'), mensaje);
}

// === EVENTOS ===

/** Botones "Empezar" y "Jugar otra vez". */
function handleEmpezar() {
  audio.unlock(); // dentro de un clic, para que iOS deje sonar la victoria
  startPartida();
}

function setupEventos() {
  dom.on(dom.$('.js-empezar'), 'click', handleEmpezar);
  dom.on(dom.$('.js-reiniciar'), 'click', handleEmpezar);

  for (const boton of dom.$$('.js-habitat')) {
    dom.on(boton, 'click', () => answer(dom.getData(boton, 'habitat')));
  }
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