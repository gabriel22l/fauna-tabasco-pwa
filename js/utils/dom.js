/* ==========================================================
   dom.js — Helpers para tocar el DOM sin repetir código.
   Exporta: $, $$, create, setText, setHidden, setStyle,
            setValue, getValue, getData, setFocus, on
   ========================================================== */

// === BÚSQUEDA ===

/** Primer elemento que coincide con el selector (o null). */
export function $(selector, raiz = document) {
  return raiz.querySelector(selector);
}

/** Todos los elementos que coinciden, como arreglo. */
export function $$(selector, raiz = document) {
  return Array.from(raiz.querySelectorAll(selector));
}

// === CREACIÓN ===

/** Crea un elemento: create('p', { clase: 'aviso', texto: 'Hola', attrs: { id: 'x' } }, ...hijos) */
export function create(etiqueta, { clase = '', texto = '', attrs = {} } = {}, ...hijos) {
  const el = document.createElement(etiqueta);
  if (clase) el.className = clase;
  if (texto) el.textContent = texto; // textContent: nunca interpreta HTML
  for (const [nombre, valor] of Object.entries(attrs)) el.setAttribute(nombre, valor);
  el.append(...hijos);
  return el;
}

// === LECTURA Y ESCRITURA ===

/** Cambia el texto de un elemento (sin interpretar HTML). */
export function setText(el, texto) {
  el.textContent = texto;
}

/** Muestra u oculta un elemento con el atributo `hidden`. */
export function setHidden(el, oculto) {
  el.hidden = oculto;
}

/** Cambia una propiedad de estilo en línea (por ejemplo 'width'). */
export function setStyle(el, propiedad, valor) {
  el.style[propiedad] = valor;
}

/** Valor de un <input>. */
export function getValue(el) {
  return el.value;
}

/** Cambia el valor de un <input>. */
export function setValue(el, valor) {
  el.value = valor;
}

/** Lee un atributo data-* (getData(el, 'juego') lee data-juego). */
export function getData(el, clave) {
  return el.dataset[clave];
}

/** Pone el foco del teclado en un elemento. */
export function setFocus(el) {
  el.focus();
}

// === EVENTOS ===

/** Engancha un evento a un elemento, a `window` o a `document`. */
export function on(destino, evento, handler) {
  destino.addEventListener(evento, handler);
}