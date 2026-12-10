/**
 * WiseCuy - Sidebar móvil
 * Toggle open/close con overlay, trap focus, persistencia
 */
import { $, $$, onReady, toggleClass, addClass, removeClass, hasClass, trapFocus, getStorage, setStorage, onMediaChange, STORAGE_KEYS } from '../utils.js';

const SELECTORS = {
  sidebar: '.sidebar',
  toggleBtn: '[data-sidebar-toggle]',
  overlay: '.sidebar-overlay',
  closeBtn: '[data-sidebar-close]',
  links: '.sidebar-link, .jugar-unit-btn'
};

let cleanupFocusTrap = null;
let isOpen = false;

function createOverlay() {
  if ($('.sidebar-overlay')) return $('.sidebar-overlay');
  const overlay = document.createElement('div');
  overlay.className = 'sidebar-overlay';
  overlay.setAttribute('aria-hidden', 'true');
  document.body.appendChild(overlay);
  return overlay;
}

function openSidebar() {
  const sidebar = $(SELECTORS.sidebar);
  const overlay = createOverlay();
  if (!sidebar) return;

  isOpen = true;
  addClass(sidebar, 'open');
  addClass(overlay, 'open');
  document.body.style.overflow = 'hidden';
  setStorage(STORAGE_KEYS.SIDEBAR_OPEN, true);

  cleanupFocusTrap = trapFocus(sidebar);
  announceAria(sidebar, 'opened');
}

function closeSidebar() {
  const sidebar = $(SELECTORS.sidebar);
  const overlay = $(SELECTORS.overlay);
  if (!sidebar) return;

  isOpen = false;
  removeClass(sidebar, 'open');
  removeClass(overlay, 'open');
  document.body.style.overflow = '';
  setStorage(STORAGE_KEYS.SIDEBAR_OPEN, false);

  if (cleanupFocusTrap) {
    cleanupFocusTrap();
    cleanupFocusTrap = null;
  }
  announceAria(sidebar, 'closed');
}

function toggleSidebar() {
  isOpen ? closeSidebar() : openSidebar();
}

function announceAria(sidebar, state) {
  const announceEvent = new CustomEvent('sidebar:change', { detail: { state } });
  sidebar.dispatchEvent(announceEvent);
}

function handleOverlayClick(e) {
  if (e.target === e.currentTarget) closeSidebar();
}

function handleEscape(e) {
  if (e.key === 'Escape' && isOpen) closeSidebar();
}

function handleResize() {
  const isMobile = matchesMedia('(max-width: 768px)');
  if (!isMobile && isOpen) closeSidebar();
}

function init() {
  const sidebar = $(SELECTORS.sidebar);
  if (!sidebar) return;

  // Botones toggle (navbar hamburger, etc.)
  $$(SELECTORS.toggleBtn).forEach(btn => {
    btn.addEventListener('click', toggleSidebar);
  });

  // Botón cerrar dentro del sidebar
  const closeBtn = $(SELECTORS.closeBtn, sidebar);
  closeBtn?.addEventListener('click', closeSidebar);

  // Overlay click
  const overlay = createOverlay();
  overlay.addEventListener('click', handleOverlayClick);

  // ESC key
  document.addEventListener('keydown', handleEscape);

  // Responsive: cerrar al pasar a desktop
  onMediaChange('(max-width: 768px)', handleResize);

  // Cerrar al navegar (click en links del sidebar)
  $$(SELECTORS.links, sidebar).forEach(link => {
    link.addEventListener('click', () => {
      if (matchesMedia('(max-width: 768px)')) closeSidebar();
    });
  });

  // Restaurar estado guardado (solo mobile)
  if (matchesMedia('(max-width: 768px)') && getStorage(STORAGE_KEYS.SIDEBAR_OPEN)) {
    openSidebar();
  }
}

// Exportar para uso externo si necesita
export const Sidebar = { open: openSidebar, close: closeSidebar, toggle: toggleSidebar, isOpen: () => isOpen };

onReady(init);