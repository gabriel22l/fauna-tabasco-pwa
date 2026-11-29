/* ==========================================================
   catalog-view.js — Vista del catálogo: pinta tarjetas, filtros y la ficha (modal).
   Solo toca el DOM; no lee datos ni toma decisiones.
   Exporta: renderTarjetas, renderFiltroActivo, renderFicha,
            openFicha, closeFicha, renderError
   ========================================================== */

import * as dom from '../utils/dom.js';

// === TARJETAS ===

/** Foto de la tarjeta. Si el archivo no existe, se cambia por un recuadro verde. */
function crearFoto(src, alt) {
  const img = dom.create('img', { clase: 'foto', attrs: { src, alt, loading: 'lazy' } });
  dom.on(img, 'error', () => {
    const marcador = dom.create('span', { clase: 'foto', attrs: { role: 'img', 'aria-label': alt } });
    img.replaceWith(marcador);
  });
  return img;
}

/** Una tarjeta (botón) del catálogo. El id va en data-id para el listener. */
function crearTarjeta(tarjeta) {
  return dom.create(
    'button',
    { clase: 'tarjeta js-tarjeta', attrs: { type: 'button', 'data-id': tarjeta.id } },
    crearFoto(tarjeta.imagen, tarjeta.imagenAlt),
    dom.create(
      'span',
      { clase: 'tarjeta__cuerpo' },
      dom.create('span', { clase: 'tarjeta__titulo', texto: tarjeta.nombreComun }),
      dom.create('span', { clase: 'tarjeta__cientifico', texto: tarjeta.nombreCientifico }),
      dom.create('span', { clase: `etiqueta etiqueta--${tarjeta.estadoColor}`, texto: tarjeta.estadoEtiqueta })
    )
  );
}

/** Reemplaza el contenido de la cuadrícula por las tarjetas dadas. */
export function renderTarjetas(tarjetas) {
  const cuadricula = dom.$('.js-catalogo');
  if (tarjetas.length === 0) {
    cuadricula.replaceChildren(dom.create('p', { clase: 'aviso', texto: 'No hay especies en este hábitat.' }));
    return;
  }
  cuadricula.replaceChildren(...tarjetas.map(crearTarjeta));
}

/** Muestra un mensaje de error en lugar de las tarjetas. */
export function renderError(mensaje) {
  dom.$('.js-catalogo').replaceChildren(dom.create('p', { clase: 'aviso', texto: mensaje }));
}

// === FILTROS ===

/** Marca como activo (aria-pressed) solo el botón del hábitat elegido. */
export function renderFiltroActivo(habitat) {
  for (const boton of dom.$$('.js-filtro')) {
    boton.setAttribute('aria-pressed', String(dom.getData(boton, 'habitat') === habitat));
  }
}

// === FICHA (MODAL) ===

/** Llena la ficha con los datos de una especie (aún no la abre). */
export function renderFicha(ficha) {
  const foto = dom.$('.js-ficha-foto');
  // Se usa la propiedad onerror (no un listener) para no acumular uno por cada apertura
  foto.hidden = false;
  foto.onerror = () => { foto.hidden = true; };
  foto.alt = ficha.imagenAlt;
  foto.src = ficha.imagen;

  dom.setText(dom.$('.js-ficha-nombre'), ficha.nombreComun);
  dom.setText(dom.$('.js-ficha-cientifico'), ficha.nombreCientifico);
  dom.setText(dom.$('.js-ficha-estado'), ficha.estadoEtiqueta);
  dom.$('.js-ficha-estado').className = `etiqueta js-ficha-estado etiqueta--${ficha.estadoColor}`;
  dom.setText(dom.$('.js-ficha-habitat'), ficha.habitat);
  dom.setText(dom.$('.js-ficha-dieta'), ficha.dieta);
  dom.setText(dom.$('.js-ficha-curioso'), ficha.datoCurioso);
  dom.setText(dom.$('.js-ficha-credito'), `Foto: ${ficha.credito}`);
}

/** Abre la ficha como modal (si ya estaba abierta no hace nada). */
export function openFicha() {
  const modal = dom.$('.js-modal');
  if (modal.open) return;
  modal.showModal();
  modal.scrollTop = 0;
}

/** Cierra la ficha. */
export function closeFicha() {
  const modal = dom.$('.js-modal');
  if (modal.open) modal.close();
}