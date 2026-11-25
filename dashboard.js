const body = document.querySelector('#records');
const empty = document.querySelector('#empty');
const search = document.querySelector('#search');
const statusFilter = document.querySelector('#status-filter');

const read = () => JSON.parse(localStorage.getItem('ddPrototypeReferrals') || '[]');
const write = (records) => localStorage.setItem('ddPrototypeReferrals', JSON.stringify(records));
const escapeHtml = (value) => { const node = document.createElement('div'); node.textContent = String(value ?? ''); return node.innerHTML; };

function render() {
  const query = search.value.toLowerCase().trim();
  const status = statusFilter.value;
  const records = read().filter((record) => {
    const matches = [record.reference, record.participantName, record.referrerName, record.referrerEmail].join(' ').toLowerCase().includes(query);
    return matches && (!status || record.status === status);
  });
  empty.hidden = records.length > 0;
  body.innerHTML = records.map((record) => `<tr><td><strong>${escapeHtml(record.reference)}</strong></td><td>${new Intl.DateTimeFormat('en-AU', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(record.createdAt))}</td><td>${escapeHtml(record.participantName)}</td><td>${escapeHtml(record.referrerName)}<br><small>${escapeHtml(record.referrerEmail)}</small></td><td>${escapeHtml((record.services || []).join(', '))}</td><td><span class="status-badge">${escapeHtml(record.status)}</span></td></tr>`).join('');
}

document.querySelector('#seed').addEventListener('click', () => {
  const now = Date.now();
  write([
    { reference: 'DD-2026-104281', createdAt: new Date(now - 3600000).toISOString(), participantName: 'Test Participant A', referrerName: 'Test Coordinator', referrerEmail: 'coordinator@example.test', services: ['Community access', 'Support coordination'], status: 'New' },
    { reference: 'DD-2026-104122', createdAt: new Date(now - 86400000).toISOString(), participantName: 'Test Participant B', referrerName: 'Sample Family Member', referrerEmail: 'family@example.test', services: ['Personal care'], status: 'Under review' },
    ...read()
  ]);
  render();
});
document.querySelector('#clear').addEventListener('click', () => { localStorage.removeItem('ddPrototypeReferrals'); render(); });
search.addEventListener('input', render);
statusFilter.addEventListener('change', render);
render();