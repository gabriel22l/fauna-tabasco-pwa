/* ==========================================================
   exam-view.js — Vista del examen: pinta las tres pantallas.
   Solo toca el DOM; no calcula ni lee datos.
   ========================================================== */

import * as dom from '../utils/dom.js';
import * as images from '../utils/images.js';

/** Muestra una sola pantalla: inicio, pregunta o resultado. */
export function showSeccion(nombre) {
  dom.setHidden(dom.$('.js-examen-inicio'), nombre !== 'inicio');
  dom.setHidden(dom.$('.js-examen-pregunta'), nombre !== 'pregunta');
  dom.setHidden(dom.$('.js-examen-resultado'), nombre !== 'resultado');
}

/** Pinta la lista de intentos anteriores. */
export function renderHistorial(items) {
  const lista = dom.$('.js-historial');
  if (items.length === 0) {
    lista.replaceChildren(
      dom.create('li', {}, dom.create('span', { texto: 'Aún no has hecho el examen.' }))
    );
    return;
  }

  lista.replaceChildren(
    ...items.map((item) =>
      dom.create(
        'li',
        {},
        dom.create('span', { texto: item.fecha }),
        dom.create('span', {
          clase: item.aprobado ? 'aprobado' : 'reprobado',
          texto: `${item.calificacion} · ${item.estado}`
        })
      )
    )
  );
}

/** Pinta el mensaje de error del historial. */
export function renderHistorialError() {
  dom.$('.js-historial').replaceChildren(
    dom.create('li', {}, dom.create('span', { texto: 'No se pudo cargar tu historial.' }))
  );
}

/** Pinta la pregunta actual y mueve el foco al enunciado. */
export function renderPregunta(vm) {
  dom.setText(dom.$('.js-numero'), String(vm.numero));
  dom.setText(dom.$('.js-total'), String(vm.total));
  dom.setStyle(dom.$('.js-barra'), 'width', `${vm.progreso}%`);

  dom.$('.js-foto-contenedor').replaceChildren(
    ...(vm.foto ? [images.createFoto(vm.foto)] : [])
  );

  const enunciado = dom.$('.js-enunciado');
  dom.setText(enunciado, vm.enunciado);

  dom.$('.js-opciones').replaceChildren(
    ...vm.opciones.map((texto, i) =>
      dom.create('button', {
        clase: 'btn js-opcion',
        texto,
        attrs: {
          type: 'button',
          'aria-pressed': 'false',
          'data-indice': String(i)
        }
      })
    )
  );

  const siguiente = dom.$('.js-siguiente');
  siguiente.disabled = true;
  dom.setText(siguiente, vm.esUltima ? 'Terminar' : 'Siguiente');
  dom.setFocus(enunciado);
}

/** Marca la opción elegida y activa el botón de avanzar. */
export function renderSeleccion(indice) {
  for (const boton of dom.$$('.js-opcion')) {
    boton.setAttribute(
      'aria-pressed',
      String(Number(dom.getData(boton, 'indice')) === indice)
    );
  }
  dom.$('.js-siguiente').disabled = false;
}

/** Pinta la calificación y el repaso. */
export function renderResultado(vm) {
  const veredicto = dom.$('.js-veredicto');
  veredicto.className = `js-veredicto ${vm.aprobado ? 'aprobado' : 'reprobado'}`;
  dom.setText(veredicto, vm.veredicto);
  dom.setText(dom.$('.js-calificacion'), vm.calificacion);
  dom.setText(dom.$('.js-detalle'), vm.detalle);
  dom.setHidden(dom.$('.js-aviso-guardado'), vm.guardado);

  const lista = dom.$('.js-repaso');
  if (vm.repaso.length === 0) {
    lista.replaceChildren(
      dom.create('li', { texto: '¡No fallaste ninguna pregunta!' })
    );
  } else {
    lista.replaceChildren(
      ...vm.repaso.map((item) =>
        dom.create(
          'li',
          {},
          dom.create('strong', { texto: item.enunciado }),
          dom.create('p', { clase: 'repaso__tuya', texto: `Tu respuesta: ${item.respondida}` }),
          dom.create('p', { clase: 'repaso__correcta', texto: `Respuesta correcta: ${item.correcta}` })
        )
      )
    );
  }

  dom.setFocus(veredicto);
}
