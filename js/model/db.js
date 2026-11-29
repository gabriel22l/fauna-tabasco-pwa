/* ==========================================================
   db.js — Único módulo de la app que toca indexedDB.
   Base: fauna-tabasco-db (versión 1) con 5 almacenes:
   especies, progreso, puntajes, examenes, usuario.
   Exporta: init, getEspecies, getEspecie, getEspeciesByHabitat,
            markVista, getVistas, savePuntaje, getPuntaje, getPuntajes,
            saveExamen, getExamenes, getUsuario, setUsuario
   ========================================================== */

import * as data from './data.js';

// === CONFIGURACIÓN ===
const DB_NAME = 'fauna-tabasco-db';
const DB_VERSION = 1;

let dbPromise = null;   // conexión abierta (se reutiliza)
let initPromise = null; // para que init() solo trabaje una vez por página

// === UTILIDADES INTERNAS ===

/** Convierte una petición de IndexedDB (basada en eventos) en una promesa. */
function wrap(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

/** Abre la base (y la crea la primera vez). Reutiliza la conexión. */
function open() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    // Solo se ejecuta al crear la base o al subir DB_VERSION
    request.onupgradeneeded = () => {
      const db = request.result;
      const especies = db.createObjectStore('especies', { keyPath: 'id' });
      especies.createIndex('habitat', 'habitat');
      db.createObjectStore('progreso', { keyPath: 'especieId' });
      db.createObjectStore('puntajes', { keyPath: 'juego' });
      db.createObjectStore('examenes', { keyPath: 'id', autoIncrement: true });
      db.createObjectStore('usuario', { keyPath: 'clave' });
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  // Si falla, se permite reintentar en la siguiente llamada
  dbPromise.catch(() => { dbPromise = null; });
  return dbPromise;
}

/**
 * Ejecuta `work(tx)` dentro de una transacción y devuelve su resultado
 * cuando la transacción termina de guardarse.
 */
async function run(stores, mode, work) {
  const db = await open();
  const tx = db.transaction(stores, mode);
  const done = new Promise((resolve, reject) => {
    tx.oncomplete = resolve;
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });

  let result;
  try {
    result = await work(tx);
  } catch (error) {
    try { tx.abort(); } catch (e) { /* ya estaba cerrada */ }
    done.catch(() => {}); // evita un aviso de promesa sin atender
    throw error;
  }
  await done;
  return result;
}

/** Ordena una lista de especies en el mismo orden que data.ESPECIES. */
function ordenar(lista) {
  const orden = data.ESPECIES.map((e) => e.id);
  return lista.sort((a, b) => orden.indexOf(a.id) - orden.indexOf(b.id));
}

// === INICIALIZACIÓN ===

/**
 * Abre la base y llena `especies` desde data.js la primera vez
 * o cuando DATA_VERSION es mayor que la guardada. Llamar al inicio de cada página.
 */
export function init() {
  if (initPromise) return initPromise;
  initPromise = run(['especies', 'usuario'], 'readwrite', async (tx) => {
    const usuario = tx.objectStore('usuario');
    const guardada = await wrap(usuario.get('dataVersion'));
    if (guardada && guardada.valor >= data.DATA_VERSION) return;

    const especies = tx.objectStore('especies');
    await wrap(especies.clear());
    for (const especie of data.ESPECIES) especies.put(especie);
    usuario.put({ clave: 'dataVersion', valor: data.DATA_VERSION });
  });
  initPromise.catch(() => { initPromise = null; });
  return initPromise;
}

// === ESPECIES ===

/** Todas las especies, en el orden de data.ESPECIES. */
export async function getEspecies() {
  const lista = await run('especies', 'readonly', (tx) => wrap(tx.objectStore('especies').getAll()));
  return ordenar(lista);
}

/** Una especie por id, o undefined si no existe. */
export function getEspecie(id) {
  return run('especies', 'readonly', (tx) => wrap(tx.objectStore('especies').get(id)));
}

/** Especies de un hábitat ('selva', 'pantano', 'rio'); con 'todos' devuelve todas. */
export async function getEspeciesByHabitat(habitat) {
  if (habitat === 'todos') return getEspecies();
  const lista = await run('especies', 'readonly', (tx) =>
    wrap(tx.objectStore('especies').index('habitat').getAll(habitat))
  );
  return ordenar(lista);
}

// === PROGRESO (fichas vistas) ===

/** Registra una ficha como vista. Si ya estaba registrada no la cambia. */
export function markVista(especieId) {
  return run('progreso', 'readwrite', async (tx) => {
    const store = tx.objectStore('progreso');
    if (await wrap(store.get(especieId))) return;
    store.put({ especieId, fechaVista: new Date().toISOString() });
  });
}

/** Lista de ids de las fichas ya vistas. */
export function getVistas() {
  return run('progreso', 'readonly', (tx) => wrap(tx.objectStore('progreso').getAllKeys()));
}

// === PUNTAJES ===

/**
 * Registra una partida terminada de `juego` ('guardianes', 'quien-soy',
 * 'memorama-1' o 'memorama-2'): suma 1 a partidas, actualiza la fecha y el mejor puntaje.
 * Devuelve { mejor, partidas, esRecord }.
 */
export function savePuntaje(juego, puntaje) {
  return run('puntajes', 'readwrite', async (tx) => {
    const store = tx.objectStore('puntajes');
    const previo = (await wrap(store.get(juego))) || { juego, mejor: 0, partidas: 0, ultimaFecha: null };

    const esRecord = puntaje > previo.mejor;
    const nuevo = {
      juego,
      mejor: esRecord ? puntaje : previo.mejor,
      partidas: previo.partidas + 1,
      ultimaFecha: new Date().toISOString()
    };
    store.put(nuevo);
    return { mejor: nuevo.mejor, partidas: nuevo.partidas, esRecord };
  });
}

/** Registro de puntaje de un juego, o null si nunca se ha jugado. */
export async function getPuntaje(juego) {
  const registro = await run('puntajes', 'readonly', (tx) => wrap(tx.objectStore('puntajes').get(juego)));
  return registro || null;
}

/** Todos los puntajes como objeto: { guardianes: {...}, 'quien-soy': {...}, ... } */
export async function getPuntajes() {
  const lista = await run('puntajes', 'readonly', (tx) => wrap(tx.objectStore('puntajes').getAll()));
  const porJuego = {};
  for (const registro of lista) porJuego[registro.juego] = registro;
  return porJuego;
}

// === EXÁMENES ===

/**
 * Guarda un intento: { calificacion, aprobado, falladas: [preguntaId] }.
 * La fecha se agrega aquí. Devuelve el id del intento.
 */
export function saveExamen({ calificacion, aprobado, falladas }) {
  const intento = { fecha: new Date().toISOString(), calificacion, aprobado, falladas };
  return run('examenes', 'readwrite', (tx) => wrap(tx.objectStore('examenes').add(intento)));
}

/** Historial de intentos, del más reciente al más antiguo. */
export async function getExamenes() {
  const lista = await run('examenes', 'readonly', (tx) => wrap(tx.objectStore('examenes').getAll()));
  return lista.reverse(); // el id autoincremental sube con cada intento
}

// === USUARIO (nombre, sonido, dataVersion) ===

/** Lee un valor de `usuario` (por ejemplo 'nombre' o 'sonido'); si no existe, devuelve porDefecto. */
export async function getUsuario(clave, porDefecto = null) {
  const registro = await run('usuario', 'readonly', (tx) => wrap(tx.objectStore('usuario').get(clave)));
  return registro ? registro.valor : porDefecto;
}

/** Guarda un valor en `usuario`. */
export function setUsuario(clave, valor) {
  return run('usuario', 'readwrite', (tx) => wrap(tx.objectStore('usuario').put({ clave, valor })));
}