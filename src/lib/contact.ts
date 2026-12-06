/**
 * Contact form rules, shared by the form (ContactForm.astro) and the server
 * endpoint (src/pages/api/contact.ts) so the limits can't drift apart.
 *
 * The browser checks these too (required, maxlength, type="email"), but that's
 * only for convenience: anyone can bypass the browser, so the SERVER check in
 * validateContact() is the one that counts.
 */
import { site } from '../data/site';

export const LIMITS = {
  name: 100,
  email: 254, // longest valid email address
  phone: 30,
  message: 2000,
} as const;

/** Name of the hidden honeypot field. Real people never see or fill it; many bots do. */
export const HONEYPOT_FIELD = 'website';

/** "Service needed" dropdown options: every service from site.ts, plus "Other". */
export const serviceOptions = [...site.services.map((s) => s.title), 'Other'] as const;

export interface ContactSubmission {
  name: string;
  email: string;
  phone: string;
  preferredContact: string;
  service: string;
  message: string;
}

export type FieldErrors = Partial<Record<keyof ContactSubmission, string>>;

export type ValidationResult =
  | { ok: true; data: ContactSubmission }
  | { ok: false; spam: true }
  | { ok: false; spam: false; errors: FieldErrors };

// Deliberately simple: something@something.tld, no spaces. Full RFC 5322
// validation rejects real addresses more often than it catches typos.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** US phone numbers: 10 digits, optionally with a leading 1, any punctuation. */
function isValidUsPhone(value: string): boolean {
  if (!/^[\d\s().+-]+$/.test(value)) return false;
  const digits = value.replace(/\D/g, '');
  return digits.length === 10 || (digits.length === 11 && digits.startsWith('1'));
}

function field(input: Record<string, unknown>, key: string): string {
  const value = input[key];
  return typeof value === 'string' ? value.trim() : '';
}

/** Validates raw form input. Never throws; unknown or non-string fields count as empty. */
export function validateContact(input: Record<string, unknown>): ValidationResult {
  if (field(input, HONEYPOT_FIELD) !== '') return { ok: false, spam: true };

  const data: ContactSubmission = {
    name: field(input, 'name'),
    email: field(input, 'email'),
    phone: field(input, 'phone'),
    preferredContact: field(input, 'preferredContact'),
    service: field(input, 'service'),
    message: field(input, 'message'),
  };

  const errors: FieldErrors = {};

  if (!data.name) errors.name = 'Please enter your name.';
  else if (data.name.length > LIMITS.name) errors.name = `Name must be ${LIMITS.name} characters or fewer.`;

  if (!data.email) errors.email = 'Please enter your email address.';
  else if (data.email.length > LIMITS.email || !EMAIL_RE.test(data.email))
    errors.email = 'Please enter a valid email address.';

  if (!data.phone) errors.phone = 'Please enter your phone number.';
  else if (data.phone.length > LIMITS.phone || !isValidUsPhone(data.phone))
    errors.phone = 'Please enter a valid 10-digit phone number.';

  // Optional dropdowns: empty is fine, but anything else must be a real option.
  if (data.preferredContact && !(site.contactMethods as readonly string[]).includes(data.preferredContact))
    errors.preferredContact = 'Please choose a contact method from the list.';
  if (data.service && !(serviceOptions as readonly string[]).includes(data.service))
    errors.service = 'Please choose a service from the list.';

  if (!data.message) errors.message = 'Please tell us how we can help.';
  else if (data.message.length > LIMITS.message)
    errors.message = `Message must be ${LIMITS.message} characters or fewer.`;

  return Object.keys(errors).length > 0 ? { ok: false, spam: false, errors } : { ok: true, data };
}
