![White-Label SEO, GEO and AI Audit hero banner](./assets/hero_banner_1800x900.png)

# White-Label SEO, GEO & AI Audit (PDF & HTML) - MCP & Automation Companion

Companion repository containing the `1800x900` hero banner, full-width preview screenshots, an MIT-licensed n8n lead-magnet workflow template, and the Official MCP Registry manifest (`server.json`) for the **[White-Label SEO, GEO & AI Audit (PDF & HTML)](https://apify.com/cubepk/seo-ai-readiness-pdf-audit)** Apify Server Actor.

> Note: This companion repo distributes public assets, integration templates, and MCP registry metadata only. The hosted audit engine runs on Apify Store (`cubepk/seo-ai-readiness-pdf-audit`).

## 90-Second Video Walkthrough

[![Watch 90-Second Walkthrough](https://img.youtube.com/vi/DM41iTpWD1k/hqdefault.jpg)](https://www.youtube.com/watch?v=DM41iTpWD1k)

## Sample 8-Page White-Label PDF Previews

Real unedited pages rendered by this Actor (custom agency branding, zero vendor watermarks):

### Page 1: Executive Cover & KPI Gauges

![White-label SEO, GEO and AI audit cover page with overall score gauges and executive verdict](./assets/preview_01_cover.png)

### Page 3: Live 11-Bot AI Search Access Matrix

![Live 4-class 11-bot AI search, training, user fetcher, and usage control crawler access matrix checking robots.txt and WAF status](./assets/preview_02_ai_bot_matrix.png)

### Page 7: Stack-Aware Copy-Paste Fix Playbook

![Developer-ready stack-aware remediation playbook with copy-paste code snippets and verification commands](./assets/preview_03_fix_playbook.png)

## Remote MCP Server (`streamable-http`)

- **MCP Namespace:** `io.github.hassanaleem0/seo-ai-readiness-pdf-audit`
- **Direct Streamable HTTP Endpoint:** `https://cubepk--seo-ai-readiness-pdf-audit.apify.actor/mcp`
- **Hosted Apify MCP Gateway:** `https://mcp.apify.com?tools=cubepk/seo-ai-readiness-pdf-audit`
- **Auth Header:** `Authorization: Bearer <YOUR_APIFY_TOKEN>`
- **Primary Tool:** `audit_website_seo_geo_aeo`

### Claude Desktop / Cursor / MCP Client Example

```json
{
  "mcpServers": {
    "seo-ai-readiness-pdf-audit": {
      "url": "https://cubepk--seo-ai-readiness-pdf-audit.apify.actor/mcp",
      "headers": {
        "Authorization": "Bearer YOUR_APIFY_TOKEN"
      }
    }
  }
}
```

## Direct HTTP Standby API (`curl`)

```bash
curl -X POST "https://cubepk--seo-ai-readiness-pdf-audit.apify.actor/v1/audit" \
  -H "Authorization: Bearer YOUR_APIFY_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "targetUrl": "https://crawlee.dev/",
    "maxPages": 5,
    "generatePdf": true,
    "brandName": "Sample Digital Agency",
    "brandPrimaryHex": "#1A73E8"
  }'
```

## n8n Lead Magnet Workflow (MIT)

Import [`n8n_workflow_lead_magnet.json`](./n8n_workflow_lead_magnet.json) into n8n and configure an `HTTP Header Auth` credential with your `APIFY_TOKEN` to receive a webhook lead, generate a branded 8-page PDF audit, and route low-scoring prospects (`overallScore < 85`) to Slack or your CRM.

## Webmaster Front-End Embed Kit (MIT)

See [`embed/README.md`](./embed/README.md) for the buyer-token-only Shadow DOM `<apfy-seo-audit-widget>` web component, fail-closed Cloudflare Worker proxy (`cloudflare-worker-proxy.js`), WordPress shortcode plugin, and Turnstile-verified n8n widget relay (`n8n_widget_relay.json`). Your Apify token never enters browser JavaScript.

## Ready-to-Run Apify Example Tasks

- [Generate a White-Label SEO & GEO PDF Audit for a Client](https://apify.com/cubepk/seo-ai-readiness-pdf-audit/examples/white-label-seo-geo-pdf-audit)
- [Check If Cloudflare Blocks ChatGPT & Perplexity Crawlers](https://apify.com/cubepk/seo-ai-readiness-pdf-audit/examples/check-cloudflare-ai-crawler-blocks)
- [Audit a SaaS Site for SSR AI Blind Spots & Trailing Slashes](https://apify.com/cubepk/seo-ai-readiness-pdf-audit/examples/audit-saas-ssr-ai-blindspots)
- [Scan Site Schema for 2026 Google Rules & Review Spam Risk](https://apify.com/cubepk/seo-ai-readiness-pdf-audit/examples/scan-ecommerce-2026-schema-review-spam)
- [Run Technical SEO + Core Web Vitals (Lighthouse 13) Audit](https://apify.com/cubepk/seo-ai-readiness-pdf-audit/examples/core-web-vitals-lighthouse-13-seo-audit)
- [Build a 15-Page Pre-Sales Website Health PDF for Prospects](https://apify.com/cubepk/seo-ai-readiness-pdf-audit/examples/agency-15-page-presales-prospect-pdf)

## Pricing Summary (Pay-Per-Event)

- `page-audited`: `$0.0020` per page (includes free interactive white-label HTML report)
- `pdf-report-generated`: `$0.0350` per 8-page vector PDF
- `pagespeed-measured`: `$0.0015` per measured URL (`$0.00` with BYOK `googlePagespeedApiKey`)
- `ai-executive-summary`: `$0.0250` per report (`$0.00` with BYOK `llmApiKey`)
- Failed URLs, SSRF blocks, and origin errors trigger `$0.00` in billable events.

## License

MIT License (companion assets, n8n workflow template, and MCP manifest). See [`LICENSE`](./LICENSE).
