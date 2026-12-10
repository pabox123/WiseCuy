/**
 * WiseCuy - Punto de entrada principal
 * Importa e inicializa todos los módulos
 */

// Módulos core
import './modules/sidebar.js';
import './modules/modal.js';

// Módulos por feature
import './modules/flashcard.js';
import './modules/cuestionario.js';
import './modules/avatar-selector.js';
import './modules/convertir.js';
import './modules/dashboard-search.js';
import './modules/jugar-units.js';

// Inicialización global
document.addEventListener('DOMContentLoaded', () => {
  // Marcar body con página actual para CSS/JS condicional
  const path = window.location.pathname;
  let pageClass = 'page-';

  if (path === '/' || path === '/home') pageClass += 'home';
  else if (path.startsWith('/estudiar')) pageClass += 'estudiar';
  else if (path.startsWith('/jugar')) pageClass += 'jugar';
  else if (path.startsWith('/tienda')) pageClass += 'tienda';
  else if (path.startsWith('/ranking')) pageClass += 'ranking';
  else pageClass += 'other';

  document.body.classList.add(pageClass);

  // Debug: log módulos cargados
  if (window.location.search.includes('debug')) {
    console.log('[WiseCuy] Módulos cargados:', pageClass);
  }
});

// Exportar APIs públicas para uso en templates inline si necesario
export { Sidebar } from './modules/sidebar.js';
export { Modal } from './modules/modal.js';
export { Cuestionario } from './modules/cuestionario.js';