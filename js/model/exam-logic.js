/* ==========================================================
   exam-logic.js — Lógica pura del examen (sin DOM ni IndexedDB).
   Elige preguntas, baraja opciones, califica y prepara el repaso.
   ========================================================== */

import * as shuffle from '../utils/shuffle.js';

export const PREGUNTAS_POR_EXAMEN = 10;
export const MINIMO_APROBAR = 70;

function prepararPregunta(pregunta) {
  return { ...pregunta, opciones: shuffle.shuffle(pregunta.opciones) };
}

/**
 * Elige preguntas del banco sin repetir las del intento anterior mientras haya suficientes.
 * Si no alcanza, completa con preguntas excluidas.
 */
export function selectPreguntas(banco, cantidad = PREGUNTAS_POR_EXAMEN, excluidasIds = []) {
  const excluidas = new Set(excluidasIds);
  const nuevas = banco.filter((pregunta) => !excluidas.has(pregunta.id));
  const elegidas = shuffle.pick(nuevas, cantidad);

  if (elegidas.length < cantidad) {
    const repetidas = banco.filter((pregunta) => excluidas.has(pregunta.id));
    elegidas.push(...shuffle.pick(repetidas, cantidad - elegidas.length));
  }

  return shuffle.shuffle(elegidas).map(prepararPregunta);
}

/** Devuelve el detalle de una calificación. */
export function calificar(preguntas, respuestas) {
  const falladas = [];
  let correctas = 0;

  preguntas.forEach((pregunta, i) => {
    if (respuestas[i] === pregunta.correcta) correctas += 1;
    else falladas.push(pregunta.id);
  });

  const total = preguntas.length;
  const calificacion = total === 0 ? 0 : Math.round((correctas / total) * 100);
  return {
    correctas,
    total,
    calificacion,
    aprobado: calificacion >= MINIMO_APROBAR,
    falladas
  };
}

/** Preguntas falladas con la respuesta elegida por el usuario. */
export function getRepaso(preguntas, respuestas) {
  return preguntas
    .map((pregunta, i) => ({ pregunta, respondida: respuestas[i] ?? null }))
    .filter((item) => item.respondida !== item.pregunta.correcta);
}
