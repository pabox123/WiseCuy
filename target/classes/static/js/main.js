
 * WiseCuy - Punto de entrada principal
 * Importa e inicializa todos los módulos
 */

import './modules/sidebar.js';
import './modules/modal.js';

import './modules/flashcard.js';
import './modules/cuestionario.js';
import './modules/avatar-selector.js';
import './modules/convertir.js';
import './modules/dashboard-search.js';
import './modules/jugar-units.js';

document.addEventListener('DOMContentLoaded', () => {
  const path = window.location.pathname;
  let pageClass = 'page-';

  if (path === '/' || path === '/home') pageClass += 'home';
  else if (path.startsWith('/estudiar')) pageClass += 'estudiar';
  else if (path.startsWith('/jugar')) pageClass += 'jugar';
  else if (path.startsWith('/tienda')) pageClass += 'tienda';
  else if (path.startsWith('/ranking')) pageClass += 'ranking';
  else pageClass += 'other';

  document.body.classList.add(pageClass);

  if (window.location.search.includes('debug')) {
    console.log('[WiseCuy] Módulos cargados:', pageClass);
  }
});

export { Sidebar } from './modules/sidebar.js';
export { Modal } from './modules/modal.js';
export { Cuestionario } from './modules/cuestionario.js';