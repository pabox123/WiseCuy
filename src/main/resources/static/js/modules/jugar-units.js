/**
 * WiseCuy - Selector de Unidad (Jugar IA/Online)
 * Botones UNIDAD 1-4 → cambian pregunta/contenido
 */
import { $, $$, onReady, delegate, addClass, removeClass, getData, announce, getStorage, setStorage, STORAGE_KEYS } from '../utils.js';

const SELECTORS = {
  unitBtn: '.jugar-unit-btn',
  questionCard: '.jugar-question-card .jugar-question-text',
  rivalName: '.jugar-rival-name',
  rivalAvatar: '.jugar-rival-avatar',
  options: '.jugar-option'
};

// Datos de preguntas por unidad (demo - en producción vendrían del backend)
const UNIT_QUESTIONS = {
  1: {
    title: 'Unidad 1: Los Pueblos Originarios y la Conquista',
    questions: [
      {
        text: '¿Qué cultura prehispánica colombiana es asociada con la leyenda de "El Dorado" debido a sus rituales con oro en la laguna de Guatavita?',
        options: ['Cultura Quimbaya', 'Cultura Muisca', 'Cultura Tairona'],
        correct: 1
      },
      {
        text: '¿Cuál fue el principal sistema económico de los Muiscas?',
        options: ['Trueque', 'Moneda de oro', 'Esclavitud'],
        correct: 0
      }
    ]
  },
  2: {
    title: 'Unidad 2: La Colonia y el Grito de Independencia',
    questions: [
      {
        text: '¿En qué año se dio el Grito de Independencia en Santa Fe?',
        options: ['1809', '1810', '1819'],
        correct: 1
      },
      {
        text: '¿Quién fue el virrey derrocado el 20 de julio de 1810?',
        options: ['Antonio Amar y Borbón', 'Francisco de Paula Santander', 'Simón Bolívar'],
        correct: 0
      }
    ]
  },
  3: {
    title: 'Unidad 3: La Gran Colombia y el Siglo XIX',
    questions: [
      {
        text: '¿Cuál fue la capital de la Gran Colombia durante el período 1819-1831?',
        options: ['Quito', 'Bogotá', 'Caracas'],
        correct: 1
      }
    ]
  },
  4: {
    title: 'Unidad 4: El Siglo XX: Violencia y Frente Nacional',
    questions: [
      {
        text: 'El asesinato de este líder político en 1948 desencadenó el "Bogotazo":',
        options: ['Rafael Uribe Uribe', 'Jorge Eliécer Gaitán', 'Laureano Gómez'],
        correct: 1
      }
    ]
  }
};

let currentUnit = 1;
let currentQuestionIndex = 0;

function init() {
  const container = $('.jugar-layout');
  if (!container) return;

  currentUnit = getStorage(STORAGE_KEYS.CURRENT_UNIT, 1);
  updateUnitButtons();
  loadQuestion(currentUnit, currentQuestionIndex);
  bindEvents();
}

function bindEvents() {
  delegate(document, SELECTORS.unitBtn, 'click', handleUnitClick);

  // Delegación para opciones de respuesta (feedback visual)
  delegate(document, SELECTORS.options, 'click', handleOptionClick);
}

function handleUnitClick(e, btn) {
  const unit = parseInt(btn.textContent.match(/\d+/)?.[0], 10);
  if (isNaN(unit) || unit === currentUnit) return;

  currentUnit = unit;
  currentQuestionIndex = 0;
  setStorage(STORAGE_KEYS.CURRENT_UNIT, currentUnit);

  updateUnitButtons();
  loadQuestion(currentUnit, currentQuestionIndex);
  announce(`Cambiado a ${UNIT_QUESTIONS[unit]?.title}`, 'polite');
}

function handleOptionClick(e, btn) {
  if (btn.disabled) return;

  const optionIndex = parseInt(getData(btn, 'optionIndex') || btn.dataset.option, 10);
  const questionData = UNIT_QUESTIONS[currentUnit]?.questions[currentQuestionIndex];
  if (!questionData) return;

  const isCorrect = optionIndex === questionData.correct;

  // Deshabilitar todas
  $$(SELECTORS.options).forEach(b => {
    b.disabled = true;
    removeClass(b, 'selected');
  });

  // Feedback visual
  addClass(btn, isCorrect ? 'correct' : 'incorrect');
  if (!isCorrect) {
    // Mostrar la correcta
    $$(SELECTORS.options)[questionData.correct]?.classList.add('correct');
  }

  announce(isCorrect ? '¡Correcto!' : 'Incorrecto', 'assertive');
}

function updateUnitButtons() {
  $$(SELECTORS.unitBtn).forEach(btn => {
    const unit = parseInt(btn.textContent.match(/\d+/)?.[0], 10);
    if (unit === currentUnit) {
      addClass(btn, 'active');
      btn.setAttribute('aria-pressed', 'true');
    } else {
      removeClass(btn, 'active');
      btn.setAttribute('aria-pressed', 'false');
    }
  });
}

function loadQuestion(unit, qIndex) {
  const unitData = UNIT_QUESTIONS[unit];
  if (!unitData || !unitData.questions[qIndex]) return;

  const question = unitData.questions[qIndex];

  // Actualizar título unidad
  const titleEl = $('.jugar-unit');
  if (titleEl) titleEl.textContent = unitData.title;

  // Actualizar pregunta
  const questionEl = $(SELECTORS.questionCard);
  if (questionEl) questionEl.textContent = question.text;

  // Actualizar opciones
  const optionBtns = $$(SELECTORS.options);
  question.options.forEach((optText, i) => {
    const btn = optionBtns[i];
    if (btn) {
      btn.disabled = false;
      removeClass(btn, 'correct', 'incorrect', 'selected');
      const textEl = btn.querySelector('span:last-child');
      if (textEl) textEl.textContent = optText;
      btn.dataset.optionIndex = i;
    }
  });

  // Ocultar botones extra
  optionBtns.forEach((btn, i) => {
    if (i >= question.options.length) btn.style.display = 'none';
    else btn.style.display = '';
  });
}

onReady(init);