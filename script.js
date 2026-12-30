document.addEventListener('DOMContentLoaded', () => {
  const catalogBtn = document.getElementById('catalogBtn');
  const catalogDropdown = document.getElementById('catalogDropdown');

    // Открытие/закрытие подменю по клику
    document.querySelectorAll('.sub-toggle').forEach((btn) => {
      btn.addEventListener('click', (event) => {
        event.stopPropagation();
        const sub = btn.parentElement.querySelector('.sub-dropdown');
        if (sub) sub.classList.toggle('open');
      });
    });

  // Кнопки «Смотреть в каталоге» в карусели
document.querySelectorAll('.slide-btn').forEach((link) => {
  link.addEventListener('click', (event) => {
    event.preventDefault();
    showCategory(link.getAttribute('href'));
    history.replaceState(null, '', link.getAttribute('href'));
  });
});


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

// Подставь свои значения из EmailJS
const SERVICE_ID = 'service_8dxo179';
const TEMPLATE_ID = 'template_qeuiqa9';
const PUBLIC_KEY = 'JTdWU6vZfq0hw-1_I';
if (window.emailjs) emailjs.init({ publicKey: PUBLIC_KEY });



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
       const volBtn = card.querySelector('.variant-btn.active') || card.querySelector('.variant.active');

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

    document.getElementById('cartClear').addEventListener('click', () => {
    if (cart.length === 0) return;
    if (confirm('Очистить корзину?')) {
      cart = [];
      renderCart();
    }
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

   renderCart();
}

// ===== Форма оформления заказа =====
function orderText() {
  let text = '';
  cart.forEach((i) => {
    const up = unitPrice(i);
    text += '• ' + i.name + (i.vol ? ', ' + i.vol : '') +
      ' — ' + i.qty + ' шт × ' + formatRub(up) +
      ' = ' + formatRub(up * i.qty) + '\n';
  });
  text += 'Итого: ' + formatRub(cartSum());
    const couponCode = localStorage.getItem('wheelCoupon');
  if (couponCode) {
    text += '\nКупон из рулетки: ' + couponCode +
      ' (' + localStorage.getItem('wheelCouponText') + ')';
  }

  return text;
}

const orderOverlay = document.getElementById('orderOverlay');
const cartOrderBtn = document.getElementById('cartOrder');

if (orderOverlay && cartOrderBtn) {
  let deliveryMode = 'delivery';

  // Кнопка «Заказать» в корзине открывает форму
  cartOrderBtn.addEventListener('click', (e) => {
    e.preventDefault();
    if (cart.length === 0) return;
    document.getElementById('cartModal').classList.remove('open');
    document.getElementById('orderSummary').textContent = orderText();
    orderOverlay.classList.add('open');
  });

  document.getElementById('orderClose').addEventListener('click', () => {
    orderOverlay.classList.remove('open');
  });
  orderOverlay.addEventListener('click', (ev) => {
    if (ev.target === orderOverlay) orderOverlay.classList.remove('open');
  });

  // Переключатель Доставка / Самовывоз
  document.querySelectorAll('.delivery-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.delivery-btn').forEach((b) =>
        b.classList.remove('active'));
      btn.classList.add('active');
      deliveryMode = btn.dataset.mode;

      const addr = document.getElementById('fAddress');
      const note = document.getElementById('pickupNote');
      if (deliveryMode === 'delivery') {
        addr.style.display = 'block';
        note.classList.remove('visible');
      } else {
        addr.style.display = 'none';
        addr.value = '';
        note.classList.add('visible');
      }
    });
  });

  // Отправка заявки на почту
  document.getElementById('orderForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const status = document.getElementById('orderStatus');
    status.textContent = 'Отправляем...';
    status.style.color = '#cfe0cf';

   emailjs.send(SERVICE_ID, TEMPLATE_ID, {
  name: document.getElementById('fName').value,
  phone: document.getElementById('fPhone').value,
  email: document.getElementById('fEmail').value,
  delivery: deliveryMode === 'delivery' ? 'Доставка' : 'Самовывоз',
  address: deliveryMode === 'delivery'
    ? document.getElementById('fAddress').value
    : 'Самовывоз: Советский пр-кт, 146, г. Никольское',
  order: orderText(),
  total: formatRub(cartSum())
})
    .then(() => {
      status.textContent = 'Заявка отправлена! Мы свяжемся с вами.';
      status.style.color = '#a8e6a3';
            const user = getCurrentUser();
      if (user) {
        const users = getUsers();
        const u = users.find((x) => x.phone === user.phone);
        u.orders = u.orders || [];
        u.orders.push({
          date: new Date().toLocaleDateString('ru-RU'),
          items: cart.map((i) =>
            i.name + (i.vol ? ', ' + i.vol : '') + ' × ' + i.qty).join('; '),
          total: cartSum()
        });
        saveUsers(users);
      }

      cart = [];
      saveCart();
      renderCart();
      document.getElementById('orderForm').reset();
      setTimeout(() => {
        orderOverlay.classList.remove('open');
        status.textContent = '';
      }, 2500);
    }).catch(() => {
      status.textContent = 'Не отправилось. Напишите нам в ВК: vk.ru/im?sel=-189020645';
      status.style.color = '#e05d5d';
    });
  });
}

// ===== Карусель «Хиты продаж» =====
document.addEventListener('DOMContentLoaded', () => {
  const carousel = document.getElementById('hitsCarousel');
  if (!carousel) return;

  const track = carousel.querySelector('.hits-track');
  const cards = carousel.querySelectorAll('.hit-card');
  let index = 0;
  let timer = null;

  const visible = () => window.innerWidth <= 600 ? 1 : (window.innerWidth <= 1000 ? 2 : 4);

  function maxIndex() {
    return Math.max(0, cards.length - visible());
  }

  function update() {
    const step = cards[0].offsetWidth + 15; // ширина карточки + отступ
    track.style.transform = 'translateX(-' + index * step + 'px)';
  }

  function next() {
    index = index >= maxIndex() ? 0 : index + 1;
    update();
  }

  function prev() {
    index = index <= 0 ? maxIndex() : index - 1;
    update();
  }

  carousel.querySelector('.next').addEventListener('click', () => { next(); restart(); });
  carousel.querySelector('.prev').addEventListener('click', () => { prev(); restart(); });

  function start() { timer = setInterval(next,6000); }
  function stop() { clearInterval(timer); }
  function restart() { stop(); start(); }

  start();
  carousel.addEventListener('mouseenter', stop);
  carousel.addEventListener('mouseleave', start);

  window.addEventListener('resize', () => { index = 0; update(); });
});

// Карусель: объёмы, корзина и переход в каталог
document.addEventListener('DOMContentLoaded', () => {

  // Переключение объёма в карточках карусели
  document.querySelectorAll('.hit-card').forEach((card) => {
    const variants = card.querySelectorAll('.hit-variant');
    if (variants.length === 0) return; // фиксированный объём — нечего переключать

    const priceEl = card.querySelector('.hit-price');
    const bulkEl = card.querySelector('.hit-bulk');

    variants.forEach((btn) => {
      btn.addEventListener('click', () => {
        variants.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        priceEl.textContent = btn.dataset.price;
        bulkEl.textContent = btn.dataset.bulk || '';
      });
    });
  });

  // «В корзину» в карусели
  document.querySelectorAll('.hit-add').forEach((btn) => {
    btn.addEventListener('click', () => {
      const card = btn.closest('.hit-card');
      const name = card.querySelector('h3').textContent;

      const volBtn = card.querySelector('.hit-variant.active');
      let vol, priceText, bulkText;

      if (volBtn) {
        vol = volBtn.dataset.vol;
        priceText = volBtn.dataset.price;
        bulkText = volBtn.dataset.bulk || '';
      } else {
        const priceEl = card.querySelector('.hit-price');
        vol = priceEl.dataset.vol || '';
        priceText = priceEl.textContent;
        bulkText = card.querySelector('.hit-bulk').textContent;
      }

      const price = parseInt(priceText.replace(/\D/g, ''), 10);
      const bulk = parseBulk(bulkText);

      const same = cart.find((i) => i.name === name && i.vol === vol);
      if (same) {
        same.qty += 1;
        if (bulk) same.bulk = bulk;
      } else {
        cart.push({ name, vol, price, qty: 1, bulk });
      }
      renderCart();

      btn.textContent = 'Добавлено ✓';
      setTimeout(() => { btn.textContent = 'В корзину'; }, 900);
    });
  });

  // Клик по карточке (но не по кнопкам) открывает «Грунты»
  document.querySelectorAll('.hit-card').forEach((card) => {
    card.addEventListener('click', (event) => {
      if (event.target.closest('.hit-add') || event.target.closest('.hit-variant')) return;
      const hash = '#grunty';
      document.querySelectorAll('.category-section').forEach((s) =>
        s.classList.remove('active'));
      const target = document.querySelector(hash);
      if (target) target.classList.add('active');
      document.getElementById('catalog').scrollIntoView({ behavior: 'smooth' });
      history.replaceState(null, '', hash);
    });
  });
});

document.addEventListener('click', (e) => {
  const btn = e.target.closest('.variant');
  if (!btn) return;

  const card = btn.closest('.product-card');
  if (!card) return;

  card.querySelectorAll('.variant').forEach(v => v.classList.remove('active'));
  btn.classList.add('active');
  card.querySelector('.price').textContent = btn.dataset.price;
});

// ===== Рулетка скидок =====
const WHEEL_PRIZES = [
  { icon: '💚', title: '−5%', sub: 'при покупке от 5 000 ₽' },
  { icon: '🎁', title: 'Удобрение в подарок', sub: 'при покупке от 3 000 ₽' },
  { icon: '🌿', title: '−3%', sub: 'на весь заказ' },
  { icon: '💸', title: '−300 ₽', sub: 'при покупке от 2 000 ₽' },
  { icon: '🚚', title: 'Доставка в подарок', sub: 'при покупке от 4 500 ₽' },
  { icon: '🥬', title: 'Второй товар −10%', sub: 'на удобрения «Сотка»' },
  { icon: '🫐', title: 'Водорастворимое для голубики', sub: 'в подарок при покупке от 7 000 ₽' },
  { icon: '🌱', title: 'Удобрение для сада', sub: 'в подарок при покупке от 4 500 ₽' },
  { icon: '🏷', title: '−7%', sub: 'при покупке от 7 500 ₽' },
  { icon: '⭐', title: '−10%', sub: 'при покупке от 10 000 ₽' },
  { icon: '🍀', title: '−15%', sub: 'при покупке от 15 000 ₽ (редкий)' }
];

const REEL_CARD_H = 150;
const wheelOverlay = document.getElementById('wheelOverlay');
const wheelBtnEl = document.getElementById('wheelBtn');
const wheelSpinBtn = document.getElementById('wheelSpin');
const wheelResult = document.getElementById('wheelResult');
const reelTrack = document.getElementById('reelTrack');

(function buildReel() {
  for (let rep = 0; rep < 4; rep++) {
    WHEEL_PRIZES.forEach((p) => {
      const card = document.createElement('div');
      card.className = 'reel-card';
      card.innerHTML =
        '<div class="reel-icon">' + p.icon + '</div>' +
        '<div><div class="reel-title">' + p.title + '</div>' +
        '<div class="reel-sub">' + p.sub + '</div></div>';
      reelTrack.appendChild(card);
    });
  }
})();

if (wheelOverlay && wheelBtnEl && reelTrack) {
  wheelBtnEl.addEventListener('click', () => {
    const today = new Date().toISOString().slice(0, 10);
    if (localStorage.getItem('wheelSpinDate') === today) {
      wheelSpinBtn.disabled = true;
      wheelSpinBtn.textContent = 'Приходи завтра';
      const code = localStorage.getItem('wheelCoupon');
      wheelResult.innerHTML = code
        ? 'Твой купон на сегодня: <strong>' + code + '</strong> — ' +
          localStorage.getItem('wheelCouponText')
        : 'Ты уже крутил рулетку сегодня.';
    } else {
      wheelSpinBtn.disabled = false;
      wheelSpinBtn.textContent = 'Крутить!';
      wheelResult.textContent = '';
    }
    wheelOverlay.classList.add('open');
  });

  document.getElementById('wheelClose').addEventListener('click', () => {
    wheelOverlay.classList.remove('open');
  });
  wheelOverlay.addEventListener('click', (ev) => {
    if (ev.target === wheelOverlay) wheelOverlay.classList.remove('open');
  });

  wheelSpinBtn.addEventListener('click', () => {
    if (wheelSpinBtn.disabled) return;
    wheelSpinBtn.disabled = true;
    wheelResult.textContent = '';
    reelTrack.querySelectorAll('.reel-card.win').forEach((c) => c.classList.remove('win'));

    const prizeIdx = Math.floor(Math.random() * WHEEL_PRIZES.length);
    let target = parseInt(reelTrack.dataset.idx || '0', 10) + 1;
    while (target % WHEEL_PRIZES.length !== prizeIdx) target++;
    target += WHEEL_PRIZES.length;
    reelTrack.dataset.idx = String(target);
    reelTrack.style.transform = 'translateY(-' + target * REEL_CARD_H + 'px)';
    reelTrack.dataset.spinning = '1';
  });

  reelTrack.addEventListener('transitionend', () => {
    if (reelTrack.dataset.spinning !== '1') return;
    reelTrack.dataset.spinning = '0';

    const idx = parseInt(reelTrack.dataset.idx, 10);
    const prize = WHEEL_PRIZES[idx % WHEEL_PRIZES.length];
    reelTrack.children[idx].classList.add('win');

    const code = 'SK-' + Math.random().toString(36).slice(2, 6).toUpperCase();
    localStorage.setItem('wheelCoupon', code);
    localStorage.setItem('wheelCouponText', prize.title + ' ' + prize.sub);
    localStorage.setItem('wheelSpinDate', new Date().toISOString().slice(0, 10));

    wheelResult.innerHTML = '🎉 <strong>' + prize.title + '</strong> — ' + prize.sub +
      '<br>Код купона: <strong>' + code + '</strong>';
    wheelSpinBtn.textContent = 'Приходи завтра';
  });
}

// ===== Личный кабинет =====
function getUsers() {
  return JSON.parse(localStorage.getItem('gardenUsers') || '[]');
}

function saveUsers(users) {
  localStorage.setItem('gardenUsers', JSON.stringify(users));
}

function getCurrentUser() {
  const phone = localStorage.getItem('gardenUser');
  if (!phone) return null;
  return getUsers().find((u) => u.phone === phone) || null;
}

function encodePass(p) {
  // не настоящая защита — просто не храним пароль открытым текстом
  return btoa(unescape(encodeURIComponent(p)));
}

function updateAuthBtn() {
  const btn = document.getElementById('authBtn');
  if (!btn) return;
  const user = getCurrentUser();
  btn.textContent = user ? user.name : 'Кабинет';
}

const authOverlay = document.getElementById('authOverlay');
const profileOverlay = document.getElementById('profileOverlay');

if (authOverlay && profileOverlay) {
  let authMode = 'login';

  function setAuthMode(mode) {
    authMode = mode;
    document.getElementById('aName').style.display = mode === 'register' ? 'block' : 'none';
    document.getElementById('aEmail').style.display = mode === 'register' ? 'block' : 'none';
    document.getElementById('authSubmit').textContent = mode === 'register' ? 'Зарегистрироваться' : 'Войти';
    document.getElementById('authSwitch').textContent =
      mode === 'register' ? 'Уже есть аккаунт? Войти' : 'Нет аккаунта? Зарегистрируйтесь';
    document.getElementById('authTitle').textContent = mode === 'register' ? 'Регистрация' : 'Вход';
    document.getElementById('authStatus').textContent = '';
  }

  document.getElementById('authBtn').addEventListener('click', () => {
    if (getCurrentUser()) {
      renderProfile();
      profileOverlay.classList.add('open');
    } else {
      setAuthMode('login');
      authOverlay.classList.add('open');
    }
  });

  document.getElementById('authClose').addEventListener('click', () => {
    authOverlay.classList.remove('open');
  });
  authOverlay.addEventListener('click', (ev) => {
    if (ev.target === authOverlay) authOverlay.classList.remove('open');
  });

  document.getElementById('authSwitch').addEventListener('click', () => {
    setAuthMode(authMode === 'login' ? 'register' : 'login');
  });

  document.getElementById('authForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const status = document.getElementById('authStatus');
    const phone = document.getElementById('aPhone').value.trim();
    const pass = encodePass(document.getElementById('aPass').value);
    const users = getUsers();

    if (authMode === 'register') {
      if (users.some((u) => u.phone === phone)) {
        status.textContent = 'Такой телефон уже зарегистрирован. Войдите.';
        status.style.color = '#e05d5d';
        return;
      }
      const user = {
        name: document.getElementById('aName').value.trim(),
        phone: phone,
        email: document.getElementById('aEmail').value.trim(),
        pass: pass,
        orders: []
      };
      users.push(user);
      saveUsers(users);
      localStorage.setItem('gardenUser', phone);
      authOverlay.classList.remove('open');
      document.getElementById('authForm').reset();
      updateAuthBtn();
      renderProfile();
      profileOverlay.classList.add('open');
    } else {
      const user = users.find((u) => u.phone === phone);
      if (!user || user.pass !== pass) {
        status.textContent = 'Неверный телефон или пароль.';
        status.style.color = '#e05d5d';
        return;
      }
      localStorage.setItem('gardenUser', phone);
      authOverlay.classList.remove('open');
      document.getElementById('authForm').reset();
      updateAuthBtn();
      renderProfile();
      profileOverlay.classList.add('open');
    }
  });

  document.getElementById('profileClose').addEventListener('click', () => {
    profileOverlay.classList.remove('open');
  });
  profileOverlay.addEventListener('click', (ev) => {
    if (ev.target === profileOverlay) profileOverlay.classList.remove('open');
  });

  document.getElementById('logoutBtn').addEventListener('click', () => {
    localStorage.removeItem('gardenUser');
    updateAuthBtn();
    profileOverlay.classList.remove('open');
  });

  function renderProfile() {
    const user = getCurrentUser();
    if (!user) return;
    document.getElementById('profileGreeting').textContent = 'Привет, ' + user.name + '!';

    const orders = user.orders || [];
    const totalSum = orders.reduce((s, o) => s + o.total, 0);
    document.getElementById('profileStats').innerHTML =
      '<span>Заказов: <strong>' + orders.length + '</strong></span>' +
      '<span>Всего покупок: <strong>' + formatRub(totalSum) + '</strong></span>';

    const ordersEl = document.getElementById('profileOrders');
    ordersEl.innerHTML = '';
    if (orders.length === 0) {
      ordersEl.innerHTML = '<p class="cart-empty">Заказов пока нет. Загляните в каталог!</p>';
    } else {
      orders.slice().reverse().forEach((o) => {
        const div = document.createElement('div');
        div.className = 'order-entry';
        div.innerHTML =
          '<strong>' + o.date + '</strong><br>' + o.items +
          '<br><span class="order-total">Итого: ' + formatRub(o.total) + '</span>';
        ordersEl.appendChild(div);
      });
    }
  }

  updateAuthBtn();
}

// Подмена фото при выборе фасовки (если у кнопки есть data-img)
document.querySelectorAll('.variant-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const card = btn.closest('.product-card');
    const img = card ? card.querySelector('.card-image img') : null;
    if (img && btn.dataset.img) {
      img.src = btn.dataset.img;
      img.alt = img.alt;
    }
  });
});

// ===== Возраст саженцев яблонь (3/4/5 лет) =====
document.querySelectorAll('.product-card').forEach((card) => {
  const img = card.querySelector('.card-image img');
  if (!img || img.getAttribute('src').indexOf('plod/yabloko/') === -1) return;
  if (card.querySelector('.variant-buttons')) return;

  const descEl = card.querySelector('.description');
  const baseDesc = descEl ? descEl.textContent : '';
  const priceEl = card.querySelector('.price');
  const priceText = priceEl ? priceEl.textContent : 'Цена уточняется';

  const box = document.createElement('div');
  box.className = 'variant-buttons';

  ['3 года', '4 года', '5 лет'].forEach((age, i) => {
    const btn = document.createElement('button');
    btn.className = 'variant-btn' + (i === 0 ? ' active' : '');
    btn.textContent = age;
    btn.dataset.price = priceText;
    btn.dataset.desc = 'Возраст: ' + age + '. ' + baseDesc;
    btn.addEventListener('click', () => {
      box.querySelectorAll('.variant-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      if (priceEl) priceEl.textContent = btn.dataset.price;
      if (descEl) descEl.textContent = btn.dataset.desc;
    });
    box.appendChild(btn);
  });

  const h3 = card.querySelector('h3');
  if (h3) h3.after(box);
});
