# APFY-02 Self-Hosted MIT Embed Kit (Buyer-Token-Only)

Embed a fast `<4s` SEO, GEO & AEO teaser check on your own website using **your own** Apify account token stored safely inside a self-hosted proxy (Cloudflare Worker, WordPress plugin, or n8n workflow).

## Compliance & Billing Notice (Apify Store Terms 2.2.4.2, 10.2, 10.4)

- **Buyer-Token-Only:** Every self-hosted proxy calls Apify using **your own** Limited-Permissions `APIFY_TOKEN` so runs are billed transparently to your own Apify account.
- **No Token in Browser:** `widget.js` never receives, stores, or transmits any Apify token.
- **No Off-Platform Payment Gating:** This MIT kit is free to self-host and contains zero off-platform payment links, resale wrappers, or commercial upsells.

## Files Included

| File | Purpose |
| :--- | :--- |
| `widget.js` | Zero-dependency Shadow DOM `<apfy-seo-audit-widget>` web component (safe `textContent` rendering, native `<dialog>` lead form). |
| `widget.html` | Minimal standalone demo page. |
| `cloudflare-worker-proxy.js` | Fail-closed Cloudflare Worker proxy (HTTP 500 if any required env/secret is missing) with exact `ALLOWED_ORIGIN` CORS, Turnstile (`hostname` + `action === "audit"`), IP-only rate limit, custom port preservation, and 6-hour Cache API. |
| `wrangler.toml` | Worker configuration template (secrets set via `wrangler secret put`). |
| `wordpress-apfy-audit-widget.php` | Standalone WordPress plugin exposing `[apfy_seo_audit]` shortcode, atomic rate limiting, `CF-Connecting-IP` handling, Turnstile check, and 6h cache. |
| `n8n_widget_relay.json` | Importable n8n webhook relay validating Turnstile `success`, `action === "audit"`, and `hostname`, with fail-closed config guard, edge rate-limit note, and your own HTTP Header Auth credential. |

## Quick Setup: Cloudflare Worker

1. Create a **Limited-Permissions Apify API token** in your Apify Console.
2. Edit `wrangler.toml` and set `ALLOWED_ORIGIN` and `EXPECTED_TURNSTILE_HOST` to your site domain.
3. Deploy secrets and Worker:
   ```bash
   wrangler secret put APIFY_TOKEN
   wrangler secret put TURNSTILE_SECRET
   wrangler deploy
   ```
4. Drop `<apfy-seo-audit-widget>` into your page pointing `proxy-url` at your deployed Worker URL.

## Quick Setup: WordPress Plugin

1. Upload `wordpress-apfy-audit-widget.php` and `widget.js` into `wp-content/plugins/apfy-seo-audit-widget/`.
2. Define constants in `wp-config.php`:
   ```php
   define('APFY_API_TOKEN', 'your_apify_token_here');
   define('APFY_TURNSTILE_SECRET', 'optional_turnstile_secret');
   define('APFY_EXPECTED_TURNSTILE_HOST', 'your-site.example');
   ```
3. Activate the plugin and insert `[apfy_seo_audit]` on any page or post.

## Optional: Hardened Global Rate Limits

The Worker includes an in-isolate IP-only sliding window fallback (`CF-Connecting-IP`). For strict global quotas across all Cloudflare PoPs, layer a Durable Object counter binding in front of upstream calls.
