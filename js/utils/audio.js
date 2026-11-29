/* ==========================================================
   audio.js — Efectos de sonido (acierto, error, victoria, ficha).
   Respeta la preferencia `sonido` guardada en IndexedDB.
   Si un archivo no existe, no pasa nada: simplemente no suena.
   Exporta: init, unlock, play, setActivo, isActivo
   ========================================================== */

import * as db from '../model/db.js';

// === CONFIGURACIÓN ===
// Rutas relativas a la página (todas las páginas están en la raíz)
const RUTAS = {
  acierto:  'audio/acierto.wav',
  error:    'audio/error.wav',
  victoria: 'audio/victoria.wav',
  ficha:    'audio/ficha.wav'
};

const ESPERA_MAXIMA_MS = 1500;

// === ESTADO ===
const audios = {};
const desbloqueando = new Set();
let desbloqueado = false;
let activo = true;

for (const [nombre, ruta] of Object.entries(RUTAS)) {
  const audio = new Audio(ruta);
  audio.preload = 'auto';
  audios[nombre] = audio;
}

// === DESBLOQUEO ===

function unlockSonido(nombre) {
  const audio = audios[nombre];
  desbloqueando.add(nombre);
  audio.muted = true;

  const terminar = () => {
    if (!desbloqueando.delete(nombre)) return;
    audio.pause();
    audio.currentTime = 0;
    audio.muted = false;
  };

  const respaldo = setTimeout(terminar, ESPERA_MAXIMA_MS);
  Promise.resolve(audio.play())
    .then(terminar)
    .catch(terminar)
    .finally(() => clearTimeout(respaldo));
}

/**
 * Desbloquea los sonidos dentro del primer clic o toque.
 * Solo actúa la primera vez; las siguientes llamadas no hacen nada.
 */
export function unlock() {
  if (desbloqueado) return;
  desbloqueado = true;
  for (const nombre of Object.keys(audios)) unlockSonido(nombre);
}

// === API ===

/** Lee la preferencia de sonido. Llamar al cargar la página. */
export async function init() {
  try {
    activo = await db.getUsuario('sonido', true);
  } catch (error) {
    activo = true;
  }
}

/** Reproduce un sonido desde el principio. */
export function play(nombre) {
  const audio = audios[nombre];
  if (!activo || !audio || desbloqueando.has(nombre)) return;
  audio.currentTime = 0;
  audio.play().catch(() => {});
}

/** Activa o desactiva el sonido y lo guarda. */
export async function setActivo(valor) {
  activo = valor;
  await db.setUsuario('sonido', valor);
}

/** true si el sonido está activado. */
export function isActivo() {
  return activo;
}
