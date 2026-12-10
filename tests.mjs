import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const individualServicePages = ['personal-care.html', 'community-access.html', 'support-coordination.html', 'nursing-care.html', 'household-support.html', 'supported-living.html', 'capacity-building.html', 'in-home-aged-care.html'];
const servicePages = [...individualServicePages, 'ndis-support.html'];
const pages = ['index.html', 'about.html', 'services.html', 'ndis.html', 'sda-housing-partners.html', 'support-at-home.html', ...servicePages, 'locations.html', 'resources.html', 'contact.html', 'referral.html', 'privacy-policy.html', 'terms-and-conditions.html', 'dashboard.html', 'illustration-review.html'];
const publicPages = pages.filter((page) => !['dashboard.html', 'illustration-review.html'].includes(page));
const supportFiles = ['styles.css', 'illustration-review.css', 'app.js', 'site-shell.js', 'search-assistant.js', 'referral.js', 'dashboard.js', 'form-backend.js', 'server.js', 'test-runner.mjs'];
const emDashAuditFiles = [...pages, ...supportFiles, 'tests.mjs', 'assets/Darling_Daughters_20_Illustrations/Darling_Daughters_20_Individual_Illustrations/README.txt'];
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
  for (const match of html.matchAll(/src="([^":]+)"/g)) {
    if (!fs.existsSync(path.join(root, match[1]))) failures.push(`${page} references missing asset ${match[1]}`);
  }
}

const shell = read('site-shell.js');
for (const match of shell.matchAll(/href="([^"#]+\.html)(?:#[^"]*)?"/g)) {
  if (!fs.existsSync(path.join(root, match[1]))) failures.push(`site-shell.js links to missing ${match[1]}`);
}
const homepage = read('index.html');
const about = read('about.html');
const sda = read('sda-housing-partners.html');
const services = read('services.html');
const ndis = read('ndis.html');
const supportAtHome = read('support-at-home.html');
const inHomeAgedCare = read('in-home-aged-care.html');
const personalCare = read('personal-care.html');
const householdSupport = read('household-support.html');
const supportedLiving = read('supported-living.html');
const ndisSupport = read('ndis-support.html');
const supportCoordination = read('support-coordination.html');
const capacityBuilding = read('capacity-building.html');
const communityAccess = read('community-access.html');
const nursingCare = read('nursing-care.html');
const illustrationReview = read('illustration-review.html');
const referral = read('referral.html');
const contact = read('contact.html');
const referralJs = read('referral.js');
const privacy = read('privacy-policy.html');
const terms = read('terms-and-conditions.html');
const css = read('styles.css');
const app = read('app.js');
const searchAssistant = read('search-assistant.js');
const server = read('server.js');
const formBackend = read('form-backend.js');
const serviceCardTitles = [...services.matchAll(/class="illustrated-service-card"[^>]*>[\s\S]*?<h4>(.*?)<\/h4>/g)].map((match) => match[1]);
const serviceCardImages = [...services.matchAll(/class="illustrated-service-card"[^>]*>[\s\S]*?<img src="assets\/services\/optimised\/([^"]+)"/g)].map((match) => match[1]);
const individualServiceArt = individualServicePages.map((file) => read(file).match(/Website_Optimized_WEBP_1200x900\/(\d+_[^"]+\.webp)/)?.[1]);

const checks = [
  [(referral.match(/data-step=/g) || []).length === 6, 'Referral must have six steps'],
  [referral.includes('only provide information you are authorised to share'), 'Referral must explain information-sharing authority'],
  [!referralJs.includes('localStorage') && referralJs.includes("fetch('/api/referrals'"), 'Referrals must use the server API rather than browser-local storage'],
  [app.includes("fetch('/api/contact'") && contact.includes('hello@darlingdaughterscare.com.au'), 'Contact enquiries must use the server API and identify the destination inbox'],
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
  [['services.html', 'ndis.html', 'support-at-home.html', 'in-home-aged-care.html', 'household-support.html', 'ndis-support.html', 'support-coordination.html', 'supported-living.html', 'nursing-care.html', 'sda-housing-partners.html'].every((file) => shell.includes(`href="${file}"`)), 'Footer service hierarchy must use dedicated overview and detail destinations'],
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
  [homepage.includes('From enquiry to an agreed service.') && (homepage.match(/class="home-process-card"/g) || []).length === 3, 'Homepage must include the three-step support process'],
  [homepage.includes('Describe the support') && homepage.includes('We check the details') && homepage.includes('Agree before starting'), 'Homepage must include all three practical support step headings'],
  [homepage.includes('class="home-process-action"') && homepage.includes('href="contact.html">Send an enquiry'), 'Homepage support process must include a clear contact action'],
  [!homepage.includes('25,000+') && !homepage.includes('250+') && !homepage.includes('50+') && !homepage.includes('Private staging sample figures only'), 'Homepage must not include synthetic impact statistics or their disclaimer'],
  [homepage.includes('assets/home-process/cafe-companionship.webp') && homepage.includes('17_Employment_Learning.webp') && homepage.includes('assets/home-process/walking-the-dog.webp'), 'Homepage must use all three approved optimised illustrations'],
  [(homepage.match(/loading="lazy" decoding="async"/g) || []).length === 3, 'Homepage process illustrations must use deferred decoding and loading'],
  [homepage.includes('Two people talking together at a café') && homepage.includes('Two people exploring learning and support options together') && homepage.includes('Two people walking a dog together'), 'Homepage process illustrations must have meaningful alt text'],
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
  [about.includes('Darling Daughters was founded by Rhea Dhir') && about.includes('Named in tribute to her daughters'), 'About story must use the approved founder and company-name facts'],
  [about.includes('Darling Daughters was named in tribute to Rhea’s daughters'), 'Founder section must explain the Darling Daughters name'],
  [about.includes('about-home-care.jpg" width="1024" height="683"') && about.includes('fetchpriority="high"') && about.includes('rhea-dhir-founder.jpeg" width="735" height="1024"') && about.includes('loading="lazy"'), 'About photographs must declare dimensions and appropriate loading priority'],
  [!about.includes('assets/community.jpg'), 'About page must not use the incorrect community image'],
  [!about.includes('quote-panel'), 'About page must not include the old philosophy quote'],
  [!about.toLowerCase().includes('geelong'), 'About page source must not mention Geelong'],
  [(about.match(/class="award-card(?: |")/g) || []).length === 8, 'About page must include eight verified award cards'],
  [(about.match(/class="award-result">Winner/g) || []).length === 5, 'Awards carousel must include five winners'],
  [(about.match(/class="award-result">Finalist/g) || []).length === 3, 'Awards carousel must include three finalists'],
  [about.includes('data-carousel-track') && about.includes('data-carousel-prev') && about.includes('data-carousel-next'), 'Awards carousel must include track and controls'],
  [about.includes('aria-live="polite"'), 'Awards carousel must include an accessible live status'],
  [(about.match(/aria-label="Award \d of 8:/g) || []).length === 8, 'Every award card must have an accessible position and title'],
  [(about.match(/<img src="assets\/award-[^>]+loading="lazy" decoding="async"/g) || []).length === 4 && about.includes('award-super-excellence-2025.png" width="1000" height="500" alt="Australian Super Excellence Awards 2025 winner artwork" decoding="async"'), 'The first visible official award must load immediately and the remaining four must be deferred'],
  [(about.match(/<img src="assets\/award-[^>]+ width="\d+" height="\d+"/g) || []).length === 5, 'All official award images must declare intrinsic dimensions'],
  [about.includes('award-art-wide') && about.includes('award-art-square') && about.includes('award-art-portrait') && about.includes('award-art-branded'), 'Award artwork must use shape-specific presentation classes'],
  [(about.match(/class="award-art award-art-branded/g) || []).length === 3, 'Three awards without official local artwork must use branded fallback panels'],
  [about.includes('awards-swipe-hint') && about.includes('Swipe or use the arrow keys to explore'), 'Awards carousel must provide mobile interaction guidance'],
  [app.includes("document.querySelectorAll('[data-carousel]')") && app.includes('track.scrollTo') && app.includes('window.innerWidth <= 850'), 'Awards carousel behaviour and responsive count must match CSS breakpoints'],
  [css.includes('.awards-track') && css.includes('scroll-snap-type: x mandatory') && css.includes('.award-art-wide') && css.includes('.award-art-portrait'), 'Awards carousel and artwork fitting styles must exist'],
  [['award-super-excellence-2025.png', 'award-australian-achiever-2025.webp', 'award-small-business-finalist-2025.png', 'award-global-woman-2025.png', 'award-ausmumpreneur-finalist-2025.png'].every((file) => fs.existsSync(path.join(root, 'assets', file))), 'All official award artwork assets must exist'],
  [(about.match(/class="about-principle-card"/g) || []).length === 4 && about.includes('How we work'), 'About page must use one concise four-card principles section'],
  [['We listen first', 'We build consistency', 'We work responsibly', 'We adapt with you'].every((value) => about.includes(`<h3>${value}</h3>`)), 'About values must retain their approved names and order'],
  [about.includes('We take time to understand each person’s needs') && about.includes('Familiar routines and reliable support') && about.includes('We approach our responsibilities with professionalism') && about.includes('Needs and circumstances can change'), 'About values must use the approved concise descriptions'],
  [css.includes('.about-principles::before') && css.includes('border: 52px solid rgba(112,42,126,.045)') && css.includes('.about-principles .section-heading { margin-bottom: 42px; }'), 'About values section must include the restrained arch and tightened heading spacing'],
  [css.includes('.about-principle-card > span') && css.includes('box-shadow: 0 0 0 5px rgba(255,255,255,.62)') && css.includes('@media (hover: hover)'), 'About value markers and cards must use restrained emphasis and hover treatment'],
  [!about.includes('about-promises') && !about.includes('about-expectations') && !css.includes('.expectation-list'), 'Overlapping promises and expectations sections must be removed'],
  [about.includes('<strong>Every day</strong><span>Care services operate 24 hours</span>'), 'About credibility strip must scope 24-hour availability to care services'],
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
  ,[individualServicePages.every((file) => read(file).includes('service-story-hero') && read(file).includes('class="service-page ')), 'All eight individual service pages must use the service-story foundation']
  ,[servicePages.every((file) => read(file).includes('noindex,nofollow,noarchive') && read(file).includes('data-site-header') && read(file).includes('data-site-footer')), 'All service pages must retain staging metadata and shared shell mounts']
  ,[servicePages.every((file) => read(file).includes('href="contact.html"')), 'All service pages must provide a contact pathway']
  ,[new Set(individualServiceArt).size === 8 && individualServiceArt.every(Boolean), 'All eight individual service pages must use different primary illustration scenes']
  ,[personalCare.includes('service-routine') && communityAccess.includes('destination-route') && supportCoordination.includes('coordination-path') && nursingCare.includes('clinical-path') && householdSupport.includes('home-zone-grid') && supportedLiving.includes('service-day') && capacityBuilding.includes('service-learning-loop') && inHomeAgedCare.includes('service-editorial-quote'), 'Each individual service page must retain its own composition signature']
  ,[shell.includes('href="nursing-care.html"><strong>Nursing care</strong>') && !shell.includes('services.html#nursing'), 'Header nursing route must use the dedicated nursing page']
  ,[individualServicePages.every((file) => services.includes(`href="${file}"`)), 'Services page must retain access to all eight dedicated service pages']
  ,[(services.match(/class="illustrated-service-card"/g) || []).length === 24, 'Services page must include all 24 approved illustrated service cards']
  ,[(services.match(/data-service-collection/g) || []).length === 2 && (services.match(/data-service-expand/g) || []).length === 2 && (services.match(/data-service-extra/g) || []).length === 8, 'Both service collections must retain all progressive expansion markers']
  ,[['Nursing Support','Personal Care','Community Access','24/7 Care Support','Respite Care','Transport Assistance','Household Support','Gardening &amp; Outdoor Maintenance','Meal Assistance','Home and Gardening Maintenance','Dementia Support','Social Connection'].every((title) => services.includes(`<h4>${title}</h4>`)), 'Home and aged care cards must retain all approved titles']
  ,[['Accommodation and Tenancy','Assistance to Access','Daily Personal Activities','Life Stages &amp; Transitions','Assisting Travel &amp; Transport','Daily Tasks in Shared Living','Community Participation','Development of Daily Living and Life Skills','Household Tasks','Community, Social and Civic Activities','Group and Centre-Based Activities','Hospital Discharge &amp; Transition Support'].every((title) => services.includes(`<h4>${title}</h4>`)), 'NDIS cards must retain all approved titles']
  ,[serviceCardTitles.length === 24, 'Illustrated service cards must use semantic level-four titles beneath their collection heading']
  ,[serviceCardTitles.join('|') === ['Nursing Support','Personal Care','Community Access','24/7 Care Support','Respite Care','Transport Assistance','Household Support','Gardening &amp; Outdoor Maintenance','Meal Assistance','Home and Gardening Maintenance','Dementia Support','Social Connection','Accommodation and Tenancy','Assistance to Access','Daily Personal Activities','Life Stages &amp; Transitions','Assisting Travel &amp; Transport','Daily Tasks in Shared Living','Community Participation','Development of Daily Living and Life Skills','Household Tasks','Community, Social and Civic Activities','Group and Centre-Based Activities','Hospital Discharge &amp; Transition Support'].join('|'), 'Illustrated service cards must retain the exact approved collection order']
  ,[['Professional nursing care tailored to individual health and wellbeing needs.','Assistance with bathing, grooming, dressing and mobility as part of daily personal routines.','Support to participate in community, social and recreational activities.','Flexible care support available around the clock to meet individual needs.','Short-term support that gives family carers a break while their loved one continues to receive quality care.','Safe and reliable transport to appointments, shopping, social events and community activities.','Assistance with cleaning, home maintenance and maintaining a safe living environment.','Support with gardening and yard maintenance to keep outdoor areas safe and tidy.','Help with meal preparation and access to nutritious meals.','Practical help with tidying, lawn care and small home or garden maintenance tasks.','Specialised support for people living with dementia, focused on safety, dignity and quality of life.','Meaningful engagement and companionship to reduce isolation and support emotional wellbeing.'].every((description) => services.includes(description)), 'Home and aged care descriptions must match the approved content exactly']
  ,[['Support to find and maintain suitable housing, understand tenancy requirements and build independent living skills.','Support to prepare for, find and sustain employment through confidence, workplace skills and suitable opportunities.','Assistance with personal care and daily routines including hygiene, grooming, dressing and mobility.','Support through life transitions by coordinating services, connecting community supports and helping implement NDIS plans.','Support to travel safely to appointments, work, community activities and other important engagements.','Support with routines, household activities and independent living skills in shared or supported accommodation.','Community-based activities that build skills, independence and personal growth.','Support to build practical skills such as budgeting, cooking, communication and problem-solving.','Assistance with cleaning, laundry and other household tasks to maintain a safe, comfortable home.','Support to take part in social, recreational and community activities that promote inclusion.','Structured group and centre-based activities supporting social connection, skill development and engagement.','Support after hospital discharge to help participants transition safely into home or community living.'].every((description) => services.includes(description)), 'NDIS descriptions must match the approved content exactly']
  ,[['0101','0102','0107','0106','0108','0115','0117','0120','0125','0136'].every((code) => services.includes(`</small>${code}</span>`)) && (services.match(/class="service-group-code"/g) || []).length === 10, 'Services page must display all and only the ten approved NDIS registration group codes']
  ,[!['0118','0103','0126','0138'].some((code) => services.includes(`</small>${code}</span>`)), 'Services page must not display superseded or provisional NDIS codes']
  ,[!services.match(/service-group-code[^<]*[\s\S]{0,180}<h4>Community Participation<\/h4>/) && !services.match(/service-group-code[^<]*[\s\S]{0,180}<h4>Hospital Discharge &amp; Transition Support<\/h4>/), 'Community Participation and Hospital Discharge cards must not display a registration group code']
  ,[(services.match(/<small>Group<\/small>/g) || []).length === 10 && (services.match(/<small>NDIS registration group<\/small>/g) || []).length === 0 && services.includes('Four-digit labels identify NDIS registration groups'), 'NDIS cards must use compact Group labels with one full explanatory note']
  ,[(services.match(/assets\/services\/optimised\/(?:home-aged-care|ndis)\/[^"]+\.webp/g) || []).length === 24 && (services.match(/loading="lazy" decoding="async"/g) || []).length >= 24, 'All illustrated service cards must use lazy-loaded optimised WebP assets']
  ,[['home-aged-care/nursing-support.webp','home-aged-care/personal-care.webp','home-aged-care/community-access.webp','home-aged-care/24-7-care-support.webp','home-aged-care/respite-care.webp','home-aged-care/transport-assistance.webp','home-aged-care/household-support.webp','home-aged-care/gardening-outdoor-maintenance.webp','home-aged-care/meal-assistance.webp','home-aged-care/home-gardening-maintenance.webp','home-aged-care/dementia-support.webp','home-aged-care/social-connection.webp','ndis/accommodation-tenancy.webp','ndis/assistance-to-access.webp','ndis/daily-personal-activities.webp','ndis/life-stages-transitions.webp','ndis/assisting-travel-transport.webp','ndis/daily-tasks-shared-living.webp','ndis/community-participation.webp','ndis/daily-living-life-skills.webp','ndis/household-tasks.webp','ndis/community-social-civic-activities.webp','ndis/group-centre-based-activities.webp','ndis/hospital-discharge-transition-support.webp'].every((file) => fs.existsSync(path.join(root,'assets','services','optimised',file))), 'All 24 optimised service illustration assets must exist']
  ,[serviceCardImages.join('|') === ['home-aged-care/nursing-support.webp','home-aged-care/personal-care.webp','home-aged-care/community-access.webp','home-aged-care/24-7-care-support.webp','home-aged-care/respite-care.webp','home-aged-care/transport-assistance.webp','home-aged-care/household-support.webp','home-aged-care/gardening-outdoor-maintenance.webp','home-aged-care/meal-assistance.webp','home-aged-care/home-gardening-maintenance.webp','home-aged-care/dementia-support.webp','home-aged-care/social-connection.webp','ndis/accommodation-tenancy.webp','ndis/assistance-to-access.webp','ndis/daily-personal-activities.webp','ndis/life-stages-transitions.webp','ndis/assisting-travel-transport.webp','ndis/daily-tasks-shared-living.webp','ndis/community-participation.webp','ndis/daily-living-life-skills.webp','ndis/household-tasks.webp','ndis/community-social-civic-activities.webp','ndis/group-centre-based-activities.webp','ndis/hospital-discharge-transition-support.webp'].join('|'), 'Illustrated service cards must retain the exact approved illustration mapping']
  ,[services.includes('data-service-explorer') && services.includes('role="tablist"') && (services.match(/role="tab"/g) || []).length === 2 && (services.match(/role="tabpanel"/g) || []).length === 2, 'Services page must provide two accessible service collection tabs and panels']
  ,[services.includes('class="service-tabs" role="tablist" aria-label="Service collections" hidden') && !services.includes('id="service-panel-home" hidden') && !services.includes('id="service-panel-ndis" hidden'), 'Service tabs must progressively enhance while both collections remain visible without JavaScript']
  ,[css.includes('.service-tabs[hidden], .service-expand-button[hidden] { display: none; }'), 'Progressive service controls must remain hidden when JavaScript is unavailable']
  ,[app.includes("document.querySelectorAll('[data-service-explorer]')") && app.includes("['ArrowLeft', 'ArrowRight', 'Home', 'End']") && app.includes('panel.hidden = !selected') && app.includes("label.textContent = expanded ? `View all 12 ${serviceName} services` : 'Show fewer services'") && app.includes("collection.scrollIntoView({ behavior: 'smooth', block: 'start' })"), 'Service explorer must support accessible tabs, keyboard navigation, expansion and collapse repositioning']
  ,[css.includes('.service-collection.is-enhanced:not(.is-expanded) .illustrated-service-card:nth-child(n+9)') && !css.includes('.illustrated-service-card:nth-child(n+7)') && !css.includes('.illustrated-service-card:nth-child(n+5)'), 'Service collections must initially show eight cards at every viewport']
  ,[css.includes('.illustrated-service-grid { display: grid; grid-template-columns: repeat(4,minmax(0,1fr));') && css.includes('@media (max-width: 1240px) and (min-width: 851px)') && css.includes('grid-template-columns: repeat(3,minmax(0,1fr));') && css.includes('.illustrated-service-grid { grid-template-columns: 1fr 1fr; }') && css.includes('.illustrated-service-grid { grid-template-columns: 1fr; }'), 'Illustrated service cards must use four, three, two and one-column responsive layouts']
  ,[(services.match(/class="funding-gateway-card /g) || []).length === 2 && !services.includes('class="directory-card') && services.includes('href="ndis.html">Explore NDIS support') && services.includes('href="support-at-home.html">Explore Support at Home') && services.includes('href="ndis-support.html">Individual NDIS support') && services.includes('href="in-home-aged-care.html">In-home aged care'), 'Services page must replace the repetitive directory with two funding gateways and retain key onward routes']
  ,[services.includes('Why do some activities look similar?') && services.includes('similar day-to-day support can be delivered through different funding arrangements') && services.includes('Eligibility, service scope and availability are confirmed separately'), 'Services catalogue must explain why similar activities appear across funding collections']
  ,[['Outdoor areas','Combined home and garden tasks','Shared or supported accommodation','General household assistance','Individual community participation','Social and civic participation','Structured group settings','Broader life changes','After a hospital stay'].every((label) => services.includes(`<span class="service-context-label">${label}</span>`)) && (services.match(/class="service-context-label"/g) || []).length === 9, 'Overlapping service activities must include concise scope labels']
  ,[css.includes('.funding-gateway-grid { display: grid; grid-template-columns: 1fr 1fr;') && css.includes('.funding-gateway-card { position: relative; display: flex;') && css.includes('.service-overlap-note { display: grid;') && css.includes('.service-context-label { display: block;'), 'Funding gateways, overlap guidance and service context labels must have scoped styles']
  ,[(services.match(/class="section section-plum services-combined-cta"/g) || []).length === 1 && !services.includes('class="section page-cta"') && services.includes('href="contact.html">Check availability') && services.includes('href="locations.html">View service areas') && services.includes('href="ndis.html"') && services.includes('href="support-at-home.html"'), 'Services page must use one combined CTA with availability and funding pathways']
  ,[homepage.includes('Based in Heidelberg Heights') && about.includes('Founder Rhea Dhir named Darling Daughters for her own daughters') && supportAtHome.includes('Which tasks require assistance') && services.includes('Include the suburb, requested tasks, preferred schedule and funding arrangement') && ndis.includes('personal routines and household tasks to transport, skill development and supported living'), 'Primary overview pages must use organisation-specific and practical copy']
  ,[!homepage.includes('Care that fits your life.') && !about.includes('Care is personal. We keep it that way.') && !supportAtHome.includes('Feel supported, comfortable and confident in your own home.') && !services.includes('Support for everyday life, important goals and changing needs.') && !ndis.includes('Build confidence, independence and connection through support shaped around your plan'), 'Primary overview pages must not retain the most generic campaign copy']
  ,[css.includes('.service-card-copy h4 { margin: 0 0 10px;') && css.includes('font-size: 19px;') && css.includes('.service-card-copy p { margin: 0;') && css.includes('font-size: 15px; line-height: 1.55;') && !css.includes('.service-card-copy p { margin: auto'), 'Service cards must use natural content flow and readable typography']
  ,[css.includes('.service-card-art { height: 190px;') && css.includes('object-fit: contain; object-position: center;') && css.includes('.service-card-art { width: 100%; height: 176px;') && css.includes('.service-card-art { height: 164px;'), 'Service illustrations must use larger contained media areas across desktop, tablet and mobile']
  ,[css.includes('[data-service-explorer].is-enhanced .service-collection { margin-top: 0; padding-top: 0; border-top: 0; }') && !css.includes('.service-explorer.is-enhanced .service-collection + .service-collection'), 'Selected service collections must share the same spacing system']
  ,[ndis.includes('href="personal-care.html"') && ndis.includes('href="supported-living.html"') && ndis.includes('href="community-access.html"') && ndis.includes('href="support-coordination.html"') && ndis.includes('href="capacity-building.html"') && ndis.includes('href="nursing-care.html"'), 'NDIS overview cards must link to dedicated service pages']
  ,[supportAtHome.includes('href="in-home-aged-care.html"') && supportAtHome.includes('href="household-support.html"') && supportAtHome.includes('href="nursing-care.html"'), 'Support at Home cards must link to aged care, household and nursing detail pages']
  ,[!ndis.includes('assets/community.jpg') && !ndis.includes('10_Support_Coordination.webp') && supportCoordination.includes('10_Support_Coordination.webp'), 'The support coordination illustration must be reserved for its dedicated page']
  ,[personalCare.includes('13_Choosing_Outfits.webp') && communityAccess.includes('07_Community_Outing.webp') && supportCoordination.includes('10_Support_Coordination.webp') && nursingCare.includes('14_Nursing_Support.webp') && householdSupport.includes('12_Laundry_Support.webp') && supportedLiving.includes('18_Independent_Living.webp') && capacityBuilding.includes('09_Life_Skills.webp') && inHomeAgedCare.includes('15_Chess_Companionship.webp'), 'Individual service pages must use their approved unique assets']
  ,[inHomeAgedCare.includes('Eligibility, budgets and approved services are determined') && ndisSupport.includes('Funding does not automatically confirm availability'), 'Aged care and NDIS pages must qualify eligibility, funding and availability']
  ,[supportCoordination.includes('We do not claim Specialist Support Coordination') && supportCoordination.includes('Participants remain free to choose other providers'), 'Support coordination page must state scope and participant choice safeguards']
  ,[capacityBuilding.includes('Not every activity can be claimed from every budget') && communityAccess.includes('Travel costs and support time are not always funded in the same way'), 'Capacity building and community access pages must qualify funding arrangements']
  ,[nursingCare.includes('This is not an emergency or urgent-response service') && nursingCare.includes('call <a href="tel:000">000</a>') && nursingCare.includes('We do not promise 24/7 nursing availability'), 'Nursing page must include emergency and availability disclaimers']
  ,[nursingCare.includes('clinical governance review') && nursingCare.includes('Funding approval does not itself confirm'), 'Nursing page must qualify clinical scope and funding']
  ,[css.includes('.service-story-art') && css.includes('.service-routine') && css.includes('.destination-route') && css.includes('.coordination-path') && css.includes('.clinical-path') && css.includes('.service-learning-loop'), 'Individual service composition styles must exist']
  ,[css.includes('.service-manifesto-grid,.service-preference-layout') && css.includes('.service-day,.clinical-path,.coordination-path { grid-template-columns: 1fr; }'), 'Individual service layouts must include tablet and mobile responsive rules']
  ,[shell.includes('<strong>NDIS support overview</strong>') && shell.includes('<strong>Individual NDIS support</strong>') && shell.includes('<strong>Support at Home</strong>'), 'Shared navigation must distinguish service overviews from the individual NDIS detail page']
  ,[shell.includes('class="button button-small mobile-nav-referral" href="referral.html">Make a referral</a>'), 'Mobile navigation must include the referral action']
  ,[app.includes("event.key !== 'Escape'") && app.includes("menuLabel.textContent = open ? 'Open menu' : 'Close menu'") && app.includes('closeNavigation(true)'), 'Mobile navigation must update its accessible name, close on Escape and return focus']
  ,[app.includes("servicesButton?.classList.add('is-current')") && app.includes("'ndis-support.html'") && app.includes("'support-at-home.html'"), 'Service pages must mark Services as the active parent section']
  ,[ndis.includes('href="ndis-support.html"') && services.includes('href="ndis-support.html"'), 'Individual NDIS support must have inbound links from both NDIS and Services overviews']
  ,[ndisSupport.includes('<a href="services.html">Services</a><a href="ndis.html">NDIS support</a><span aria-current="page">Individual NDIS support</span>'), 'Individual NDIS support breadcrumb must include Services and the NDIS overview']
  ,[inHomeAgedCare.includes('<a href="services.html">Services</a><a href="support-at-home.html">Support at Home</a><span aria-current="page">In-home aged care</span>') && householdSupport.includes('<a href="services.html">Services</a><a href="support-at-home.html">Support at Home</a><span aria-current="page">Household support</span>'), 'Support at Home detail breadcrumbs must include the overview parent']
  ,[nursingCare.includes('<a href="services.html">Services</a><span aria-current="page">Nursing care</span>'), 'Cross-service nursing breadcrumb must use Services as its parent']
  ,[publicPages.every((file) => !read(file).includes('href="#"')), 'Public pages must not contain placeholder links']
  ,[publicPages.every((file) => !read(file).includes('href="dashboard.html"')), 'Public customer pages must not link to the internal dashboard']
  ,[!referral.includes('Secure referral') && !contact.includes('secure referral') && referral.includes('NDIS referral') && contact.includes('Open NDIS referral'), 'Forms must avoid unsupported security claims and identify the NDIS referral scope']
  ,[contact.includes('<address>121/135 Bamfield Road, Heidelberg Heights</address>'), 'Contact office address must be semantic text rather than a placeholder link']
  ,[!supportAtHome.includes('href="referral.html"') && !inHomeAgedCare.includes('href="referral.html"') && !householdSupport.includes('href="referral.html"') && !nursingCare.includes('href="referral.html"') && !sda.includes('href="referral.html"'), 'Non-NDIS and cross-service pages must route enquiries to Contact instead of the NDIS referral form']
  ,[referral.includes('href="ndis.html">Return to NDIS support</a>') && !referral.includes('View dashboard'), 'Referral success must return customers to the public NDIS journey']
  ,[publicPages.filter((file) => read(file).includes('class="breadcrumb"')).every((file) => read(file).includes('class="breadcrumb" aria-label="Breadcrumb"') && read(file).includes('aria-current="page"')), 'All public breadcrumbs must be labelled and identify the current page']
  ,[css.includes('--space-section-lg:') && css.includes('--space-card-padding:') && css.includes('--radius-card:') && css.includes('--shadow-subtle:') && css.includes('--focus-ring-color:'), 'Shared Phase 2 spacing, component and focus tokens must exist']
  ,[css.includes(':where(a, button, summary, input, select, textarea, [tabindex]):focus-visible') && css.includes('--focus-ring-on-dark:'), 'Interactive elements must use a shared visible focus system on light and dark surfaces']
  ,[!css.includes('outline: none') && css.includes('.field input:focus-visible') && css.includes('.choice-card:focus-within'), 'Custom components and form controls must not suppress focus without a replacement']
  ,[app.includes("trigger.setAttribute('aria-controls', panel.id)") && app.includes("panel.setAttribute('aria-labelledby', trigger.id)") && app.includes("panel.setAttribute('role', 'region')"), 'FAQ accordions must establish explicit accessible trigger and panel relationships']
  ,[contact.includes('name="name" autocomplete="name"') && contact.includes('name="phone" type="tel" autocomplete="tel"') && contact.includes('name="email" type="email" autocomplete="email"') && contact.includes('role="status"') && contact.includes('aria-live="polite"') && contact.includes('tabindex="-1"'), 'Contact fields and success feedback must expose accessible form semantics']
  ,[referral.includes('id="plan-type-group" class="field full" tabindex="-1"') && referral.includes('id="services-group" class="field" tabindex="-1" aria-describedby="services-error"') && referral.includes('class="field-error"'), 'Referral grouped choices must expose focusable validation targets and associated errors']
  ,[referralJs.includes("item.setAttribute('aria-current', 'step')") && referralJs.includes("heading?.focus({ preventScroll: true })") && referralJs.includes("successPanel.querySelector('h2')?.focus"), 'Referral progress, step changes and success must provide accessible current-state and focus feedback']
  ,[css.includes('@media (max-width: 360px)') && css.includes('max-height: calc(100vh - 100px)') && css.includes('.button-row .button { width: 100%; }'), 'Narrow mobile layouts must retain usable navigation, controls and CTA sizing']
  ,[homepage.includes('hero.png" width="1024" height="497"') && ['services.html', 'support-at-home.html', 'sda-housing-partners.html', 'locations.html', 'resources.html', 'contact.html'].every((file) => read(file).includes('fetchpriority="high" decoding="async"')), 'Primary photographic hero images must declare intrinsic sizing and high loading priority']
  ,[css.includes('--gold-text: #765014;') && css.includes('.quote-panel p { margin: 25px 0 0; color: var(--plum-800); }') && css.includes('.service-ticket dd { margin: 0; color: var(--plum-800); }'), 'Readable text on light and gold-soft surfaces must use AA-oriented local contrast colours']
  ,[individualServicePages.every((file) => read(file).includes('class="section related-services"') && read(file).includes('class="related-service-links"')), 'Every individual service story must provide a compact related-services bridge']
  ,[supportAtHome.includes('id="related-support-at-home"') && sda.includes('id="related-sda"') && ndisSupport.includes('id="related-ndis-support"'), 'Overview and cross-service journeys must provide contextual related-service navigation']
  ,[ndisSupport.includes('class="page-hero ndis-support-hero"') && ndisSupport.includes('<h1>NDIS support for daily life.</h1>') && ndisSupport.includes('fetchpriority="high" decoding="async"'), 'Individual NDIS support must use the compact practical hero and prioritised illustration']
  ,[(ndisSupport.match(/class="ndis-support-facts"/g) || []).length === 1 && (ndisSupport.match(/<dt>/g) || []).length === 3 && ['Where','How','Before starting'].every((label) => ndisSupport.includes(`<dt>${label}</dt>`)), 'Individual NDIS support must provide the three-part service snapshot']
  ,[(ndisSupport.match(/class="ndis-support-activity"/g) || []).length === 4 && ndisSupport.includes('class="ndis-support-routine-art"') && ndisSupport.includes('11_Meal_Planning.webp') && ndisSupport.includes('class="ndis-support-activity-list"') && ['personal-care.html','household-support.html','community-access.html','capacity-building.html'].every((file) => ndisSupport.includes(`class="ndis-support-activity" href="${file}"`)), 'Individual NDIS support must use one approved everyday-routine feature and retain four relevant detail pathways']
  ,[(ndisSupport.match(/class="ndis-support-steps"/g) || []).length === 1 && (ndisSupport.match(/<li><span>0[1-4]<\/span>/g) || []).length === 4 && ndisSupport.includes('Funding does not automatically confirm availability.'), 'Individual NDIS support must include four onboarding steps and the funding safeguard']
  ,[(ndisSupport.match(/class="section related-services ndis-support-closing"/g) || []).length === 1 && !ndisSupport.includes('class="section page-cta"') && ndisSupport.includes('Tell us what support is needed.') && ndisSupport.includes('href="referral.html">Make an NDIS referral') && ndisSupport.includes('href="contact.html">Contact the office'), 'Individual NDIS support must consolidate related services and enquiry actions into one closing section']
  ,[css.includes('.ndis-support-snapshot-layout { display: grid;') && css.includes('.ndis-support-facts { display: grid; grid-template-columns: repeat(3,minmax(0,1fr));') && css.includes('.ndis-support-routine { display: grid; grid-template-columns: minmax(340px,.9fr) minmax(0,1.1fr);') && css.includes('.ndis-support-activity-list { border-top: 1px solid var(--border); }') && css.includes('.ndis-support-onboarding-layout { display: grid;') && css.includes('.ndis-support-closing-panel { display: grid;'), 'Individual NDIS support components must have scoped editorial desktop styles']
  ,[css.includes('.ndis-support-hero .page-hero-grid,.ndis-support-snapshot-layout,.ndis-support-routine,.ndis-support-onboarding-layout,.ndis-support-closing-panel { grid-template-columns: 1fr; }') && css.includes('.ndis-support-facts { grid-template-columns: 1fr; }') && css.includes('.ndis-support-routine { gap: 34px; }'), 'Individual NDIS support components must collapse responsively']
  ,[(services.match(/class="service-card-link"/g) || []).length === 10 && services.includes('Cards link onward only where a directly relevant detail page is available.'), 'Only illustrated service cards with directly relevant detail pages should expose onward links']
  ,[services.includes('Start with how support will be arranged.') && services.includes('The detailed catalogue below shows day-to-day activities.') && services.includes('Specific support activities'), 'Funding gateways and illustrated collections must explain their distinct purposes']
  ,[read('resources.html').includes('Popular pathways') && read('resources.html').includes('not downloadable guides') && !read('resources.html').includes('NDIS guide</span>'), 'Resources must accurately identify service overviews and prototype destinations']
  ,[css.includes('.related-services-layout') && css.includes('.related-service-links a') && css.includes('.service-card-link'), 'Phase 3 related-navigation and illustrated-card link styles must exist']
  ,[css.includes('.support-home-hero .page-hero-image img') && css.includes('.resources-hero .page-hero-image img') && css.includes('.contact-hero .page-hero-image img'), 'Key photographic heroes must use scoped art direction rather than global crop overrides']
  ,[ndis.includes('id="ndis-everyday-title"') && ['At home','In the community','Working toward goals'].every((heading) => ndis.includes(heading)), 'NDIS overview must include the three everyday-life signature themes']
  ,[['04_Cooking_Together.webp','08_Public_Transport.webp','09_Life_Skills.webp'].every((file) => ndis.includes(file) && fs.existsSync(path.join(root,'assets','Darling_Daughters_20_Illustrations','Darling_Daughters_20_Individual_Illustrations','Website_Optimized_WEBP_1200x900',file))), 'NDIS everyday-life stories must use the three approved illustrations']
  ,[(ndis.match(/class="ndis-directory-number"/g) || []).length === 7 && ['ndis-support.html','personal-care.html','community-access.html','support-coordination.html','capacity-building.html','supported-living.html','nursing-care.html'].every((file) => ndis.includes(`href="${file}"`)), 'NDIS overview directory must retain all seven approved service pathways']
  ,[ndis.includes('class="ndis-directory-help"') && ndis.includes('Not sure where to start?') && ndis.includes('href="contact.html">Ask our team'), 'NDIS overview directory must balance its service list with a practical contact prompt']
  ,[ndis.includes('Participants remain in control of their goals and provider choices') && ndis.includes('Funding approval does not automatically confirm') && ndis.includes('Participants remain free to choose other providers'), 'NDIS overview must preserve participant choice, scope and availability safeguards']
  ,[ndis.includes('NDIA or plan managed') && ndis.includes('Self-managed') && ndis.includes('Service availability and claiming arrangements are confirmed during onboarding'), 'NDIS overview must preserve approved plan-arrangement information']
  ,[ndis.includes('href="referral.html">Make an NDIS referral</a>') && ndis.includes('href="contact.html">Ask our team</a>'), 'NDIS overview final CTA must retain referral and contact pathways']
  ,[server.includes("requestUrl.pathname === '/api/contact'") && server.includes("requestUrl.pathname === '/api/referrals'") && server.includes('createRateLimiter'), 'Server must expose protected contact and referral endpoints']
  ,[formBackend.includes("hello@darlingdaughterscare.com.au") && formBackend.includes("ContactEnquiries") && formBackend.includes("NDISReferrals") && formBackend.includes('excelData: excelSafe(cleaned)'), 'Microsoft 365 submissions must target the approved inbox and formula-safe Excel tables']
  ,[server.includes('originAllowed') && server.includes("'X-Content-Type-Options': 'nosniff'") && server.includes('Content-Security-Policy'), 'Backend must enforce origin checks and security headers']
  ,[contact.includes('name="website"') && referral.includes('name="website"') && server.includes('result.data.website'), 'Both public forms must include server-checked honeypot fields']
  ,[referral.includes('I am authorised to provide this information.') && referral.includes('Submit referral') && !referral.includes('synthetic prototype data'), 'Referral consent and submission labels must describe the real intake flow']
  ,[emDashAuditFiles.every((file) => !read(file).includes(String.fromCodePoint(0x2014))), 'Website pages and support files must not contain em dashes']
  ,[!ndis.includes('class="feature-card-grid"') && ndis.includes('class="ndis-story-grid"') && ndis.includes('class="ndis-service-directory"'), 'NDIS overview must replace the generic seven-card layout with editorial storytelling and compact navigation']
  ,[shell.includes("assistantScript.src = 'search-assistant.js'") && shell.includes("assistantMount.dataset.searchAssistant = ''"), 'Shared local shell must mount and load the independent search assistant']
  ,[searchAssistant.includes('Find the right support') && searchAssistant.includes('not a live chat or AI chatbot') && (searchAssistant.match(/<button type="button" data-search-suggestion>/g) || []).length === 4, 'Search assistant must identify itself as website search and provide four suggested questions']
  ,[searchAssistant.includes('const searchIndex = Object.freeze([') && searchAssistant.includes('const defaultRoutes = Object.freeze({') && searchAssistant.includes('window.DarlingDaughtersSearchConfig'), 'Search assistant must use a maintainable approved index and configurable route map']
  ,[searchAssistant.includes("slice(0, 4)") && searchAssistant.includes("item.score >= 9") && searchAssistant.includes("bestScore - 12"), 'Search results must be relevance limited and return no more than four pages']
  ,[searchAssistant.includes("fetch(") === false && searchAssistant.includes('localStorage') === false && searchAssistant.includes('sessionStorage') === false && searchAssistant.includes('analytics') === false, 'Searches must remain client-side without storage, backend requests or analytics events']
  ,[searchAssistant.includes("event.key === 'Escape'") && searchAssistant.includes("launcher.focus()") && searchAssistant.includes('aria-live="polite"') && searchAssistant.includes('role="search"'), 'Search assistant must include keyboard, focus and live-result accessibility behaviour']
  ,[searchAssistant.includes('Call Triple Zero (000)') && searchAssistant.includes('tel:1800244449') && searchAssistant.includes('1800 244 449'), 'Search assistant must use verified emergency and no-result contact details']
  ,[fs.existsSync(path.join(root, 'SEARCH-ASSISTANT-WORDPRESS.md')) && read('SEARCH-ASSISTANT-WORDPRESS.md').includes('permalinks must not be inferred') && read('SEARCH-ASSISTANT-WORDPRESS.md').includes('wp_footer'), 'WordPress migration must require verified routes and a WordPress-native mount']
];

for (const [passes, message] of checks) if (!passes) failures.push(message);

if (failures.length) {
  console.error(`FAILED (${failures.length})`);
  failures.forEach((failure) => console.error(`- ${failure}`));
  process.exit(1);
}

console.log(`PASS: ${pages.length} pages, ${supportFiles.length} support files and ${checks.length} multi-page checks validated.`);