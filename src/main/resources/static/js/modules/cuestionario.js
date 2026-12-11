
 * WiseCuy - Navegación Cuestionario
 * Grilla de preguntas, anterior/siguiente, selección de opción
 */
import { $, $$, onReady, delegate, addClass, removeClass, hasClass, getData, announce, getStorage, setStorage, STORAGE_KEYS } from '../utils.js';

const SELECTORS = {
  optionBtn: '.cuestionario-option, .practice-option',
  gridBtn: '.question-grid-btn',
  nextBtn: '.cuestionario-actions .btn-primary, .practice-btn',
  prevBtn: '.cuestionario-actions .btn-secondary',
  retryBtn: '.cuestionario-actions .btn-error',
  questionCounter: '.cuestionario-grid-label strong, .dashboard-grid-label',
  progressEl: '[data-question-progress]'
};

let currentQuestion = 1;
let totalQuestions = 8;
let answeredQuestions = new Set();
let currentUnit = 1;

function init() {
  const container = $('.cuestionario-layout, .dashboard-content');
  if (!container) return;

  const gridBtns = $$(SELECTORS.gridBtn);
  totalQuestions = gridBtns.length || 8;

  currentQuestion = getStorage(STORAGE_KEYS.CURRENT_QUESTION, 1);
  answeredQuestions = new Set(getStorage('wisecuy.answeredQuestions', []));
  currentUnit = getStorage(STORAGE_KEYS.CURRENT_UNIT, 1);

  updateUI();
  bindEvents();
}

function bindEvents() {
  delegate(document, SELECTORS.optionBtn, 'click', handleOptionSelect);

  delegate(document, SELECTORS.gridBtn, 'click', handleGridClick);

  $(SELECTORS.nextBtn)?.addEventListener('click', goNext);
  $(SELECTORS.prevBtn)?.addEventListener('click', goPrev);
  $(SELECTORS.retryBtn)?.addEventListener('click', retryCurrent);
}

function handleOptionSelect(e, btn) {
  if (btn.disabled) return;

  const option = getData(btn, 'option');
  const questionNum = currentQuestion;
  const isCorrect = btn.classList.contains('correct') || btn.dataset.correct === 'true';

  answeredQuestions.add(questionNum);
  saveState();

  $$(SELECTORS.optionBtn).forEach(b => {
    b.disabled = true;
    removeClass(b, 'selected');
  });
  addClass(btn, isCorrect ? 'correct' : 'incorrect');
  if (!isCorrect) {
    $$(SELECTORS.optionBtn).forEach(b => {
      if (b.dataset.correct === 'true' || b.classList.contains('correct')) {
        addClass(b, 'correct');
      }
    });
  }

  announce(isCorrect ? '¡Respuesta correcta!' : 'Respuesta incorrecta', 'assertive');
  updateGridButtons();
}

function handleGridClick(e, btn) {
  if (btn.disabled || btn.classList.contains('current')) return;
  const num = parseInt(btn.textContent, 10);
  if (!isNaN(num)) goToQuestion(num);
}

function goToQuestion(num) {
  if (num < 1 || num > totalQuestions) return;
  currentQuestion = num;
  saveState();
  updateUI();
  window.location.href = `/estudiar/cuestionario?pregunta=${num}&unidad=${currentUnit}`;
}

function goNext() {
  if (currentQuestion < totalQuestions) goToQuestion(currentQuestion + 1);
}

function goPrev() {
  if (currentQuestion > 1) goToQuestion(currentQuestion - 1);
}

function retryCurrent() {
  window.location.reload();
}

function updateUI() {
  const counter = $(SELECTORS.questionCounter);
  if (counter) {
    counter.textContent = `Pregunta ${currentQuestion} de ${totalQuestions}`;
  }

  updateGridButtons();

  const progress = $(SELECTORS.progressEl);
  if (progress) {
    progress.textContent = `${answeredQuestions.size}/${totalQuestions}`;
  }
}

function updateGridButtons() {
  $$(SELECTORS.gridBtn).forEach((btn, i) => {
    const num = i + 1;
    removeClass(btn, 'current', 'answered', 'wrong');
    btn.disabled = false;

    if (num === currentQuestion) {
      addClass(btn, 'current');
      btn.setAttribute('aria-current', 'step');
    } else {
      btn.removeAttribute('aria-current');
    }

    if (answeredQuestions.has(num)) {
      const wasCorrect = btn.dataset.correct === 'true' || !btn.classList.contains('wrong');
      addClass(btn, wasCorrect ? 'answered' : 'wrong');
    }
  });
}

function saveState() {
  setStorage(STORAGE_KEYS.CURRENT_QUESTION, currentQuestion);
  setStorage('wisecuy.answeredQuestions', [...answeredQuestions]);
  setStorage(STORAGE_KEYS.CURRENT_UNIT, currentUnit);
}

export const Cuestionario = {
  goTo: goToQuestion,
  next: goNext,
  prev: goPrev,
  getCurrent: () => currentQuestion,
  getAnswered: () => [...answeredQuestions]
};

onReady(init);