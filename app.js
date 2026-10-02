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

(function renderHomeTeasers() {
  if (typeof promos === 'undefined') return;
  const p = document.querySelector('[data-home-promos]'), a = document.querySelector('[data-home-articles]');
  if (p) p.innerHTML = promos.slice(0, 2).map(x => `<a class="promo-card" href="/promo/${x.slug}/"><div class="promo-top"><span class="tag">${x.tag}</span><small>до ${formatDate(x.until)}</small></div><h3>${x.title}</h3><p>${x.lead}</p><ul>${x.includes.map(i => `<li>${i}</li>`).join('')}</ul><b>Подробнее <i>→</i></b></a>`).join('');
  if (a) a.innerHTML = articles.slice(0, 3).map(x => `<a class="article-card" href="/blog/${x.slug}/"><div class="article-meta"><span class="tag">${x.category}</span><small>${formatDate(x.date)} · ${x.read} мин</small></div><h3>${x.title}</h3><p>${x.lead}</p><b>Читать <i>→</i></b></a>`).join('');
})();
