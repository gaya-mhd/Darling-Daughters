const menuButton = document.querySelector('[data-menu-button]');
const navigation = document.querySelector('[data-navigation]');

if (menuButton && navigation) {
  menuButton.addEventListener('click', () => {
    const open = menuButton.getAttribute('aria-expanded') === 'true';
    menuButton.setAttribute('aria-expanded', String(!open));
    navigation.classList.toggle('is-open', !open);
  });
}

document.querySelectorAll('[data-submenu-button]').forEach((button) => {
  const menu = document.getElementById(button.getAttribute('aria-controls'));
  if (!menu) return;

  button.addEventListener('click', (event) => {
    event.stopPropagation();
    const open = button.getAttribute('aria-expanded') === 'true';
    button.setAttribute('aria-expanded', String(!open));
    menu.classList.toggle('is-open', !open);
  });
});

document.addEventListener('click', (event) => {
  document.querySelectorAll('[data-submenu-button]').forEach((button) => {
    const menu = document.getElementById(button.getAttribute('aria-controls'));
    if (!menu || button.contains(event.target) || menu.contains(event.target)) return;
    button.setAttribute('aria-expanded', 'false');
    menu.classList.remove('is-open');
  });
});

const currentPage = document.body.dataset.page;
if (currentPage) {
  document.querySelectorAll(`[data-nav-page="${currentPage}"]`).forEach((link) => {
    link.classList.add('is-current');
    link.setAttribute('aria-current', 'page');
  });
}

document.querySelectorAll('[data-year]').forEach((node) => {
  node.textContent = String(new Date().getFullYear());
});

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) entry.target.classList.add('is-visible');
  });
}, { threshold: 0.12 });

document.querySelectorAll('[data-reveal]').forEach((node) => observer.observe(node));

document.querySelectorAll('[data-accordion]').forEach((item) => {
  const trigger = item.querySelector('button');
  const panel = item.querySelector('[data-accordion-panel]');
  if (!trigger || !panel) return;
  trigger.addEventListener('click', () => {
    const open = trigger.getAttribute('aria-expanded') === 'true';
    trigger.setAttribute('aria-expanded', String(!open));
    panel.hidden = open;
  });
});

document.querySelectorAll('[data-service-explorer]').forEach((explorer) => {
  const tablist = explorer.querySelector('[role="tablist"]');
  const tabs = [...explorer.querySelectorAll('[data-service-tab]')];
  const collections = [...explorer.querySelectorAll('[data-service-collection]')];
  if (!tablist || tabs.length !== collections.length) return;

  explorer.classList.add('is-enhanced');
  tablist.hidden = false;

  const activateTab = (tab, moveFocus = false) => {
    tabs.forEach((item) => {
      const selected = item === tab;
      const panel = explorer.querySelector(`#${item.getAttribute('aria-controls')}`);
      item.setAttribute('aria-selected', String(selected));
      item.tabIndex = selected ? 0 : -1;
      if (panel) panel.hidden = !selected;
    });
    if (moveFocus) tab.focus();
  };

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activateTab(tab));
    tab.addEventListener('keydown', (event) => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      let nextIndex = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : index + (event.key === 'ArrowRight' ? 1 : -1);
      if (nextIndex < 0) nextIndex = tabs.length - 1;
      if (nextIndex >= tabs.length) nextIndex = 0;
      activateTab(tabs[nextIndex], true);
    });
  });
  activateTab(tabs.find((tab) => tab.getAttribute('aria-selected') === 'true') || tabs[0]);

  collections.forEach((collection) => {
    const button = collection.querySelector('[data-service-expand]');
    const label = button?.querySelector('[data-expand-label]');
    const cards = [...collection.querySelectorAll('.illustrated-service-card')];
    const serviceName = collection.dataset.serviceName || '';
    if (!button || !label || cards.length < 2) return;

    collection.classList.add('is-enhanced');
    cards.forEach((card, cardIndex) => card.style.setProperty('--service-card-index', cardIndex + 1));
    button.hidden = false;

    button.addEventListener('click', () => {
      const expanded = button.getAttribute('aria-expanded') === 'true';
      button.setAttribute('aria-expanded', String(!expanded));
      collection.classList.toggle('is-expanded', !expanded);
      label.textContent = expanded ? `View all 12 ${serviceName} services` : 'Show fewer services';
      if (expanded) {
        const collectionTop = collection.getBoundingClientRect().top;
        if (collectionTop < 0) collection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
});

document.querySelectorAll('[data-carousel]').forEach((carousel) => {
  const track = carousel.querySelector('[data-carousel-track]');
  const previous = carousel.querySelector('[data-carousel-prev]');
  const next = carousel.querySelector('[data-carousel-next]');
  const status = carousel.querySelector('[data-carousel-status]');
  const cards = [...carousel.querySelectorAll('.award-card')];
  if (!track || !previous || !next || !status || !cards.length) return;

  const visibleCount = () => {
    if (window.innerWidth <= 620) return 1;
    if (window.innerWidth <= 850) return 2;
    return 3;
  };

  const cardStep = () => {
    if (cards.length < 2) return cards[0].getBoundingClientRect().width;
    return cards[1].offsetLeft - cards[0].offsetLeft;
  };

  const currentIndex = () => {
    const step = cardStep();
    return step ? Math.round(track.scrollLeft / step) : 0;
  };

  const update = () => {
    const visible = visibleCount();
    const maxIndex = Math.max(0, cards.length - visible);
    const index = Math.min(maxIndex, Math.max(0, currentIndex()));
    previous.disabled = index === 0;
    next.disabled = index >= maxIndex;
    status.textContent = `Awards ${index + 1}–${Math.min(cards.length, index + visible)} of ${cards.length}`;
  };

  const move = (direction) => {
    const visible = visibleCount();
    const maxIndex = Math.max(0, cards.length - visible);
    const target = Math.min(maxIndex, Math.max(0, currentIndex() + direction));
    track.scrollTo({ left: target * cardStep(), behavior: 'smooth' });
  };

  previous.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  track.addEventListener('scroll', update, { passive: true });
  track.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      move(-1);
    }
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      move(1);
    }
  });
  window.addEventListener('resize', update);
  update();
});

