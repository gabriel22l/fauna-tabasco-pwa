/* ==========================================================
   exam-vm.js — ViewModel del examen.
   Guarda el estado del intento en memoria y entrega datos listos para la vista.
   ========================================================== */

import * as data from '../model/data.js';
import * as db from '../model/db.js';
import * as examLogic from '../model/exam-logic.js';

let intento = null;
let idsAnteriores = [];

const formatoFecha = new Intl.DateTimeFormat('es-MX', {
  dateStyle: 'medium',
  timeStyle: 'short'
});

/** Empieza un intento nuevo evitando las preguntas del intento anterior. */
export function startExamen() {
  const preguntas = examLogic.selectPreguntas(
    data.PREGUNTAS,
    examLogic.PREGUNTAS_POR_EXAMEN,
    idsAnteriores
  );
  intento = { preguntas, indice: 0, respuestas: [] };
  idsAnteriores = preguntas.map((pregunta) => pregunta.id);
}

/** Datos de la pregunta actual listos para pintar. */
export function getPregunta() {
  const pregunta = intento.preguntas[intento.indice];
  const total = intento.preguntas.length;
  const especie = pregunta.conFoto
    ? data.ESPECIES.find((item) => item.id === pregunta.especieId)
    : null;

  return {
    numero: intento.indice + 1,
    total,
    progreso: (intento.indice / total) * 100,
    enunciado: pregunta.enunciado,
    opciones: pregunta.opciones,
    foto: especie,
    esUltima: intento.indice === total - 1
  };
}

/** Guarda la opción elegida por su posición en la lista mostrada. */
export function selectOpcion(indiceOpcion) {
  const pregunta = intento.preguntas[intento.indice];
  intento.respuestas[intento.indice] = pregunta.opciones[indiceOpcion];
}

/** Pasa a la siguiente pregunta. Devuelve false si era la última. */
export function avanzar() {
  if (intento.indice >= intento.preguntas.length - 1) return false;
  intento.indice += 1;
  return true;
}

/** Califica, guarda el intento y devuelve los datos del resultado. */
export async function finish() {
  const { preguntas, respuestas } = intento;
  const resultado = examLogic.calificar(preguntas, respuestas);

  const repaso = examLogic.getRepaso(preguntas, respuestas).map((item) => ({
    enunciado: item.pregunta.enunciado,
    respondida: item.respondida ?? 'Sin respuesta',
    correcta: item.pregunta.correcta
  }));

  let guardado = true;
  try {
    await db.saveExamen({
      calificacion: resultado.calificacion,
      aprobado: resultado.aprobado,
      falladas: resultado.falladas
    });
  } catch (error) {
    console.error('No se pudo guardar el intento:', error);
    guardado = false;
  }

  intento = null;
  return {
    calificacion: `${resultado.calificacion} %`,
    detalle: `${resultado.correctas} de ${resultado.total} respuestas correctas. Se aprueba con ${examLogic.MINIMO_APROBAR} %.`,
    aprobado: resultado.aprobado,
    veredicto: resultado.aprobado ? '¡Aprobaste!' : 'Todavía no apruebas',
    repaso,
    guardado
  };
}

/** Últimos 10 intentos ya formateados para mostrar. */
export async function getHistorial() {
  const intentos = await db.getExamenes();
  return intentos.slice(0, 10).map((item) => ({
    fecha: formatoFecha.format(new Date(item.fecha)),
    calificacion: `${item.calificacion} %`,
    aprobado: item.aprobado,
    estado: item.aprobado ? 'Aprobado' : 'No aprobado'
  }));
}
