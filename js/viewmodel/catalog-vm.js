/* ==========================================================
   catalog-vm.js — ViewModel del catálogo.
   Traduce los datos (IndexedDB + data.js) a lo que la vista necesita:
   textos ya listos y el color de cada etiqueta. No toca el DOM.
   Exporta: getTarjetas, openFicha
   ========================================================== */

import * as data from '../model/data.js';
import * as db from '../model/db.js';

// === LÓGICA ===

/** Convierte una especie en los datos de su tarjeta. */
function toTarjeta(especie) {
  const estado = data.ESTADOS[especie.estadoNom];
  return {
    id: especie.id,
    nombreComun: especie.nombreComun,
    nombreCientifico: especie.nombreCientifico,
    imagen: especie.imagen,
    imagenAlt: especie.imagenAlt,
    estadoEtiqueta: estado.etiqueta,
    estadoColor: estado.color
  };
}

/**
 * Tarjetas del catálogo para un filtro: 'todos', 'selva', 'pantano' o 'rio'.
 * Cualquier otro valor se trata como 'todos'.
 */
export async function getTarjetas(habitat) {
  const filtro = Object.hasOwn(data.HABITATS, habitat) ? habitat : 'todos';
  const especies = await db.getEspeciesByHabitat(filtro);
  return especies.map(toTarjeta);
}

/**
 * Datos de la ficha de una especie. Además registra la ficha como vista.
 * Devuelve null si el id no existe.
 */
export async function openFicha(id) {
  const especie = await db.getEspecie(id);
  if (!especie) return null;

  // Si el registro falla, la ficha se muestra igual
  try {
    await db.markVista(id);
  } catch (error) {
    console.error('No se pudo registrar la ficha como vista:', error);
  }

  return {
    ...toTarjeta(especie),
    habitat: data.HABITATS[especie.habitat].etiqueta,
    dieta: especie.dieta,
    datoCurioso: especie.datoCurioso,
    credito: especie.creditoImagen
  };
}