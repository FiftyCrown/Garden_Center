document.addEventListener('DOMContentLoaded', () => {
  const catalogBtn = document.getElementById('catalogBtn');
  const catalogDropdown = document.getElementById('catalogDropdown');

  // Если кнопки нет — дальше не идём, чтобы не было ошибок
  if (catalogBtn && catalogDropdown) {
    // Открытие/закрытие меню по кнопке
    catalogBtn.addEventListener('click', (event) => {
      event.stopPropagation();
      catalogDropdown.classList.toggle('open');
    });

    // Закрытие меню при клике вне него
    document.addEventListener('click', (event) => {
      if (!event.target.closest('.catalog-menu')) {
        catalogDropdown.classList.remove('open');
      }
    });

    // Логика показа категории по якорю
    function showCategory(hash) {
      document.querySelectorAll('.category-section').forEach((section) => {
        section.classList.remove('active');
      });

      if (hash && hash !== '#catalog') {
        const target = document.querySelector(hash);
        if (target && target.classList.contains('category-section')) {
          target.classList.add('active');
        }
      }

      const catalogAnchor = document.querySelector('#catalog');
      if (catalogAnchor) {
        catalogAnchor.scrollIntoView({ behavior: 'smooth' });
      }
    }

    // Обработчики для ссылок внутри выпадающего меню
    document.querySelectorAll('.catalog-dropdown a').forEach((link) => {
      link.addEventListener('click', (event) => {
        event.preventDefault();
        const hash = link.getAttribute('href');
        showCategory(hash);
        history.replaceState(null, '', hash);
        catalogDropdown.classList.remove('open');
      });
    });

    // Обработка якоря при загрузке страницы
    if (window.location.hash) {
      showCategory(window.location.hash);
    }
  }
});

// Переключение вариантов объёма в карточках
document.querySelectorAll('.product-card').forEach((card) => {
  const buttons = card.querySelectorAll('.variant-btn');
  if (buttons.length === 0) return; // обычная карточка — пропускаем

  const priceEl = card.querySelector('.price');
  const descEl = card.querySelector('.description');

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      buttons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      priceEl.textContent = btn.dataset.price;
      descEl.textContent = btn.dataset.desc;

      const bulkEl = card.querySelector('.bulk-note');
      if (bulkEl) {
        bulkEl.textContent = btn.dataset.bulk || '';
        bulkEl.style.display = btn.dataset.bulk ? 'block' : 'none';
      }
    });
  });
});

// ===== Корзина =====
const CART_VK_URL = 'https://vk.ru/im?sel=-189020645';
let cart = JSON.parse(localStorage.getItem('gardenCart') || '[]');

// Разбираем строку «от 3 шт — 399 ₽» в объект {qty, price}
function parseBulk(text) {
  if (!text) return null;
  const m = text.match(/от\s*(\d+)\s*шт\s*—\s*([\d\s]+)\s*₽/);
  if (!m) return null;
  return { qty: Number(m[1]), price: Number(m[2].replace(/\s/g, '')) };
}

function saveCart() {
  localStorage.setItem('gardenCart', JSON.stringify(cart));
}

// Цена за штуку с учётом акции «от N шт»
function unitPrice(item) {
  if (item.bulk && item.qty >= item.bulk.qty) return item.bulk.price;
  return item.price;
}

function cartCount() {
  return cart.reduce((s, i) => s + i.qty, 0);
}

function cartSum() {
  return cart.reduce((s, i) => s + unitPrice(i) * i.qty, 0);
}

function formatRub(n) {
  return n.toLocaleString('ru-RU') + ' ₽';
}

function renderCart() {
  const itemsEl = document.getElementById('cartItems');
  const emptyEl = document.getElementById('cartEmpty');
  const totalEl = document.getElementById('cartTotal');
  const countEl = document.getElementById('cartCount');

  itemsEl.innerHTML = '';
  emptyEl.style.display = cart.length === 0 ? 'block' : 'none';

  cart.forEach((item, idx) => {
    const up = unitPrice(item);
    const row = document.createElement('div');
    row.className = 'cart-item';
    row.innerHTML =
      '<div class="cart-item-info"><strong>' + item.name + '</strong>' +
      '<span>' + item.vol +
      (up < item.price
        ? ' · по акции ' + formatRub(up) + '/шт'
        : '') +
      '</span></div>' +
      '<div class="cart-item-controls">' +
      '<button class="qty-btn" data-idx="' + idx + '" data-d="-1">−</button>' +
      '<span>' + item.qty + '</span>' +
      '<button class="qty-btn" data-idx="' + idx + '" data-d="1">+</button>' +
      '</div>' +
      '<div class="cart-item-price">' + formatRub(up * item.qty) + '</div>';
    itemsEl.appendChild(row);
  });

  totalEl.textContent = formatRub(cartSum());
  countEl.textContent = cartCount();
  countEl.style.display = cartCount() ? 'block' : 'none';
  saveCart();
}

// Кнопка «Заказать» в карточке добавляет товар в корзину
document.querySelectorAll('.product-card').forEach((card) => {
  const orderBtn = card.querySelector('.btn-order');
  if (!orderBtn) return;

  orderBtn.textContent = 'В корзину';

  orderBtn.addEventListener('click', () => {
    const name = card.querySelector('h3').textContent;
    const volBtn = card.querySelector('.variant-btn.active');
    let vol, price, bulk;

    if (volBtn) {
      vol = volBtn.textContent;
      price = parseInt(volBtn.dataset.price.replace(/\D/g, ''), 10);
      bulk = parseBulk(volBtn.dataset.bulk);
    } else {
      const m = name.match(/(\d+[,\d]*\s*л)/);
      vol = m ? m[1] : '';
      price = parseInt(card.querySelector('.price').textContent.replace(/\D/g, ''), 10);
      bulk = parseBulk((card.querySelector('.price-bulk') || {}).textContent);
    }

    const same = cart.find((i) => i.name === name && i.vol === vol);
    if (same) {
      same.qty += 1;
      if (bulk) same.bulk = bulk;
    } else {
      cart.push({ name, vol, price, qty: 1, bulk });
    }

    renderCart();
    orderBtn.textContent = 'Добавлено ✓';
    setTimeout(() => { orderBtn.textContent = 'В корзину'; }, 900);
  });
});

// Открытие и закрытие корзины
const cartModal = document.getElementById('cartModal');
const cartBtnEl = document.getElementById('cartBtn');
if (cartModal && cartBtnEl) {
  cartBtnEl.addEventListener('click', () => {
    cartModal.classList.add('open');
  });

  document.getElementById('cartClose').addEventListener('click', () => {
    cartModal.classList.remove('open');
  });

  cartModal.addEventListener('click', (e) => {
    if (e.target === cartModal) cartModal.classList.remove('open');
  });

  // Кнопки +/− в корзине
  document.getElementById('cartItems').addEventListener('click', (e) => {
    const btn = e.target.closest('.qty-btn');
    if (!btn) return;
    const idx = Number(btn.dataset.idx);
    cart[idx].qty += Number(btn.dataset.d);
    if (cart[idx].qty <= 0) cart.splice(idx, 1);
    renderCart();
  });

  // Заказ через ВК: список покупок копируется в буфер обмена
  document.getElementById('cartOrder').addEventListener('click', () => {
    let text = 'Здравствуйте! Хочу заказать:\n';
    cart.forEach((i) => {
      const up = unitPrice(i);
      text += '• ' + i.name + (i.vol ? ', ' + i.vol : '') +
        ' — ' + i.qty + ' шт × ' + formatRub(up) +
        ' = ' + formatRub(up * i.qty) + '\n';
    });
    text += 'Итого: ' + formatRub(cartSum());
    if (navigator.clipboard) navigator.clipboard.writeText(text);
  });

  renderCart();
}
