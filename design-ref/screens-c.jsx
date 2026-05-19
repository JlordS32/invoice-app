/* global React, Icon, Mono, Button, StatusPill, Avatar, fmtMoney, fmtDate, daysUntil */

// (ClientsPage moved to screens-clients.jsx)

// ─── Insights ────────────────────────────────────────────────────────────
function InsightsPage({ invoices }) {
  // Build "last 6 months" data
  const months = [];
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push({ key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`,
                  label: d.toLocaleDateString("en-US", { month: "short" }),
                  paid: 0, outstanding: 0 });
  }
  invoices.forEach(inv => {
    const m = inv.createdAt.slice(0, 7);
    const bucket = months.find(x => x.key === m);
    if (!bucket) return;
    if (inv.status === "paid") bucket.paid += inv.total;
    else if (inv.status === "pending" || inv.status === "overdue") bucket.outstanding += inv.total;
  });
  const max = Math.max(...months.map(m => m.paid + m.outstanding), 1);

  // Status breakdown
  const breakdown = ["paid", "pending", "overdue", "draft"].map(s => ({
    status: s,
    count: invoices.filter(i => i.status === s).length,
    amount: invoices.filter(i => i.status === s).reduce((sum, i) => sum + i.total, 0),
  }));
  const totalAmount = breakdown.reduce((s, b) => s + b.amount, 0) || 1;

  // Top clients
  const byClient = {};
  invoices.forEach(i => {
    byClient[i.clientName] = (byClient[i.clientName] || 0) + i.total;
  });
  const topClients = Object.entries(byClient).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const topMax = topClients[0] ? topClients[0][1] : 1;

  // Avg payment time (mock)
  const avgPay = "11.4d";

  return (
    <>
      <div className="page-head">
        <div>
          <Mono className="eyebrow">ANALYTICS · LAST 6 MONTHS</Mono>
          <h1>Insights</h1>
          <div className="page-head-meta">
            Revenue trends, client concentration, and collection performance at a glance.
          </div>
        </div>
        <div className="page-head-actions">
          <button className="chip chip-outline"><Icon name="calendar" size={12} /> <span>Last 6 months</span> <Icon name="chevronDown" size={12} /></button>
          <Button variant="ghost" icon="download">Export</Button>
        </div>
      </div>

      <div className="ov-kpis" style={{ margin: "28px 0 16px" }}>
        <InsightKpi label="REVENUE" value={fmtMoney(invoices.filter(i => i.status === "paid").reduce((s, i) => s + i.total, 0))} trend={18} hint="vs. previous 6 months" />
        <InsightKpi label="AVG. PAYMENT TIME" value={avgPay} trend={-2} hint="Faster collection" />
        <InsightKpi label="COLLECTION RATE" value="92%" trend={4} hint="Paid / sent invoices" />
        <InsightKpi label="ACTIVE CLIENTS" value={String(new Set(invoices.map(i => i.clientName)).size)} hint="Billed this period" />
      </div>

      <div className="chart-row">
        <div className="chart-card">
          <div className="chart-head">
            <div>
              <Mono className="eyebrow">REVENUE BY MONTH</Mono>
              <h3 className="display-3" style={{ marginTop: 4 }}>{fmtMoney(months.reduce((s, m) => s + m.paid + m.outstanding, 0))}</h3>
            </div>
            <div className="chart-legend">
              <span><i style={{ background: "var(--accent)" }} /> Paid</span>
              <span><i style={{ background: "var(--st-pend)" }} /> Outstanding</span>
            </div>
          </div>
          <div className="bar-chart">
            {months.map(m => (
              <div key={m.key} className="bar-col">
                <div className="bar-stack">
                  <div className="bar bar-out" style={{ height: `${(m.outstanding / max) * 100}%` }} title={fmtMoney(m.outstanding)} />
                  <div className="bar bar-paid" style={{ height: `${(m.paid / max) * 100}%` }} title={fmtMoney(m.paid)} />
                </div>
                <div className="bar-label">{m.label}</div>
                <div className="bar-value mono">{fmtMoney(m.paid + m.outstanding).replace(".00", "")}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="chart-card">
          <div className="chart-head">
            <div>
              <Mono className="eyebrow">STATUS BREAKDOWN</Mono>
              <h3 className="display-3" style={{ marginTop: 4 }}>{invoices.length}<span className="subtle" style={{ fontSize: 14, marginLeft: 8 }}>invoices</span></h3>
            </div>
          </div>
          <Donut data={breakdown} total={totalAmount} />
          <div className="donut-legend">
            {breakdown.map(b => (
              <div key={b.status} className="donut-row">
                <span className="donut-dot" style={{ background: `var(--st-${b.status === "pending" ? "pend" : b.status === "overdue" ? "over" : b.status === "paid" ? "paid" : "draft"})` }} />
                <span className="donut-label">{b.status[0].toUpperCase() + b.status.slice(1)}</span>
                <span className="mono donut-count">{b.count}</span>
                <span className="mono donut-amount">{fmtMoney(b.amount)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="chart-row">
        <div className="chart-card">
          <div className="chart-head">
            <Mono className="eyebrow">TOP CLIENTS</Mono>
            <a href="#" className="text-link" style={{ fontSize: 13 }}>View all</a>
          </div>
          <ul className="top-list">
            {topClients.map(([name, total], i) => (
              <li key={name}>
                <span className="mono top-rank">{String(i + 1).padStart(2, "0")}</span>
                <Avatar name={name} />
                <span className="top-name">{name}</span>
                <div className="top-bar"><div style={{ width: `${(total / topMax) * 100}%` }} /></div>
                <span className="mono top-amount">{fmtMoney(total)}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="chart-card">
          <div className="chart-head">
            <Mono className="eyebrow">AGING REPORT</Mono>
            <span className="subtle">Outstanding by bucket</span>
          </div>
          <AgingReport invoices={invoices} />
        </div>
      </div>
    </>
  );
}

function InsightKpi({ label, value, trend, hint }) {
  return (
    <div className="ov-kpi">
      <Mono className="eyebrow">{label}</Mono>
      <div className="ov-kpi-value">{value}</div>
      <div className="ov-kpi-foot">
        {trend != null && (
          <span className={"ov-delta " + (trend >= 0 ? "ov-delta-up" : "ov-delta-down")}>
            {trend >= 0 ? "▲" : "▼"} {Math.abs(trend)}%
          </span>
        )}
        <span className="ov-kpi-sub subtle">{hint}</span>
      </div>
    </div>
  );
}

function Donut({ data, total }) {
  const R = 70;
  const C = 2 * Math.PI * R;
  let offset = 0;
  const colorFor = (s) => ({
    paid: "var(--st-paid)",
    pending: "var(--st-pend)",
    overdue: "var(--st-over)",
    draft: "var(--st-draft)",
  }[s]);
  return (
    <div className="donut">
      <svg viewBox="0 0 180 180" width="180" height="180">
        <circle cx="90" cy="90" r={R} fill="none" stroke="var(--hairline)" strokeWidth="20" />
        {data.map(d => {
          const frac = d.amount / total;
          const dash = frac * C;
          const el = (
            <circle key={d.status} cx="90" cy="90" r={R} fill="none"
                    stroke={colorFor(d.status)} strokeWidth="20"
                    strokeDasharray={`${dash} ${C - dash}`}
                    strokeDashoffset={-offset}
                    transform="rotate(-90 90 90)" />
          );
          offset += dash;
          return el;
        })}
        <text x="90" y="86" textAnchor="middle" className="donut-mid-num">{fmtMoney(total)}</text>
        <text x="90" y="106" textAnchor="middle" className="donut-mid-sub">total billed</text>
      </svg>
    </div>
  );
}

function AgingReport({ invoices }) {
  const buckets = [
    { label: "Current", color: "var(--st-paid)", amount: 0, days: "0–14 days" },
    { label: "15–30 days", color: "var(--accent)", amount: 0, days: "Slightly past due" },
    { label: "31–60 days", color: "var(--st-pend)", amount: 0, days: "Follow up" },
    { label: "60+ days", color: "var(--st-over)", amount: 0, days: "Escalate" },
  ];
  invoices.forEach(i => {
    if (i.status !== "pending" && i.status !== "overdue") return;
    const d = daysUntil(i.paymentDue);
    const overdue = -d;
    if (overdue < 15) buckets[0].amount += i.total;
    else if (overdue < 31) buckets[1].amount += i.total;
    else if (overdue < 61) buckets[2].amount += i.total;
    else buckets[3].amount += i.total;
  });
  const totalA = buckets.reduce((s, b) => s + b.amount, 0) || 1;
  return (
    <ul className="aging">
      {buckets.map(b => (
        <li key={b.label}>
          <div className="aging-row">
            <span className="aging-label">{b.label}</span>
            <span className="aging-amount mono">{fmtMoney(b.amount)}</span>
          </div>
          <div className="aging-bar"><div style={{ width: `${(b.amount / totalA) * 100}%`, background: b.color }} /></div>
          <div className="aging-meta subtle">{b.days}</div>
        </li>
      ))}
    </ul>
  );
}

// ─── Settings ────────────────────────────────────────────────────────────
function SettingsPage() {
  const [tab, setTab] = React.useState("business");
  const tabs = [
    { id: "business", label: "Business profile" },
    { id: "bank", label: "Bank & payments" },
    { id: "invoicing", label: "Invoicing defaults" },
    { id: "email", label: "Email" },
  ];

  return (
    <>
      <div className="page-head">
        <div>
          <Mono className="eyebrow">PREFERENCES</Mono>
          <h1>Settings</h1>
          <div className="page-head-meta">
            Manage your business identity, bank details, and how invoices behave by default.
          </div>
        </div>
      </div>

      <div className="settings-layout">
        <nav className="settings-nav">
          {tabs.map(t => (
            <button key={t.id}
                    className={"settings-nav-item" + (tab === t.id ? " on" : "")}
                    onClick={() => setTab(t.id)}>
              {t.label}
              <Icon name="chevronRight" size={14} />
            </button>
          ))}
        </nav>

        <div className="settings-body">
          {tab === "business" && <BusinessSettings />}
          {tab === "bank" && <BankSettings />}
          {tab === "invoicing" && <InvoicingDefaults />}
          {tab === "email" && <EmailSettings />}
        </div>
      </div>
    </>
  );
}

function SettingsCard({ title, hint, children, footer }) {
  return (
    <section className="settings-card">
      <header>
        <h2 className="display-3">{title}</h2>
        {hint && <p className="subtle" style={{ marginTop: 4 }}>{hint}</p>}
      </header>
      <div className="settings-card-body">{children}</div>
      {footer && <footer className="settings-card-foot">{footer}</footer>}
    </section>
  );
}

function Field2({ label, hint, children, wide }) {
  return (
    <label className={"field" + (wide ? " field-wide" : "")}>
      <div className="field-row">
        <Mono className="field-label">{label}</Mono>
        {hint && <span className="field-hint">{hint}</span>}
      </div>
      {children}
    </label>
  );
}

function BusinessSettings() {
  const [biz, setBiz] = React.useState({
    name: "Park Studio",
    legal: "Park Studio Pty Ltd",
    taxId: "ABN 51 824 753 556",
    email: "hello@parkstudio.com.au",
    phone: "+61 412 884 002",
    website: "parkstudio.com.au",
    address: "Level 4, 18 Sussex Street, Sydney, NSW 2000, Australia",
    currency: "AUD",
  });
  const u = (k, v) => setBiz(prev => ({ ...prev, [k]: v }));
  return (
    <>
      <SettingsCard title="Identity" hint="This information appears on every invoice you send.">
        <div className="identity-logo-zone">
          <div className="identity-logo">OP</div>
          <div className="identity-logo-body">
            <div className="identity-logo-title">Studio logo</div>
            <p className="identity-logo-sub subtle">PNG or SVG · max 2 MB · square recommended.</p>
            <div className="identity-logo-actions">
              <Button variant="secondary" size="sm" icon="upload">Upload</Button>
              <Button variant="ghost" size="sm">Remove</Button>
            </div>
          </div>
          <div className="identity-logo-drop">
            <Icon name="upload" size={18} />
            <span>Or drop an image here</span>
          </div>
        </div>

        <div className="identity-grid">
          <Field2 label="DISPLAY NAME"><input className="input" value={biz.name} onChange={(e) => u("name", e.target.value)} /></Field2>
          <Field2 label="LEGAL ENTITY"><input className="input" value={biz.legal} onChange={(e) => u("legal", e.target.value)} /></Field2>
          <Field2 label="ABN" hint="11 digits"><input className="input mono" value={biz.taxId} onChange={(e) => u("taxId", e.target.value)} /></Field2>
          <Field2 label="DEFAULT CURRENCY">
            <select className="input" value={biz.currency} onChange={(e) => u("currency", e.target.value)}>
              <option>AUD</option><option>NZD</option><option>USD</option><option>EUR</option><option>GBP</option>
            </select>
          </Field2>
          <Field2 label="GST REGISTERED">
            <select className="input" defaultValue="yes">
              <option value="yes">Yes — collect 10% GST</option>
              <option value="no">No</option>
            </select>
          </Field2>
        </div>
      </SettingsCard>

      <SettingsCard title="Contact & address" hint="Used as the 'From' block on PDFs.">
        <div className="form-grid">
          <Field2 label="EMAIL"><input className="input" type="email" value={biz.email} onChange={(e) => u("email", e.target.value)} /></Field2>
          <Field2 label="PHONE"><input className="input" value={biz.phone} onChange={(e) => u("phone", e.target.value)} /></Field2>
          <Field2 label="WEBSITE"><input className="input" value={biz.website} onChange={(e) => u("website", e.target.value)} /></Field2>
          <Field2 label="ADDRESS" wide><input className="input" value={biz.address} onChange={(e) => u("address", e.target.value)} /></Field2>
        </div>
      </SettingsCard>
    </>
  );
}

function BankSettings() {
  const [primary, setPrimary] = React.useState({
    accountName: "Park Studio Pty Ltd",
    bankName: "Commonwealth Bank",
    accountNumber: "•••• 4521",
    bsb: "062-001",
    payId: "pay@parkstudio.com.au",
    payIdType: "Email",
    swift: "CTBAAU2S",
    country: "Australia",
    currency: "AUD",
  });
  const [secondary, setSecondary] = React.useState({
    accountName: "Park Studio LLC",
    bankName: "Wise (Multi-currency)",
    accountNumber: "•••• 8902",
    routing: "084009519",
    swift: "CMFGUS33",
    country: "United States",
    currency: "USD",
  });
  const u1 = (k, v) => setPrimary(p => ({ ...p, [k]: v }));
  const u2 = (k, v) => setSecondary(p => ({ ...p, [k]: v }));

  const [methods, setMethods] = React.useState({
    bankTransfer: true,
    card: true,
    stripe: true,
    paypal: false,
    wise: true,
    crypto: false,
  });
  const toggle = (k) => setMethods(m => ({ ...m, [k]: !m[k] }));

  return (
    <>
      <div className="bank-banner">
        <div className="bank-banner-icon"><Icon name="check" size={18} /></div>
        <div>
          <strong>Bank details are encrypted at rest</strong>
          <p className="subtle" style={{ margin: "4px 0 0", fontSize: 13 }}>Account numbers are masked in the UI and only the last 4 digits are shown to your clients on the invoice PDF.</p>
        </div>
        <Button variant="ghost" size="sm" icon="settings">Security log</Button>
      </div>

      <SettingsCard title="Primary bank account"
                    hint="Shown by default on AUD invoices."
                    footer={
                      <>
                        <span className="subtle" style={{ fontSize: 12 }}>Last verified · 12 May 2026</span>
                        <div style={{ display: "flex", gap: 10 }}>
                          <Button variant="ghost" size="sm">Cancel</Button>
                          <Button variant="primary" size="sm" icon="check">Save changes</Button>
                        </div>
                      </>
                    }>
        <BankCardPreview primary={primary} />
        <div className="form-grid">
          <Field2 label="ACCOUNT HOLDER" wide><input className="input" value={primary.accountName} onChange={(e) => u1("accountName", e.target.value)} /></Field2>
          <Field2 label="BANK NAME"><input className="input" value={primary.bankName} onChange={(e) => u1("bankName", e.target.value)} /></Field2>
          <Field2 label="CURRENCY">
            <select className="input" value={primary.currency} onChange={(e) => u1("currency", e.target.value)}>
              <option>AUD</option><option>NZD</option><option>USD</option><option>EUR</option>
            </select>
          </Field2>
          <Field2 label="BSB" hint="6 digits, e.g. 062-001"><input className="input mono" value={primary.bsb} onChange={(e) => u1("bsb", e.target.value)} /></Field2>
          <Field2 label="ACCOUNT NUMBER" hint="Encrypted">
            <div className="input-w-action">
              <input className="input" value={primary.accountNumber} onChange={(e) => u1("accountNumber", e.target.value)} />
              <button className="input-action">Reveal</button>
            </div>
          </Field2>
          <Field2 label="SWIFT / BIC" hint="For international wires"><input className="input mono" value={primary.swift} onChange={(e) => u1("swift", e.target.value)} /></Field2>
          <Field2 label="STATUS">
            <div className="input verified-pill">
              <span className="status-dot" style={{ background: "var(--st-paid)" }} />
              <span>Verified · 12 May 2026</span>
            </div>
          </Field2>
        </div>
        <hr className="hairline" />
        <div className="payid-block">
          <div>
            <Mono className="eyebrow">PAYID</Mono>
            <h4 className="settings-name" style={{ marginTop: 4 }}>Faster payments via PayID</h4>
            <p className="subtle" style={{ marginTop: 4, fontSize: 13, maxWidth: 460 }}>Customers can pay you instantly using a memorable PayID instead of BSB & Account.</p>
          </div>
          <div className="form-grid payid-grid">
            <Field2 label="PAYID TYPE">
              <select className="input" value={primary.payIdType} onChange={(e) => u1("payIdType", e.target.value)}>
                <option>Email</option><option>Mobile</option><option>ABN</option>
              </select>
            </Field2>
            <Field2 label="PAYID"><input className="input" value={primary.payId} onChange={(e) => u1("payId", e.target.value)} /></Field2>
          </div>
        </div>
      </SettingsCard>

      <SettingsCard title="Tax & late fees" hint="Applied to new invoices unless overridden.">
        <div className="form-grid">
          <Field2 label="DEFAULT TAX RATE" hint="VAT / Sales tax">
            <div className="input-w-suffix">
              <input className="input" defaultValue="20" /><span className="input-suffix">%</span>
            </div>
          </Field2>
          <Field2 label="LATE FEE" hint="Per month, after due date">
            <div className="input-w-suffix">
              <input className="input" defaultValue="1.5" /><span className="input-suffix">%</span>
            </div>
          </Field2>
          <Field2 label="GRACE PERIOD" hint="Before late fees apply">
            <div className="input-w-suffix">
              <input className="input" defaultValue="14" /><span className="input-suffix">days</span>
            </div>
          </Field2>
        </div>
      </SettingsCard>
    </>
  );
}

function BankCardPreview({ primary }) {
  const [show, setShow] = React.useState(false);
  return (
    <div className="bank-card-preview">
      <div className="bank-card-chip">
        <Icon name="bank" size={18} />
      </div>
      <div className="bank-card-body">
        <div className="bank-card-row">
          <Mono className="eyebrow on-dark">ACCOUNT NAME</Mono>
          <div className="bank-card-val">{primary.accountName}</div>
        </div>
        <div className="bank-card-grid">
          <div>
            <Mono className="eyebrow on-dark">BSB</Mono>
            <div className="bank-card-val mono">{show ? primary.bsb : "•••-•••"}</div>
          </div>
          <div>
            <Mono className="eyebrow on-dark">ACCOUNT</Mono>
            <div className="bank-card-val mono">{show ? "1234 " + (primary.accountNumber.split(" ").pop() || "4521") : primary.accountNumber}</div>
          </div>
          <div>
            <Mono className="eyebrow on-dark">BANK</Mono>
            <div className="bank-card-val">{primary.bankName}</div>
          </div>
        </div>
      </div>
      <button className="bank-card-toggle" onClick={() => setShow(s => !s)}>
        {show ? "Hide" : "Show"} details
      </button>
    </div>
  );
}

function PayMethod({ name, hint, on, onToggle, icon, connected }) {
  return (
    <div className={"pay-card" + (on ? " on" : "")}>
      <div className="pay-card-head">
        <div className="pay-icon">{icon}</div>
        <button className="toggle" data-on={on ? "1" : "0"} onClick={onToggle} aria-label={`Toggle ${name}`}><i /></button>
      </div>
      <div className="pay-name">{name}</div>
      <div className="pay-hint subtle">{hint}</div>
      {connected && <span className="connected"><span className="status-dot" style={{ background: "var(--st-paid)" }} /> Connected</span>}
    </div>
  );
}

function InvoicingDefaults() {
  return (
    <SettingsCard title="Invoice defaults" hint="Used when you click 'New invoice'.">
      <div className="form-grid">
        <Field2 label="NUMBER FORMAT">
          <select className="input" defaultValue="INV-YYYY-####">
            <option>INV-YYYY-####</option>
            <option>YYYY-MM-####</option>
            <option>####</option>
            <option>Custom (alphanumeric)</option>
          </select>
        </Field2>
        <Field2 label="NEXT NUMBER"><input className="input mono" defaultValue="INV-2026-0049" /></Field2>
        <Field2 label="DEFAULT TERMS">
          <select className="input" defaultValue="14">
            <option value="1">Net 1 day</option>
            <option value="7">Net 7 days</option>
            <option value="14">Net 14 days</option>
            <option value="30">Net 30 days</option>
          </select>
        </Field2>
        <Field2 label="REMINDER CADENCE">
          <select className="input" defaultValue="3">
            <option value="0">Off</option>
            <option value="1">1 day before</option>
            <option value="3">3, 7, and 14 days after due</option>
            <option value="custom">Custom schedule…</option>
          </select>
        </Field2>
        <Field2 label="DEFAULT NOTES" wide>
          <textarea className="input textarea" rows={4} defaultValue="Thank you for the continued partnership. Payment via bank transfer or card link in the original email. Late payments accrue 1.5% per month after 14 days." />
        </Field2>
      </div>
    </SettingsCard>
  );
}

// ─── Email settings ──────────────────────────────────────────────────────
function EmailSettings() {
  const [connections, setConnections] = React.useState({
    google: { id: "google", name: "Google",     mark: "G", color: "#3B5BDB",
              connected: true,  email: "olivia@parkstudio.com.au",
              connectedAt: "2026-04-22", scopes: ["gmail.send", "userinfo.email", "userinfo.profile"] },
    yahoo:  { id: "yahoo",  name: "Yahoo Mail", mark: "Y", color: "#6B2BBF",
              connected: false, email: "",
              connectedAt: "",   scopes: [] },
  });
  const [primary, setPrimary]     = React.useState("google");
  const [bccSelf, setBccSelf]     = React.useState(true);
  const [attachPdf, setAttachPdf] = React.useState(true);
  const [trackOpens, setTrackOpens] = React.useState(true);
  const [replyTo, setReplyTo]     = React.useState("hello@parkstudio.com.au");

  const [subject, setSubject] = React.useState("Invoice #{INVOICE_ID} from Park Studio");
  const [body, setBody] = React.useState(
    "Hi {CLIENT_FIRST_NAME},\n\n" +
    "Please find attached invoice #{INVOICE_ID} for {DESCRIPTION}, due {DUE_DATE}.\n\n" +
    "You can pay by bank transfer using the details on the invoice, or with a card via the link below.\n\n" +
    "Thanks for the work — much appreciated.\n"
  );
  const [signature, setSignature] = React.useState(
    "— Olivia Park\nPark Studio · parkstudio.com.au"
  );

  // OAuth: simulate connect/disconnect
  const connect = (key) => {
    setConnections(prev => ({
      ...prev,
      [key]: {
        ...prev[key],
        connected: true,
        email: key === "google" ? "olivia@parkstudio.com.au" : "olivia.park@yahoo.com",
        connectedAt: new Date().toISOString().slice(0, 10),
        scopes: key === "google"
          ? ["gmail.send", "userinfo.email", "userinfo.profile"]
          : ["mail-w", "openid"],
      },
    }));
    setPrimary(key);
  };
  const disconnect = (key) => {
    setConnections(prev => ({
      ...prev,
      [key]: { ...prev[key], connected: false, email: "", connectedAt: "", scopes: [] },
    }));
    // Fall back primary
    if (primary === key) {
      const fallback = Object.values(connections).find(c => c.id !== key && c.connected);
      setPrimary(fallback ? fallback.id : null);
    }
  };

  const connectedList = Object.values(connections).filter(c => c.connected);
  const anyConnected = connectedList.length > 0;

  const variables = [
    "{INVOICE_ID}", "{CLIENT_NAME}", "{CLIENT_FIRST_NAME}", "{DESCRIPTION}",
    "{ISSUED_DATE}", "{DUE_DATE}", "{AMOUNT}", "{PAYMENT_LINK}",
  ];
  const insertVar = (key, current, setCurrent) => () => {
    setCurrent(current + " " + key);
  };

  const [toast, setToast] = React.useState(null);
  const sendTest = () => {
    if (!anyConnected) {
      setToast({ tone: "danger", msg: "Connect a mail account first." });
      return;
    }
    setToast({ tone: "ok", msg: `Test email sent to ${connections[primary].email}.` });
    setTimeout(() => setToast(null), 3200);
  };

  return (
    <>
      <div className="bank-banner">
        <div className="bank-banner-icon"><Icon name="shield" size={18} /></div>
        <div>
          <strong>Mail accounts connect via OAuth 2.0</strong>
          <p className="subtle" style={{ margin: "4px 0 0", fontSize: 13 }}>
            We only ever request send-on-your-behalf scope. Your password never touches our servers, and you can revoke access at any time from your provider's account page.
          </p>
        </div>
        <a className="text-link" href="#" style={{ fontSize: 13 }}>Learn more</a>
      </div>

      <SettingsCard
        title="Mail accounts"
        hint="Send invoices and reminders from your own inbox so replies come straight back to you."
      >
        <div className="oauth-grid">
          {Object.values(connections).map(c => (
            <OAuthCard key={c.id}
                       provider={c}
                       isPrimary={primary === c.id}
                       onConnect={() => connect(c.id)}
                       onDisconnect={() => disconnect(c.id)}
                       onMakePrimary={() => setPrimary(c.id)} />
          ))}
        </div>
      </SettingsCard>

      <SettingsCard
        title="Sending"
        hint="How outgoing email behaves."
        footer={
          <>
            <span className="subtle" style={{ fontSize: 12 }}>
              {anyConnected
                ? <>Primary sender · <span className="mono">{connections[primary]?.email || "—"}</span></>
                : "No mail account connected yet."}
            </span>
            <Button variant="primary" size="sm" icon="mail" onClick={sendTest}>Send test email</Button>
          </>
        }
      >
        <div className="form-grid">
          <Field2 label="PRIMARY SENDER" wide hint="Used by default for every outgoing invoice email.">
            <select className="input"
                    value={primary || ""}
                    disabled={!anyConnected}
                    onChange={(e) => setPrimary(e.target.value)}>
              {!anyConnected && <option value="">No accounts connected</option>}
              {connectedList.map(c => (
                <option key={c.id} value={c.id}>{c.name} · {c.email}</option>
              ))}
            </select>
          </Field2>
          <Field2 label="REPLY-TO" hint="Override for client replies">
            <input className="input" value={replyTo} onChange={(e) => setReplyTo(e.target.value)} />
          </Field2>
        </div>

        <div className="email-toggles">
          <EmailToggle label="Attach invoice as PDF"
                       hint="Always include a PDF copy of the invoice."
                       value={attachPdf} onChange={setAttachPdf} />
          <EmailToggle label="BCC myself"
                       hint="Keep a paper trail in your own inbox."
                       value={bccSelf} onChange={setBccSelf} />
          <EmailToggle label="Track when a client opens the email"
                       hint="Adds a tiny invisible pixel."
                       value={trackOpens} onChange={setTrackOpens} />
        </div>
      </SettingsCard>

      <SettingsCard
        title="Default email template"
        hint="Used when you click 'Send' on any invoice. Variables in braces fill in automatically."
      >
        <Field2 label="SUBJECT" wide>
          <input className="input" value={subject} onChange={(e) => setSubject(e.target.value)} />
        </Field2>
        <Field2 label="BODY" wide>
          <textarea className="input textarea" rows={6}
                    value={body}
                    onChange={(e) => setBody(e.target.value)} />
        </Field2>
        <div className="email-vars">
          <Mono className="eyebrow">INSERT</Mono>
          <div className="email-vars-row">
            {variables.map(v => (
              <button key={v} className="chip chip-soft" onClick={insertVar(v, body, setBody)}>
                <Mono>{v}</Mono>
              </button>
            ))}
          </div>
        </div>
        <Field2 label="SIGNATURE" wide>
          <textarea className="input textarea" rows={3}
                    value={signature}
                    onChange={(e) => setSignature(e.target.value)} />
        </Field2>

        <details className="email-preview-collapse">
          <summary>
            <Icon name="mail" size={14} />
            <span>Preview rendered email</span>
            <Icon name="chevronDown" size={12} className="email-preview-chev" />
          </summary>
          <EmailPreview subject={subject} body={body} signature={signature}
                        from={anyConnected ? connections[primary]?.email : "you@example.com"} />
        </details>
      </SettingsCard>

      {toast && (
        <div className={"email-toast email-toast-" + toast.tone}>
          <Icon name={toast.tone === "ok" ? "check" : "alert"} size={14} />
          <span>{toast.msg}</span>
        </div>
      )}
    </>
  );
}

function OAuthCard({ provider, isPrimary, onConnect, onDisconnect, onMakePrimary }) {
  const { connected, mark, name, color, email, connectedAt, scopes } = provider;
  return (
    <div className={"oauth-card" + (connected ? " on" : "")}>
      <div className="oauth-card-head">
        <div className="oauth-mark" style={{ background: color }}>{mark}</div>
        <div className="oauth-card-id">
          <div className="oauth-name">{name}</div>
          <div className="oauth-status">
            {connected ? (
              <>
                <span className="status-dot" style={{ background: "var(--st-paid)" }} />
                <span className="mono">{email}</span>
              </>
            ) : (
              <span className="subtle">Not connected</span>
            )}
          </div>
        </div>
        {connected && isPrimary && (
          <span className="oauth-primary-pill"><Icon name="check" size={10} /> Primary</span>
        )}
      </div>

      {connected ? (
        <>
          <div className="oauth-meta">
            <div>
              <Mono className="eyebrow">CONNECTED</Mono>
              <span>{fmtDate(connectedAt)}</span>
            </div>
            <div>
              <Mono className="eyebrow">SCOPES</Mono>
              <span>{scopes.length} granted</span>
            </div>
          </div>
          <div className="oauth-scopes">
            {scopes.map(s => <span key={s} className="oauth-scope-chip"><Mono>{s}</Mono></span>)}
          </div>
          <div className="oauth-actions">
            {!isPrimary && (
              <Button variant="secondary" size="sm" onClick={onMakePrimary}>Make primary</Button>
            )}
            <Button variant="ghost" size="sm" icon="x" onClick={onDisconnect}>Disconnect</Button>
          </div>
        </>
      ) : (
        <div className="oauth-empty">
          <p className="subtle">
            Connect to send invoices from <strong>{name}</strong> and have replies land in your inbox.
          </p>
          <Button variant="primary" size="sm" icon="arrowUpRight" onClick={onConnect}>
            Connect {name}
          </Button>
        </div>
      )}
    </div>
  );
}

function EmailToggle({ label, hint, value, onChange }) {
  return (
    <div className="notif-row">
      <div>
        <div className="notif-title">{label}</div>
        <div className="subtle" style={{ fontSize: 13 }}>{hint}</div>
      </div>
      <button className="toggle" data-on={value ? "1" : "0"} onClick={() => onChange(!value)}><i /></button>
    </div>
  );
}

function EmailPreview({ subject, body, signature, from }) {
  // Sub variables with sample data
  const sample = {
    "{INVOICE_ID}": "MK4521",
    "{CLIENT_NAME}": "Maya Kapoor",
    "{CLIENT_FIRST_NAME}": "Maya",
    "{DESCRIPTION}": "Marketing Site Sprint",
    "{ISSUED_DATE}": "05 Apr 2026",
    "{DUE_DATE}": "19 Apr 2026",
    "{AMOUNT}": "$8,450.00",
    "{PAYMENT_LINK}": "parkstudio.com.au/pay/MK4521",
  };
  const fill = (s) => s.replace(/\{[A-Z_]+\}/g, (m) => sample[m] || m);
  return (
    <div className="email-preview">
      <div className="email-preview-headers">
        <div><Mono className="eyebrow">FROM</Mono><span>{from}</span></div>
        <div><Mono className="eyebrow">TO</Mono><span>{sample["{CLIENT_NAME}"]} &lt;maya@northwind.co&gt;</span></div>
        <div><Mono className="eyebrow">SUBJECT</Mono><span style={{ fontWeight: 500 }}>{fill(subject)}</span></div>
      </div>
      <div className="email-preview-body">
        {fill(body).split("\n").map((line, i) => <p key={i}>{line || "\u00A0"}</p>)}
        <div className="email-preview-sig">
          {fill(signature).split("\n").map((line, i) => <div key={i}>{line || "\u00A0"}</div>)}
        </div>
        <div className="email-preview-attach">
          <Icon name="receipt" size={14} />
          <span>Invoice-MK4521.pdf · 92 KB</span>
        </div>
      </div>
    </div>
  );
}

// — small inline brand glyphs (originals)
const BankIcon = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 10 12 4l9 6" /><line x1="5" y1="10" x2="5" y2="19" /><line x1="9" y1="10" x2="9" y2="19" /><line x1="15" y1="10" x2="15" y2="19" /><line x1="19" y1="10" x2="19" y2="19" /><line x1="3" y1="20" x2="21" y2="20" />
  </svg>
);
const CardIcon = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="6" width="18" height="13" rx="2" /><line x1="3" y1="11" x2="21" y2="11" /><line x1="7" y1="15" x2="11" y2="15" />
  </svg>
);
const StripeIcon = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
    <path d="M11.6 9.7c0-.6.5-.8 1.2-.8 1 0 2.3.3 3.3.9V6.7C15 6.2 13.9 6 12.8 6c-2.7 0-4.5 1.4-4.5 3.8 0 3.8 5 3.2 5 4.7 0 .6-.6.9-1.5.9-1.1 0-2.6-.5-3.7-1.1v3.2c1.2.5 2.5.8 3.7.8 2.8 0 4.7-1.4 4.7-3.8 0-4.1-5-3.3-5-4.8z" />
  </svg>
);
const PayPalIcon = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
    <path d="M8.2 3h7.6c2.4 0 4.2 1.6 4.2 4 0 3-2.2 5.1-5.5 5.1H12l-1 5H7.6L8.2 3zm2 3.3-.7 4.1h2.4c1.4 0 2.4-.9 2.4-2.3 0-1.2-.8-1.8-2-1.8h-2.1z" />
  </svg>
);
const WiseIcon = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 5 20 5 12 12 14 17 6 17 11 12 4 5z" />
  </svg>
);
const CryptoIcon = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6">
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v10M9.5 9.5h4a1.5 1.5 0 1 1 0 3h-4a1.5 1.5 0 1 0 0 3h4.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

Object.assign(window, { InsightsPage, SettingsPage });
