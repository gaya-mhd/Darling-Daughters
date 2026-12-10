import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { createServer } = require('./server.js');
const deliveries = [];
const server = createServer({ deliver: async (type, submission) => deliveries.push({ type, submission }), permit: () => true });
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${server.address().port}`;

async function post(path, body, origin = base) {
  const response = await fetch(`${base}${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: origin }, body: JSON.stringify(body) });
  return { response, body: await response.json() };
}

try {
  assert.equal((await fetch(`${base}/api/health`)).status, 200);
  const invalid = await post('/api/contact', { name: '', phone: '', topic: '', message: '' });
  assert.equal(invalid.response.status, 422);
  assert.ok(invalid.body.errors.name);

  const contact = { name: 'Test Person', phone: '0400 000 000', email: 'test@example.com', topic: 'NDIS services', message: 'Please call me.', sourcePage: '/contact.html' };
  const acceptedContact = await post('/api/contact', contact);
  assert.equal(acceptedContact.response.status, 201);
  assert.match(acceptedContact.body.reference, /^DD-ENQ-\d{8}-[A-F0-9]{8}$/);
  assert.equal(deliveries[0].submission.notificationEmail, 'hello@darlingdaughterscare.com.au');
  assert.equal(deliveries[0].submission.excelTable, 'ContactEnquiries');
  assert.equal(deliveries[0].submission.excelData.message, contact.message);

  const duplicate = await post('/api/contact', contact);
  assert.equal(duplicate.response.status, 200);
  assert.equal(duplicate.body.reference, acceptedContact.body.reference);
  assert.equal(deliveries.length, 1);

  const referral = {
    participantName: 'Test Participant', participantDob: '1990-01-01', participantAddress: '1 Test Street',
    planType: 'Plan managed', services: ['Personal care'], serviceLocation: 'At home', appointmentContact: 'Referrer',
    referrerName: 'Test Referrer', referrerEmail: 'referrer@example.com', referrerPhone: '0400 111 111', consent: 'on', sourcePage: '/referral.html'
  };
  const acceptedReferral = await post('/api/referrals', referral);
  assert.equal(acceptedReferral.response.status, 201);
  assert.match(acceptedReferral.body.reference, /^DD-REF-\d{8}-[A-F0-9]{8}$/);
  assert.equal(deliveries[1].submission.excelTable, 'NDISReferrals');
  assert.equal(deliveries[1].submission.data.risks.length, 7);

  const formulaContact = await post('/api/contact', { ...contact, name: '=HYPERLINK("https://example.test")', message: '+formula test' });
  assert.equal(formulaContact.response.status, 201);
  assert.equal(deliveries[2].submission.data.name.startsWith('='), true);
  assert.equal(deliveries[2].submission.excelData.name.startsWith("'="), true);
  assert.equal(deliveries[2].submission.excelData.message.startsWith("'+"), true);

  assert.equal((await post('/api/contact', contact, 'https://attacker.example')).response.status, 403);
  assert.equal((await post('/api/contact', { ...contact, website: 'spam.example' })).response.status, 202);
  assert.equal(deliveries.length, 3);
  console.log('PASS: forms API validation, delivery, deduplication, origin and spam checks validated.');
} finally {
  await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
}