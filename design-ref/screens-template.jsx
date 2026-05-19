/* global React, Icon, Mono, Button, fmtMoney, fmtDate, INVOICES */

const TEMPLATE_DEFAULTS = {
  accent: "#7C5DFA",
  surface: "white",        // white | cream | pale
  headerStyle: "band",     // band | rail | minimal
  logoPosition: "left",    // left | center | right
  density: "standard",     // compact | standard | airy
  headingFont: "inter",    // inter | serif | mono
  bodyFont: "inter",       // inter | serif | mono
  numberStyle: "mono",     // mono | display
  showLogo: true,
  showBank: true,
  showNotes: true,
  showTaxBreakdown: true,
  showSignature: false,
  showDates: true,
  paperSize: "a4",         // a4 | letter | legal
  footerNote: "Thank you for the continued partnership.",
  paymentReminder: "Payment is due within terms above. Late payments accrue 1.5% per month after 14 days.",
};

function TemplateBuilderPage() {
  const [cfg, setCfg] = React.useState(() => {
    try {
      const stored = localStorage.getItem("invoice-template");
      if (stored) return { ...TEMPLATE_DEFAULTS, ...JSON.parse(stored) };
    } catch (_) {}
    return TEMPLATE_DEFAULTS;
  });
  React.useEffect(() => {
    try { localStorage.setItem("invoice-template", JSON.stringify(cfg)); } catch (_) {}
  }, [cfg]);

  const u = (k, v) => setCfg(c => ({ ...c, [k]: v }));
  const reset = () => setCfg(TEMPLATE_DEFAULTS);

  const sample = (window.INVOICES || []).find(i => i.id === "MK4521") || (window.INVOICES || [])[0];

  return (
    <>
      <div className="page-head">
        <div>
          <Mono className="eyebrow">DOCUMENT · INVOICE PAPER</Mono>
          <h1>Template</h1>
          <div className="page-head-meta">
            Customise the look of every invoice your clients receive. Changes save automatically and apply to every invoice you send.
          </div>
        </div>
        <div className="page-head-actions">
          <Button variant="ghost" onClick={reset}>Reset to default</Button>
          <Button variant="primary" icon="download">Export sample PDF</Button>
        </div>
      </div>

      <div className="template-layout">
        <aside className="template-controls">
          <TplGroup title="THEME" hint="Colour and overall style.">
            <TplRow label="Accent">
              <TplSwatches value={cfg.accent} onChange={(v) => u("accent", v)}
                           options={["#7C5DFA", "#0EA5E9", "#1F9D75", "#F97316", "#E11D74", "#111827"]} />
            </TplRow>
            <TplRow label="Paper">
              <TplSegment value={cfg.surface} onChange={(v) => u("surface", v)}
                          options={[{ id: "white", label: "White" }, { id: "cream", label: "Cream" }, { id: "pale", label: "Pale" }]} />
            </TplRow>
            <TplRow label="Header" stack>
              <TplCardChoice value={cfg.headerStyle} onChange={(v) => u("headerStyle", v)}
                             options={[
                               { id: "band", label: "Banded", icon: <BandPreview color={cfg.accent} /> },
                               { id: "rail", label: "Side rail", icon: <RailPreview color={cfg.accent} /> },
                               { id: "minimal", label: "Minimal", icon: <MinimalPreview color={cfg.accent} /> },
                             ]} />
            </TplRow>
          </TplGroup>

          <TplGroup title="LAYOUT" hint="Where things sit on the page.">
            <TplRow label="Paper size">
              <TplSegment value={cfg.paperSize} onChange={(v) => u("paperSize", v)}
                          options={[{ id: "a4", label: "A4" }, { id: "letter", label: "Letter" }, { id: "legal", label: "Legal" }]} />
            </TplRow>
            <TplRow label="Logo">
              <TplSegment value={cfg.logoPosition} onChange={(v) => u("logoPosition", v)}
                          options={[{ id: "left", label: "Left" }, { id: "center", label: "Center" }, { id: "right", label: "Right" }]} />
            </TplRow>
            <TplRow label="Density">
              <TplSegment value={cfg.density} onChange={(v) => u("density", v)}
                          options={[{ id: "compact", label: "Compact" }, { id: "standard", label: "Standard" }, { id: "airy", label: "Airy" }]} />
            </TplRow>
          </TplGroup>

          <TplGroup title="TYPOGRAPHY">
            <TplRow label="Headings">
              <TplSegment value={cfg.headingFont} onChange={(v) => u("headingFont", v)}
                          options={[{ id: "inter", label: "Sans" }, { id: "serif", label: "Serif" }, { id: "mono", label: "Mono" }]} />
            </TplRow>
            <TplRow label="Body">
              <TplSegment value={cfg.bodyFont} onChange={(v) => u("bodyFont", v)}
                          options={[{ id: "inter", label: "Sans" }, { id: "serif", label: "Serif" }, { id: "mono", label: "Mono" }]} />
            </TplRow>
            <TplRow label="Amounts">
              <TplSegment value={cfg.numberStyle} onChange={(v) => u("numberStyle", v)}
                          options={[{ id: "mono", label: "Mono" }, { id: "display", label: "Display" }]} />
            </TplRow>
          </TplGroup>

          <TplGroup title="SECTIONS" hint="Hide what you don't need.">
            <TplToggle label="Studio logo" value={cfg.showLogo} onChange={(v) => u("showLogo", v)} />
            <TplToggle label="Date block" value={cfg.showDates} onChange={(v) => u("showDates", v)} />
            <TplToggle label="Bank details" value={cfg.showBank} onChange={(v) => u("showBank", v)} />
            <TplToggle label="Tax breakdown" value={cfg.showTaxBreakdown} onChange={(v) => u("showTaxBreakdown", v)} />
            <TplToggle label="Payment reminder" value={cfg.showNotes} onChange={(v) => u("showNotes", v)} />
            <TplToggle label="Signature line" value={cfg.showSignature} onChange={(v) => u("showSignature", v)} />
          </TplGroup>

          <TplGroup title="COPY">
            <TplRow label="Footer note" stack>
              <textarea className="input textarea" rows={2} value={cfg.footerNote}
                        onChange={(e) => u("footerNote", e.target.value)} />
            </TplRow>
            <TplRow label="Payment reminder" stack>
              <textarea className="input textarea" rows={3} value={cfg.paymentReminder}
                        onChange={(e) => u("paymentReminder", e.target.value)} />
            </TplRow>
          </TplGroup>
        </aside>

        <section className="template-preview-area">
          <div className="template-preview-bar">
            <Mono className="eyebrow">LIVE PREVIEW · A4 · 1 PAGE</Mono>
            <span className="template-preview-sample">
              <span className="subtle">Sample · </span>
              <span className="mono">#{sample?.id || "—"}</span>
            </span>
          </div>
          <div className="template-paper-frame">
            <InvoicePaper cfg={cfg} invoice={sample} />
          </div>
        </section>
      </div>
    </>
  );
}

// ─── Control primitives ───────────────────────────────────────────────────
function TplGroup({ title, hint, children }) {
  return (
    <section className="tpl-group">
      <header className="tpl-group-head">
        <Mono className="eyebrow">{title}</Mono>
        {hint && <p className="subtle tpl-group-hint">{hint}</p>}
      </header>
      <div className="tpl-group-body">{children}</div>
    </section>
  );
}

function TplRow({ label, stack, children }) {
  return (
    <div className={"tpl-row" + (stack ? " tpl-row-stack" : "")}>
      <Mono className="tpl-label">{label}</Mono>
      <div className="tpl-control">{children}</div>
    </div>
  );
}

function TplSwatches({ value, options, onChange }) {
  return (
    <div className="tpl-swatches">
      {options.map(c => (
        <button key={c} className={"tpl-swatch" + (value === c ? " on" : "")}
                style={{ background: c }} aria-label={c} onClick={() => onChange(c)} />
      ))}
    </div>
  );
}

function TplSegment({ value, options, onChange }) {
  return (
    <div className="tpl-segment" role="tablist">
      {options.map(o => (
        <button key={o.id} role="tab" aria-selected={value === o.id}
                className={"tpl-seg-btn" + (value === o.id ? " on" : "")}
                onClick={() => onChange(o.id)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

function TplCardChoice({ value, options, onChange }) {
  return (
    <div className="tpl-card-choices">
      {options.map(o => (
        <button key={o.id} className={"tpl-card-choice" + (value === o.id ? " on" : "")}
                onClick={() => onChange(o.id)}>
          <div className="tpl-card-preview">{o.icon}</div>
          <span>{o.label}</span>
        </button>
      ))}
    </div>
  );
}

function TplToggle({ label, value, onChange }) {
  return (
    <div className="tpl-toggle-row">
      <span className="tpl-toggle-label">{label}</span>
      <button className="toggle" data-on={value ? "1" : "0"}
              onClick={() => onChange(!value)} aria-label={label}>
        <i />
      </button>
    </div>
  );
}

// ─── Header-style thumbnails ──────────────────────────────────────────────
function BandPreview({ color }) {
  return (
    <svg viewBox="0 0 60 42" width="60" height="42" preserveAspectRatio="none">
      <rect x="0" y="0" width="60" height="42" fill="var(--bg-1)" />
      <rect x="0" y="0" width="60" height="14" fill={color} />
      <rect x="6" y="4" width="16" height="2" fill="rgba(255,255,255,0.85)" rx="0.5" />
      <rect x="42" y="4" width="12" height="2" fill="rgba(255,255,255,0.85)" rx="0.5" />
      <rect x="6" y="20" width="20" height="1.6" fill="var(--ink-4)" />
      <rect x="6" y="25" width="14" height="1.6" fill="var(--ink-4)" />
      <rect x="6" y="32" width="30" height="1.6" fill="var(--border-strong)" />
      <rect x="6" y="37" width="22" height="1.6" fill="var(--border-strong)" />
    </svg>
  );
}
function RailPreview({ color }) {
  return (
    <svg viewBox="0 0 60 42" width="60" height="42" preserveAspectRatio="none">
      <rect x="0" y="0" width="60" height="42" fill="var(--bg-1)" />
      <rect x="0" y="0" width="3" height="42" fill={color} />
      <rect x="10" y="6" width="22" height="2" fill="var(--ink-2)" />
      <rect x="42" y="6" width="12" height="2" fill={color} />
      <rect x="10" y="16" width="18" height="1.6" fill="var(--ink-4)" />
      <rect x="10" y="22" width="22" height="1.6" fill="var(--ink-4)" />
      <rect x="10" y="32" width="34" height="1.6" fill="var(--border-strong)" />
      <rect x="10" y="37" width="24" height="1.6" fill="var(--border-strong)" />
    </svg>
  );
}
function MinimalPreview({ color }) {
  return (
    <svg viewBox="0 0 60 42" width="60" height="42" preserveAspectRatio="none">
      <rect x="0" y="0" width="60" height="42" fill="var(--bg-1)" />
      <circle cx="10" cy="9" r="2.5" fill={color} />
      <rect x="16" y="7.5" width="18" height="2" fill="var(--ink-2)" />
      <rect x="42" y="7.5" width="12" height="2" fill={color} />
      <rect x="6" y="16" width="48" height="1" fill="var(--hairline)" />
      <rect x="6" y="22" width="20" height="1.6" fill="var(--ink-4)" />
      <rect x="6" y="27" width="26" height="1.6" fill="var(--ink-4)" />
      <rect x="6" y="34" width="32" height="1.6" fill="var(--border-strong)" />
    </svg>
  );
}

// ─── Invoice paper preview ────────────────────────────────────────────────
function InvoicePaper({ cfg, invoice }) {
  if (!invoice) {
    return <div className="invoice-paper paper-empty">No sample invoice available.</div>;
  }

  const headFontMap = {
    inter: '"Inter", "Söhne", sans-serif',
    serif: 'Georgia, "Times New Roman", serif',
    mono: '"JetBrains Mono", ui-monospace, monospace',
  };
  const bodyFontMap = {
    inter: '"Inter", "Söhne", sans-serif',
    serif: 'Georgia, "Times New Roman", serif',
    mono: '"JetBrains Mono", ui-monospace, monospace',
  };
  const numFontMap = {
    mono: '"JetBrains Mono", ui-monospace, monospace',
    display: '"Inter", "Söhne", sans-serif',
  };
  const surfaceMap = {
    white: "#FFFFFF",
    cream: "#FBF7EE",
    pale: "#F3F2F8",
  };

  const subtotal = invoice.items.reduce((s, it) => s + (it.total || 0), 0);
  const tax = cfg.showTaxBreakdown ? subtotal * 0.10 : 0;
  const grand = subtotal + tax;

  const paperStyle = {
    "--paper-accent": cfg.accent,
    "--paper-h-font": headFontMap[cfg.headingFont],
    "--paper-body-font": bodyFontMap[cfg.bodyFont],
    "--paper-num-font": numFontMap[cfg.numberStyle],
    "--paper-bg": surfaceMap[cfg.surface],
  };

  const cls = [
    "invoice-paper",
    `paper-h-${cfg.headerStyle}`,
    `paper-d-${cfg.density}`,
    `paper-logo-${cfg.logoPosition}`,
    `paper-size-${cfg.paperSize}`,
  ].join(" ");

  return (
    <div className={cls} style={paperStyle}>
      {cfg.headerStyle === "rail" && <div className="paper-rail" aria-hidden="true" />}

      <header className="paper-head">
        <div className="paper-head-inner">
          {cfg.showLogo && (
            <div className="paper-logo">
              <div className="paper-logo-mark">OP</div>
              <div>
                <div className="paper-logo-name">Park Studio</div>
                <div className="paper-logo-meta">parkstudio.com.au</div>
              </div>
            </div>
          )}
          <div className="paper-meta">
            <div className="paper-eyebrow">Invoice</div>
            <div className="paper-id">#{invoice.id}</div>
          </div>
        </div>
      </header>

      <section className={"paper-addresses" + (cfg.showDates ? "" : " paper-addresses-2col")}>
        <div>
          <div className="paper-mini-label">From</div>
          <div className="paper-addr-name">Park Studio Pty Ltd</div>
          <div className="paper-addr">
            {invoice.senderAddress.street}<br />
            {invoice.senderAddress.city} {invoice.senderAddress.postCode}<br />
            {invoice.senderAddress.country}
          </div>
        </div>
        <div>
          <div className="paper-mini-label">Bill to</div>
          <div className="paper-addr-name">{invoice.clientName}</div>
          <div className="paper-addr">
            {invoice.clientAddress.street && <>{invoice.clientAddress.street}<br /></>}
            {[invoice.clientAddress.city, invoice.clientAddress.postCode].filter(Boolean).join(" ")}<br />
            {invoice.clientAddress.country}
          </div>
          {invoice.clientEmail && <div className="paper-addr-email">{invoice.clientEmail}</div>}
        </div>
        <div className="paper-dates">
          {cfg.showDates ? (
            <>
              <div>
                <div className="paper-mini-label">Issued</div>
                <div className="paper-date">{fmtDate(invoice.createdAt)}</div>
              </div>
              <div>
                <div className="paper-mini-label">Due</div>
                <div className="paper-date">{fmtDate(invoice.paymentDue)}</div>
              </div>
              <div>
                <div className="paper-mini-label">Terms</div>
                <div className="paper-date">Net {invoice.paymentTerms} days</div>
              </div>
            </>
          ) : null}
        </div>
      </section>

      <section className="paper-items">
        <div className="paper-items-head">
          <div>Description</div>
          <div className="r">Qty</div>
          <div className="r">Rate</div>
          <div className="r">Amount</div>
        </div>
        {invoice.items.map((it, i) => (
          <div key={i} className="paper-items-row">
            <div className="paper-item-name">{it.name}</div>
            <div className="num r">{it.quantity}</div>
            <div className="num r">{fmtMoney(it.price)}</div>
            <div className="num r paper-item-amt">{fmtMoney(it.total)}</div>
          </div>
        ))}
      </section>

      <section className="paper-totals">
        <div className="paper-totals-rows">
          {cfg.showTaxBreakdown && (
            <>
              <div><span>Subtotal</span><span className="num">{fmtMoney(subtotal)}</span></div>
              <div><span>GST (10%)</span><span className="num">{fmtMoney(tax)}</span></div>
            </>
          )}
          <div className="paper-grand">
            <span>Total due</span>
            <span className="num">{fmtMoney(grand)}</span>
          </div>
        </div>
      </section>

      <footer className="paper-foot">
        {cfg.showBank && (
          <div className="paper-bank">
            <div className="paper-mini-label">Payment details</div>
            <div className="paper-bank-grid">
              <div><span className="paper-tiny-label">Bank</span><span>Commonwealth Bank</span></div>
              <div><span className="paper-tiny-label">BSB</span><span className="num">062-001</span></div>
              <div><span className="paper-tiny-label">Account</span><span className="num">•••• 4521</span></div>
              <div><span className="paper-tiny-label">PayID</span><span>pay@parkstudio.com.au</span></div>
            </div>
          </div>
        )}
        {cfg.showNotes && cfg.paymentReminder && (
          <p className="paper-reminder">{cfg.paymentReminder}</p>
        )}
        <div className="paper-foot-bottom">
          {cfg.footerNote && <div className="paper-thanks">{cfg.footerNote}</div>}
          {cfg.showSignature && (
            <div className="paper-sign">
              <div className="paper-sign-line" />
              <div className="paper-tiny-label">Authorised signatory · Olivia Park</div>
            </div>
          )}
        </div>
      </footer>
    </div>
  );
}

Object.assign(window, { TemplateBuilderPage });
