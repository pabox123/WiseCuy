/**
 * WiseCuy - Convertir CuyPoints a Puntos Colombia
 * Atajos de cantidad, validación, envío
 */
import { $, $$, onReady, delegate, addClass, removeClass, getData, announce, setAttr } from '../utils.js';

const SELECTORS = {
  input: '#cantidad, .convertir-input',
  shortcuts: '.convertir-shortcut',
  form: '.convertir-form',
  submitBtn: '.convertir-submit',
  balance: '.convertir-balance-value'
};

let maxPoints = 350987; // Se actualiza desde el DOM

function init() {
  const container = $('.convertir-screen, .convertir-main');
  if (!container) return;

  // Leer saldo máximo del DOM
  const balanceEl = $(SELECTORS.balance);
  if (balanceEl) {
    maxPoints = parseInt(balanceEl.textContent.replace(/[.,]/g, ''), 10) || maxPoints;
  }

  const input = $(SELECTORS.input);
  if (input) {
    input.max = maxPoints;
    input.addEventListener('input', validateInput);
  }

  bindEvents();
}

function bindEvents() {
  // Atajos de cantidad
  delegate(document, SELECTORS.shortcuts, 'click', handleShortcut);

  // Submit form
  const form = $(SELECTORS.form);
  form?.addEventListener('submit', handleSubmit);
}

function handleShortcut(e, btn) {
  const value = parseInt(getData(btn, 'value') || btn.textContent.replace(/\D/g, ''), 10);
  if (isNaN(value)) return;

  const input = $(SELECTORS.input);
  if (!input) return;

  const newValue = Math.min(value, maxPoints);
  input.value = newValue;
  validateInput({ target: input });
  announce(`${newValue.toLocaleString()} CuyPoints`, 'polite');
}

function validateInput(e) {
  const input = e.target;
  const value = parseInt(input.value, 10);
  const submitBtn = $(SELECTORS.submitBtn);

  if (isNaN(value) || value <= 0) {
    setAttr(input, { 'aria-invalid': 'true' });
    submitBtn?.setAttribute('disabled', 'true');
    return;
  }

  if (value > maxPoints) {
    input.value = maxPoints;
    setAttr(input, { 'aria-invalid': 'true' });
    announce(`Máximo disponible: ${maxPoints.toLocaleString()} CuyPoints`, 'assertive');
    return;
  }

  setAttr(input, { 'aria-invalid': 'false' });
  submitBtn?.removeAttribute('disabled');
}

function handleSubmit(e) {
  e.preventDefault();
  const input = $(SELECTORS.input);
  const value = parseInt(input?.value, 10);

  if (isNaN(value) || value <= 0 || value > maxPoints) {
    announce('Cantidad inválida', 'assertive');
    return;
  }

  // Aquí iría la llamada al backend
  // fetch('/api/tienda/convertir', { method: 'POST', body: JSON.stringify({ cantidad: value }) })
  //   .then(res => res.json())
  //   .then(data => { if (data.success) { window.location.reload(); }});

  announce(`Convirtiendo ${value.toLocaleString()} CuyPoints a Puntos Colombia...`, 'assertive');

  // Simulación para demo
  setTimeout(() => {
    announce('¡Conversión realizada con éxito!', 'assertive');
    // window.location.reload();
  }, 1000);
}

onReady(init);