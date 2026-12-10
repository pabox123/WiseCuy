/**
 * WiseCuy - Selector de Avatares (Tienda)
 * Click en lista → actualiza panel detalle, compra
 */
import { $, $$, onReady, delegate, addClass, removeClass, hasClass, getData, announce, getStorage, setStorage } from '../utils.js';

const SELECTORS = {
  listItem: '.avatar-list-item',
  detailName: '.avatar-detail-name',
  detailPrice: '.avatar-detail-price',
  buyBtn: '.avatar-buy-btn',
  thumb: '.avatar-thumb'
};

// Datos de avatares (en producción vendrían del backend)
const AVATAR_DATA = {
  'cuy-salsero': { name: 'Cuy Salsero', price: 500, img: '/img/avatar-cuy-salsero.svg', owned: true },
  'rey-cuy': { name: 'Rey Cuy', price: 500, img: '/img/avatar-rey-cuy.svg', owned: false },
  'cuyquette': { name: 'Cuyquette', price: 500, img: '/img/avatar-cuyquette.svg', owned: false },
  'cuy-icesista': { name: 'Cuy Icesista', price: 800, img: '/img/avatar-cuy-icesista.svg', owned: false },
  'cuy-chamuyero': { name: 'Cuy Chamuyero', price: 50000, img: '/img/avatar-cuy-chamuyero.svg', owned: false, locked: true },
  'shacuyra': { name: 'Shacuyra', price: 10000, img: '/img/avatar-shacuyra.svg', owned: false, locked: true },
  'gabriel-cuycia-marquez': { name: 'Gabriel Cuycia Márquez', price: 2550, img: '/img/avatar-gabriel-cuycia.svg', owned: false, locked: true },
  'simon-cuylivar': { name: 'Simón Cuylívar', price: 5000, img: '/img/avatar-simon-cuyliivar.svg', owned: false, locked: true }
};

let selectedAvatarId = null;

function init() {
  const container = $('.avatar-screen, .avatar-main');
  if (!container) return;

  selectedAvatarId = getStorage('wisecuy.selectedAvatar', 'cuy-salsero');
  updateDetail(selectedAvatarId);
  highlightSelected(selectedAvatarId);
  bindEvents();
}

function bindEvents() {
  // Click en item de lista
  delegate(document, SELECTORS.listItem, 'click', handleListClick);

  // Botón comprar
  const buyBtn = $(SELECTORS.buyBtn);
  buyBtn?.addEventListener('click', handleBuy);
}

function handleListClick(e, item) {
  if (hasClass(item, 'locked')) {
    announce('Este avatar está bloqueado', 'polite');
    return;
  }

  const avatarId = getAvatarIdFromItem(item);
  if (!avatarId) return;

  selectedAvatarId = avatarId;
  setStorage('wisecuy.selectedAvatar', avatarId);
  updateDetail(avatarId);
  highlightSelected(avatarId);
  announce(`Seleccionado: ${AVATAR_DATA[avatarId]?.name}`, 'polite');
}

function handleBuy(e) {
  const avatar = AVATAR_DATA[selectedAvatarId];
  if (!avatar) return;

  if (avatar.owned) {
    announce('Ya posees este avatar', 'polite');
    return;
  }

  if (avatar.locked) {
    announce('Avatar bloqueado', 'polite');
    return;
  }

  // Aquí iría la llamada al backend
  // fetch('/api/tienda/comprar', { method: 'POST', body: JSON.stringify({ avatarId: selectedAvatarId }) })
  //   .then(res => res.json())
  //   .then(data => { if (data.success) { avatar.owned = true; updateBuyBtn(); announce('¡Compra exitosa!', 'assertive'); }});

  // Simulación para demo
  avatar.owned = true;
  updateBuyBtn();
  announce(`¡Has comprado ${avatar.name} por ${avatar.price} CuyPoints!`, 'assertive');
}

function getAvatarIdFromItem(item) {
  const nameEl = item.querySelector('.avatar-name');
  if (!nameEl) return null;

  const name = nameEl.textContent.trim().toLowerCase().replace(/\s+/g, '-');
  return Object.keys(AVATAR_DATA).find(id => AVATAR_DATA[id].name.toLowerCase() === nameEl.textContent.trim().toLowerCase());
}

function updateDetail(avatarId) {
  const avatar = AVATAR_DATA[avatarId];
  if (!avatar) return;

  const nameEl = $(SELECTORS.detailName);
  const priceEl = $(SELECTORS.detailPrice);
  const buyBtn = $(SELECTORS.buyBtn);
  const thumbEl = $(SELECTORS.thumb, $('.avatar-detail'));

  if (nameEl) nameEl.textContent = avatar.name;
  if (priceEl) {
    priceEl.textContent = `${avatar.price.toLocaleString()} CUYPOINTS`;
    priceEl.classList.toggle('free', avatar.price === 0);
  }
  if (thumbEl) {
    thumbEl.innerHTML = `<img src="${avatar.img}" alt="${avatar.name}" class="avatar">`;
  }
  updateBuyBtn();
}

function updateBuyBtn() {
  const buyBtn = $(SELECTORS.buyBtn);
  const avatar = AVATAR_DATA[selectedAvatarId];
  if (!buyBtn || !avatar) return;

  if (avatar.owned) {
    buyBtn.textContent = 'EQUIPADO';
    buyBtn.disabled = true;
    buyBtn.classList.remove('btn-primary');
    buyBtn.classList.add('btn-secondary');
  } else if (avatar.locked) {
    buyBtn.textContent = 'BLOQUEADO';
    buyBtn.disabled = true;
    buyBtn.classList.remove('btn-primary');
    buyBtn.classList.add('btn-secondary');
  } else {
    buyBtn.textContent = `PAGAR ${avatar.price.toLocaleString()} CUYPOINTS`;
    buyBtn.disabled = false;
    buyBtn.classList.add('btn-primary');
    buyBtn.classList.remove('btn-secondary');
  }
}

function highlightSelected(avatarId) {
  $$(SELECTORS.listItem).forEach(item => {
    const itemAvatarId = getAvatarIdFromItem(item);
    if (itemAvatarId === avatarId) {
      addClass(item, 'selected');
      item.setAttribute('aria-selected', 'true');
    } else {
      removeClass(item, 'selected');
      item.setAttribute('aria-selected', 'false');
    }
  });
}

onReady(init);