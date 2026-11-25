const form = document.querySelector('#referral-form');
const steps = [...document.querySelectorAll('[data-step]')];
const progress = [...document.querySelectorAll('[data-progress]')];
const errorSummary = document.querySelector('#form-errors');
const errorText = document.querySelector('[data-error-text]');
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
  });
  errorSummary.classList.remove('is-visible');
  if (currentStep === steps.length - 1) renderReview();
  document.querySelector('#form-shell').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function validateStep() {
  const active = steps[currentStep];
  const required = [...active.querySelectorAll('[required]')];
  let firstInvalid = null;
  const missing = [];

  required.forEach((field) => {
    let valid = field.checkValidity();
    if (field.type === 'radio') {
      valid = Boolean(active.querySelector(`input[name="${field.name}"]:checked`));
    }
    if (!valid) {
      field.setAttribute('aria-invalid', 'true');
      firstInvalid ||= field;
      const label = active.querySelector(`label[for="${field.id}"]`)?.textContent || field.name || 'Required field';
      if (!missing.includes(label.trim())) missing.push(label.trim());
    } else {
      field.removeAttribute('aria-invalid');
    }
  });

  if (currentStep === 2 && !active.querySelector('input[name="services"]:checked')) {
    const serviceInput = active.querySelector('input[name="services"]');
    serviceInput.setAttribute('aria-invalid', 'true');
    firstInvalid ||= serviceInput;
    missing.push('Select at least one service');
  }

  if (missing.length) {
    errorText.textContent = missing.join(' · ');
    errorSummary.classList.add('is-visible');
    errorSummary.focus();
    firstInvalid?.focus();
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

form.addEventListener('input', (event) => event.target.removeAttribute('aria-invalid'));
form.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!validateStep()) return;
  const data = values();
  const reference = `DD-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}`;
  const records = JSON.parse(localStorage.getItem('ddPrototypeReferrals') || '[]');
  records.unshift({
    reference,
    createdAt: new Date().toISOString(),
    status: 'New',
    participantName: data.participantName,
    referrerName: data.referrerName,
    referrerEmail: data.referrerEmail,
    services: [...form.querySelectorAll('input[name="services"]:checked')].map((input) => input.value),
    serviceLocation: data.serviceLocation,
    payload: data
  });
  localStorage.setItem('ddPrototypeReferrals', JSON.stringify(records));
  document.querySelector('#form-intro').hidden = true;
  document.querySelector('#form-shell').hidden = true;
  document.querySelector('#reference').textContent = reference;
  document.querySelector('#success-panel').classList.add('is-visible');
  document.querySelector('#success-panel').scrollIntoView({ behavior: 'smooth', block: 'center' });
});