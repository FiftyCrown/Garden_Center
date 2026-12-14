const catalogBtn = document.getElementById('catalogBtn');
const catalogDropdown = document.getElementById('catalogDropdown');

catalogBtn.addEventListener('click', function (event) {
  event.stopPropagation();
  catalogDropdown.classList.toggle('open');
});

document.addEventListener('click', function (event) {
  if (!event.target.closest('.catalog-menu')) {
    catalogDropdown.classList.remove('open');
  }
});
function showCategory(hash) {
  // Прячем все секции каталога
  document.querySelectorAll('.category-section').forEach(function (section) {
    section.classList.remove('active');
  });

  // Показываем секцию по якорю (#grunty -> id="grunty")
  if (hash && hash !== '#catalog') {
    const target = document.querySelector(hash);
    if (target && target.classList.contains('category-section')) {
      target.classList.add('active');
    }
  }

  // Прокручиваем страницу к началу каталога
  const catalogAnchor = document.querySelector('#catalog');
  if (catalogAnchor) {
    catalogAnchor.scrollIntoView({ behavior: 'smooth' });
  }
}

// Клик по ссылкам в выпадающем меню
document.querySelectorAll('.catalog-dropdown a').forEach(function (link) {
  link.addEventListener('click', function (event) {
    event.preventDefault(); // отменяем обычный прыжок по якорю
    const hash = link.getAttribute('href');
    showCategory(hash);
    history.replaceState(null, '', hash); // чтобы ссылка обновилась в адресной строке
    document.getElementById('catalogDropdown').classList.remove('open');
  });
});

// Если страница открыта сразу с якорем (например, ?v=2#grunty)
if (window.location.hash) {
  showCategory(window.location.hash);
}
