/* ==========================================================
   shuffle.js — Barajar y elegir elementos al azar.
   Exporta: shuffle, pick
   ========================================================== */

/** Devuelve una copia barajada de la lista. No modifica la original. */
export function shuffle(lista) {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

/** Devuelve `n` elementos distintos elegidos al azar. */
export function pick(lista, n) {
  return shuffle(lista).slice(0, n);
}