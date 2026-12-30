# White-Label SEO & GEO Audit (PDF Report) - MCP & Automation Companion

Companion repository containing public preview screenshots, an MIT-licensed n8n lead-magnet workflow template, and the Official MCP Registry manifest (`server.json`) for the **[White-Label SEO & GEO Audit (PDF Report)](https://apify.com/cubepk/seo-ai-readiness-pdf-audit)** Apify Server Actor.

> Note: This companion repo distributes public assets, integration templates, and MCP registry metadata only. The hosted audit engine runs on Apify Store (`cubepk/seo-ai-readiness-pdf-audit`).

## 90-Second Video Walkthrough

[![Watch 90-Second Walkthrough](https://img.youtube.com/vi/DM41iTpWD1k/hqdefault.jpg)](https://www.youtube.com/watch?v=DM41iTpWD1k)

## Sample 8-Page White-Label PDF Previews

| Page 1: Cover & KPI Gauges | Page 3: Live 3-Class AI Bot Matrix | Page 7: Stack-Aware Fix Playbook |
| :---: | :---: | :---: |
| ![Cover and KPI gauges](./assets/preview_01_cover.png) | ![Live 3-class AI bot access matrix](./assets/preview_02_ai_bot_matrix.png) | ![Copy-paste stack-aware remediation playbook](./assets/preview_03_fix_playbook.png) |

## Remote MCP Server (`streamable-http`)

- **MCP Namespace:** `io.github.hassanaleem0/seo-ai-readiness-pdf-audit`
- **Endpoint:** `https://cubepk--seo-ai-readiness-pdf-audit.apify.actor/mcp`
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

Import [`n8n_workflow_lead_magnet.json`](./n8n_workflow_lead_magnet.json) into n8n and set `APIFY_TOKEN` in your environment to receive a webhook lead, generate a branded 8-page PDF audit, and route low-scoring prospects (`overallScore < 85`) to Slack or your CRM.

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
