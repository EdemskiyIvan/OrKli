document.querySelector('.v2-form')?.addEventListener('submit', (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  form.querySelector('.form-message').textContent = 'Спасибо. Администратор свяжется с вами, чтобы уточнить детали.';
  form.reset();
});
