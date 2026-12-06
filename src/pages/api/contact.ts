/**
 * POST /api/contact — receives the contact form.
 *
 * The only route on the site that runs on demand (as a Netlify Function);
 * every page is pre-rendered static HTML. See astro.config.mjs.
 *
 * Accepts both:
 *  - JSON (`fetch` from ContactForm.astro's script) → replies with JSON.
 *  - A plain form POST (browser with JavaScript off) → redirects to
 *    /thank-you, or back to /contact?error=1.
 *
 * Spam: if the hidden honeypot field is filled, the reply is identical to a
 * real success (200 JSON, or a redirect to /thank-you), but nothing is sent
 * or logged.
 *
 * Email delivery:
 *  - RESEND_API_KEY set → sends the message to CONTACT_TO_EMAIL via Resend.
 *  - No key, during `npm run dev` → logs the submission to the terminal.
 *  - No key, in production → refuses with a 500 and logs a config error
 *    (without the customer's details), so a misconfigured deploy is obvious.
 */
import type { APIRoute } from 'astro';
import { CONTACT_FROM_EMAIL, CONTACT_TO_EMAIL, RESEND_API_KEY } from 'astro:env/server';
import { Resend } from 'resend';
import { site } from '../../data/site';
import { validateContact, type ContactSubmission, type FieldErrors } from '../../lib/contact';

export const prerender = false;

/** Generous for a contact form; anything larger is not a real submission. */
const MAX_BODY_BYTES = 16 * 1024;

const SUCCESS = { ok: true, message: 'Thanks! We received your request and will be in touch soon.' };

const GENERIC_ERROR = `Sorry, something went wrong sending your message. Please call us at ${site.phone}.`;

export const POST: APIRoute = async ({ request, redirect }) => {
  const contentType = request.headers.get('content-type') ?? '';
  const isJson = contentType.includes('application/json');
  const wantsJson = isJson || (request.headers.get('accept') ?? '').includes('application/json');

  const reply = (status: number, body: { ok: boolean; message: string; errors?: FieldErrors }) => {
    if (wantsJson) return Response.json(body, { status });
    return redirect(body.ok ? '/thank-you' : '/contact?error=1', 303);
  };

  // 1. Read the body, with a size cap.
  const raw = await request.text();
  if (new TextEncoder().encode(raw).length > MAX_BODY_BYTES) {
    return reply(413, { ok: false, message: 'Submission is too large.' });
  }

  let input: Record<string, unknown>;
  try {
    if (isJson) {
      const parsed: unknown = JSON.parse(raw);
      if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) throw new Error();
      input = parsed as Record<string, unknown>;
    } else if (contentType.includes('application/x-www-form-urlencoded')) {
      input = Object.fromEntries(new URLSearchParams(raw));
    } else {
      // Not a browser form, so a redirect makes no sense: always answer with JSON.
      return Response.json({ ok: false, message: 'Unsupported content type.' }, { status: 415 });
    }
  } catch {
    return reply(400, { ok: false, message: 'Could not read the submission.' });
  }

  // 2. Validate on the server: never trust the browser's checks.
  const result = validateContact(input);
  if (!result.ok && result.spam) {
    // Honeypot filled: pretend it worked so bots get no signal they were caught,
    // but send and log nothing. Same body as a real success.
    return reply(200, SUCCESS);
  }
  if (!result.ok) {
    return reply(400, { ok: false, message: 'Please fix the highlighted fields.', errors: result.errors });
  }

  // 3. Deliver.
  if (!RESEND_API_KEY) {
    if (import.meta.env.DEV) {
      console.log('\n[contact] RESEND_API_KEY not set — submission logged instead of emailed:\n', result.data, '\n');
      return reply(200, SUCCESS);
    }
    console.error('[contact] RESEND_API_KEY is not configured; a submission could not be delivered.');
    return reply(500, { ok: false, message: GENERIC_ERROR });
  }

  if (!CONTACT_TO_EMAIL || !CONTACT_FROM_EMAIL) {
    console.error('[contact] CONTACT_TO_EMAIL and CONTACT_FROM_EMAIL must be set alongside RESEND_API_KEY.');
    return reply(500, { ok: false, message: GENERIC_ERROR });
  }

  const { error } = await new Resend(RESEND_API_KEY).emails.send({
    from: CONTACT_FROM_EMAIL,
    to: CONTACT_TO_EMAIL,
    replyTo: result.data.email,
    subject: `New service request from ${oneLine(result.data.name)}`,
    text: formatEmail(result.data),
  });

  if (error) {
    // Log the provider's error name only, not the customer's details.
    console.error('[contact] Resend failed:', error.name);
    return reply(502, { ok: false, message: GENERIC_ERROR });
  }

  return reply(200, SUCCESS);
};

/** Collapses whitespace, so a name with line breaks can't mangle the subject. */
function oneLine(value: string): string {
  return value.replace(/\s+/g, ' ');
}

/** Plain-text email body (plain text, so customer input can't inject HTML). */
function formatEmail(d: ContactSubmission): string {
  return [
    `Name: ${d.name}`,
    `Phone: ${d.phone}`,
    `Email: ${d.email}`,
    `Preferred contact: ${d.preferredContact || 'Not specified'}`,
    `Service needed: ${d.service || 'Not specified'}`,
    '',
    'Message:',
    d.message,
  ].join('\n');
}
