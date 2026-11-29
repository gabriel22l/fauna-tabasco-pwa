/* ==========================================================
   inicio.js — Punto de entrada de index.html.
   Muestra el saludo con el nombre del usuario, la tarjeta de progreso
   y controla el botón de instalar. No exporta nada.
   ========================================================== */

import * as navbar from '../utils/navbar.js';
import * as dom from '../utils/dom.js';
import * as pwa from '../utils/pwa.js';
import * as data from '../model/data.js';
import * as db from '../model/db.js';

// === LÓGICA ===

const TOTAL_ESPECIES = data.ESPECIES.length;
let nombreActual = ''; // nombre guardado en IndexedDB ('' si aún no hay)

/** Texto del mejor puntaje de un juego. */
function textoPuntaje(registro) {
  return registro ? `${registro.mejor} pts` : 'Sin jugar';
}

/** Texto del último intento del examen (calificacion es un porcentaje de 0 a 100). */
function textoExamen(intento) {
  if (!intento) return 'Sin intentos';
  return `${intento.calificacion} % (${intento.aprobado ? 'aprobado' : 'no aprobado'})`;
}

/** Lee de IndexedDB lo que necesita la tarjeta de progreso. */
async function loadProgreso() {
  const [vistas, puntajes, examenes] = await Promise.all([
    db.getVistas(),
    db.getPuntajes(),
    db.getExamenes() // del más reciente al más antiguo
  ]);
  renderProgreso({ vistas: vistas.length, puntajes, ultimoExamen: examenes[0] });
}

// === RENDER ===

/** Saludo y formulario. Con `editando` se muestra el formulario aunque ya haya nombre. */
function renderNombre(nombre, editando = false) {
  const mostrarForm = !nombre || editando;
  // setText usa textContent: el nombre nunca se interpreta como HTML
  dom.setText(dom.$('.js-saludo'), nombre ? `¡Hola, ${nombre}!` : '¡Hola!');
  dom.setHidden(dom.$('.js-form-nombre'), !mostrarForm);
  dom.setHidden(dom.$('.js-cambiar-nombre'), mostrarForm);
}

/** Tarjeta de progreso: fichas vistas, mejor puntaje por juego y último examen. */
function renderProgreso({ vistas, puntajes, ultimoExamen }) {
  dom.setText(dom.$('.js-fichas'), `${vistas}/${TOTAL_ESPECIES}`);
  dom.setStyle(dom.$('.js-barra'), 'width', `${(vistas / TOTAL_ESPECIES) * 100}%`);

  // Cada elemento .js-mejor trae en data-juego la clave del juego
  for (const el of dom.$$('.js-mejor')) {
    dom.setText(el, textoPuntaje(puntajes[dom.getData(el, 'juego')]));
  }
  dom.setText(dom.$('.js-ultimo-examen'), textoExamen(ultimoExamen));
}

// === EVENTOS ===

function setupEventos() {
  const form = dom.$('.js-form-nombre');
  const input = dom.$('#nombre');

  // Guardar nombre
  dom.on(form, 'submit', async (evento) => {
    evento.preventDefault();
    const nombre = dom.getValue(input).trim();
    if (!nombre) return;
    await db.setUsuario('nombre', nombre);
    nombreActual = nombre;
    renderNombre(nombreActual);
  });

  // Cambiar nombre: muestra el formulario con el nombre actual
  dom.on(dom.$('.js-cambiar-nombre'), 'click', () => {
    renderNombre(nombreActual, true);
    dom.setValue(input, nombreActual);
    dom.setFocus(input);
  });

  // Al volver con el botón "atrás" el navegador puede mostrar la página guardada: se actualiza
  dom.on(window, 'pageshow', (evento) => {
    if (evento.persisted) loadProgreso();
  });
}

// === ARRANQUE ===

async function main() {
  // Lo que no depende de IndexedDB va primero
  navbar.init();
  pwa.registerSW();
  pwa.initInstallButton({
    boton: dom.$('.js-instalar'),
    avisoIos: dom.$('.js-aviso-ios')
  });

  try {
    await db.init();
    nombreActual = await db.getUsuario('nombre', '');
    renderNombre(nombreActual);
    setupEventos();
    await loadProgreso();
  } catch (error) {
    console.error('Error al iniciar la página de inicio:', error);
  }
}

main();