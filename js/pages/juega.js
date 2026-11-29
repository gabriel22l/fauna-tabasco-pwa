/* ==========================================================
   juega.js — Punto de entrada de juega.html.
   Muestra el mejor puntaje de cada juego. No exporta nada.
   ========================================================== */

import * as navbar from '../utils/navbar.js';
import * as pwa from '../utils/pwa.js';
import * as dom from '../utils/dom.js';
import * as db from '../model/db.js';

/**
 * Texto del mejor puntaje. `claves` puede contener un juego o los dos niveles
 * del memorama.
 */
function textoPuntaje(claves, puntajes) {
  const mejores = claves.map((clave) => puntajes[clave]?.mejor);
  if (claves.length === 1) {
    return mejores[0] === undefined ? 'Sin jugar' : `Mejor: ${mejores[0]} pts`;
  }
  return mejores
    .map((mejor, i) => `Nivel ${i + 1}: ${mejor === undefined ? '-' : mejor}`)
    .join(' · ');
}

/** Pone el mejor puntaje en cada tarjeta. */
function renderPuntajes(puntajes) {
  for (const el of dom.$$('.js-puntaje')) {
    const claves = dom.getData(el, 'juego').split(' ');
    dom.setText(el, textoPuntaje(claves, puntajes));
  }
}

async function main() {
  navbar.init();
  pwa.registerSW();

  try {
    await db.init();
    renderPuntajes(await db.getPuntajes());
  } catch (error) {
    console.error('Error al leer los puntajes:', error);
  }
}

main();
