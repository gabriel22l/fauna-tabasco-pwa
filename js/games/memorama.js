/* ==========================================================
   memorama.js — Juego 3: Memorama.
   6 parejas (12 cartas) tomadas al azar de las 8 especies.
   Nivel 1: foto con nombre común. Nivel 2: foto con dieta.
   Puntaje: 100 − 5 por cada intento fallido (mínimo 0).
   Se guarda el mejor puntaje de cada nivel ('memorama-1' y 'memorama-2').
   No exporta nada.
   ========================================================== */

import * as navbar from '../utils/navbar.js';
import * as pwa from '../utils/pwa.js';
import * as dom from '../utils/dom.js';
import * as shuffle from '../utils/shuffle.js';
import * as audio from '../utils/audio.js';
import * as images from '../utils/images.js';
import * as data from '../model/data.js';
import * as db from '../model/db.js';

// === LÓGICA ===

const PAREJAS = 6;
const PUNTOS_MAX = 100;
const PENALIZACION = 5;        // puntos que se pierden por intento fallido
const UMBRAL_VICTORIA = 50;    // puntos mínimos para que suene la victoria
const PAUSA_FALLO_MS = 900;    // tiempo para ver las dos cartas antes de taparlas

const imagenesListas = images.preload(data.ESPECIES);

// Estado de la partida (null hasta que se arma el primer tablero):
// { nivel, cartas, abiertas, parejas, fallos, bloqueado, terminada, timeoutId }
let partida = null;
let audioDesbloqueado = false;

/** Arma las 12 cartas: por cada especie elegida, una de foto y una de texto. */
function crearCartas(nivel) {
  const elegidas = shuffle.pick(data.ESPECIES, PAREJAS);
  const cartas = [];
  for (const especie of elegidas) {
    cartas.push({ especie, tipo: 'foto', texto: '' });
    cartas.push({ especie, tipo: 'texto', texto: nivel === 1 ? especie.nombreComun : especie.dieta });
  }
  return shuffle.shuffle(cartas).map((carta, id) => ({ ...carta, id, volteada: false, encontrada: false }));
}

/** Puntaje según los intentos fallidos hasta el momento. */
function puntajeActual() {
  return Math.max(0, PUNTOS_MAX - PENALIZACION * partida.fallos);
}

/** Empieza una partida nueva del nivel indicado (1 o 2). */
function startPartida(nivel) {
  if (partida) clearTimeout(partida.timeoutId);
  partida = {
    nivel,
    cartas: crearCartas(nivel),
    abiertas: [],
    parejas: 0,
    fallos: 0,
    bloqueado: false,
    terminada: false,
    timeoutId: null
  };
  renderNivel(nivel);
  renderTablero(partida.cartas);
  renderEstado();
  renderFinalVisible(false);
}

/** Voltea una carta; con dos cartas abiertas revisa si son pareja. */
function flip(id) {
  if (!partida || partida.bloqueado || partida.terminada) return;
  const carta = partida.cartas[id];
  if (carta.volteada || carta.encontrada) return;

  carta.volteada = true;
  partida.abiertas.push(carta);
  renderCarta(carta);

  if (partida.abiertas.length === 2) checkPareja();
}

/** Compara las dos cartas abiertas. */
function checkPareja() {
  const [a, b] = partida.abiertas;

  if (a.especie.id === b.especie.id) {
    a.encontrada = true;
    b.encontrada = true;
    partida.abiertas = [];
    partida.parejas += 1;

    // Si esta pareja termina la partida con victoria, suena solo la victoria (en endPartida)
    const termina = partida.parejas === PAREJAS;
    if (!(termina && puntajeActual() >= UMBRAL_VICTORIA)) audio.play('acierto');

    renderCarta(a);
    renderCarta(b);
    renderEstado();
    if (termina) endPartida();
    return;
  }

  // No son pareja: se cuenta el fallo y se tapan después de una pausa
  partida.fallos += 1;
  audio.play('error');
  renderEstado();
  partida.bloqueado = true;
  partida.timeoutId = setTimeout(() => {
    a.volteada = false;
    b.volteada = false;
    partida.abiertas = [];
    partida.bloqueado = false;
    renderCarta(a);
    renderCarta(b);
  }, PAUSA_FALLO_MS);
}

/** Termina la partida, muestra el resultado y guarda el puntaje del nivel. */
async function endPartida() {
  partida.terminada = true;
  const puntos = puntajeActual();
  const juego = `memorama-${partida.nivel}`;

  if (puntos >= UMBRAL_VICTORIA) audio.play('victoria');
  renderFinal(puntos);
  renderFinalVisible(true);

  try {
    const resultado = await db.savePuntaje(juego, puntos);
    renderMejor(resultado.esRecord ? '¡Nuevo récord!' : `Tu mejor puntaje: ${resultado.mejor}`);
  } catch (error) {
    console.error('No se pudo guardar el puntaje:', error);
    renderMejor('No se pudo guardar tu puntaje.');
  }
}

// === RENDER ===

/** Texto que lee un lector de pantalla para una carta. */
function etiquetaCarta(carta) {
  const descripcion = carta.tipo === 'foto' ? carta.especie.imagenAlt : carta.texto;
  if (carta.encontrada) return `Pareja encontrada: ${descripcion}`;
  if (carta.volteada) return `Carta: ${descripcion}`;
  return 'Carta boca abajo';
}

/** Una carta con su cara de atrás ("?") y su cara de frente (foto o texto). */
function crearCarta(carta) {
  const atras = dom.create('span', { clase: 'carta__cara carta__cara--atras', texto: '?' });
  const frente = carta.tipo === 'foto'
    ? dom.create(
        'span',
        { clase: 'carta__cara carta__cara--frente carta__cara--foto' },
        images.createFoto(carta.especie, { clase: 'carta__foto', textoSiFalta: true })
      )
    : dom.create('span', { clase: 'carta__cara carta__cara--frente', texto: carta.texto });

  return dom.create(
    'button',
    { clase: 'carta js-carta', attrs: { type: 'button', 'data-id': String(carta.id), 'aria-label': etiquetaCarta(carta) } },
    dom.create('span', { clase: 'carta__interior' }, atras, frente)
  );
}

/** Dibuja las 12 cartas. */
function renderTablero(cartas) {
  const tablero = dom.$('.js-tablero');
  tablero.classList.toggle('tablero--dieta', partida.nivel === 2);
  tablero.replaceChildren(...cartas.map(crearCarta));
}

/** Actualiza una sola carta (sin volver a crearla, para que se vea el giro). */
function renderCarta(carta) {
  const boton = dom.$(`.js-carta[data-id="${carta.id}"]`);
  boton.classList.toggle('volteada', carta.volteada && !carta.encontrada);
  boton.classList.toggle('encontrada', carta.encontrada);
  boton.disabled = carta.encontrada;
  boton.setAttribute('aria-label', etiquetaCarta(carta));
}

/** Marca el botón del nivel activo. */
function renderNivel(nivel) {
  for (const boton of dom.$$('.js-nivel')) {
    boton.setAttribute('aria-pressed', String(Number(dom.getData(boton, 'nivel')) === nivel));
  }
}

/** Fallos y parejas encontradas de la barra superior. */
function renderEstado() {
  dom.setText(dom.$('.js-fallos'), String(partida.fallos));
  dom.setText(dom.$('.js-parejas'), String(partida.parejas));
}

/** Muestra u oculta el panel de resultado. */
function renderFinalVisible(visible) {
  dom.setHidden(dom.$('.js-final'), !visible);
  if (!visible) renderMejor('');
}

/** Puntaje final (el mensaje del récord llega después, al guardar). */
function renderFinal(puntos) {
  dom.setText(dom.$('.js-puntos-final'), `${puntos} de ${PUNTOS_MAX}`);
  renderMejor('');
}

/** Mensaje de récord o mejor puntaje. */
function renderMejor(mensaje) {
  dom.setText(dom.$('.js-mejor'), mensaje);
}

// === EVENTOS ===

/** Toque en una carta. El primer toque desbloquea el audio en iOS. */
function handleCarta(id) {
  if (!audioDesbloqueado) {
    audio.unlock();
    audioDesbloqueado = true;
  }
  flip(id);
}

function setupEventos() {
  // Un solo listener para las 12 cartas (se vuelven a crear en cada partida)
  dom.on(dom.$('.js-tablero'), 'click', (evento) => {
    const carta = evento.target.closest('.js-carta');
    if (carta) handleCarta(Number(dom.getData(carta, 'id')));
  });

  // Cambiar de nivel reinicia la partida
  for (const boton of dom.$$('.js-nivel')) {
    dom.on(boton, 'click', () => startPartida(Number(dom.getData(boton, 'nivel'))));
  }

  // "Jugar otra vez": mismo nivel
  dom.on(dom.$('.js-reiniciar'), 'click', () => startPartida(partida.nivel));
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
  await imagenesListas; // con las fotos ya en memoria, las cartas no parpadean
  startPartida(1);
}

main();