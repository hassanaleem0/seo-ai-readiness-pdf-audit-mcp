/* MIT License - Buyer-Token-Only Shadow DOM SEO & AI Audit Teaser Widget
 * Zero APIFY_TOKEN in browser. Calls only YOUR OWN self-hosted proxy URL.
 * Uses safe textContent DOM rendering (zero innerHTML on untrusted site text).
 */
(() => {
  "use strict";

  const sheet = new CSSStyleSheet();
  sheet.replaceSync(`
    :host {
      display: block;
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      color: #0f172a;
      max-width: 680px;
    }
    .card {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      padding: 20px;
      box-shadow: 0 4px 18px rgba(15, 23, 42, 0.06);
    }
    h2 {
      margin: 0 0 6px 0;
      font-size: 1.2rem;
      color: #0f172a;
    }
    .sub {
      margin: 0 0 14px 0;
      font-size: 0.92rem;
      color: #475569;
    }
    form.row {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
    }
    input[type="url"], input[type="email"] {
      flex: 1 1 240px;
      padding: 10px 12px;
      border: 1px solid #cbd5e1;
      border-radius: 8px;
      font-size: 0.95rem;
      color: #0f172a;
      background: #ffffff;
    }
    button {
      padding: 10px 16px;
      border: none;
      border-radius: 8px;
      background: var(--apfy-accent, #1a73e8);
      color: #ffffff;
      font-weight: 600;
      font-size: 0.95rem;
      cursor: pointer;
    }
    button.secondary {
      background: #e2e8f0;
      color: #0f172a;
    }
    button:disabled {
      opacity: 0.6;
      cursor: wait;
    }
    .status {
      margin-top: 10px;
      font-size: 0.9rem;
      color: #334155;
      min-height: 1.2em;
    }
    .status.err { color: #b91c1c; }
    .results {
      margin-top: 16px;
      border-top: 1px solid #e2e8f0;
      padding-top: 14px;
    }
    .gauges {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(110px, 1fr));
      gap: 10px;
      margin-bottom: 12px;
    }
    .gauge {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      padding: 10px;
      text-align: center;
    }
    .gauge strong {
      display: block;
      font-size: 1.35rem;
      color: #0f172a;
    }
    .gauge span {
      font-size: 0.78rem;
      color: #64748b;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }
    .badge {
      display: inline-block;
      padding: 2px 8px;
      border-radius: 999px;
      background: #eff6ff;
      color: #1d4ed8;
      font-size: 0.78rem;
      font-weight: 600;
      margin-bottom: 10px;
    }
    ul.issues {
      margin: 8px 0 12px 0;
      padding-left: 18px;
      font-size: 0.9rem;
      color: #334155;
    }
    ul.issues li { margin-bottom: 4px; }
    dialog {
      border: 1px solid #cbd5e1;
      border-radius: 12px;
      padding: 20px;
      max-width: 420px;
      width: calc(100% - 32px);
      color: #0f172a;
    }
    dialog:modal {
      overscroll-behavior: contain;
    }
    dialog::backdrop {
      background: rgba(15, 23, 42, 0.45);
      overflow: hidden;
      overscroll-behavior: contain;
    }
    dialog h3 {
      margin: 0 0 8px 0;
      font-size: 1.1rem;
    }
    .dialog-actions {
      display: flex;
      justify-content: flex-end;
      gap: 8px;
      margin-top: 14px;
    }
  `);

  const template = document.createElement("template");
  template.innerHTML = `
    <div class="card">
      <h2 id="title">Instant SEO &amp; AI-Readiness Check</h2>
      <p class="sub" id="subtitle">Run a fast snapshot audit of any public website.</p>
      <form class="row" id="audit-form">
        <input type="url" id="url-input" placeholder="https://example.com" required autocomplete="url" aria-label="Website URL" />
        <button type="submit" id="submit-btn">Run Audit</button>
      </form>
      <div class="status" id="status" role="status" aria-live="polite"></div>
      <div class="results" id="results" hidden></div>
      <dialog id="lead-dialog" closedby="any" aria-labelledby="lead-title">
        <h3 id="lead-title">Request Full 8-Page Report</h3>
        <p class="sub">Optional: enter your email so this site owner can send the full report.</p>
        <form id="lead-form">
          <input type="email" id="lead-email" placeholder="you@company.com" required autocomplete="email" aria-label="Email address" autofocus />
          <div class="dialog-actions">
            <button type="button" class="secondary" id="lead-cancel">Cancel</button>
            <button type="submit" id="lead-submit">Send Request</button>
          </div>
        </form>
      </dialog>
    </div>
  `;

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  class ApfySeoAuditWidget extends HTMLElement {
    constructor() {
      super();
      this.attachShadow({ mode: "open", delegatesFocus: true });
      this.shadowRoot.adoptedStyleSheets = [sheet];
      this.shadowRoot.append(template.content.cloneNode(true));
      this._lastResult = null;
    }

    connectedCallback() {
      const form = this.shadowRoot.getElementById("audit-form");
      const title = this.shadowRoot.getElementById("title");
      const dialog = this.shadowRoot.getElementById("lead-dialog");
      const leadCancel = this.shadowRoot.getElementById("lead-cancel");
      const leadForm = this.shadowRoot.getElementById("lead-form");

      if (this.getAttribute("heading")) {
        title.textContent = this.getAttribute("heading");
      }
      if (this.getAttribute("accent")) {
        this.style.setProperty("--apfy-accent", this.getAttribute("accent"));
      }

      // Light-dismiss pointer fallback where closedby is not supported
      if (!("closedBy" in HTMLDialogElement.prototype)) {
        const outside = (e) => {
          const r = dialog.getBoundingClientRect();
          return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
        };
        let pressedOutside = false;
        dialog.addEventListener("pointerdown", (e) => { pressedOutside = outside(e); });
        dialog.addEventListener("pointerup", (e) => { if (pressedOutside && outside(e)) dialog.close(); });
      }

      dialog.addEventListener("close", () => {
        dialog.returnValue = "";
      });

      leadCancel.addEventListener("click", () => dialog.close("cancel"));
      leadForm.addEventListener("submit", (e) => this._handleLeadSubmit(e));
      form.addEventListener("submit", (e) => this._handleAuditSubmit(e));
    }

    _setStatus(msg, isError) {
      const status = this.shadowRoot.getElementById("status");
      status.textContent = msg || "";
      status.classList.toggle("err", Boolean(isError));
    }

    async _getTurnstileToken() {
      const siteKey = this.getAttribute("turnstile-sitekey");
      if (!siteKey || typeof window.turnstile === "undefined") {
        return "";
      }
      return await new Promise((resolve) => {
        const holder = document.createElement("div");
        holder.style.position = "fixed";
        holder.style.left = "-9999px";
        document.body.appendChild(holder);
        try {
          window.turnstile.render(holder, {
            sitekey: siteKey,
            action: "audit",
            callback: (tok) => { holder.remove(); resolve(String(tok || "")); },
            "error-callback": () => { holder.remove(); resolve(""); },
          });
        } catch (_err) {
          holder.remove();
          resolve("");
        }
      });
    }

    async _handleAuditSubmit(event) {
      event.preventDefault();
      const proxyUrl = (this.getAttribute("proxy-url") || "").trim();
      if (!proxyUrl) {
        this._setStatus("Widget misconfigured: missing proxy-url attribute.", true);
        return;
      }
      const urlInput = this.shadowRoot.getElementById("url-input");
      const btn = this.shadowRoot.getElementById("submit-btn");
      const targetUrl = urlInput.value.trim();
      btn.disabled = true;
      this._setStatus("Running fast SEO & AI-readiness snapshot...", false);

      try {
        const turnstileToken = await this._getTurnstileToken();
        const resp = await fetch(proxyUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ targetUrl, turnstileToken }),
        });
        const data = await resp.json().catch(() => ({}));
        if (!resp.ok) {
          throw new Error(data.error || "Audit request could not be completed.");
        }
        this._lastResult = data;
        this._renderResults(data);
        this._setStatus("Audit completed.", false);
      } catch (err) {
        this._setStatus(err && err.message ? err.message : "Network error.", true);
      } finally {
        btn.disabled = false;
      }
    }

    _renderResults(data) {
      const container = this.shadowRoot.getElementById("results");
      container.replaceChildren();
      container.hidden = false;

      const gauges = el("div", "gauges");
      const metrics = [
        ["Overall", `${data.overallScore ?? "-"} (${data.grade || "-"})`],
        ["SEO", data.seoScore ?? "-"],
        ["GEO (AI)", data.geoScore ?? "-"],
        ["AEO", data.aeoScore ?? "-"],
      ];
      for (const [label, value] of metrics) {
        const g = el("div", "gauge");
        g.append(el("strong", "", value), el("span", "", label));
        gauges.append(g);
      }
      container.append(gauges);

      if (Array.isArray(data.detectedStack) && data.detectedStack.length > 0) {
        container.append(el("div", "badge", `Stack: ${data.detectedStack.join(", ")}`));
      }

      const cs = data.contentSignals || {};
      const md = data.markdownNegotiation || {};
      const protoLine = `Content-Signal: ${cs.robotsContentSignalRaw || "none"} | Markdown: ${md.status || "not_tested"}`;
      container.append(el("p", "sub", protoLine));

      if (Array.isArray(data.topIssues) && data.topIssues.length > 0) {
        const list = el("ul", "issues");
        for (const issue of data.topIssues.slice(0, 3)) {
          list.append(el("li", "", `[${issue.severity || "INFO"}] ${issue.title || ""}`));
        }
        container.append(list);
      }

      if (this.getAttribute("lead-capture-url")) {
        const cta = el("button", "", "Request Full 8-Page Report");
        cta.type = "button";
        cta.addEventListener("click", () => {
          this.shadowRoot.getElementById("lead-dialog").showModal();
        });
        container.append(cta);
      }
    }

    async _handleLeadSubmit(event) {
      event.preventDefault();
      const leadUrl = (this.getAttribute("lead-capture-url") || "").trim();
      const email = this.shadowRoot.getElementById("lead-email").value.trim();
      const dialog = this.shadowRoot.getElementById("lead-dialog");
      if (!leadUrl || !email) {
        dialog.close("cancel");
        return;
      }
      try {
        await fetch(leadUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email,
            targetUrl: this._lastResult ? this._lastResult.url : "",
            overallScore: this._lastResult ? this._lastResult.overallScore : null,
          }),
        });
        this._setStatus("Thanks! Your full report request was sent.", false);
      } catch (_err) {
        this._setStatus("Could not send request. Please try again later.", true);
      } finally {
        dialog.close("submit");
      }
    }
  }

  if (!customElements.get("apfy-seo-audit-widget")) {
    customElements.define("apfy-seo-audit-widget", ApfySeoAuditWidget);
  }
})();
