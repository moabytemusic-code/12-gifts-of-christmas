'use strict';

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { URL } = require('node:url');

// Load .env file if present (zero-dependency helper for local dev)
function loadEnvFile() {
  const envPath = path.join(__dirname, '.env');
  if (!fs.existsSync(envPath)) return;
  const raw = fs.readFileSync(envPath, 'utf8');
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIndex = trimmed.indexOf('=');
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    let value = trimmed.slice(eqIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!(key in process.env)) {
      process.env[key] = value;
    }
  }
}

loadEnvFile();

const PORT = Number(process.env.PORT || 3000);
const PUBLIC_DIR = path.join(__dirname, 'public');

const CONFIG = {
  affiliateUrl:
    process.env.AFFILIATE_URL ||
    'https://5dfpartners.idevaffiliate.com/144-41.html',
  becomeAffiliateUrl:
    process.env.BECOME_AFFILIATE_URL ||
    'https://5dfpartners.idevaffiliate.com/144-39.html',
  giftHubUrl:
    process.env.GIFT_HUB_URL ||
    'https://5dollarfriday.com/12-gifts-of-christmas-all-days/',
  eventStartIso: process.env.EVENT_START_ISO || '2026-12-25T05:00:00Z', // Dec 25 00:00 EST
  eventDays: Number(process.env.EVENT_DAYS || 12),
  brevoApiKey: (process.env.BREVO_API_KEY || '').trim(),
  brevoListId: process.env.BREVO_LIST_ID ? Number(process.env.BREVO_LIST_ID) : null,
  brevoDoiTemplateId: process.env.BREVO_DOUBLE_OPTIN_TEMPLATE_ID
    ? Number(process.env.BREVO_DOUBLE_OPTIN_TEMPLATE_ID)
    : null,
  brevoRedirectUrl:
    (process.env.BREVO_REDIRECT_URL || '').trim() ||
    process.env.AFFILIATE_URL ||
    'https://5dfpartners.idevaffiliate.com/144-41.html',
  demoMode: String(process.env.DEMO_MODE || 'false').toLowerCase() === 'true',
};

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.ics': 'text/calendar; charset=utf-8',
};

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  });
  res.end(body);
}

function readJsonBody(req, maxBytes = 64 * 1024) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(new Error('Request payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const text = Buffer.concat(chunks).toString('utf8');
        resolve(text ? JSON.parse(text) : {});
      } catch {
        reject(new Error('Invalid JSON payload'));
      }
    });
    req.on('error', reject);
  });
}

function isValidEmail(email) {
  return (
    typeof email === 'string' &&
    email.length >= 5 &&
    email.length <= 254 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)
  );
}

function sanitizeText(value, maxLen = 120) {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

async function submitToBrevo({ email, firstName, source, utmSource, utmMedium, utmCampaign, ref }) {
  const attributes = {};
  if (firstName) attributes.FIRSTNAME = firstName;
  if (source) attributes.SOURCE = source;
  if (utmSource) attributes.UTM_SOURCE = utmSource;
  if (utmMedium) attributes.UTM_MEDIUM = utmMedium;
  if (utmCampaign) attributes.UTM_CAMPAIGN = utmCampaign;
  if (ref) attributes.REF = ref;

  const listIds =
    Number.isInteger(CONFIG.brevoListId) && CONFIG.brevoListId > 0
      ? [CONFIG.brevoListId]
      : [];

  // Double Opt-In flow when BREVO_DOUBLE_OPTIN_TEMPLATE_ID is configured
  if (
    Number.isInteger(CONFIG.brevoDoiTemplateId) &&
    CONFIG.brevoDoiTemplateId > 0 &&
    listIds.length > 0
  ) {
    const doiPayload = {
      email,
      attributes,
      includeListIds: listIds,
      templateId: CONFIG.brevoDoiTemplateId,
      redirectionUrl: CONFIG.brevoRedirectUrl,
    };

    const doiRes = await fetch('https://api.brevo.com/v3/contacts/doubleOptinConfirmation', {
      method: 'POST',
      headers: {
        accept: 'application/json',
        'content-type': 'application/json',
        'api-key': CONFIG.brevoApiKey,
      },
      body: JSON.stringify(doiPayload),
    });

    if (doiRes.ok) {
      return { ok: true, mode: 'double_optin' };
    }

    const errText = await doiRes.text();
    let errData = {};
    try {
      errData = JSON.parse(errText);
    } catch {
      errData = { message: errText };
    }
    return {
      ok: false,
      status: doiRes.status,
      error: errData.message || 'Brevo double opt-in request failed',
    };
  }

  // Standard Single Opt-In / Upsert Contact flow
  const payload = {
    email,
    attributes,
    updateEnabled: true,
  };
  if (listIds.length > 0) {
    payload.listIds = listIds;
  }

  const brevoRes = await fetch('https://api.brevo.com/v3/contacts', {
    method: 'POST',
    headers: {
      accept: 'application/json',
      'content-type': 'application/json',
      'api-key': CONFIG.brevoApiKey,
    },
    body: JSON.stringify(payload),
  });

  if (brevoRes.ok || brevoRes.status === 204) {
    return { ok: true, mode: 'single_optin', created: brevoRes.status === 201 };
  }

  const errText = await brevoRes.text();
  let errData = {};
  try {
    errData = JSON.parse(errText);
  } catch {
    errData = { message: errText };
  }

  // Treat duplicate contact as success so returning visitors still unlock cleanly
  if (
    brevoRes.status === 400 &&
    (errData.code === 'duplicate_parameter' ||
      String(errData.message || '').toLowerCase().includes('already exist'))
  ) {
    return { ok: true, mode: 'already_subscribed' };
  }

  return {
    ok: false,
    status: brevoRes.status,
    error: errData.message || 'Brevo contact creation failed',
  };
}

function buildCalendarIcs() {
  const start = new Date(CONFIG.eventStartIso);
  const y = start.getUTCFullYear();
  const m = String(start.getUTCMonth() + 1).padStart(2, '0');
  const d = String(start.getUTCDate()).padStart(2, '0');
  const dtStart = `${y}${m}${d}`;
  const uid = `12-gifts-of-christmas-${y}@fivedollarfriday`;

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//12 Gifts of Christmas//Five Dollar Friday//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').split('.')[0]}Z`,
    `DTSTART;VALUE=DATE:${dtStart}`,
    `RRULE:FREQ=DAILY;COUNT=${CONFIG.eventDays}`,
    'SUMMARY:Unwrap Today\'s Free Gift — 12 Gifts of Christmas',
    `DESCRIPTION:Your daily free marketing software gift (worth $50–$240+) is ready! You have 24 hours to claim it.\\n\\nClaim here: ${CONFIG.affiliateUrl}\\nAll Days Hub: ${CONFIG.giftHubUrl}`,
    `URL:${CONFIG.affiliateUrl}`,
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    'DESCRIPTION:Claim today\'s free 12 Gifts of Christmas software tool!',
    'TRIGGER:PT9H',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].join('\r\n');
}

function serveStatic(reqPath, res) {
  const cleanPath = reqPath === '/' ? '/index.html' : reqPath;
  const normalized = path.normalize(cleanPath).replace(/^(\.\.[/\\])+/, '');
  const fullPath = path.join(PUBLIC_DIR, normalized);

  if (!fullPath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  fs.stat(fullPath, (err, stats) => {
    if (err || !stats.isFile()) {
      const fallback = path.join(PUBLIC_DIR, 'index.html');
      fs.readFile(fallback, (fallbackErr, data) => {
        if (fallbackErr) {
          res.writeHead(404);
          res.end('Not found');
          return;
        }
        res.writeHead(200, {
          'Content-Type': 'text/html; charset=utf-8',
          'X-Content-Type-Options': 'nosniff',
        });
        res.end(data);
      });
      return;
    }

    const ext = path.extname(fullPath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    const cacheControl =
      ext === '.html' ? 'no-cache' : 'public, max-age=3600';

    res.writeHead(200, {
      'Content-Type': contentType,
      'Cache-Control': cacheControl,
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
    });
    fs.createReadStream(fullPath).pipe(res);
  });
}

const server = http.createServer(async (req, res) => {
  const reqUrl = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  const pathname = reqUrl.pathname;

  if (pathname === '/health' && req.method === 'GET') {
    return sendJson(res, 200, {
      ok: true,
      service: '12-gifts-of-christmas-lander',
      brevoConfigured: Boolean(CONFIG.brevoApiKey),
      listIdConfigured: Boolean(CONFIG.brevoListId),
      timestamp: new Date().toISOString(),
    });
  }

  if (pathname === '/api/config' && req.method === 'GET') {
    return sendJson(res, 200, {
      affiliateUrl: CONFIG.affiliateUrl,
      becomeAffiliateUrl: CONFIG.becomeAffiliateUrl,
      giftHubUrl: CONFIG.giftHubUrl,
      eventStartIso: CONFIG.eventStartIso,
      eventDays: CONFIG.eventDays,
      brevoConfigured: Boolean(CONFIG.brevoApiKey),
      doubleOptIn: Boolean(CONFIG.brevoDoiTemplateId && CONFIG.brevoListId),
      demoMode: CONFIG.demoMode,
    });
  }

  if (pathname === '/12-gifts-of-christmas.ics' && req.method === 'GET') {
    const ics = buildCalendarIcs();
    res.writeHead(200, {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition': 'attachment; filename="12-gifts-of-christmas.ics"',
      'Cache-Control': 'no-cache',
    });
    res.end(ics);
    return;
  }

  if (pathname === '/api/optin' && req.method === 'POST') {
    let body;
    try {
      body = await readJsonBody(req);
    } catch (err) {
      return sendJson(res, 400, { ok: false, error: err.message });
    }

    // Honeypot bot check
    if (body.website && String(body.website).trim() !== '') {
      return sendJson(res, 200, {
        ok: true,
        mode: 'filtered',
        redirectUrl: CONFIG.affiliateUrl,
        giftHubUrl: CONFIG.giftHubUrl,
        becomeAffiliateUrl: CONFIG.becomeAffiliateUrl,
      });
    }

    const email = sanitizeText(body.email, 254).toLowerCase();
    const firstName = sanitizeText(body.firstName, 80);
    const source = sanitizeText(body.source || '12-gifts-of-christmas-lander', 120);
    const utmSource = sanitizeText(body.utmSource, 80);
    const utmMedium = sanitizeText(body.utmMedium, 80);
    const utmCampaign = sanitizeText(body.utmCampaign, 120);
    const ref = sanitizeText(body.ref, 80);

    if (!isValidEmail(email)) {
      return sendJson(res, 400, {
        ok: false,
        error: 'Please enter a valid email address.',
      });
    }

    if (!CONFIG.brevoApiKey) {
      if (CONFIG.demoMode) {
        console.log('[DEMO_MODE] Captured opt-in (Brevo not configured):', {
          email,
          firstName,
          source,
        });
        return sendJson(res, 200, {
          ok: true,
          mode: 'demo',
          redirectUrl: CONFIG.affiliateUrl,
          giftHubUrl: CONFIG.giftHubUrl,
          becomeAffiliateUrl: CONFIG.becomeAffiliateUrl,
        });
      }

      console.error('BREVO_API_KEY is not set in environment variables.');
      return sendJson(res, 503, {
        ok: false,
        error:
          'Email signup is not connected yet. Add BREVO_API_KEY (and BREVO_LIST_ID) in Coolify environment variables.',
        affiliateUrl: CONFIG.affiliateUrl,
      });
    }

    try {
      const result = await submitToBrevo({
        email,
        firstName,
        source,
        utmSource,
        utmMedium,
        utmCampaign,
        ref,
      });

      if (!result.ok) {
        console.error('Brevo API error:', result.status, result.error);
        return sendJson(res, 502, {
          ok: false,
          error: 'Could not complete your signup right now. Please try again in a moment.',
        });
      }

      return sendJson(res, 200, {
        ok: true,
        mode: result.mode,
        redirectUrl: CONFIG.affiliateUrl,
        giftHubUrl: CONFIG.giftHubUrl,
        becomeAffiliateUrl: CONFIG.becomeAffiliateUrl,
      });
    } catch (err) {
      console.error('Brevo network error:', err);
      return sendJson(res, 502, {
        ok: false,
        error: 'Network error while connecting to the mailing list. Please try again.',
      });
    }
  }

  serveStatic(pathname, res);
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`12 Gifts of Christmas lander running on http://0.0.0.0:${PORT}`);
  console.log(
    `Brevo configured: ${CONFIG.brevoApiKey ? 'YES' : 'NO (set BREVO_API_KEY in Coolify)'}`
  );
  if (CONFIG.brevoListId) {
    console.log(`Brevo List ID: ${CONFIG.brevoListId}`);
  }
});
