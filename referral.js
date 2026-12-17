const form = document.querySelector('#referral-form');
const steps = [...document.querySelectorAll('[data-step]')];
const progress = [...document.querySelectorAll('[data-progress]')];
const errorSummary = document.querySelector('#form-errors');
const errorText = document.querySelector('[data-error-text]');
const staticStaging = ['.vercel.app', '.tmp.now'].some((suffix) => window.location.hostname.endsWith(suffix));
let currentStep = 0;

const riskQuestions = [
  'Is the property in a remote or hard-to-access area?',
  'Is parking available near the property?',
  'Are there access barriers we should plan for?',
  'Are there animals on or near the property?',
  'Are there known health or environmental risks?',
  'Are there safety considerations staff should know?',
  'Are there behavioural or emotional support needs?'
];

const riskList = document.querySelector('#risk-list');
riskQuestions.forEach((question, index) => {
  const card = document.createElement('details');
  card.className = 'risk-card';
  card.innerHTML = `<summary>${index + 1}. ${question}</summary><div class="risk-content"><div class="field-grid"><div class="field"><label for="risk-answer-${index}">Current answer</label><select id="risk-answer-${index}" name="risk_${index}_answer"><option>Not known</option><option>Yes</option><option>No</option></select></div><div class="field"><label for="risk-level-${index}">Risk level</label><select id="risk-level-${index}" name="risk_${index}_level"><option>Not assessed</option><option>Low</option><option>Medium</option><option>High</option></select></div><div class="field full"><label for="risk-note-${index}">Notes or planned action</label><textarea id="risk-note-${index}" name="risk_${index}_note"></textarea></div></div></div>`;
  riskList.append(card);
});

function showStep(index) {
  currentStep = Math.max(0, Math.min(index, steps.length - 1));
  steps.forEach((step, stepIndex) => step.classList.toggle('is-active', stepIndex === currentStep));
  progress.forEach((item, itemIndex) => {
    item.classList.toggle('is-active', itemIndex === currentStep);
    item.classList.toggle('is-complete', itemIndex < currentStep);
    if (itemIndex === currentStep) item.setAttribute('aria-current', 'step');
    else item.removeAttribute('aria-current');
  });
  errorSummary.classList.remove('is-visible');
  if (currentStep === steps.length - 1) renderReview();
  document.querySelector('#form-shell').scrollIntoView({ behavior: 'smooth', block: 'start' });
  const heading = steps[currentStep].querySelector('h2');
  window.setTimeout(() => heading?.focus({ preventScroll: true }), 350);
}

function validateStep() {
  const active = steps[currentStep];
  const required = [...active.querySelectorAll('[required]')];
  const missing = [];
  active.querySelectorAll('.field-error').forEach((error) => error.classList.remove('is-visible'));
  active.querySelectorAll('.field-group-invalid').forEach((group) => group.classList.remove('field-group-invalid'));

  required.forEach((field) => {
    let valid = field.checkValidity();
    if (field.type === 'radio') {
      valid = Boolean(active.querySelector(`input[name="${field.name}"]:checked`));
    }
    if (!valid) {
      field.setAttribute('aria-invalid', 'true');
      const fieldset = field.closest('fieldset');
      const label = fieldset?.querySelector('legend')?.textContent || active.querySelector(`label[for="${field.id}"]`)?.textContent || field.name || 'Required field';
      if (fieldset) fieldset.classList.add('field-group-invalid');
      if (!missing.some((item) => item.label === label.trim())) missing.push({ label: label.trim(), id: fieldset?.id || field.id });
    } else {
      field.removeAttribute('aria-invalid');
    }
  });

  if (currentStep === 2 && !active.querySelector('input[name="services"]:checked')) {
    const serviceInput = active.querySelector('input[name="services"]');
    const serviceFieldset = serviceInput.closest('fieldset');
    serviceInput.setAttribute('aria-invalid', 'true');
    serviceFieldset?.classList.add('field-group-invalid');
    document.querySelector('#services-error')?.classList.add('is-visible');
    missing.push({ label: 'Select at least one service', id: serviceFieldset?.id || serviceInput.id });
  }

  if (missing.length) {
    errorText.innerHTML = `<ul>${missing.map(({ label, id }) => `<li>${id ? `<a href="#${id}">${safe(label)}</a>` : safe(label)}</li>`).join('')}</ul>`;
    errorSummary.classList.add('is-visible');
    errorSummary.focus();
    return false;
  }
  return true;
}

function values() {
  const data = new FormData(form);
  const result = {};
  for (const [key, value] of data.entries()) {
    if (result[key]) result[key] = Array.isArray(result[key]) ? [...result[key], value] : [result[key], value];
    else result[key] = value;
  }
  return result;
}

function safe(value) {
  const div = document.createElement('div');
  div.textContent = value || 'Not provided';
  return div.innerHTML;
}

function renderReview() {
  const data = values();
  const services = [...form.querySelectorAll('input[name="services"]:checked')].map((input) => input.value).join(', ');
  const cards = [
    ['Participant', [['Name', data.participantName], ['Date of birth', data.participantDob], ['Address', data.participantAddress], ['NDIS number', data.ndisNumber]]],
    ['Plan', [['Type', data.planType], ['Plan manager', data.planManager], ['Dates', [data.planStart, data.planEnd].filter(Boolean).join(' to ')]]],
    ['Support', [['Services', services], ['Location', data.serviceLocation], ['Contact person', data.appointmentContact]]],
    ['Referrer', [['Name', data.referrerName], ['Organisation', data.organisation], ['Email', data.referrerEmail], ['Phone', data.referrerPhone]]]
  ];
  document.querySelector('#review-grid').innerHTML = cards.map(([title, rows]) => `<article class="review-card"><h3>${title}</h3><dl>${rows.map(([term, value]) => `<dt>${term}</dt><dd>${safe(value)}</dd>`).join('')}</dl></article>`).join('');
}

document.querySelectorAll('[data-next]').forEach((button) => button.addEventListener('click', () => {
  if (validateStep()) showStep(currentStep + 1);
}));
document.querySelectorAll('[data-back]').forEach((button) => button.addEventListener('click', () => showStep(currentStep - 1)));

form.addEventListener('input', (event) => {
  event.target.removeAttribute('aria-invalid');
  const fieldset = event.target.closest('fieldset');
  if (fieldset) {
    fieldset.classList.remove('field-group-invalid');
    fieldset.querySelector('.field-error')?.classList.remove('is-visible');
  }
});
form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (staticStaging) {
    errorText.textContent = 'Referral submission is disabled on this visual staging site. Please call 1800 244 449 or email hello@darlingdaughterscare.com.au.';
    errorSummary.classList.add('is-visible');
    errorSummary.focus();
    return;
  }
  if (!validateStep()) return;
  const data = values();
  data.sourcePage = window.location.pathname;
  const button = form.querySelector('button[type="submit"]');
  const originalLabel = button.textContent;
  button.disabled = true;
  button.textContent = 'Sending referral…';
  errorSummary.classList.remove('is-visible');
  try {
    const response = await fetch('/api/referrals', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(data)
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.message || 'We could not send the referral. Please try again.');
    document.querySelector('#form-intro').hidden = true;
    document.querySelector('#form-shell').hidden = true;
    document.querySelector('#reference').textContent = result.reference;
    const successPanel = document.querySelector('#success-panel');
    successPanel.classList.add('is-visible');
    successPanel.scrollIntoView({ behavior: 'smooth', block: 'center' });
    form.reset();
    window.setTimeout(() => successPanel.querySelector('h2')?.focus({ preventScroll: true }), 350);
  } catch (error) {
    errorText.textContent = error.message;
    errorSummary.classList.add('is-visible');
    errorSummary.focus();
  } finally {
    button.disabled = false;
    button.textContent = originalLabel;
  }
});