(function () {
  'use strict';

  const VERSION = 'v1.8.0';
  const defaultAssetBase = `assets/vendor/accessible-web-widget/${VERSION}`;
  const config = {
    assetBase: defaultAssetBase,
    vendorScriptUrl: `${defaultAssetBase}/accessible-web-widget.min.js`,
    loadVendor: true,
    ...(window.DarlingDaughtersAccessibilityConfig || {})
  };
  const assetBase = String(config.assetBase || defaultAssetBase).replace(/\/$/, '');
  const POSITION_KEY = 'dd-accessibility-launcher-y';
  const VIEWPORT_MARGIN = 16;
  const DRAG_THRESHOLD = 6;

  window.AccessibleWebWidgetOptions = {
    ...(window.AccessibleWebWidgetOptions || {}),
    position: 'bottom-left',
    offset: [16, 16],
    size: '48px',
    lang: 'en',
    icon: 'default',
    menuFont: 'system',
    readableFontUrls: {
      dyslexic: `${assetBase}/fonts/OpenDyslexic3-Regular.woff`,
      legible: `${assetBase}/fonts/AtkinsonHyperlegible-Regular.woff2`,
      lexend: `${assetBase}/fonts/Lexend-Regular.woff2`
    },
    hideAttribution: true,
    devTools: false,
    theme: {
      primaryColor: '#702a7e',
      primaryColorLight: '#9550a2',
      primaryColorDark: '#4c1858',
      focusRingColor: '#d89b2b',
      zIndex: 100020
    }
  };

  const closeSearch = () => window.DarlingDaughtersSearchInstance?.close(false);
  const widgetInstance = () => window.AccessibleWebWidget?.instance;

  function storedRatio() {
    try {
      const value = Number.parseFloat(window.localStorage.getItem(POSITION_KEY));
      return Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : null;
    } catch {
      return null;
    }
  }

  function saveRatio(value) {
    try {
      window.localStorage.setItem(POSITION_KEY, String(value));
    } catch {
      // The launcher remains movable for this page when storage is unavailable.
    }
  }

  function viewportHeight() {
    return window.visualViewport?.height || window.innerHeight;
  }

  function viewportTop() {
    return window.visualViewport?.offsetTop || 0;
  }

  function launcherBounds(launcher) {
    const height = launcher.getBoundingClientRect().height || 48;
    const min = viewportTop() + VIEWPORT_MARGIN;
    return { min, max: Math.max(min, viewportTop() + viewportHeight() - height - VIEWPORT_MARGIN) };
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function setupVerticalLauncher(host) {
    const root = host.shadowRoot || host;
    const launcher = root.querySelector('.acc-toggle-btn');
    if (!launcher || launcher.dataset.ddVerticalDrag === 'true') return;

    launcher.dataset.ddVerticalDrag = 'true';
    launcher.style.left = `${VIEWPORT_MARGIN}px`;
    launcher.style.right = 'auto';
    launcher.style.touchAction = 'none';
    launcher.style.cursor = 'ns-resize';
    launcher.title = 'Open accessibility menu. Drag up or down to move.';

    let ratio = storedRatio();
    let pointerId = null;
    let startY = 0;
    let startTop = 0;
    let dragging = false;
    let suppressClickUntil = 0;

    const currentTop = () => {
      const inlineTop = Number.parseFloat(launcher.style.top);
      return Number.isFinite(inlineTop) ? inlineTop : launcher.getBoundingClientRect().top;
    };
    const setTop = (top) => {
      const bounds = launcherBounds(launcher);
      const nextTop = clamp(top, bounds.min, bounds.max);
      launcher.style.top = `${nextTop}px`;
      launcher.style.bottom = 'auto';
      launcher.style.left = `${VIEWPORT_MARGIN}px`;
      launcher.style.right = 'auto';
      return { ...bounds, top: nextTop };
    };
    const applyRatio = () => {
      const bounds = launcherBounds(launcher);
      if (ratio === null) {
        const positioned = setTop(currentTop());
        ratio = positioned.max === positioned.min ? 0 : (positioned.top - positioned.min) / (positioned.max - positioned.min);
        return;
      }
      setTop(bounds.min + ratio * (bounds.max - bounds.min));
    };
    const prepareWidgetUi = () => {
      const moveControl = root.querySelector('.acc-more-move');
      if (moveControl) {
        moveControl.hidden = true;
        moveControl.setAttribute('aria-hidden', 'true');
      }
      const menu = root.querySelector('.acc-menu');
      if (menu) {
        menu.style.left = 'var(--acc-menu-inline-gap, 12px)';
        menu.style.right = 'auto';
      }
    };

    launcher.addEventListener('pointerdown', (event) => {
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      pointerId = event.pointerId;
      startY = event.clientY;
      startTop = currentTop();
      dragging = false;
      launcher.setPointerCapture?.(pointerId);
    });
    launcher.addEventListener('pointermove', (event) => {
      if (event.pointerId !== pointerId) return;
      const deltaY = event.clientY - startY;
      if (!dragging && Math.abs(deltaY) < DRAG_THRESHOLD) return;
      dragging = true;
      event.preventDefault();
      setTop(startTop + deltaY);
    });
    const finishDrag = (event) => {
      if (event.pointerId !== pointerId) return;
      if (launcher.hasPointerCapture?.(pointerId)) launcher.releasePointerCapture(pointerId);
      pointerId = null;
      if (!dragging) return;
      const bounds = launcherBounds(launcher);
      const top = clamp(currentTop(), bounds.min, bounds.max);
      ratio = bounds.max === bounds.min ? 0 : (top - bounds.min) / (bounds.max - bounds.min);
      saveRatio(ratio);
      suppressClickUntil = Date.now() + 600;
      dragging = false;
    };
    launcher.addEventListener('pointerup', finishDrag);
    launcher.addEventListener('pointercancel', finishDrag);
    launcher.addEventListener('click', (event) => {
      if (Date.now() >= suppressClickUntil) return;
      event.preventDefault();
      event.stopImmediatePropagation();
    }, true);

    const reapplyPosition = () => applyRatio();
    window.addEventListener('resize', reapplyPosition, { passive: true });
    window.visualViewport?.addEventListener('resize', reapplyPosition, { passive: true });
    window.visualViewport?.addEventListener('scroll', reapplyPosition, { passive: true });
    root.addEventListener('click', () => window.setTimeout(prepareWidgetUi, 0));
    new MutationObserver(prepareWidgetUi).observe(root, { childList: true, subtree: true });
    prepareWidgetUi();
    applyRatio();
  }

  function watchForLauncher() {
    const connect = () => {
      const host = document.getElementById('acc-widget-host');
      if (!host) return false;
      setupVerticalLauncher(host);
      return true;
    };
    if (connect()) return;
    const observer = new MutationObserver(() => {
      if (connect()) observer.disconnect();
    });
    observer.observe(document.documentElement, { childList: true, subtree: true });
  }

  document.addEventListener('dd:search-open', () => widgetInstance()?.close());
  document.addEventListener('click', (event) => {
    if (event.composedPath().some((node) => node?.id === 'acc-widget-host')) closeSearch();
  }, true);
  watchForLauncher();

  window.DarlingDaughtersAccessibility = {
    open() {
      closeSearch();
      return widgetInstance()?.open() || false;
    },
    close() {
      widgetInstance()?.close();
    },
    toggle() {
      closeSearch();
      widgetInstance()?.toggle();
    }
  };

  if (config.loadVendor !== false && !document.querySelector('script[data-accessibility-widget-vendor]')) {
    const script = document.createElement('script');
    script.src = config.vendorScriptUrl || `${assetBase}/accessible-web-widget.min.js`;
    script.defer = true;
    script.dataset.accessibilityWidgetVendor = VERSION;
    document.head.append(script);
  }
})();