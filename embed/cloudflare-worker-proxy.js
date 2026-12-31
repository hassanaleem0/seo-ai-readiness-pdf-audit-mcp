// MIT License - Buyer-Token-Only Cloudflare Worker Proxy for APFY-02 Teaser Widget
// Strictly uses YOUR OWN Limited-Permissions Apify token stored via `wrangler secret put APIFY_TOKEN`.
// Never expose APIFY_TOKEN in browser JS.
//
// Security controls (Fail-Closed):
// 1. Fails closed with HTTP 500 JSON {"error":"Proxy misconfigured"} if ALLOWED_ORIGIN,
//    TURNSTILE_SECRET (or TURNSTILE_SECRET_KEY), EXPECTED_TURNSTILE_HOST, or APIFY_TOKEN is missing/empty.
// 2. Exact ALLOWED_ORIGIN CORS enforcement (never silently skipped).
// 3. Server-side Cloudflare Turnstile check pinning EXPECTED_TURNSTILE_HOST AND action === "audit".
// 4. IP-only rate limiting via CF-Connecting-IP (add a Durable Object binding for strict global quotas).
// 5. Preserves custom URL ports when normalizing targetUrl.
// 6. 6-hour Cache API TTL to keep repeat lookups fast and low-cost.

const APIFY_TEASER_URL = "https://cubepk--seo-ai-readiness-pdf-audit.apify.actor/v1/audit/teaser";
const CACHE_TTL_SECONDS = 6 * 60 * 60;
const FALLBACK_IP_LIMIT = 10;
const FALLBACK_WINDOW_MS = 60 * 60 * 1000;
const memoryHits = new Map();

function corsHeaders(allowedOrigin, origin) {
  if (!allowedOrigin || origin !== allowedOrigin) {
    return {};
  }
  return {
    "Access-Control-Allow-Origin": allowedOrigin,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Vary": "Origin",
  };
}

function jsonResponse(body, status, headers) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...headers },
  });
}

function normalizeTargetUrl(raw) {
  const input = String(raw || "").trim();
  if (!input) return null;
  const candidate = input.includes("://") ? input : `https://${input}`;
  let parsed;
  try {
    parsed = new URL(candidate);
  } catch (_err) {
    return null;
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return null;
  }
  // Preserve explicit custom ports (do NOT strip parsed.port!)
  parsed.hash = "";
  return parsed.toString();
}

function checkMemoryRateLimit(ip) {
  const now = Date.now();
  const key = `ip:${ip}`;
  const entry = memoryHits.get(key) || [];
  const fresh = entry.filter((ts) => now - ts < FALLBACK_WINDOW_MS);
  if (fresh.length >= FALLBACK_IP_LIMIT) {
    memoryHits.set(key, fresh);
    return false;
  }
  fresh.push(now);
  memoryHits.set(key, fresh);
  return true;
}

async function verifyTurnstile(turnstileSecret, expectedHost, token, remoteIp) {
  if (!turnstileSecret || !expectedHost || !token) return false;
  const body = new URLSearchParams({
    secret: turnstileSecret,
    response: String(token),
    remoteip: String(remoteIp || ""),
  });
  const resp = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });
  if (!resp.ok) return false;
  const data = await resp.json();
  if (!data || data.success !== true) return false;
  if (data.hostname !== expectedHost) return false;
  if (data.action !== "audit") return false;
  return true;
}

export default {
  async fetch(request, env, ctx) {
    const allowedOrigin = String(env.ALLOWED_ORIGIN || "").trim();
    const turnstileSecret = String(env.TURNSTILE_SECRET || env.TURNSTILE_SECRET_KEY || "").trim();
    const expectedHost = String(env.EXPECTED_TURNSTILE_HOST || "").trim();
    const apifyToken = String(env.APIFY_TOKEN || "").trim();
    if (!allowedOrigin || !turnstileSecret || !expectedHost || !apifyToken) {
      return jsonResponse({ error: "Proxy misconfigured" }, 500, {});
    }

    const origin = request.headers.get("Origin") || "";
    const ch = corsHeaders(allowedOrigin, origin);

    if (request.method === "OPTIONS") {
      return new Response(null, { status: Object.keys(ch).length ? 204 : 403, headers: ch });
    }
    if (request.method !== "POST") {
      return jsonResponse({ error: "Method not allowed" }, 405, ch);
    }
    if (!Object.keys(ch).length) {
      return jsonResponse({ error: "Origin not allowed" }, 403, {});
    }

    const clientIp = request.headers.get("CF-Connecting-IP") || "unknown";
    if (!checkMemoryRateLimit(clientIp)) {
      return jsonResponse({ error: "Rate limit exceeded. Try again later." }, 429, ch);
    }

    let payload;
    try {
      payload = await request.json();
    } catch (_err) {
      return jsonResponse({ error: "Invalid JSON body" }, 400, ch);
    }

    const targetUrl = normalizeTargetUrl(payload.targetUrl);
    if (!targetUrl) {
      return jsonResponse({ error: "Please enter a valid http(s) URL." }, 422, ch);
    }

    const okTurnstile = await verifyTurnstile(turnstileSecret, expectedHost, payload.turnstileToken, clientIp);
    if (!okTurnstile) {
      return jsonResponse({ error: "Human verification failed." }, 403, ch);
    }

    const cacheKey = new Request(`https://cache.internal/apfy-teaser?url=${encodeURIComponent(targetUrl)}`);
    const cache = caches.default;
    const cached = await cache.match(cacheKey);
    if (cached) {
      const data = await cached.json();
      return jsonResponse({ ...data, cached: true }, 200, ch);
    }

    const upstream = await fetch(APIFY_TEASER_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apifyToken}`,
      },
      body: JSON.stringify({ targetUrl }),
    });
    if (!upstream.ok) {
      return jsonResponse({ error: "Upstream audit service unavailable." }, 502, ch);
    }

    const result = await upstream.json();
    const out = jsonResponse(result, 200, {
      ...ch,
      "Cache-Control": `public, max-age=${CACHE_TTL_SECONDS}`,
    });
    ctx.waitUntil(cache.put(cacheKey, out.clone()));
    return out;
  },
};
