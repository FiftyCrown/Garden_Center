document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    e.preventDefault();
    const targetId = this.getAttribute('href');
    const targetElement = document.querySelector(targetId);
    if (targetElement) {
      targetElement.scrollIntoView({ behavior: 'smooth' });
    }
  });
});

const catalogBtn = document.getElementById('catalogBtn');
const catalogDropdown = document.getElementById('catalogDropdown');

// Открыть/закрыть по клику на кнопку
catalogBtn.addEventListener('click', function (event) {
  event.stopPropagation(); // чтобы клик не «улетел» в document и сразу не закрыл меню
  catalogDropdown.classList.toggle('open');
});

// Закрыть при клике в любом другом месте страницы
document.addEventListener('click', function (event) {
  if (!event.target.closest('.catalog-menu')) {
    catalogDropdown.classList.remove('open');
  }
});
