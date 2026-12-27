// Same rule as server/lead.js: 10 to 15 digits, with optional spaces, dashes and +
export function isValidPhone(value) {
  const phone = value.trim();
  const digits = phone.replace(/\D/g, '').length;
  return /^[+\d][\d\s()-]*$/.test(phone) && digits >= 10 && digits <= 15;
}

// The site's existing Web3Forms inbox, used only when our own backend cannot deliver.
// This access key is a public form ID, not a secret.
async function submitToWeb3Forms({ website, source, ...lead }) {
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
 * Rejected and rate-limited leads throw an Error with a short code and are never retried elsewhere.
 */
export async function submitLead(lead) {
  try {
    await submitToBackend(lead);
  } catch (error) {
    if (!BACKUP_FOR.includes(error.message)) throw error;
    await submitToWeb3Forms(lead);
  }
}

async function submitToBackend(lead) {
  const response = await fetch('/api/lead', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(lead),
    signal: AbortSignal.timeout(20000),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.ok) throw new Error(data.error || 'failed');
}
