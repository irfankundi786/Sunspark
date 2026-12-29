import { track } from './track.js';

// Same rule as server/lead.js: 10 to 15 digits, with optional spaces, dashes and +
export function isValidPhone(value) {
  const phone = value.trim();
  const digits = phone.replace(/\D/g, '').length;
  return /^[+\d][\d\s()-]*$/.test(phone) && digits >= 10 && digits <= 15;
}

// The site's existing Web3Forms inbox, used only when our own backend cannot deliver.
// This access key is a public form ID, not a secret.
async function submitToWeb3Forms({ website, source, photo, ...lead }) {
  // This service cannot carry a photo, so the team is told to ask for it
  if (photo) lead.message = `${lead.message || ''}\n\n[The visitor added a photo of the bill, but it could not be attached here. Ask for it on WhatsApp.]`.trim();
  const response = await fetch('https://api.web3forms.com/submit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ access_key: '2fb5f87e-516c-4f72-aca5-79ce9c0f432d', subject: `New solar enquiry: ${lead.name}`, ...lead }),
    signal: AbortSignal.timeout(20000),
  });
  const data = await response.json().catch(() => ({}));
  if (!data.success) throw new Error('failed');
}

// Email is not set up yet, or the email provider refused the message
const BACKUP_FOR = ['not_configured', 'upstream_error'];

/**
 * Sends a lead from the contact form or the chatbot to the business inbox.
 * Resolves to { photoSent }, which is false when only the backup could deliver.
 * Rejected and rate-limited leads throw an Error with a short code and are never retried elsewhere.
 */
export async function submitLead(lead) {
  const result = await deliver(lead);
  track('generate_lead', { place: lead.source });
  return result;
}

async function deliver(lead) {
  try {
    await submitToBackend(lead);
    return { photoSent: true };
  } catch (error) {
    if (!BACKUP_FOR.includes(error.message)) throw error;
    await submitToWeb3Forms(lead);
    return { photoSent: !lead.photo };
  }
}

async function submitToBackend(lead) {
  const response = await fetch('/api/lead', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(lead),
    signal: AbortSignal.timeout(lead.photo ? 60000 : 20000), // photos need longer on a slow connection
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.ok) throw new Error(data.error || 'failed');
}
