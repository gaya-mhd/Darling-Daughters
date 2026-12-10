const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { createPowerAutomateClient, createSubmission, validateContact, validateReferral } = require('./form-backend');

const root = __dirname;
const port = Number(process.env.PORT || 4173);
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml'
};

function headers(contentType = 'application/json; charset=utf-8') {
  return {
    'Content-Type': contentType, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY', 'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
    'Content-Security-Policy': "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'",
    'X-Robots-Tag': 'noindex, nofollow, noarchive'
  };
}

function sendJson(response, status, body) {
  response.writeHead(status, headers());
  response.end(JSON.stringify(body));
}

function readJson(request, maximumBytes = 100000) {
  return new Promise((resolve, reject) => {
    let body = '';
    request.setEncoding('utf8');
    request.on('data', (chunk) => {
      body += chunk;
      if (Buffer.byteLength(body, 'utf8') > maximumBytes) {
        const error = new Error('Request is too large.');
        error.status = 413;
        reject(error);
        request.destroy();
      }
    });
    request.on('end', () => {
      try { resolve(body ? JSON.parse(body) : {}); }
      catch { const error = new Error('Request body must be valid JSON.'); error.status = 400; reject(error); }
    });
    request.on('error', reject);
  });
}

function originAllowed(request) {
  const origin = request.headers.origin;
  if (!origin) return true;
  const configured = String(process.env.ALLOWED_ORIGINS || '').split(',').map((value) => value.trim()).filter(Boolean);
  if (configured.length) return configured.includes(origin);
  const protocol = String(request.headers['x-forwarded-proto'] || 'http').split(',')[0].trim();
  return origin === `${protocol}://${request.headers.host}`;
}

function createRateLimiter({ limit = 8, windowMs = 15 * 60 * 1000 } = {}) {
  const clients = new Map();
  return (key) => {
    const now = Date.now();
    const recent = (clients.get(key) || []).filter((time) => now - time < windowMs);
    recent.push(now);
    clients.set(key, recent);
    return recent.length <= limit;
  };
}

function createApplication(options = {}) {
  const deliver = options.deliver || createPowerAutomateClient();
  const permit = options.permit || createRateLimiter();
  const duplicates = new Map();

  return async function application(request, response) {
    const requestUrl = new URL(request.url, `http://${request.headers.host || 'localhost'}`);
    const apiType = requestUrl.pathname === '/api/contact' ? 'contact' : requestUrl.pathname === '/api/referrals' ? 'referral' : null;

    if (requestUrl.pathname === '/api/health' && request.method === 'GET') return sendJson(response, 200, { ok: true, service: 'Darling Daughters forms API' });
    if (apiType) {
      if (request.method !== 'POST') { response.writeHead(405, { ...headers(), Allow: 'POST' }); return response.end(JSON.stringify({ ok: false, message: 'Method not allowed.' })); }
      if (!originAllowed(request)) return sendJson(response, 403, { ok: false, message: 'This form submission origin is not allowed.' });
      if (!String(request.headers['content-type'] || '').toLowerCase().startsWith('application/json')) return sendJson(response, 415, { ok: false, message: 'Content-Type must be application/json.' });
      const address = String(request.headers['x-forwarded-for'] || request.socket.remoteAddress || '').split(',')[0].trim();
      if (!permit(`${address}:${apiType}`)) return sendJson(response, 429, { ok: false, message: 'Too many submissions. Please wait and try again.' });
      try {
        const input = await readJson(request);
        const result = apiType === 'contact' ? validateContact(input) : validateReferral(input);
        if (result.data.website) return sendJson(response, 202, { ok: true, reference: 'DD-RECEIVED' });
        if (Object.keys(result.errors).length) return sendJson(response, 422, { ok: false, message: 'Please review the highlighted information.', errors: result.errors });
        const fingerprint = crypto.createHash('sha256').update(`${apiType}:${JSON.stringify(result.data)}`).digest('hex');
        const previous = duplicates.get(fingerprint);
        if (previous && Date.now() - previous.time < 120000) return sendJson(response, 200, { ok: true, reference: previous.reference, duplicate: true });
        const submission = createSubmission(apiType, result.data, { userAgent: request.headers['user-agent'] });
        await deliver(apiType, submission);
        duplicates.set(fingerprint, { reference: submission.reference, time: Date.now() });
        return sendJson(response, 201, { ok: true, reference: submission.reference });
      } catch (error) {
        if (error.status) return sendJson(response, error.status, { ok: false, message: error.message });
        console.error(`[forms] ${apiType} delivery failed: ${error.code || error.name || 'ERROR'}`);
        return sendJson(response, error.code === 'NOT_CONFIGURED' ? 503 : 502, { ok: false, message: 'We could not send your information right now. Please call 1800 244 449 or try again shortly.' });
      }
    }

    if (!['GET', 'HEAD'].includes(request.method)) { response.writeHead(405, { ...headers('text/plain; charset=utf-8'), Allow: 'GET, HEAD' }); return response.end('Method not allowed'); }
    let decodedPath;
    try { decodedPath = decodeURIComponent(requestUrl.pathname); }
    catch { response.writeHead(400, headers('text/plain; charset=utf-8')); return response.end('Bad request'); }
    const requested = decodedPath === '/' ? 'index.html' : decodedPath.replace(/^[/\\]+/, '');
    const filePath = path.resolve(root, requested);
    const relative = path.relative(root, filePath);

  if (relative.startsWith('..') || path.isAbsolute(relative)) {
    response.writeHead(403, headers('text/plain; charset=utf-8'));
    response.end('Forbidden');
    return;
  }

  fs.readFile(filePath, (error, content) => {
    if (error) {
      response.writeHead(error.code === 'ENOENT' ? 404 : 500, headers('text/plain; charset=utf-8'));
      response.end(error.code === 'ENOENT' ? 'Not found' : 'Server error');
      return;
    }

    response.writeHead(200, headers(mime[path.extname(filePath).toLowerCase()] || 'application/octet-stream'));
    response.end(request.method === 'HEAD' ? undefined : content);
  });
  };
}

function createServer(options) { return http.createServer(createApplication(options)); }

if (require.main === module) {
  const host = process.env.HOST || '127.0.0.1';
  createServer().listen(port, host, () => console.log(`Darling Daughters website: http://${host}:${port}`));
}

module.exports = { createApplication, createRateLimiter, createServer };