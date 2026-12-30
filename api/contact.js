/**
 * Vercel Serverless Function: POST /api/contact
 *
 * Sends portfolio contact form submissions via Resend (https://resend.com).
 * Required environment variables (configured in Vercel / .env.local):
 *   - RESEND_API_KEY
 *   - CONTACT_TO_EMAIL
 *   - CONTACT_FROM_EMAIL
 *
 * Never returns fake success. When env vars are missing, returns HTTP 503 with
 * code "NOT_CONFIGURED" so the UI can present mailto / WhatsApp fallbacks.
 */

const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const RATE_LIMIT_MAX_REQUESTS = 5;
const MIN_MESSAGE_LENGTH = 10;
const MAX_NAME_LENGTH = 100;
const MAX_EMAIL_LENGTH = 160;
const MAX_SUBJECT_LENGTH = 150;
const MAX_MESSAGE_LENGTH = 3000;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Best-effort in-memory rate limit store (per serverless instance)
const rateLimitStore = globalThis.__portfolioContactRateLimit || new Map();
globalThis.__portfolioContactRateLimit = rateLimitStore;

function getClientIp(request) {
  const forwarded = request.headers?.['x-forwarded-for'] || request.headers?.get?.('x-forwarded-for');
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim();
  }
  const realIp = request.headers?.['x-real-ip'] || request.headers?.get?.('x-real-ip');
  if (typeof realIp === 'string' && realIp.trim()) {
    return realIp.trim();
  }
  return 'unknown';
}

function isRateLimited(ip) {
  const now = Date.now();
  // Prune expired records
  for (const [key, entry] of rateLimitStore.entries()) {
    if (now > entry.resetAt) rateLimitStore.delete(key);
  }
  const existing = rateLimitStore.get(ip);
  if (!existing || now > existing.resetAt) {
    rateLimitStore.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return { limited: false, retryAfter: 0 };
  }
  if (existing.count >= RATE_LIMIT_MAX_REQUESTS) {
    return { limited: true, retryAfter: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)) };
  }
  existing.count += 1;
  return { limited: false, retryAfter: 0 };
}

function sanitizeText(value, maxLength) {
  if (typeof value !== 'string') return '';
  return value
    .replace(/\u0000/g, '')
    .replace(/[<>]/g, '')
    .replace(/\r\n/g, '\n')
    .trim()
    .slice(0, maxLength);
}

function sanitizeHeaderLine(value, maxLength) {
  return sanitizeText(value, maxLength).replace(/[\r\n]+/g, ' ');
}

function escapeHtml(value) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sendJson(response, status, body, extraHeaders = {}) {
  response.status(status);
  response.setHeader('Content-Type', 'application/json; charset=utf-8');
  response.setHeader('Cache-Control', 'no-store');
  response.setHeader('X-Content-Type-Options', 'nosniff');
  for (const [key, val] of Object.entries(extraHeaders)) {
    response.setHeader(key, val);
  }
  response.json(body);
}

function parseBody(request) {
  if (!request.body) return null;
  if (typeof request.body === 'object') return request.body;
  if (typeof request.body === 'string') {
    try {
      return JSON.parse(request.body);
    } catch {
      return null;
    }
  }
  return null;
}

export default async function handler(request, response) {
  if (request.method !== 'POST') {
    response.setHeader('Allow', 'POST');
    return sendJson(response, 405, {
      ok: false,
      code: 'METHOD_NOT_ALLOWED',
      error: 'Only POST requests are allowed.',
    });
  }

  // Check required Resend configuration
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const toEmail = process.env.CONTACT_TO_EMAIL?.trim();
  const fromEmail = process.env.CONTACT_FROM_EMAIL?.trim();

  if (!apiKey || !toEmail || !fromEmail) {
    return sendJson(response, 503, {
      ok: false,
      code: 'NOT_CONFIGURED',
      error: 'Email delivery is not configured on the server yet. Please use direct email or WhatsApp below.',
    });
  }

  // Basic rate limiting by client IP
  const ip = getClientIp(request);
  const rate = isRateLimited(ip);
  if (rate.limited) {
    return sendJson(
      response,
      429,
      {
        ok: false,
        code: 'RATE_LIMITED',
        error: `Too many messages sent. Please wait ${rate.retryAfter} seconds or reach out directly.`,
        retryAfter: rate.retryAfter,
      },
      { 'Retry-After': String(rate.retryAfter) }
    );
  }

  const body = parseBody(request);
  if (!body) {
    return sendJson(response, 400, {
      ok: false,
      code: 'INVALID_JSON',
      error: 'Invalid request payload.',
    });
  }

  // Honeypot trap (if filled by a bot, silently discard without sending email)
  if (typeof body._website_url === 'string' && body._website_url.trim().length > 0) {
    return sendJson(response, 200, { ok: true });
  }

  const name = sanitizeHeaderLine(body.name, MAX_NAME_LENGTH);
  const email = sanitizeHeaderLine(body.email, MAX_EMAIL_LENGTH);
  const subject = sanitizeHeaderLine(body.subject, MAX_SUBJECT_LENGTH) || 'Portfolio Inquiry';
  const message = sanitizeText(body.message, MAX_MESSAGE_LENGTH);

  if (!name || name.length < 2) {
    return sendJson(response, 400, {
      ok: false,
      code: 'INVALID_NAME',
      error: 'Please enter your name (at least 2 characters).',
    });
  }

  if (!email || !EMAIL_REGEX.test(email)) {
    return sendJson(response, 400, {
      ok: false,
      code: 'INVALID_EMAIL',
      error: 'Please enter a valid email address.',
    });
  }

  if (!message || message.length < MIN_MESSAGE_LENGTH) {
    return sendJson(response, 400, {
      ok: false,
      code: 'INVALID_MESSAGE',
      error: `Please write a message of at least ${MIN_MESSAGE_LENGTH} characters.`,
    });
  }

  const textBody = [
    `New portfolio contact message`,
    ``,
    `Name: ${name}`,
    `Email: ${email}`,
    `Subject: ${subject}`,
    ``,
    `Message:`,
    message,
  ].join('\n');

  const htmlBody = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color: #18181b; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e4e4e7; border-radius: 12px;">
      <h2 style="margin: 0 0 16px; font-size: 18px;">New portfolio contact message</h2>
      <p style="margin: 4px 0; font-size: 14px;"><strong>Name:</strong> ${escapeHtml(name)}</p>
      <p style="margin: 4px 0; font-size: 14px;"><strong>Email:</strong> ${escapeHtml(email)}</p>
      <p style="margin: 4px 0 16px; font-size: 14px;"><strong>Subject:</strong> ${escapeHtml(subject)}</p>
      <div style="padding: 14px; background: #f4f4f5; border-radius: 8px; font-size: 14px; line-height: 1.6; white-space: pre-wrap;">${escapeHtml(message)}</div>
    </div>
  `.trim();

  try {
    const resendResponse = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        reply_to: email,
        subject: `[Portfolio] ${subject} — ${name}`,
        text: textBody,
        html: htmlBody,
      }),
      signal: AbortSignal.timeout(10_000),
    });

    const data = await resendResponse.json().catch(() => ({}));

    if (!resendResponse.ok) {
      console.error('Resend API error:', resendResponse.status, data?.message || data);
      return sendJson(response, 502, {
        ok: false,
        code: 'EMAIL_PROVIDER_ERROR',
        error: 'Unable to deliver your message right now. Please use direct email or WhatsApp below.',
      });
    }

    return sendJson(response, 200, {
      ok: true,
      id: data?.id || null,
    });
  } catch (error) {
    console.error('Contact handler failure:', error?.message || error);
    return sendJson(response, 502, {
      ok: false,
      code: 'NETWORK_ERROR',
      error: 'Connection to the email service failed. Please use direct email or WhatsApp below.',
    });
  }
}
