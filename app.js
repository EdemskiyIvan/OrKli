const modal = document.querySelector('.modal');
const menuButton = document.querySelector('.menu-button');
const mobileNav = document.querySelector('.mobile-nav');

function openAppointment() {
  modal.classList.add('is-open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.classList.add('no-scroll');
}

document.querySelectorAll('.js-appointment').forEach((button) => button.addEventListener('click', openAppointment));

document.querySelectorAll('a[href="#appointment"]').forEach((link) => {
  link.addEventListener('click', (event) => {
    event.preventDefault();
    openAppointment();
  });
});

document.querySelectorAll('.modal-close').forEach((button) => {
  button.addEventListener('click', () => {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('no-scroll');
  });
});

modal.addEventListener('click', (event) => {
  if (event.target === modal) document.querySelector('.modal-close').click();
});

menuButton.addEventListener('click', () => {
  const open = mobileNav.classList.toggle('is-open');
  menuButton.classList.toggle('is-open', open);
  menuButton.setAttribute('aria-expanded', String(open));
});

mobileNav.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
  mobileNav.classList.remove('is-open');
  menuButton.classList.remove('is-open');
  menuButton.setAttribute('aria-expanded', 'false');
}));

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && modal.classList.contains('is-open')) document.querySelector('.modal-close').click();
});

document.querySelectorAll('.js-form').forEach((form) => {
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const feedback = form.querySelector('.form-feedback');
    feedback.textContent = 'Спасибо. Администратор свяжется с вами для уточнения деталей.';
    form.reset();
  });
});
