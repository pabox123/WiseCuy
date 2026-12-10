/**
 * WiseCuy - Flashcard flip
 * Click en tarjeta → voltea, teclado accesible, persistencia
 */
import { $, $$, onReady, toggleClass, hasClass, announce, getStorage, setStorage, STORAGE_KEYS } from '../utils.js';

const SELECTORS = {
  container: '.flashcard',
  flipTrigger: '.flashcard, [data-flashcard-flip]',
  prevBtn: '[data-flashcard-prev]',
  nextBtn: '[data-flashcard-next]',
  flipBtn: '[data-flashcard-flip-btn]'
};

let currentIndex = 0;
const cards = [];

function initCards() {
  const containers = $$(SELECTORS.container);
  containers.forEach((card, i) => {
    cards[i] = card;
    // Hacer enfocable para teclado
    if (!card.hasAttribute('tabindex')) card.setAttribute('tabindex', '0');
    card.setAttribute('role', 'region');
    card.setAttribute('aria-label', `Ficha ${i + 1} de ${containers.length}`);
  });

  // Restaurar índice guardado
  currentIndex = getStorage(STORAGE_KEYS.CURRENT_FLASHCARD, 0);
  if (currentIndex >= cards.length) currentIndex = 0;
  showCard(currentIndex);
}

function showCard(index) {
  cards.forEach((card, i) => {
    if (i === index) {
      card.style.display = '';
      card.setAttribute('aria-hidden', 'false');
    } else {
      card.style.display = 'none';
      card.setAttribute('aria-hidden', 'true');
    }
  });
  updateNavigation();
}

function updateNavigation() {
  const prevBtn = $(SELECTORS.prevBtn);
  const nextBtn = $(SELECTORS.nextBtn);
  const flipBtn = $(SELECTORS.flipBtn);

  if (prevBtn) {
    prevBtn.disabled = currentIndex === 0;
    prevBtn.setAttribute('aria-disabled', currentIndex === 0);
  }
  if (nextBtn) {
    nextBtn.disabled = currentIndex === cards.length - 1;
    nextBtn.setAttribute('aria-disabled', currentIndex === cards.length - 1);
  }
  if (flipBtn && cards[currentIndex]) {
    const isFlipped = hasClass(cards[currentIndex], 'flipped');
    flipBtn.textContent = isFlipped ? 'Voltear' : 'Voltear';
  }
}

function flipCurrent() {
  const card = cards[currentIndex];
  if (!card) return;

  toggleClass(card, 'flipped');
  const isFlipped = hasClass(card, 'flipped');
  announce(isFlipped ? 'Respuesta mostrada' : 'Pregunta mostrada');
  updateNavigation();
}

function goTo(index) {
  if (index < 0 || index >= cards.length) return;
  currentIndex = index;
  setStorage(STORAGE_KEYS.CURRENT_FLASHCARD, currentIndex);
  showCard(currentIndex);
  // Resetear flip al cambiar de ficha
  cards.forEach(card => removeClass(card, 'flipped'));
}

function handleCardClick(e) {
  const card = e.target.closest(SELECTORS.container);
  if (card && !e.target.closest('button, a')) {
    flipCurrent();
  }
}

function handleKeydown(e) {
  const card = cards[currentIndex];
  if (!card) return;

  if (e.key === 'Enter' || e.key === ' ') {
    if (e.target === card || card.contains(e.target)) {
      e.preventDefault();
      flipCurrent();
    }
  }
  if (e.key === 'ArrowRight' && currentIndex < cards.length - 1) goTo(currentIndex + 1);
  if (e.key === 'ArrowLeft' && currentIndex > 0) goTo(currentIndex - 1);
}

function handleNavClick(e) {
  const btn = e.target.closest('button');
  if (!btn) return;

  if (btn.matches(SELECTORS.prevBtn)) goTo(currentIndex - 1);
  if (btn.matches(SELECTORS.nextBtn)) goTo(currentIndex + 1);
  if (btn.matches(SELECTORS.flipBtn)) flipCurrent();
}

function init() {
  if (!$('body').matches('.fichas-layout, .fichas-content')) return; // Solo en páginas de fichas
  initCards();

  // Click en tarjeta para voltear
  document.addEventListener('click', handleCardClick);
  document.addEventListener('keydown', handleKeydown);

  // Botones navegación
  $$(SELECTORS.prevBtn + ',' + SELECTORS.nextBtn + ',' + SELECTORS.flipBtn).forEach(btn => {
    btn.addEventListener('click', handleNavClick);
  });
}

onReady(init);