import { createRateLimiter, fail, isSameOrigin } from "./http.js";

const isRateLimited = createRateLimiter(5, 10 * 60_000);
const SOURCES = { chatbot: "Website chatbot", contact: "Website contact form" };
const DEFAULT_FROM = "SunSpark Website <onboarding@resend.dev>";

const text = (value, max) => (typeof value === "string" ? value.trim().slice(0, max) : "");
const line = (value, max) => text(value, max).replace(/[\r\n\t]+/g, " ");

export function parseLead(body) {
  const lead = {
    name: line(body?.name, 80),
    phone: line(body?.phone, 25),
    email: line(body?.email, 120),
    service: line(body?.service, 60),
    message: text(body?.message, 2000),
    source: SOURCES[body?.source]
  };
  const digits = lead.phone.replace(/\D/g, "").length;
  const phoneOk = /^[+\d][\d\s()-]*$/.test(lead.phone) && digits >= 10 && digits <= 15;
  const emailOk = /^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(lead.email);

  if (lead.name.length < 2 || !lead.source) return null;
  if (!phoneOk || (lead.email && !emailOk)) return null;
  return lead;
}

/** Emails a lead to the business through Resend (https://resend.com). */
export async function handleLead({ method, origin, host, ip, body }, env) {
  if (method !== "POST") return fail(405, "method_not_allowed");
  if (!isSameOrigin(origin, host)) return fail(403, "forbidden");
  if (body?.website) return { status: 200, body: { ok: true } }; // hidden field: only bots fill it in

  const lead = parseLead(body);
  if (!lead) return fail(400, "invalid_request");
  if (!env.RESEND_API_KEY || !env.LEAD_TO_EMAIL) return fail(503, "not_configured");
  if (isRateLimited(ip || "unknown")) return fail(429, "rate_limited");

  const details = [
    ["Name", lead.name],
    ["Phone", lead.phone],
    ["Email", lead.email],
    ["Interested in", lead.service],
    ["Source", lead.source],
    ["Message", lead.message && `\n${lead.message}`]
  ];
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${env.RESEND_API_KEY}` },
      body: JSON.stringify({
        from: env.LEAD_FROM_EMAIL || DEFAULT_FROM,
        to: env.LEAD_TO_EMAIL.split(",").map((address) => address.trim()).filter(Boolean),
        subject: `New solar enquiry: ${lead.name}`,
        // Plain text only, so visitor input can never be rendered as HTML
        text: details.filter(([, value]) => value).map(([label, value]) => `${label}: ${value}`).join("\n"),
        ...(lead.email && { reply_to: lead.email })
      }),
      signal: AbortSignal.timeout(15_000)
    });
    if (!response.ok) {
      console.error(`[lead] Resend returned ${response.status}`);
      return fail(502, "upstream_error");
    }
    return { status: 200, body: { ok: true } };
  } catch (error) {
    console.error(`[lead] Request failed: ${error.name}`);
    return fail(502, "upstream_error");
  }
}
