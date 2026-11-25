import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const pages = ['index.html', 'about.html', 'services.html', 'ndis.html', 'sda-housing-partners.html', 'support-at-home.html', 'locations.html', 'resources.html', 'contact.html', 'referral.html', 'privacy-policy.html', 'terms-and-conditions.html', 'dashboard.html', 'illustration-review.html'];
const supportFiles = ['styles.css', 'illustration-review.css', 'app.js', 'site-shell.js', 'referral.js', 'dashboard.js', 'server.js'];
const failures = [];
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');

for (const file of [...pages, ...supportFiles]) {
  if (!fs.existsSync(path.join(root, file))) failures.push(`Missing ${file}`);
}

const titles = new Set();
for (const page of pages) {
  const html = read(page);
  const title = html.match(/<title>(.*?)<\/title>/)?.[1];
  if (!html.includes('noindex,nofollow,noarchive')) failures.push(`${page} must be noindex`);
  if (!title) failures.push(`${page} is missing a title`);
  else if (titles.has(title)) failures.push(`${page} has a duplicate title: ${title}`);
  else titles.add(title);

  for (const match of html.matchAll(/href="([^"#]+\.html)(?:#[^"]*)?"/g)) {
    if (!fs.existsSync(path.join(root, match[1]))) failures.push(`${page} links to missing ${match[1]}`);
  }
}

const shell = read('site-shell.js');
const homepage = read('index.html');
const about = read('about.html');
const sda = read('sda-housing-partners.html');
const illustrationReview = read('illustration-review.html');
const referral = read('referral.html');
const referralJs = read('referral.js');
const privacy = read('privacy-policy.html');
const terms = read('terms-and-conditions.html');
const css = read('styles.css');
const app = read('app.js');

const checks = [
  [(referral.match(/data-step=/g) || []).length === 6, 'Referral must have six steps'],
  [referral.includes('synthetic information only'), 'Referral must warn about synthetic data'],
  [referralJs.includes('localStorage'), 'Prototype referrals must use browser-local storage'],
  [!referralJs.includes('fetch('), 'Referral prototype must not call a remote endpoint'],
  [css.includes('@media (max-width: 620px)'), 'Mobile breakpoint must exist'],
  [css.includes('prefers-reduced-motion'), 'Reduced-motion support must exist'],
  [css.includes('.nav-dropdown'), 'Desktop service dropdown styling must exist'],
  [app.includes('data-submenu-button'), 'Submenu behaviour must exist'],
  [app.includes('data-accordion'), 'FAQ accordion behaviour must exist'],
  [shell.includes('Renee Support Services Pty Ltd') && shell.includes('ABN 90 664 036 113') && shell.includes('4050130727'), 'Shared footer must include verified legal and NDIS registration details'],
  [shell.includes('tel:1800244449') && shell.includes('mailto:info@darlingdaughterscare.com.au') && shell.includes('Office 121') && shell.includes('135 Bamfield Road'), 'Shared footer must include verified contact details'],
  [shell.includes('Our care services operate 24 hours every day.') && shell.includes('Mon – Fri: 9:00am – 5:00pm') && shell.includes('Sat – Sun: Closed'), 'Shared footer must include care and office hours'],
  [shell.includes('acknowledges the Traditional Owners of the land on which we work') && shell.includes('elders past, present and emerging'), 'Shared footer must include the current Acknowledgement of Country'],
  [['facebook.com/profile.php?id=61575578600674', 'instagram.com/darlingdaughterscare', 'linkedin.com/company/darlingdaughters'].every((destination) => shell.includes(destination)), 'Shared footer must include all verified social profiles'],
  [shell.includes('href="privacy-policy.html"') && shell.includes('href="terms-and-conditions.html"'), 'Shared footer must link to local policy pages'],
  [!shell.includes('darlingdaughterscare.com.au/privacy-policy') && !shell.includes('?page_id=24'), 'Shared footer must not send policy visitors back to production'],
  [(shell.match(/target="_blank" rel="noopener noreferrer"/g) || []).length === 3, 'Only the three external social links should open in a new tab'],
  [shell.includes('href="services.html#nursing"') && shell.includes('href="support-at-home.html">In-home aged care'), 'Footer service links must use valid staging destinations'],
  [['acknowledgement-aboriginal-flag.jpg', 'acknowledgement-torres-strait-islander-flag.jpg', 'love-ndis.png'].every((file) => shell.includes(`assets/${file}`) && fs.existsSync(path.join(root, 'assets', file))), 'All local footer acknowledgement assets must exist'],
  [shell.includes('Private staging prototype'), 'Shared footer must retain the staging label'],
  [css.includes('.footer-socials a:focus-visible') && css.includes('.site-footer a:focus-visible'), 'Footer links must have visible keyboard focus styles'],
  [privacy.includes('Current production policy reproduced for staging review') && privacy.includes('Legal and operational approval is required before publication'), 'Privacy page must clearly identify its staging legal-review status'],
  [['Scope of this policy', 'Consent', 'What is personal information?', 'What information do we collect?', 'Why we collect and use information', 'Direct marketing', 'Access and correction', 'Privacy complaints', 'Overseas disclosure', 'How to contact us about privacy'].every((heading) => privacy.includes(heading)), 'Privacy page must include all substantive production policy sections'],
  [privacy.includes('Privacy Act 1988') && privacy.includes('Australian Privacy Principle 12') && privacy.includes('Office of the Australian Information Commissioner'), 'Privacy page must retain key statutory references from the production policy'],
  [privacy.includes('href="terms-and-conditions.html"') && terms.includes('href="privacy-policy.html"'), 'Local legal pages must cross-link to each other'],
  [terms.includes('Awaiting approved legal copy') && terms.includes('No contractual terms have been drafted or inferred'), 'Terms page must clearly state that approved legal copy is pending'],
  [terms.includes('Renee Support Services Pty Ltd') && terms.includes('<dt>ABN</dt><dd>90 664 036 113</dd>') && terms.includes('4050130727'), 'Terms review page must include verified operator details'],
  [terms.includes('does not contain operative contractual terms'), 'Terms review page must not present itself as operative legal terms'],
  [css.includes('.legal-layout') && css.includes('.legal-status-card') && css.includes('.legal-review-note'), 'Reusable legal-page styles must exist'],
  [homepage.includes('href="#support-options"'), 'Homepage hero must link directly to the support options'],
  [homepage.includes('Home Care') && homepage.includes('Private Care') && homepage.includes('OSS') && homepage.includes('SDA') && homepage.includes('NDIS'), 'Homepage must show all five service options'],
  [(homepage.match(/class="home-service-card/g) || []).length === 6, 'Homepage must have five service options and one guidance card'],
  [homepage.includes('Need help choosing?'), 'Homepage must include a guidance card'],
  [!homepage.includes('home-trust-strip'), 'Homepage must not include a separate trust strip'],
  [homepage.includes('hero-trust'), 'Homepage must include concise hero trust details'],
  [homepage.includes('Getting support should feel simple.') && (homepage.match(/class="home-process-card"/g) || []).length === 3, 'Homepage must include the three-step support process'],
  [homepage.includes('Let’s talk') && homepage.includes('Explore your options') && homepage.includes('Take the next step'), 'Homepage must include all three support step headings'],
  [homepage.includes('class="home-process-action"') && homepage.includes('href="contact.html">Start a conversation'), 'Homepage support process must include a clear contact action'],
  [!homepage.includes('25,000+') && !homepage.includes('250+') && !homepage.includes('50+') && !homepage.includes('Private staging sample figures only'), 'Homepage must not include synthetic impact statistics or their disclaimer'],
  [['cafe-companionship.webp', 'support-coordination.webp', 'walking-the-dog.webp'].every((file) => homepage.includes(`assets/home-process/${file}`) && fs.existsSync(path.join(root, 'assets', 'home-process', file))), 'Homepage must use all three approved optimised illustrations'],
  [(homepage.match(/loading="lazy" decoding="async"/g) || []).length === 3, 'Homepage process illustrations must use deferred decoding and loading'],
  [homepage.includes('Two people talking together at a café') && homepage.includes('Three people discussing support options around a laptop') && homepage.includes('Two people walking a dog together'), 'Homepage process illustrations must have meaningful alt text'],
  [homepage.includes('Onsite Shared Support (OSS)') && homepage.includes('Specialist Disability Accommodation (SDA)'), 'Homepage must explain OSS and SDA terminology'],
  [homepage.includes('home-service-consultation') && !homepage.includes('home-service-number">06'), 'Homepage consultation card must not appear as a numbered service'],
  [!homepage.includes('data-budget-calculator') && !homepage.includes('home-budget'), 'Homepage must not include the removed budget calculator'],
  [!app.includes('budgetPrototypeConfig') && !app.includes('frequencyMultipliers'), 'Removed calculator logic must not remain in shared JavaScript'],
  [css.includes('.home-process-grid') && css.includes('.home-process-illustration') && !css.includes('.home-impact-grid'), 'Homepage process styles must replace obsolete impact styles'],
  [!homepage.toLowerCase().includes('geelong'), 'Homepage source must not mention Geelong'],
  [!shell.toLowerCase().includes('geelong'), 'Shared footer must not introduce an unverified Geelong service-area claim'],
  [shell.includes('support-at-home.html'), 'Shared navigation must link to Support at Home'],
  [shell.includes('locations.html'), 'Shared navigation must link to Locations'],
  [shell.includes('resources.html'), 'Shared navigation must link to Resources'],
  [shell.includes('contact.html'), 'Shared navigation must link to Contact'],
  [(homepage.match(/<section/g) || []).length === 4, 'Homepage must remain focused on hero, services, process and contact'],
  [about.includes('Rhea Dhir') && about.includes('Founder and Director'), 'About page must include the verified founder profile'],
  [about.includes('assets/rhea-dhir-founder.jpeg'), 'About page must use the local founder portrait'],
  [fs.existsSync(path.join(root, 'assets', 'rhea-dhir-founder.jpeg')), 'Founder portrait asset must exist'],
  [about.includes('Multicultural Innovation Business Leader'), 'About page must include the founder recognition'],
  [about.includes('tribute to Rhea’s two daughters'), 'About page must explain the Darling Daughters name'],
  [!about.includes('assets/community.jpg'), 'About page must not use the incorrect community image'],
  [!about.includes('quote-panel'), 'About page must not include the old philosophy quote'],
  [!about.toLowerCase().includes('geelong'), 'About page source must not mention Geelong'],
  [(about.match(/class="award-card(?: |")/g) || []).length === 8, 'About page must include eight verified award cards'],
  [(about.match(/class="award-result">Winner/g) || []).length === 5, 'Awards carousel must include five winners'],
  [(about.match(/class="award-result">Finalist/g) || []).length === 3, 'Awards carousel must include three finalists'],
  [about.includes('data-carousel-track') && about.includes('data-carousel-prev') && about.includes('data-carousel-next'), 'Awards carousel must include track and controls'],
  [about.includes('aria-live="polite"'), 'Awards carousel must include an accessible live status'],
  [app.includes("document.querySelectorAll('[data-carousel]')") && app.includes('track.scrollTo'), 'Awards carousel behaviour must exist'],
  [css.includes('.awards-track') && css.includes('scroll-snap-type: x mandatory'), 'Awards carousel touch scrolling styles must exist'],
  [['award-super-excellence-2025.png', 'award-australian-achiever-2025.webp', 'award-small-business-finalist-2025.png', 'award-global-woman-2025.png', 'award-ausmumpreneur-finalist-2025.png'].every((file) => fs.existsSync(path.join(root, 'assets', file))), 'All official award artwork assets must exist'],
  [(illustrationReview.match(/class="comparison-card"/g) || []).length === 8, 'Illustration review must compare eight priority scenes'],
  [illustrationReview.includes('spot-120') && illustrationReview.includes('spot-160') && illustrationReview.includes('spot-200'), 'Illustration review must include 120, 160 and 200 pixel scale tests'],
  [(illustrationReview.match(/class="surface /g) || []).length === 4, 'Illustration review must include four surface tests'],
  [(illustrationReview.match(/class="spot-card /g) || []).length === 2, 'Illustration review must include two component mock-ups'],
  [!shell.includes('illustration-review.html'), 'Illustration review must remain outside the shared navigation'],
  [['neighbourhood-walk.png', 'grocery-shopping.png', 'cooking-together.png', 'public-transport.png', 'support-coordination.png', 'nursing-support.png', 'chess-companionship.png', 'group-art-activity.png'].every((file) => fs.existsSync(path.join(root, 'assets', 'illustration-spots', 'original', file)) && fs.existsSync(path.join(root, 'assets', 'illustration-spots', 'repaired', file))), 'All original and repaired spot illustration assets must exist'],
  [shell.includes('sda-housing-partners.html') && homepage.includes('href="sda-housing-partners.html"'), 'Shared navigation and homepage SDA card must link to SDA housing partners'],
  [sda.includes('Housing and support are separate decisions') && sda.includes('free to choose their housing provider and their support provider separately'), 'SDA page must clearly separate housing and support choices'],
  [sda.includes('independent SDA providers') && sda.includes('relevant housing provider'), 'SDA page must attribute property responsibilities to independent housing providers'],
  [(sda.match(/data-accordion/g) || []).length === 12, 'SDA page must include six accessible FAQ accordions'],
  [!sda.includes('images.unsplash.com') && !sda.includes('available now') && !sda.includes('43 suburbs'), 'SDA page must not use remote demo images or unverified availability claims'],
  [css.includes('.sda-role-grid') && css.includes('.sda-steps'), 'SDA responsive component styles must exist']
];

for (const [passes, message] of checks) if (!passes) failures.push(message);

if (failures.length) {
  console.error(`FAILED (${failures.length})`);
  failures.forEach((failure) => console.error(`- ${failure}`));
  process.exit(1);
}

console.log(`PASS: ${pages.length} pages, ${supportFiles.length} support files and ${checks.length} multi-page checks validated.`);