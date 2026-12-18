document.addEventListener('DOMContentLoaded', () => {
  const catalogBtn = document.getElementById('catalogBtn');
  const catalogDropdown = document.getElementById('catalogDropdown');

  // Если кнопки нет — дальше не идём, чтобы не было ошибок
  if (!catalogBtn || !catalogDropdown) {
    return;
  }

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
    // Убираем активный класс у всех секций
    document.querySelectorAll('.category-section').forEach((section) => {
      section.classList.remove('active');
    });

    // Если есть хэш и это не просто #catalog — показываем нужную секцию
    if (hash && hash !== '#catalog') {
      const target = document.querySelector(hash);
      if (target && target.classList.contains('category-section')) {
        target.classList.add('active');
      }
    }

    // Плавно скроллим к блоку «Каталог»
    const catalogAnchor = document.querySelector('#catalog');
    if (catalogAnchor) {
      catalogAnchor.scrollIntoView({ behavior: 'smooth' });
    }
  }

  // Обработчики для ссылок внутри выпадающего меню
  document.querySelectorAll('.catalog-dropdown a').forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault(); // отменяем стандартный переход
      const hash = link.getAttribute('href');
      showCategory(hash);

      // Обновляем URL без перезагрузки
      history.replaceState(null, '', hash);

      // Закрываем меню после выбора категории
      catalogDropdown.classList.remove('open');
    });
  });

  // Обработка якоря при загрузке страницы (например, открыли сайт сразу с #grunty)
  if (window.location.hash) {
    showCategory(window.location.hash);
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
// Кнопка «Заказать» — переход в личку ВК
document.querySelectorAll('.btn-order').forEach((btn) => {
  btn.addEventListener('click', () => {
    window.open('https://vk.ru/im?sel=-189020645', '_blank');
  });
});
