const menuButton = document.querySelector('[data-menu-button]');
const navigation = document.querySelector('[data-navigation]');

if (menuButton && navigation) {
  const menuLabel = menuButton.querySelector('[data-menu-label]');
  const closeNavigation = (returnFocus = false) => {
    menuButton.setAttribute('aria-expanded', 'false');
    navigation.classList.remove('is-open');
    if (menuLabel) menuLabel.textContent = 'Open menu';
    if (returnFocus) menuButton.focus();
  };

  menuButton.addEventListener('click', () => {
    const open = menuButton.getAttribute('aria-expanded') === 'true';
    menuButton.setAttribute('aria-expanded', String(!open));
    navigation.classList.toggle('is-open', !open);
    if (menuLabel) menuLabel.textContent = open ? 'Open menu' : 'Close menu';
  });

  navigation.addEventListener('click', (event) => {
    if (event.target.closest('a') && window.matchMedia('(max-width: 850px)').matches) closeNavigation();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || menuButton.getAttribute('aria-expanded') !== 'true') return;
    closeNavigation(true);
  });

  window.addEventListener('resize', () => {
    if (!window.matchMedia('(max-width: 850px)').matches) closeNavigation();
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
  document.querySelectorAll(`.primary-nav > a[data-nav-page="${currentPage}"]`).forEach((link) => {
    link.classList.add('is-current');
    link.setAttribute('aria-current', 'page');
  });
}

const currentFile = window.location.pathname.split('/').pop() || 'index.html';
const serviceFiles = new Set([
  'services.html', 'ndis.html', 'ndis-support.html', 'personal-care.html', 'community-access.html',
  'support-coordination.html', 'capacity-building.html', 'supported-living.html', 'support-at-home.html',
  'in-home-aged-care.html', 'household-support.html', 'nursing-care.html', 'sda-housing-partners.html'
]);
if (serviceFiles.has(currentFile)) {
  const servicesButton = document.querySelector('[data-submenu-button]');
  const exactServiceLink = document.querySelector(`.nav-dropdown a[href="${currentFile}"]`);
  servicesButton?.classList.add('is-current');
  if (exactServiceLink) {
    exactServiceLink.classList.add('is-current');
    exactServiceLink.setAttribute('aria-current', 'page');
  }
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
  const accordionIndex = [...document.querySelectorAll('[data-accordion]')].indexOf(item) + 1;
  const pageName = document.body.dataset.page || 'page';
  trigger.type = 'button';
  trigger.id ||= `${pageName}-accordion-trigger-${accordionIndex}`;
  panel.id ||= `${pageName}-accordion-panel-${accordionIndex}`;
  trigger.setAttribute('aria-controls', panel.id);
  panel.setAttribute('aria-labelledby', trigger.id);
  panel.setAttribute('role', 'region');
  panel.hidden = trigger.getAttribute('aria-expanded') !== 'true';
  trigger.addEventListener('click', () => {
    const open = trigger.getAttribute('aria-expanded') === 'true';
    trigger.setAttribute('aria-expanded', String(!open));
    panel.hidden = open;
  });
});

const contactForm = document.querySelector('#contact-demo-form');
const contactMessage = document.querySelector('#contact-demo-message');
if (contactForm && contactMessage) {
  const staticStaging = ['.vercel.app', '.tmp.now'].some((suffix) => window.location.hostname.endsWith(suffix));
  const submitButton = contactForm.querySelector('button[type="submit"]');
  if (staticStaging && submitButton) {
    submitButton.textContent = 'Form disabled on staging';
    submitButton.disabled = true;
    contactMessage.classList.add('is-visible', 'is-error');
    contactMessage.textContent = 'This visual staging site does not send enquiries. Please call 1800 244 449 or email hello@darlingdaughterscare.com.au.';
  }
  contactForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (staticStaging) return;
    contactMessage.classList.remove('is-visible');
    if (!contactForm.reportValidity()) return;
    const button = contactForm.querySelector('button[type="submit"]');
    const originalLabel = button.textContent;
    button.disabled = true;
    button.textContent = 'Sending…';
    const data = Object.fromEntries(new FormData(contactForm).entries());
    data.sourcePage = window.location.pathname;
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(data)
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || 'We could not send your enquiry. Please try again.');
      contactForm.reset();
      contactMessage.classList.remove('is-error');
      contactMessage.textContent = `Thank you. Your enquiry has been sent to Darling Daughters. Reference: ${result.reference}`;
    } catch (error) {
      contactMessage.classList.add('is-error');
      contactMessage.textContent = error.message;
    } finally {
      button.disabled = false;
      button.textContent = originalLabel;
      contactMessage.classList.add('is-visible');
      contactMessage.focus();
    }
  });
}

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

  const revealLinkedService = () => {
    const targetId = decodeURIComponent(window.location.hash.slice(1));
    if (!targetId) return;
    const card = document.getElementById(targetId);
    if (!card?.classList.contains('illustrated-service-card') || !explorer.contains(card)) return;
    const collection = card.closest('[data-service-collection]');
    const tab = tabs.find((item) => item.getAttribute('aria-controls') === collection?.id);
    if (tab) activateTab(tab);
    if (collection) {
      collection.classList.add('is-expanded');
      const button = collection.querySelector('[data-service-expand]');
      const label = button?.querySelector('[data-expand-label]');
      button?.setAttribute('aria-expanded', 'true');
      if (label) label.textContent = 'Show fewer services';
    }
    card.tabIndex = -1;
    window.requestAnimationFrame(() => {
      card.classList.add('is-search-target');
      card.scrollIntoView({ behavior: 'smooth', block: 'center' });
      card.focus({ preventScroll: true });
      window.setTimeout(() => card.classList.remove('is-search-target'), 3500);
    });
  };

  revealLinkedService();
  window.addEventListener('hashchange', revealLinkedService);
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

