/* ==========================================================
   examen.js — Punto de entrada de examen.html.
   ========================================================== */

import * as navbar from '../utils/navbar.js';
import * as pwa from '../utils/pwa.js';
import * as images from '../utils/images.js';
import * as data from '../model/data.js';
import * as db from '../model/db.js';
import * as examListeners from '../listeners/exam-listeners.js';

async function main() {
  navbar.init();
  pwa.registerSW();
  const imagenesListas = images.preload(data.ESPECIES);

  try {
    await db.init();
  } catch (error) {
    console.error('Error al abrir la base de datos:', error);
  }

  await examListeners.init({ imagenesListas });
}

main();
