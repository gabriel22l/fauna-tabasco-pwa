/* ==========================================================
   pwa.js — Registro del service worker y botón "Instalar app".
   Exporta: registerSW, initInstallButton
   ========================================================== */

import * as dom from './dom.js';

// === CONFIGURACIÓN ===

// Permite probar el service worker en localhost sin modificar la aplicación.
// Cambia a false si prefieres desarrollar sin caché de la PWA.
const FORZAR_SW = true;
const ES_LOCAL = ['localhost', '127.0.0.1'].includes(location.hostname);

// === SERVICE WORKER ===

/** Registra ./sw.js (ruta relativa) cuando la página terminó de cargar. */
export function registerSW() {
  if ((ES_LOCAL && !FORZAR_SW) || !('serviceWorker' in navigator)) return;

  const registrar = () => {
    navigator.serviceWorker
      .register('./sw.js')
      .catch((error) => console.error('No se pudo registrar el service worker:', error));
  };

  if (document.readyState === 'complete') registrar();
  else dom.on(window, 'load', registrar);
}

// === INSTALACIÓN ===

/** true si la app ya corre instalada (ventana propia en PC/Android, o pantalla de inicio en iOS). */
function isStandalone() {
  return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
}

/** true en iPhone, iPad e iPod (los iPad nuevos se identifican como Mac con pantalla táctil). */
function isIOS() {
  return /iphone|ipad|ipod/i.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

/**
 * Controla el botón "Instalar app" (solo en el inicio).
 * El botón nace oculto: se muestra cuando el navegador avisa que la app es instalable
 * y se oculta al instalar o si la app ya está instalada.
 * En iOS no existe ese aviso, así que se muestra un texto fijo con las instrucciones.
 */
export function initInstallButton({ boton, avisoIos }) {
  if (isStandalone()) return; // ya instalada: no mostrar nada

  if (isIOS()) {
    dom.setHidden(avisoIos, false);
    return;
  }

  let eventoInstalar = null;

  // El navegador avisa que se puede instalar: guardamos el evento y mostramos el botón
  dom.on(window, 'beforeinstallprompt', (evento) => {
    evento.preventDefault(); // evita el mini aviso automático
    eventoInstalar = evento;
    dom.setHidden(boton, false);
  });

  dom.on(boton, 'click', async () => {
    if (!eventoInstalar) return;
    dom.setHidden(boton, true); // se oculta al primer clic: no hay doble instalación
    eventoInstalar.prompt();
    await eventoInstalar.userChoice;
    eventoInstalar = null; // el evento solo se puede usar una vez
  });

  // Se instaló (desde el botón o desde el menú del navegador)
  dom.on(window, 'appinstalled', () => {
    dom.setHidden(boton, true);
    eventoInstalar = null;
  });
}