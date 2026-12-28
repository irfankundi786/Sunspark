export const MAX_BODY_BYTES = 32 * 1024;
/** Leads may carry one photo. Vercel itself stops at 4.5 MB. */
export const MAX_LEAD_BYTES = 3 * 1024 * 1024;

export const fail = (status, error) => ({ status, body: { error } });

export function isSameOrigin(origin, host) {
  if (!origin) return true;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

// Best-effort limit: each serverless instance keeps its own memory, so also set
// quotas with the providers themselves (Gemini key quota, Resend limits).
export function createRateLimiter(max, windowMs) {
  const hits = new Map();
  return function isRateLimited(ip) {
    const now = Date.now();
    if (hits.size > 5000) {
      for (const [key, entry] of hits) if (now > entry.reset) hits.delete(key);
    }
    const entry = hits.get(ip);
    if (!entry || now > entry.reset) {
      hits.set(ip, { count: 1, reset: now + windowMs });
      return false;
    }
    entry.count += 1;
    return entry.count > max;
  };
}

/** Wraps a framework-neutral handler as a Vercel serverless function. */
export function toVercel(handle, maxBytes = MAX_BODY_BYTES) {
  return async function handler(req, res) {
    res.setHeader("Cache-Control", "no-store");
    if (Number(req.headers["content-length"] || 0) > maxBytes) {
      return res.status(413).json({ error: "too_large" });
    }
    let requestBody;
    try {
      requestBody = req.body; // Vercel parses lazily and throws on malformed JSON
    } catch {
      return res.status(400).json({ error: "invalid_request" });
    }
    const { status, body } = await handle(
      {
        method: req.method,
        origin: req.headers.origin,
        host: req.headers.host,
        ip: String(req.headers["x-forwarded-for"] || "").split(",")[0].trim(),
        body: requestBody
      },
      process.env
    );
    return res.status(status).json(body);
  };
}
