import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const failures = [];
const required = [
  'README.md',
  'docs/STAGING-IMPLEMENTATION.md',
  'docs/ROUTE-MAP.md',
  'docs/PUBLISH-ACCEPTANCE.md',
  'themes/darling-daughters-astra-child/style.css',
  'themes/darling-daughters-astra-child/functions.php',
  'themes/darling-daughters-astra-child/header.php',
  'themes/darling-daughters-astra-child/footer.php',
  'themes/darling-daughters-astra-child/index.php',
  'themes/darling-daughters-astra-child/page.php',
  'themes/darling-daughters-astra-child/assets/js/navigation.js',
  'plugins/darling-daughters-site-tools/darling-daughters-site-tools.php',
  'plugins/darling-daughters-site-tools/uninstall.php',
  'plugins/darling-daughters-site-tools/assets/site-config.js',
  'plugins/darling-daughters-site-tools/assets/search-assistant.js',
  'plugins/darling-daughters-site-tools/assets/search-assistant.css',
  'plugins/darling-daughters-site-tools/assets/accessibility-widget.js',
  'plugins/darling-daughters-site-tools/assets/vendor/accessible-web-widget/v1.8.0/accessible-web-widget.min.js',
  'plugins/darling-daughters-site-tools/assets/vendor/accessible-web-widget/v1.8.0/LICENSE',
  'plugins/darling-daughters-site-tools/assets/vendor/accessible-web-widget/v1.8.0/DISCLAIMER.md',
  'plugins/darling-daughters-site-tools/assets/vendor/accessible-web-widget/v1.8.0/SHA256SUMS.txt',
  'plugins/darling-daughters-site-tools/assets/vendor/accessible-web-widget/v1.8.0/fonts/OpenDyslexic3-Regular.woff',
  'plugins/darling-daughters-site-tools/assets/vendor/accessible-web-widget/v1.8.0/fonts/AtkinsonHyperlegible-Regular.woff2',
  'plugins/darling-daughters-site-tools/assets/vendor/accessible-web-widget/v1.8.0/fonts/Lexend-Regular.woff2',
  'plugins/darling-daughters-site-tools/assets/vendor/accessible-web-widget/v1.8.0/fonts/LICENSE.txt'
];

const read = (relative) => fs.readFileSync(path.join(root, relative), 'utf8');

for (const relative of required) {
  if (!fs.existsSync(path.join(root, relative))) failures.push(`Missing ${relative}`);
}

if (!failures.length) {
  const themeCss = read('themes/darling-daughters-astra-child/style.css');
  const themeFunctions = read('themes/darling-daughters-astra-child/functions.php');
  const header = read('themes/darling-daughters-astra-child/header.php');
  const footer = read('themes/darling-daughters-astra-child/footer.php');
  const plugin = read('plugins/darling-daughters-site-tools/darling-daughters-site-tools.php');
  const assistant = read('plugins/darling-daughters-site-tools/assets/search-assistant.js');
  const assistantCss = read('plugins/darling-daughters-site-tools/assets/search-assistant.css');
  const accessibility = read('plugins/darling-daughters-site-tools/assets/accessibility-widget.js');
  const routes = [...plugin.matchAll(/'([A-Za-z]+)'\s*=>\s*'[^']+'/g)].map((match) => match[1]);
  const expectedRoutes = ['home','services','ndis','ndisSupport','supportAtHome','personalCare','communityAccess','supportCoordination','capacityBuilding','supportedLiving','householdSupport','nursingCare','agedCare','sda','locations','resources','contact','referral','privacy','terms'];

  const checks = [
    [themeCss.includes('Template: astra'), 'Child theme must declare Astra as its parent'],
    [themeCss.includes('--dd-plum-900') && themeCss.includes('prefers-reduced-motion'), 'Child theme must include design tokens and reduced-motion support'],
    [themeFunctions.includes("register_nav_menus") && themeFunctions.includes("'primary'") && themeFunctions.includes("'footer'"), 'Child theme must register primary and footer menus'],
    [header.includes('wp_body_open()') && header.includes('data-dd-menu-toggle') && header.includes('dd-staging-bar'), 'Header must include WordPress hooks, accessible navigation and staging state'],
    [footer.includes('wp_footer()') && footer.includes("dd_site_tools_route( 'privacy' )") && footer.includes("dd_site_tools_route( 'terms' )"), 'Footer must include WordPress hooks and configured legal routes'],
    [plugin.includes("'staging_enabled'   => '1'") && plugin.includes("'search_enabled'    => '0'") && plugin.includes("'accessibility_enabled' => '0'") && plugin.includes("'forms_enabled'     => '0'"), 'Plugin safety defaults must remain staging-first and accessibility must be opt-in'],
    [plugin.includes('X-Robots-Tag: noindex, nofollow, noarchive') && plugin.includes("add_filter( 'wp_robots'"), 'Plugin must protect staging from indexing at header and metadata levels'],
    [plugin.includes("0 !== strpos( $api_url, 'https://' )") && plugin.includes('contactEndpoint') && plugin.includes('referralEndpoint'), 'Plugin must require HTTPS and expose only public API endpoints'],
    [!plugin.includes('POWER_AUTOMATE_SHARED_SECRET') && !plugin.includes('CONTACT_POWER_AUTOMATE_URL') && !plugin.includes('REFERRAL_POWER_AUTOMATE_URL'), 'WordPress package must not accept or expose backend secrets'],
    [expectedRoutes.every((route) => routes.includes(route)), 'Plugin must define every approved route key'],
    [assistant.includes('window.DarlingDaughtersSearchConfig') && assistant.includes("document.querySelector('[data-dd-menu-toggle]')"), 'Search assistant must use WordPress configuration and child-theme navigation hooks'],
    [assistant.includes('localStorage') === false && assistant.includes('sessionStorage') === false && assistant.includes('fetch(') === false, 'Search assistant must remain browser-local without storage or requests'],
    [assistantCss.includes('.search-assistant-panel') && assistantCss.includes('var(--dd-plum-900)') && assistantCss.includes('@media (max-width: 620px)'), 'Search assistant must include scoped responsive WordPress styles'],
    [plugin.includes("dd_site_tools_option( 'accessibility_enabled', '0' )") && plugin.includes("'dd-accessibility-widget'") && plugin.includes("'1.8.0'"), 'Plugin must conditionally enqueue the pinned local accessibility widget'],
    [accessibility.includes("position: 'bottom-left'") && accessibility.includes("menuFont: 'system'") && accessibility.includes('devTools: false') && !accessibility.includes('accessibleweb.pages.dev'), 'WordPress accessibility wrapper must use approved local production configuration'],
    [accessibility.includes("const POSITION_KEY = 'dd-accessibility-launcher-y'") && accessibility.includes("launcher.addEventListener('pointermove'") && accessibility.includes('deltaY = event.clientY - startY') && !accessibility.includes('deltaX'), 'WordPress accessibility launcher must move on the Y axis only'],
    [accessibility.includes('moveControl.hidden = true') && accessibility.includes('saveRatio(ratio)') && accessibility.includes('suppressClickUntil') && accessibility.includes('window.visualViewport?.offsetTop'), 'WordPress accessibility launcher must disable horizontal movement, support zoomed viewports and safely persist pointer dragging'],
    [assistant.includes("new CustomEvent('dd:search-open')") && accessibility.includes("document.addEventListener('dd:search-open'"), 'WordPress search and accessibility panels must coordinate'],
  ];

  for (const [passed, message] of checks) if (!passed) failures.push(message);

  for (const relative of required.filter((file) => file.endsWith('.php'))) {
    const source = read(relative);
    if (!source.includes('<?php')) failures.push(`${relative} is missing a PHP opening tag`);
  }
}

if (failures.length) {
  console.error(`FAIL: ${failures.length} WordPress migration package check(s) failed.`);
  failures.forEach((failure) => console.error(`- ${failure}`));
  process.exitCode = 1;
} else {
  console.log(`PASS: ${required.length} WordPress migration files and safety/integration checks validated.`);
}
