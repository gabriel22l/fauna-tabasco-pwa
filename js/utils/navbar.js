/* ==========================================================
   navbar.js — Inyecta la barra de navegación y marca el enlace activo.
   Exporta: init()
   ========================================================== */

// === DATOS ===
// Iconos en SVG en línea (trazo simple, heredan el color del texto)
const ICONOS = {
  inicio: '<path d="M3 11.5 12 4l9 7.5"/><path d="M5 10v10h5v-6h4v6h5V10"/>',
  aprende: '<path d="M4 5.5C6.5 4.5 9.5 4.5 12 6c2.5-1.5 5.5-1.5 8-.5V19c-2.5-1-5.5-1-8 .5-2.5-1.5-5.5-1.5-8-.5z"/><path d="M12 6v13.5"/>',
  juega: '<rect x="3" y="8" width="18" height="10" rx="5"/><path d="M8 11v4M6 13h4"/><circle cx="15.5" cy="12" r=".6"/><circle cx="17.5" cy="14" r=".6"/>',
  examen: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4h6v3H9z"/><path d="m9 14 2 2 4-4"/>'
};

const ENLACES = [
  { id: 'inicio',  texto: 'Inicio',  href: 'index.html' },
  { id: 'aprende', texto: 'Aprende', href: 'aprende.html' },
  { id: 'juega',   texto: 'Juega',   href: 'juega.html' },
  { id: 'examen',  texto: 'Examen',  href: 'examen.html' }
];

// === LÓGICA ===
/** Devuelve el id de la sección según el archivo actual. */
function seccionActual() {
  const archivo = location.pathname.split('/').pop() || 'index.html';
  if (archivo.startsWith('juego-') || archivo === 'juega.html') return 'juega';
  if (archivo === 'aprende.html') return 'aprende';
  if (archivo === 'examen.html') return 'examen';
  return 'inicio';
}

// === RENDER ===
/** Construye la barra y la agrega al inicio del <body>. */
export function init() {
  const activa = seccionActual();
  const nav = document.createElement('nav');
  nav.className = 'navbar';
  nav.setAttribute('aria-label', 'Principal');

  for (const enlace of ENLACES) {
    const a = document.createElement('a');
    a.className = 'navbar__enlace';
    a.href = enlace.href; // ruta relativa
    if (enlace.id === activa) a.setAttribute('aria-current', 'page');
    a.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      ICONOS[enlace.id] + '</svg>';
    const texto = document.createElement('span');
    texto.textContent = enlace.texto;
    a.append(texto);
    nav.append(a);
  }

  document.body.prepend(nav);
}
