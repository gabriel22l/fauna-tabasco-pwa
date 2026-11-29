/* ==========================================================
   exam-listeners.js — Engancha los eventos del examen.
   ========================================================== */

import * as dom from '../utils/dom.js';
import * as audio from '../utils/audio.js';
import * as examVm from '../viewmodel/exam-vm.js';
import * as examView from '../view/exam-view.js';

let imagenesListas = Promise.resolve();
let ocupado = false;

async function loadHistorial() {
  try {
    examView.renderHistorial(await examVm.getHistorial());
  } catch (error) {
    console.error('Error al leer el historial:', error);
    examView.renderHistorialError();
  }
}

async function handleComenzar() {
  audio.unlock();
  await imagenesListas;
  examVm.startExamen();
  examView.showSeccion('pregunta');
  examView.renderPregunta(examVm.getPregunta());
}

function handleOpcion(indice) {
  examVm.selectOpcion(indice);
  examView.renderSeleccion(indice);
}

async function handleSiguiente() {
  if (ocupado) return;
  if (examVm.avanzar()) {
    examView.renderPregunta(examVm.getPregunta());
    return;
  }

  ocupado = true;
  try {
    const resultado = await examVm.finish();
    audio.play(resultado.aprobado ? 'victoria' : 'error');
    examView.showSeccion('resultado');
    examView.renderResultado(resultado);
  } finally {
    ocupado = false;
  }
}

async function handleVerIntentos() {
  await loadHistorial();
  examView.showSeccion('inicio');
}

/** Engancha los eventos y carga el historial. */
export async function init({ imagenesListas: listas } = {}) {
  if (listas) imagenesListas = listas;

  dom.on(dom.$('.js-comenzar'), 'click', handleComenzar);
  dom.on(dom.$('.js-reintentar'), 'click', handleComenzar);
  dom.on(dom.$('.js-siguiente'), 'click', handleSiguiente);
  dom.on(dom.$('.js-ver-intentos'), 'click', handleVerIntentos);

  dom.on(dom.$('.js-opciones'), 'click', (evento) => {
    const opcion = evento.target.closest('.js-opcion');
    if (opcion) handleOpcion(Number(dom.getData(opcion, 'indice')));
  });

  await Promise.all([audio.init(), loadHistorial()]);
}
