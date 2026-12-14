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
