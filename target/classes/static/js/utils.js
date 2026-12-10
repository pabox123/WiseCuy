/**
 * WiseCuy - Utilidades compartidas
 * Funciones helper reutilizables entre módulos
 */

export const $ = (selector, context = document) => context.querySelector(selector);
export const $$ = (selector, context = document) => [...context.querySelectorAll(selector)];

export function onReady(fn) {
  if (document.readyState !== 'loading') fn();
  else document.addEventListener('DOMContentLoaded', fn);
}

export function delegate(parent, selector, event, handler) {
  parent.addEventListener(event, e => {
    const target = e.target.closest(selector);
    if (target && parent.contains(target)) handler.call(target, e, target);
  });
}

export function toggleClass(el, className, force) {
  if (!el) return;
  el.classList.toggle(className, force);
}

export function addClass(el, className) {
  if (el) el.classList.add(className);
}

export function removeClass(el, className) {
  if (el) el.classList.remove(className);
}

export function hasClass(el, className) {
  return el ? el.classList.contains(className) : false;
}

export function setAttr(el, attrs) {
  if (!el) return;
  Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
}

export function getData(el, key) {
  return el ? el.dataset[key] : undefined;
}

export function createElement(html) {
  const template = document.createElement('template');
  template.innerHTML = html.trim();
  return template.content.firstElementChild;
}

export function trapFocus(element) {
  const focusable = element.querySelectorAll(
    'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
  );
  const first = focusable[0];
  const last = focusable[focusable.length - 1];

  function handleTab(e) {
    if (e.key !== 'Tab') return;
    if (e.shiftKey) {
      if (document.activeElement === first) {
        e.preventDefault();
        last.focus();
      }
    } else {
      if (document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  }

  element.addEventListener('keydown', handleTab);
  first?.focus();

  return () => element.removeEventListener('keydown', handleTab);
}

export function announce(message, politeness = 'polite') {
  const region = document.getElementById('a11y-announcer') || (() => {
    const el = document.createElement('div');
    el.id = 'a11y-announcer';
    el.setAttribute('role', 'status');
    el.setAttribute('aria-live', politeness);
    el.setAttribute('aria-atomic', 'true');
    el.className = 'visually-hidden';
    document.body.appendChild(el);
    return el;
  })();
  region.textContent = '';
  region.setAttribute('aria-live', politeness);
  requestAnimationFrame(() => region.textContent = message);
}

export function matchesMedia(query) {
  return window.matchMedia(query).matches;
}

export function onMediaChange(query, callback) {
  const mql = window.matchMedia(query);
  const handler = e => callback(e.matches);
  mql.addEventListener?.('change', handler) || mql.addListener?.(handler);
  return () => mql.removeEventListener?.('change', handler) || mql.removeListener?.(handler);
}

export const STORAGE_KEYS = {
  SIDEBAR_OPEN: 'wisecuy.sidebar.open',
  CURRENT_UNIT: 'wisecuy.currentUnit',
  CURRENT_QUESTION: 'wisecuy.currentQuestion',
  CURRENT_FLASHCARD: 'wisecuy.currentFlashcard',
  SELECTED_AVATAR: 'wisecuy.selectedAvatar'
};

export function getStorage(key, defaultValue = null) {
  try {
    const val = localStorage.getItem(key);
    return val ? JSON.parse(val) : defaultValue;
  } catch {
    return defaultValue;
  }
}

export function setStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}