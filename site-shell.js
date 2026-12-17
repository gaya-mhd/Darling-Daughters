const page = document.body.dataset.page || '';

const header = `
  <a class="skip-link" href="#main">Skip to main content</a>
  <div class="prototype-bar"><strong>Private staging prototype</strong><span>Synthetic data only · Not connected to the live website</span></div>
  <header class="site-header"><div class="container header-inner">
    <a class="brand" href="index.html" aria-label="Darling Daughters home"><img src="assets/logo.png" alt="Darling Daughters"></a>
    <button class="menu-button" type="button" data-menu-button aria-expanded="false" aria-controls="primary-nav"><span></span><span></span><span></span><span class="sr-only" data-menu-label>Open menu</span></button>
    <nav id="primary-nav" class="primary-nav" data-navigation aria-label="Primary navigation">
      <a href="index.html" data-nav-page="home">Home</a><a href="about.html" data-nav-page="about">About</a>
      <div class="nav-group"><button class="submenu-button" type="button" data-submenu-button aria-expanded="false" aria-controls="services-menu">Services</button><div id="services-menu" class="nav-dropdown">
        <a href="services.html" data-nav-page="services"><strong>All services</strong><span>Explore our complete support directory</span></a>
        <a href="ndis.html" data-nav-page="ndis"><strong>NDIS support overview</strong><span>Explore disability support pathways and services</span></a>
        <a href="ndis-support.html"><strong>Individual NDIS support</strong><span>Participant-led help with daily life and personal goals</span></a>
        <a href="support-at-home.html" data-nav-page="support-at-home"><strong>Support at Home</strong><span>Practical and clinical support in your own home</span></a>
        <a href="nursing-care.html"><strong>Nursing care</strong><span>Cross-service clinical care within assessed scope</span></a>
        <a href="sda-housing-partners.html" data-nav-page="sda-housing"><strong>SDA housing partners</strong><span>Independent housing options and separate support choices</span></a>
      </div></div>
      <a href="locations.html" data-nav-page="locations">Locations</a><a href="resources.html" data-nav-page="resources">Resources</a><a href="contact.html" data-nav-page="contact">Contact</a><a class="button button-small mobile-nav-referral" href="referral.html">Make a referral</a>
    </nav>
    <div class="header-actions"><a class="phone-link" href="tel:1800244449">1800 244 449</a><a class="button button-small" href="referral.html">Make a referral</a></div>
  </div></header>`;

const footer = `<footer class="site-footer"><div class="container footer-grid">
  <div class="footer-brand">
    <img src="assets/logo.png" alt="Darling Daughters">
    <p><strong>NDIS Registration Number</strong><br>4050130727</p>
    <p>Renee Support Services Pty Ltd<br>(trading as Darling Daughters)<br>ABN 90 664 036 113</p>
  </div>
  <nav class="footer-column footer-services" aria-labelledby="footer-services-title">
    <h2 id="footer-services-title">Our services</h2>
    <h3>Explore services</h3>
    <a href="services.html">All services</a>
    <a href="ndis.html">NDIS support overview</a>
    <a href="support-at-home.html">Support at Home</a>
    <h3>NDIS support</h3>
    <a href="ndis-support.html">Individual NDIS support</a>
    <a href="support-coordination.html">Support coordination</a>
    <a href="supported-living.html">Supported living</a>
    <h3>Support at Home</h3>
    <a href="in-home-aged-care.html">In-home aged care</a>
    <a href="household-support.html">Household support</a>
    <h3>Other pathways</h3>
    <a href="nursing-care.html">Nursing care</a>
    <a href="sda-housing-partners.html">SDA housing partners</a>
  </nav>
  <div class="footer-column footer-contact">
    <h2>Contact us</h2>
    <h3>Speak with us</h3>
    <a href="tel:1800244449">1800 244 449</a>
    <h3>Email us</h3>
    <a class="footer-email" href="mailto:info@darlingdaughterscare.com.au">info@darlingdaughterscare.com.au</a>
    <h3>Address</h3>
    <p>Office 121<br>135 Bamfield Road<br>Heidelberg Heights VIC 3081</p>
    <div class="footer-socials" aria-label="Darling Daughters social media">
      <a href="https://www.facebook.com/profile.php?id=61575578600674" target="_blank" rel="noopener noreferrer" aria-label="Darling Daughters on Facebook (opens in a new tab)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 8h3V4h-3c-3.3 0-5 2-5 5v2H6v4h3v7h4v-7h3.5l.5-4h-4V9c0-.7.3-1 1-1Z"/></svg></a>
      <a href="https://www.instagram.com/darlingdaughterscare/" target="_blank" rel="noopener noreferrer" aria-label="Darling Daughters on Instagram (opens in a new tab)"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.25"/><circle class="footer-social-fill" cx="17.4" cy="6.7" r="1"/></svg></a>
      <a href="https://www.linkedin.com/company/darlingdaughters" target="_blank" rel="noopener noreferrer" aria-label="Darling Daughters on LinkedIn (opens in a new tab)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8.5h4V21H5zM7 3a2.3 2.3 0 1 1 0 4.6A2.3 2.3 0 0 1 7 3Zm4 5.5h3.8v1.7h.1c.5-1 1.8-2.1 3.8-2.1 4 0 4.8 2.7 4.8 6.1V21h-4v-6c0-1.5 0-3.4-2.1-3.4s-2.4 1.6-2.4 3.3V21h-4z"/></svg></a>
    </div>
  </div>
  <div class="footer-column footer-hours">
    <h2>Business hours</h2>
    <p>Our care services operate 24 hours every day.</p>
    <h3>Office hours</h3>
    <p>Mon – Fri: 9:00am – 5:00pm<br>Sat – Sun: Closed</p>
    <h2 class="footer-policies-title">Policies</h2>
    <a class="footer-arrow-link" href="privacy-policy.html">Privacy Policy</a>
    <a class="footer-arrow-link" href="terms-and-conditions.html">Terms &amp; Conditions</a>
  </div>
  <div class="footer-column footer-acknowledgement">
    <h2>Acknowledgement</h2>
    <p>Darling Daughters acknowledges the Traditional Owners of the land on which we work and pays respect to elders past, present and emerging.</p>
    <div class="footer-flags">
      <img src="assets/acknowledgement-aboriginal-flag.jpg" alt="Aboriginal flag" loading="lazy" decoding="async">
      <img src="assets/acknowledgement-torres-strait-islander-flag.jpg" alt="Torres Strait Islander flag" loading="lazy" decoding="async">
    </div>
    <img class="footer-ndis-mark" src="assets/love-ndis.png" alt="I love NDIS" loading="lazy" decoding="async">
  </div>
</div><div class="footer-lower"><div class="container footer-bottom"><span>Copyright © <span data-year></span> Darling Daughters. All rights reserved.</span><span>Private staging prototype</span></div></div></footer>`;

const headerTarget = document.querySelector('[data-site-header]');
const footerTarget = document.querySelector('[data-site-footer]');
if (headerTarget) headerTarget.outerHTML = header;
if (footerTarget) footerTarget.outerHTML = footer;
document.body.dataset.page = page;

if (!document.querySelector('[data-search-assistant]')) {
  const assistantMount = document.createElement('div');
  assistantMount.dataset.searchAssistant = '';
  document.body.append(assistantMount);
}

if (!document.querySelector('script[data-search-assistant-script]')) {
  const assistantScript = document.createElement('script');
  assistantScript.src = 'search-assistant.js';
  assistantScript.dataset.searchAssistantScript = '';
  document.body.append(assistantScript);
}

if (!document.querySelector('script[data-accessibility-widget-script]')) {
  const accessibilityScript = document.createElement('script');
  accessibilityScript.src = 'accessibility-widget.js';
  accessibilityScript.defer = true;
  accessibilityScript.dataset.accessibilityWidgetScript = '';
  document.body.append(accessibilityScript);
}