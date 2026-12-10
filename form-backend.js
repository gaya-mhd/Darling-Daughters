const crypto = require('node:crypto');

const NOTIFICATION_EMAIL = 'hello@darlingdaughterscare.com.au';
const CONTACT_TOPICS = new Set(['NDIS services', 'Support at Home', 'Service availability', 'Existing client support', 'Feedback or complaint']);
const PLAN_TYPES = new Set(['NDIA managed', 'Plan managed', 'Self-managed']);
const SERVICE_LOCATIONS = new Set(['At home', 'In the community', 'Onsite/shared support', 'Not sure']);
const APPOINTMENT_CONTACTS = new Set(['Participant directly', 'Referrer', 'Family or representative']);
const SERVICES = new Set(['Personal care', 'Community access', 'Support coordination', 'Nursing care', 'Household support', 'Supported living']);
const RISK_ANSWERS = new Set(['Not known', 'Yes', 'No']);
const RISK_LEVELS = new Set(['Not assessed', 'Low', 'Medium', 'High']);

function text(value, maxLength = 1000) {
  return typeof value === 'string' ? value.trim().replace(/\r\n?/g, '\n').slice(0, maxLength) : '';
}

function list(value) {
  if (Array.isArray(value)) return value.map((item) => text(item, 100)).filter(Boolean);
  const single = text(value, 100);
  return single ? [single] : [];
}

function validEmail(value) {
  return !value || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function validDate(value) {
  if (!value) return true;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

function required(errors, field, value, label) {
  if (!value) errors[field] = `${label} is required.`;
}

function allowed(errors, field, value, values, label) {
  if (value && !values.has(value)) errors[field] = `Select a valid ${label}.`;
}

function validateContact(input = {}) {
  const data = {
    name: text(input.name, 120), phone: text(input.phone, 50), email: text(input.email, 254).toLowerCase(),
    topic: text(input.topic, 80), message: text(input.message, 5000), website: text(input.website, 200),
    sourcePage: text(input.sourcePage, 200)
  };
  const errors = {};
  required(errors, 'name', data.name, 'Name');
  required(errors, 'phone', data.phone, 'Phone');
  required(errors, 'topic', data.topic, 'Enquiry type');
  required(errors, 'message', data.message, 'Message');
  if (!validEmail(data.email)) errors.email = 'Enter a valid email address.';
  allowed(errors, 'topic', data.topic, CONTACT_TOPICS, 'enquiry type');
  return { data, errors };
}

function validateReferral(input = {}) {
  const services = [...new Set(list(input.services))];
  const data = {
    participantName: text(input.participantName, 120), participantDob: text(input.participantDob, 10),
    participantEmail: text(input.participantEmail, 254).toLowerCase(), participantAddress: text(input.participantAddress, 500),
    ndisNumber: text(input.ndisNumber, 30), firstNations: text(input.firstNations, 30), planType: text(input.planType, 50),
    planStart: text(input.planStart, 10), planEnd: text(input.planEnd, 10), planManager: text(input.planManager, 150),
    planManagerContact: text(input.planManagerContact, 300), fundsHours: text(input.fundsHours, 2000), services,
    serviceLocation: text(input.serviceLocation, 80), appointmentContact: text(input.appointmentContact, 80),
    serviceNotes: text(input.serviceNotes, 4000), referrerName: text(input.referrerName, 120),
    organisation: text(input.organisation, 200), referrerEmail: text(input.referrerEmail, 254).toLowerCase(),
    referrerPhone: text(input.referrerPhone, 50), contactDetails: text(input.contactDetails, 2000),
    additionalComment: text(input.additionalComment, 4000),
    consent: input.consent === true || input.consent === 'on' || input.consent === 'true',
    website: text(input.website, 200), sourcePage: text(input.sourcePage, 200), risks: []
  };
  for (let index = 0; index < 7; index += 1) {
    data.risks.push({
      answer: text(input[`risk_${index}_answer`], 30) || 'Not known',
      level: text(input[`risk_${index}_level`], 30) || 'Not assessed',
      note: text(input[`risk_${index}_note`], 2000)
    });
  }
  const errors = {};
  required(errors, 'participantName', data.participantName, 'Participant name');
  required(errors, 'participantDob', data.participantDob, 'Date of birth');
  required(errors, 'participantAddress', data.participantAddress, 'Address');
  required(errors, 'planType', data.planType, 'Plan type');
  required(errors, 'serviceLocation', data.serviceLocation, 'Preferred service location');
  required(errors, 'appointmentContact', data.appointmentContact, 'Contact person');
  required(errors, 'referrerName', data.referrerName, 'Referrer name');
  required(errors, 'referrerEmail', data.referrerEmail, 'Referrer email');
  required(errors, 'referrerPhone', data.referrerPhone, 'Referrer phone');
  if (!data.services.length) errors.services = 'Select at least one service.';
  if (!data.consent) errors.consent = 'Confirm that you are authorised to provide this information.';
  if (!validEmail(data.participantEmail)) errors.participantEmail = 'Enter a valid participant email address.';
  if (!validEmail(data.referrerEmail)) errors.referrerEmail = 'Enter a valid referrer email address.';
  if (!validDate(data.participantDob)) errors.participantDob = 'Enter a valid date of birth.';
  if (!validDate(data.planStart)) errors.planStart = 'Enter a valid plan start date.';
  if (!validDate(data.planEnd)) errors.planEnd = 'Enter a valid plan end date.';
  if (data.planStart && data.planEnd && data.planEnd < data.planStart) errors.planEnd = 'Plan end date must be after the start date.';
  allowed(errors, 'planType', data.planType, PLAN_TYPES, 'plan type');
  allowed(errors, 'serviceLocation', data.serviceLocation, SERVICE_LOCATIONS, 'service location');
  allowed(errors, 'appointmentContact', data.appointmentContact, APPOINTMENT_CONTACTS, 'contact person');
  if (data.services.some((service) => !SERVICES.has(service))) errors.services = 'Select valid services.';
  data.risks.forEach((risk, index) => {
    if (!RISK_ANSWERS.has(risk.answer)) errors[`risk_${index}_answer`] = 'Select a valid risk answer.';
    if (!RISK_LEVELS.has(risk.level)) errors[`risk_${index}_level`] = 'Select a valid risk level.';
  });
  return { data, errors };
}

function createReference(type, now = new Date()) {
  const prefix = type === 'contact' ? 'ENQ' : 'REF';
  const date = now.toISOString().slice(0, 10).replaceAll('-', '');
  return `DD-${prefix}-${date}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
}

function excelSafe(value) {
  if (Array.isArray(value)) return value.map(excelSafe);
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, excelSafe(item)]));
  if (typeof value === 'string' && /^[=+\-@]/.test(value)) return `'${value}`;
  return value;
}

function createSubmission(type, data, requestDetails = {}) {
  const cleaned = { ...data };
  delete cleaned.website;
  delete cleaned.sourcePage;
  return {
    schemaVersion: 1, submissionType: type, reference: createReference(type), receivedAt: new Date().toISOString(),
    notificationEmail: NOTIFICATION_EMAIL, excelTable: type === 'contact' ? 'ContactEnquiries' : 'NDISReferrals',
    source: { page: data.sourcePage || '', userAgent: text(requestDetails.userAgent, 500) },
    data: cleaned,
    excelData: excelSafe(cleaned)
  };
}

function createPowerAutomateClient(options = {}) {
  const fetchImplementation = options.fetchImplementation || global.fetch;
  const contactUrl = options.contactUrl ?? process.env.CONTACT_POWER_AUTOMATE_URL;
  const referralUrl = options.referralUrl ?? process.env.REFERRAL_POWER_AUTOMATE_URL;
  const sharedSecret = options.sharedSecret ?? process.env.POWER_AUTOMATE_SHARED_SECRET;
  const attempts = Number(options.attempts || 3);
  return async function deliver(type, submission) {
    const url = type === 'contact' ? contactUrl : referralUrl;
    if (!url || !sharedSecret) {
      const error = new Error(`${type} Microsoft 365 flow is not configured.`);
      error.code = 'NOT_CONFIGURED';
      throw error;
    }
    let lastError;
    for (let attempt = 1; attempt <= attempts; attempt += 1) {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 12000);
      try {
        const response = await fetchImplementation(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-Darling-Daughters-Secret': sharedSecret },
          body: JSON.stringify(submission), signal: controller.signal
        });
        if (response.ok) return;
        const error = new Error(`Microsoft 365 flow returned ${response.status}.`);
        error.code = response.status >= 500 || response.status === 429 ? 'RETRYABLE' : 'DELIVERY_REJECTED';
        throw error;
      } catch (error) {
        lastError = error;
        if (error.code === 'DELIVERY_REJECTED' || attempt === attempts) break;
        await new Promise((resolve) => setTimeout(resolve, attempt * 250));
      } finally { clearTimeout(timeout); }
    }
    throw lastError;
  };
}

module.exports = { NOTIFICATION_EMAIL, createPowerAutomateClient, createReference, createSubmission, excelSafe, validateContact, validateReferral };