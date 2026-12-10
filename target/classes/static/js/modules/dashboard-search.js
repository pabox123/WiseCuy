/**
 * WiseCuy - Búsqueda en Dashboard (Actividad Reciente)
 * Filtro en tiempo real
 */
import { $, $$, onReady, delegate } from '../utils.js';

const SELECTORS = {
  input: '.dashboard-search-input',
  items: '.activity-item',
  noResults: '.activity-no-results'
};

function init() {
  const container = $('.dashboard-content');
  if (!container) return;

  const input = $(SELECTORS.input);
  if (!input) return;

  // Crear elemento "sin resultados" si no existe
  let noResultsEl = $(SELECTORS.noResults);
  if (!noResultsEl) {
    noResultsEl = document.createElement('div');
    noResultsEl.className = 'activity-no-results';
    noResultsEl.style.cssText = 'text-align:center;padding:var(--space-6);color:var(--color-gris-1);display:none;';
    noResultsEl.textContent = 'No se encontraron temas';
    const list = $('.activity-list');
    list?.parentNode.insertBefore(noResultsEl, list.nextSibling);
  }

  let debounceTimer = null;
  input.addEventListener('input', e => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => filter(e.target.value), 150);
  });
}

function filter(query) {
  const items = $$(SELECTORS.items);
  const noResultsEl = $(SELECTORS.noResults);
  const normalizedQuery = query.toLowerCase().trim();
  let visibleCount = 0;

  items.forEach(item => {
    const text = item.textContent.toLowerCase();
    const matches = normalizedQuery === '' || text.includes(normalizedQuery);
    item.style.display = matches ? '' : 'none';
    if (matches) visibleCount++;
  });

  if (noResultsEl) {
    noResultsEl.style.display = visibleCount === 0 && normalizedQuery !== '' ? 'block' : 'none';
  }
}

onReady(init);