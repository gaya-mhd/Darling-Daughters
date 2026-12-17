(function () {
  'use strict';
  const button = document.querySelector('[data-dd-menu-toggle]');
  const navigation = document.querySelector('[data-dd-navigation]');
  if (!button || !navigation) return;
  const label = button.querySelector('[data-dd-menu-label]');
  const close = (returnFocus) => {
    button.setAttribute('aria-expanded', 'false');
    navigation.classList.remove('is-open');
    if (label) label.textContent = 'Open menu';
    if (returnFocus) button.focus();
  };
  button.addEventListener('click', () => {
    const open = button.getAttribute('aria-expanded') === 'true';
    button.setAttribute('aria-expanded', String(!open));
    navigation.classList.toggle('is-open', !open);
    if (label) label.textContent = open ? 'Open menu' : 'Close menu';
  });
  navigation.addEventListener('click', (event) => {
    if (event.target.closest('a') && window.matchMedia('(max-width: 921px)').matches) close(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && button.getAttribute('aria-expanded') === 'true') close(true);
  });
  window.addEventListener('resize', () => {
    if (!window.matchMedia('(max-width: 921px)').matches) close(false);
  });
})();
