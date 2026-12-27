// Same rule as server/lead.js: 10 to 15 digits, with optional spaces, dashes and +
export function isValidPhone(value) {
  const phone = value.trim();
  const digits = phone.replace(/\D/g, '').length;
  return /^[+\d][\d\s()-]*$/.test(phone) && digits >= 10 && digits <= 15;
}

/** Sends a lead to our own backend, which emails the business. Throws an Error with a short code. */
export async function submitLead(lead) {
  const response = await fetch('/api/lead', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(lead),
    signal: AbortSignal.timeout(20000),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.ok) throw new Error(data.error || 'failed');
}
