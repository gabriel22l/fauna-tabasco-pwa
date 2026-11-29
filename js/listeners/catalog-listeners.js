/* ==========================================================
   catalog-listeners.js — Engancha los eventos del catálogo.
   Cada evento pide datos al ViewModel y se los pasa a la vista.
   Exporta: init
   ========================================================== */

import * as dom from '../utils/dom.js';
import * as audio from '../utils/audio.js';
import * as catalogVm from '../viewmodel/catalog-vm.js';
import * as catalogView from '../view/catalog-view.js';

// === MANEJADORES ===

let ultimaPeticion = 0; // para ignorar respuestas viejas si se pulsan filtros muy rápido

/** Aplica un filtro de hábitat: actualiza los botones y la cuadrícula. */
async function handleFiltro(habitat) {
  const miPeticion = ++ultimaPeticion;
  catalogView.renderFiltroActivo(habitat);
  try {
    const tarjetas = await catalogVm.getTarjetas(habitat);
    if (miPeticion !== ultimaPeticion) return; // llegó otra pulsación después
    catalogView.renderTarjetas(tarjetas);
  } catch (error) {
    console.error('Error al filtrar el catálogo:', error);
    catalogView.renderError('No se pudieron cargar las fichas. Recarga la página.');
  }
}

/** Abre la ficha de la especie tocada. */
async function handleAbrir(id) {
  audio.play('ficha');
  try {
    const ficha = await catalogVm.openFicha(id);
    if (!ficha) return;
    catalogView.renderFicha(ficha);
    catalogView.openFicha();
  } catch (error) {
    console.error('Error al abrir la ficha:', error);
  }
}

// === INICIO ===

/** Engancha todos los eventos y muestra el catálogo completo. */
export function init() {
  // Filtros
  for (const boton of dom.$$('.js-filtro')) {
    dom.on(boton, 'click', () => handleFiltro(dom.getData(boton, 'habitat')));
  }

  // Tarjetas: un solo listener en la cuadrícula (las tarjetas se vuelven a crear al filtrar)
  dom.on(dom.$('.js-catalogo'), 'click', (evento) => {
    const tarjeta = evento.target.closest('.js-tarjeta');
    if (tarjeta) handleAbrir(dom.getData(tarjeta, 'id'));
  });

  // Ficha: botón Cerrar y clic en el fondo oscuro (Esc lo maneja el navegador)
  const modal = dom.$('.js-modal');
  dom.on(dom.$('.js-cerrar-ficha'), 'click', () => catalogView.closeFicha());
  dom.on(modal, 'click', (evento) => {
    if (evento.target === modal) catalogView.closeFicha();
  });

  return handleFiltro('todos');
}