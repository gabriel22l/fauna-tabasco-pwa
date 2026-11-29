/* ==========================================================
   images.js — Precarga de fotos para evitar parpadeos entre rondas.
   Averigua qué fotos existen ANTES de pintarlas, así nunca se ve
   una imagen rota que luego se reemplaza.
   Exporta: preload, createFoto
   ========================================================== */

import * as dom from './dom.js';

const estado = new Map(); // ruta de la foto -> true (cargó) | false (no existe)

/** Carga una foto en memoria y recuerda si existe. Nunca falla. */
function load(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => { estado.set(src, true); resolve(); };
    img.onerror = () => { estado.set(src, false); resolve(); };
    img.src = src;
  });
}

/** Precarga las fotos de una lista de especies; espera a que todas terminen. */
export function preload(especies) {
  return Promise.all(especies.map((especie) => load(especie.imagen)));
}

/**
 * Devuelve el elemento de la foto de una especie: un <img> si la foto cargó,
 * o un recuadro verde si falta. Con `textoSiFalta`, el recuadro muestra el nombre
 * común para que el juego se pueda seguir jugando sin la foto.
 */
export function createFoto(especie, { clase = 'foto', textoSiFalta = false } = {}) {
  if (estado.get(especie.imagen) === true) {
    return dom.create('img', {
      clase,
      attrs: { src: especie.imagen, alt: especie.imagenAlt, decoding: 'sync' }
    });
  }
  return dom.create('span', {
    clase,
    texto: textoSiFalta ? especie.nombreComun : '',
    attrs: { role: 'img', 'aria-label': especie.imagenAlt }
  });
}