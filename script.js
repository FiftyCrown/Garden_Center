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
