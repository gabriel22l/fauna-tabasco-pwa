/* ==========================================================
   audio.js — Efectos de sonido (acierto, error, victoria).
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
  victoria: 'audio/victoria.wav'
};

const audios = {};  // un elemento <audio> por sonido
let activo = true;  // preferencia del usuario

// === API ===

/** Prepara los sonidos y lee la preferencia. Llamar al cargar la página del juego. */
export async function init() {
  for (const [nombre, ruta] of Object.entries(RUTAS)) {
    const audio = new Audio(ruta);
    audio.preload = 'auto';
    audios[nombre] = audio;
  }
  try {
    activo = await db.getUsuario('sonido', true);
  } catch (error) {
    activo = true; // si la base falla, el sonido queda activado
  }
}

/**
 * Desbloquea los sonidos. iOS solo deja reproducir un audio si antes se tocó
 * algo en pantalla, y la victoria suena sin que el usuario toque nada.
 * Llamar dentro de un clic (por ejemplo, el botón "Empezar").
 */
export function unlock() {
  for (const audio of Object.values(audios)) {
    audio.muted = true;
    audio.play()
      .then(() => {
        audio.pause();
        audio.currentTime = 0;
        audio.muted = false;
      })
      .catch(() => { audio.muted = false; });
  }
}

/** Reproduce un sonido ('acierto', 'error' o 'victoria') desde el principio. */
export function play(nombre) {
  const audio = audios[nombre];
  if (!activo || !audio) return;
  audio.currentTime = 0;
  audio.play().catch(() => {}); // sin archivo o sin permiso: se ignora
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