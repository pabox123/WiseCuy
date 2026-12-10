/**
 * WiseCuy - Modales accesibles
 * Reemplaza CSS :target por JS para mejor UX y accesibilidad
 */
import { $, $$, onReady, addClass, removeClass, hasClass, trapFocus, announce, setAttr } from '../utils.js';

const SELECTORS = {
  trigger: '[data-modal-trigger]',
  modal: '[data-modal]',
  close: '[data-modal-close]',
  overlay: '.modal-overlay'
};

const openModals = new Set();
let lastFocused = null;

function openModal(modalId) {
  const modal = $(`[data-modal="${modalId}"]`);
  if (!modal || openModals.has(modalId)) return;

  lastFocused = document.activeElement;
  openModals.add(modalId);

  addClass(modal, 'open');
  document.body.style.overflow = 'hidden';
  setAttr(modal, { 'aria-hidden': 'false', 'aria-modal': 'true' });

  const cleanup = trapFocus(modal);
  modal._cleanupFocus = cleanup;

  announce(`Modal abierto: ${modalId}`, 'assertive');

  // Focus primer elemento enfocable
  const firstFocusable = modal.querySelector(
    'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
  );
  firstFocusable?.focus();

  document.dispatchEvent(new CustomEvent('modal:open', { detail: { modalId } }));
}

function closeModal(modalId) {
  const modal = $(`[data-modal="${modalId}"]`);
  if (!modal || !openModals.has(modalId)) return;

  openModals.delete(modalId);
  removeClass(modal, 'open');
  setAttr(modal, { 'aria-hidden': 'true' });

  if (modal._cleanupFocus) {
    modal._cleanupFocus();
    modal._cleanupFocus = null;
  }

  if (openModals.size === 0) {
    document.body.style.overflow = '';
  }

  announce(`Modal cerrado: ${modalId}`, 'polite');
  lastFocused?.focus();

  document.dispatchEvent(new CustomEvent('modal:close', { detail: { modalId } }));
}

function closeTopModal() {
  const last = [...openModals].pop();
  if (last) closeModal(last);
}

function handleTriggerClick(e) {
  const trigger = e.currentTarget;
  const modalId = trigger.dataset.modalTrigger;
  if (modalId) {
    e.preventDefault();
    openModal(modalId);
  }
}

function handleCloseClick(e) {
  const closeBtn = e.currentTarget;
  const modal = closeBtn.closest('[data-modal]');
  if (modal) closeModal(modal.dataset.modal);
}

function handleOverlayClick(e) {
  if (e.target === e.currentTarget) {
    const modal = e.currentTarget.closest('[data-modal]');
    if (modal) closeModal(modal.dataset.modal);
  }
}

function handleKeydown(e) {
  if (e.key === 'Escape') closeTopModal();
}

function init() {
  // Triggers
  $$(SELECTORS.trigger).forEach(btn => {
    btn.addEventListener('click', handleTriggerClick);
  });

  // Close buttons
  $$(SELECTORS.close).forEach(btn => {
    btn.addEventListener('click', handleCloseClick);
  });

  // Overlays
  $$(SELECTORS.overlay).forEach(overlay => {
    overlay.addEventListener('click', handleOverlayClick);
  });

  // ESC global
  document.addEventListener('keydown', handleKeydown);

  // Migración desde :target (hash en URL)
  if (window.location.hash) {
    const hash = window.location.hash.slice(1);
    const modal = $(`[data-modal="${hash}"]`);
    if (modal) {
      history.replaceState(null, '', ' ');
      openModal(hash);
    }
  }
}

// API pública
export const Modal = { open: openModal, close: closeModal, closeAll: () => [...openModals].forEach(closeModal) };

onReady(init);