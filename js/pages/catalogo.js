/* ==========================================================
   catalogo.js — Punto de entrada de aprende.html.
   Arranca la barra, la base de datos y los eventos del catálogo.
   No exporta nada.
   ========================================================== */

import * as navbar from '../utils/navbar.js';
import * as pwa from '../utils/pwa.js';
import * as db from '../model/db.js';
import * as audio from '../utils/audio.js';
import * as catalogListeners from '../listeners/catalog-listeners.js';
import * as catalogView from '../view/catalog-view.js';

async function main() {
  navbar.init();
  pwa.registerSW();

  try {
    await db.init();
    await audio.init();
    await catalogListeners.init();
  } catch (error) {
    console.error('Error al iniciar el catálogo:', error);
    catalogView.renderError('No se pudo abrir la base de datos. Recarga la página.');
  }
}

main();