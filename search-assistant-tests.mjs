import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { defaultRoutes, searchIndex, search, querySignals, isEmergencyQuery } = require('./search-assistant.js');
const root = path.dirname(fileURLToPath(import.meta.url));

for (const record of searchIndex) {
  assert.ok(defaultRoutes[record.route], `${record.id} must use a configured route key`);
  assert.ok(fs.existsSync(path.join(root, defaultRoutes[record.route])), `${record.id} must link to an existing local page`);
}

const ids = (query) => search(query).results.map((result) => result.id);
const first = (query) => ids(query)[0];

assert.equal(first('Can someone help my mum at home?'), 'aged-care');
assert.ok(ids('Do you help with grocery shopping?').includes('community-access'));
assert.ok(ids('Can I get assistance going to appointments?').includes('community-access'));
assert.ok(ids('I need a break from caring for someone.').some((id) => ['aged-care', 'support-at-home', 'services'].includes(id)));
assert.equal(first('Do you offer nursing services?'), 'nursing-care');
assert.deepEqual(ids('What is the difference between SDA and supported living?').slice(0, 2).sort(), ['sda', 'supported-living'].sort());
assert.equal(first('I need suport cordination for my NDIS plan'), 'support-coordination');
assert.equal(first('I need help with clening and laundy'), 'household-support');
assert.equal(first('clinical nursing at home'), 'nursing-care');
assert.notEqual(first('clinical nursing at home'), 'household-support');
assert.equal(first('find providers and understand my NDIS plan'), 'support-coordination');
assert.notEqual(first('find providers and understand my NDIS plan'), 'ndis-support');
assert.equal(first('specialist disability accommodation housing'), 'sda');
assert.equal(first('daily help where I live'), 'supported-living');
assert.equal(first('aged care for my father'), 'aged-care');
assert.equal(first('NDIS participant daily support'), 'ndis-support');
assert.equal(first('Do you cover Heidelberg Heights?'), 'locations');
assert.equal(first('Which Melbourne postcodes do you service?'), 'locations');
assert.equal(search('Geelong').type, 'none');
assert.equal(search('quantum tractor insurance').type, 'none');
assert.ok(search('shopping').results.length <= 4);
assert.ok(isEmergencyQuery('Someone is unconscious, call an ambulance'));
assert.equal(search('Do you offer urgent nursing visits?').type, 'results');
assert.equal(search('Someone cannot breathe and needs urgent medical help').type, 'emergency');

const naturalLanguageCases = [
  ['My daughter needs help getting ready in the morning', 'personal-care'],
  ['Dad is lonely and needs someone to spend time with him', 'social-connection'],
  ['Can someone teach me how to cook and manage money?', 'capacity-building'],
  ['Who can explain my plan and help me choose providers?', 'support-coordination'],
  ['Can you help with medication and wound dressing?', 'nursing-care'],
  ['I do not know the service name but need help showering', 'personal-care'],
  ['help with garden maintenance', 'gardening-outdoor-maintenance'],
  ['support after leaving hospital', 'hospital-discharge-transition'],
  ['help finding a wheelchair accessible rental', 'accommodation-tenancy'],
  ['someone to check in on my elderly neighbour', 'social-connection'],
  ['I need help finding a job', 'assistance-to-access']
];

for (const [query, expected] of naturalLanguageCases) {
  assert.equal(first(query), expected, `Expected ${expected} first for: ${query}`);
}

assert.notEqual(first('Need assistance but not nursing'), 'nursing-care');
assert.ok(querySignals('Need assistance but not nursing').excludedConcepts.has('nursing'));
assert.equal(search('I need somebody to help with paperwork').type, 'related');
assert.equal(search('I need therapy for anxiety').type, 'none');
assert.equal(search('dog walking help').type, 'none');
assert.ok(search('help with garden maintenance').results[0].url.endsWith('services.html#gardening-outdoor-maintenance'));
assert.ok(searchIndex.some((record) => record.anchor === 'hospital-discharge-transition'));

const mapped = search('nursing services', { routes: { nursingCare: '/verified-wordpress-nursing/' } });
assert.equal(mapped.results[0].url, '/verified-wordpress-nursing/');

console.log(`PASS: ${searchIndex.length} approved search records and natural-language matching validated.`);