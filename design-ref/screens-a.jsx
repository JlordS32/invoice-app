/* global React, Icon, Mono, Button, StatusPill, Avatar, Modal, fmtMoney, fmtDate, fmtDateShort, daysUntil */

// ─── Sidebar ────────────────────────────────────────────────────────────────
function Sidebar({ active, setActive, dark, setDark, accent, collapsed, setCollapsed }) {
  const primary = [
    { key: "overview", icon: "home", label: "Overview" },
    { key: "invoices", icon: "invoice", label: "Invoices" },
    { key: "clients", icon: "client", label: "Clients" },
    { key: "insights", icon: "insights", label: "Insights" },
  ];
  const secondary = [
    { key: "template", icon: "fileText", label: "Template" },
    { key: "settings", icon: "settings", label: "Settings" },
  ];
  const renderItem = (it) => (
    <button key={it.key}
            className={"sb-item" + (active === it.key ? " sb-item-active" : "")}
            onClick={() => setActive(it.key)}
            title={it.label}>
      <Icon name={it.icon} size={20} stroke={1.5} />
      {!collapsed && <span className="sb-item-label">{it.label}</span>}
    </button>
  );
  return (
    <aside className={"sidebar" + (collapsed ? " sidebar-collapsed" : " sidebar-expanded")}>
      <div className="sb-brand">
        <div className="sb-logo" style={{ background: accent }}>
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none">
            <path d="M5 4 L12 18 L19 4 L12 9 Z" fill="#fff" />
          </svg>
        </div>
        {!collapsed && (
          <div className="sb-brand-text">
            <div className="sb-brand-name">Park Studio</div>
            <div className="sb-brand-meta">Workspace</div>
          </div>
        )}
        <button className="sb-collapse" onClick={() => setCollapsed(!collapsed)}
                title={collapsed ? "Expand sidebar" : "Collapse sidebar"} aria-label="Toggle sidebar">
          <Icon name={collapsed ? "chevronRight" : "chevronLeft"} size={14} />
        </button>
      </div>
      <nav className="sb-nav sb-nav-primary">
        {!collapsed && <Mono className="sb-nav-label">WORKSPACE</Mono>}
        {primary.map(renderItem)}
      </nav>
      <nav className="sb-nav sb-nav-secondary">
        {!collapsed && <Mono className="sb-nav-label">CONFIGURE</Mono>}
        {secondary.map(renderItem)}
      </nav>
      <div className="sb-foot">
        <button className="sb-theme" onClick={() => setDark(!dark)} title="Toggle theme">
          <Icon name={dark ? "sun" : "moon"} size={18} stroke={1.6} />
          {!collapsed && <span className="sb-item-label">{dark ? "Light mode" : "Dark mode"}</span>}
        </button>
        <div className="sb-divider" />
        <div className="sb-user">
          <Avatar name="Olivia Park" color="#3F4267" />
          {!collapsed && (
            <div className="sb-user-text">
              <div className="sb-user-name">Olivia Park</div>
              <div className="sb-user-meta">olivia@parkstudio.com.au</div>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}

// ─── Login ──────────────────────────────────────────────────────────────────
function LoginScreen({ onLogin, accent }) {
  const [email, setEmail] = React.useState("olivia@studio.co");
  const [pass, setPass] = React.useState("••••••••••");
  return (
    <div className="login-shell">
      <div className="login-card">
        <div className="login-logo" style={{ background: accent }}>
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none">
            <path d="M5 4 L12 18 L19 4 L12 9 Z" fill="#fff" />
          </svg>
        </div>
        <Mono className="eyebrow">WELCOME BACK</Mono>
        <h1 className="display-2">Sign in to your workspace.</h1>
        <p className="subtle">Manage invoices, clients, and cash flow — all in one calm place.</p>
        <form className="form-stack" onSubmit={(e) => { e.preventDefault(); onLogin(); }}>
          <label className="field">
            <Mono className="field-label">EMAIL</Mono>
            <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          <label className="field">
            <Mono className="field-label">PASSWORD</Mono>
            <input className="input" type="password" value={pass} onChange={(e) => setPass(e.target.value)} />
          </label>
          <div className="login-row">
            <label className="check-row">
              <input type="checkbox" defaultChecked /> <span>Remember me for 30 days</span>
            </label>
            <a href="#" className="text-link">Forgot password?</a>
          </div>
          <Button type="submit" variant="primary" size="lg" full iconRight="arrowUpRight">Continue</Button>
        </form>
        <div className="login-divider"><span>or</span></div>
        <button className="btn btn-ghost btn-md btn-full" onClick={onLogin}>
          <svg width="16" height="16" viewBox="0 0 24 24"><path fill="#4285F4" d="M22 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.6c-.2 1.3-1 2.4-2.1 3.1v2.6h3.4c2-1.9 3.1-4.6 3.1-7.5z"/><path fill="#34A853" d="M12 22c2.8 0 5.2-.9 6.9-2.5l-3.4-2.6c-.9.6-2.1 1-3.5 1-2.7 0-5-1.8-5.8-4.3H2.7v2.7C4.5 19.7 8 22 12 22z"/><path fill="#FBBC04" d="M6.2 13.6c-.2-.6-.3-1.2-.3-1.9s.1-1.3.3-1.9V7.1H2.7C2 8.5 1.5 10.2 1.5 12s.5 3.5 1.2 4.9l3.5-2.7z"/><path fill="#EA4335" d="M12 5.4c1.5 0 2.9.5 4 1.6l3-3C17.2 2.4 14.8 1.5 12 1.5 8 1.5 4.5 3.8 2.7 7.1L6.2 9.8C7 7.2 9.3 5.4 12 5.4z"/></svg>
          <span>Continue with Google</span>
        </button>
        <p className="login-foot">New here? <a href="#" className="text-link" style={{ color: accent }}>Create an account</a></p>
      </div>
      <div className="login-aside" style={{ background: accent }}>
        <div className="login-aside-inner">
          <Mono className="eyebrow on-dark">— Q3 SNAPSHOT</Mono>
          <div className="big-stat">
            <span className="big-stat-num">$84,210</span>
            <span className="big-stat-sub">Collected this quarter, up 18% MoM.</span>
          </div>
          <div className="login-cards">
            <div className="mini-card">
              <Mono className="eyebrow">PAID</Mono>
              <span className="mini-num">42</span>
            </div>
            <div className="mini-card">
              <Mono className="eyebrow">PENDING</Mono>
              <span className="mini-num">7</span>
            </div>
            <div className="mini-card">
              <Mono className="eyebrow">DRAFT</Mono>
              <span className="mini-num">3</span>
            </div>
          </div>
          <div className="receipt">
            <div className="receipt-row"><span>#MK4521</span><span className="mono">8,450.00</span></div>
            <div className="receipt-row"><span>#TY9141</span><span className="mono">6,155.91</span></div>
            <div className="receipt-row"><span>#RG0314</span><span className="mono">14,002.33</span></div>
            <div className="receipt-row receipt-total"><span>TOTAL OUTSTANDING</span><span className="mono">28,608.24</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Insights/header KPIs ────────────────────────────────────────────────────
function KpiRow({ invoices }) {
  const totals = invoices.reduce((a, i) => {
    a.total += i.total;
    if (i.status === "paid") a.paid += i.total;
    if (i.status === "pending") a.pending += i.total;
    if (i.status === "overdue") a.overdue += i.total;
    if (i.status === "draft") a.draft += 1;
    return a;
  }, { total: 0, paid: 0, pending: 0, overdue: 0, draft: 0 });
  const overdueCount = invoices.filter(i => i.status === "overdue").length;
  const items = [
    { label: "OUTSTANDING", value: fmtMoney(totals.pending + totals.overdue),
      sub: `${invoices.filter(i => i.status==='pending').length} pending · ${overdueCount} overdue`,
      delta: 12 },
    { label: "PAID THIS Q", value: fmtMoney(totals.paid),
      sub: `${invoices.filter(i => i.status==='paid').length} invoices settled`,
      delta: 18 },
    { label: "OVERDUE", value: fmtMoney(totals.overdue),
      sub: overdueCount === 0 ? "All caught up" : "Needs follow-up today",
      tone: totals.overdue > 0 ? "danger" : "ok" },
    { label: "DRAFTS", value: String(totals.draft).padStart(2, "0"),
      sub: totals.draft === 0 ? "Nothing in progress" : "Awaiting send",
      valueClass: "ov-kpi-count" },
  ];
  return (
    <div className="ov-kpis">
      {items.map((k, i) => (
        <div key={i} className={"ov-kpi" + (k.tone === "danger" ? " ov-kpi-danger" : k.tone === "ok" ? " ov-kpi-ok" : "")}>
          <Mono className="eyebrow">{k.label}</Mono>
          <div className={"ov-kpi-value " + (k.valueClass || "")}>{k.value}</div>
          <div className="ov-kpi-foot">
            {k.delta != null && (
              <span className={"ov-delta " + (k.delta >= 0 ? "ov-delta-up" : "ov-delta-down")}>
                {k.delta >= 0 ? "▲" : "▼"} {Math.abs(k.delta)}%
              </span>
            )}
            <span className="ov-kpi-sub subtle">{k.sub}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Filters bar ─────────────────────────────────────────────────────────────
function FiltersBar({ q, setQ, statuses, toggleStatus, sort, setSort, dateRange, setDateRange, layout, setLayout }) {
  const allStatuses = ["paid", "pending", "overdue", "draft"];
  const [openSort, setOpenSort] = React.useState(false);
  const [openDate, setOpenDate] = React.useState(false);
  const ranges = ["All time", "Last 30 days", "This quarter", "This year"];
  const sorts = [
    { id: "newest", label: "Newest first" },
    { id: "oldest", label: "Oldest first" },
    { id: "amount-desc", label: "Amount (high to low)" },
    { id: "amount-asc", label: "Amount (low to high)" },
    { id: "due", label: "Due date" },
  ];
  return (
    <div className="filters">
      <div className="search">
        <Icon name="search" size={16} />
        <input className="search-input" placeholder="Search invoice #, client, description…"
               value={q} onChange={(e) => setQ(e.target.value)} />
        {q && <button className="search-clear" onClick={() => setQ("")}><Icon name="x" size={12} /></button>}
      </div>
      <div className="filter-pills">
        {allStatuses.map(s => (
          <button key={s}
                  className={"chip chip-status" + (statuses.includes(s) ? " chip-on" : "")}
                  onClick={() => toggleStatus(s)}>
            <span className="status-dot" style={{ background: `var(--st-${s === "pending" ? "pend" : s === "overdue" ? "over" : s === "paid" ? "paid" : "draft"})` }} />
            <span style={{ textTransform: "capitalize" }}>{s}</span>
          </button>
        ))}
      </div>
      <div className="filter-end">
        <div className="dropdown">
          <button className="chip chip-outline" onClick={() => { setOpenDate(o => !o); setOpenSort(false); }}>
            <Icon name="calendar" size={14} /> <span>{dateRange}</span> <Icon name="chevronDown" size={12} />
          </button>
          {openDate && (
            <div className="menu">
              {ranges.map(r => (
                <button key={r} className={"menu-item" + (r === dateRange ? " menu-on" : "")}
                        onClick={() => { setDateRange(r); setOpenDate(false); }}>
                  {r === dateRange && <Icon name="check" size={14} />}
                  <span>{r}</span>
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="dropdown">
          <button className="chip chip-outline" onClick={() => { setOpenSort(o => !o); setOpenDate(false); }}>
            <Icon name="filter" size={12} /> <span>{sorts.find(s => s.id === sort).label}</span> <Icon name="chevronDown" size={12} />
          </button>
          {openSort && (
            <div className="menu">
              {sorts.map(s => (
                <button key={s.id} className={"menu-item" + (s.id === sort ? " menu-on" : "")}
                        onClick={() => { setSort(s.id); setOpenSort(false); }}>
                  {s.id === sort && <Icon name="check" size={14} />}
                  <span>{s.label}</span>
                </button>
              ))}
            </div>
          )}
        </div>
        {layout != null && setLayout && (
          <LayoutSwitcher value={layout} onChange={setLayout}
                          options={[
                            { id: "list", icon: "list", label: "List" },
                            { id: "cards", icon: "grid", label: "Cards" },
                            { id: "compact", icon: "rows", label: "Compact" },
                          ]} />
        )}
      </div>
    </div>
  );
}

// ─── Invoice list (table-ish, dense) ─────────────────────────────────────────
function InvoiceList({ invoices, onOpen }) {
  return (
    <div className="invoice-table">
      <div className="invoice-thead">
        <div className="col-id"><Mono>INVOICE</Mono></div>
        <div className="col-client"><Mono>CLIENT</Mono></div>
        <div className="col-desc"><Mono>PROJECT</Mono></div>
        <div className="col-due"><Mono>DUE</Mono></div>
        <div className="col-status"><Mono>STATUS</Mono></div>
        <div className="col-amount" style={{ textAlign: "right" }}><Mono>AMOUNT</Mono></div>
        <div className="col-chev" />
      </div>
      {invoices.map(inv => {
        const d = daysUntil(inv.paymentDue);
        const due = inv.status === "paid" ? "Settled" :
                    d < 0 ? `${Math.abs(d)}d overdue` :
                    d === 0 ? "Due today" : `in ${d}d`;
        return (
          <button key={inv.id} className="invoice-row" onClick={() => onOpen(inv.id)}>
            <div className="col-id"><Mono className="invoice-id">#{inv.id}</Mono></div>
            <div className="col-client">
              <Avatar name={inv.clientName || "—"} />
              <div className="client-text">
                <div className="client-name">{inv.clientName || "Unnamed"}</div>
                <div className="client-meta">{inv.clientEmail || "no email"}</div>
              </div>
            </div>
            <div className="col-desc">{inv.description}</div>
            <div className="col-due">
              <div className="due-date">{fmtDate(inv.paymentDue)}</div>
              <div className={"due-rel" + (d < 0 && inv.status !== "paid" ? " due-late" : "")}>{due}</div>
            </div>
            <div className="col-status"><StatusPill status={inv.status} /></div>
            <div className="col-amount mono">{fmtMoney(inv.total)}</div>
            <div className="col-chev"><Icon name="chevronRight" size={16} /></div>
          </button>
        );
      })}
    </div>
  );
}

// ─── Invoice cards (grid) ────────────────────────────────────────────────
function InvoiceCards({ invoices, onOpen }) {
  return (
    <div className="invoice-cards">
      {invoices.map(inv => {
        const d = daysUntil(inv.paymentDue);
        const dueLabel = inv.status === "paid" ? "Settled" :
                         d < 0 ? `${Math.abs(d)}d overdue` :
                         d === 0 ? "Due today" :
                         `Due in ${d}d`;
        return (
          <button key={inv.id} className="invoice-card" onClick={() => onOpen(inv.id)}>
            <div className="ic-top">
              <Mono className="ic-id">#{inv.id}</Mono>
              <StatusPill status={inv.status} size="sm" />
            </div>
            <div className="ic-client">
              <Avatar name={inv.clientName || "—"} />
              <div className="ic-client-text">
                <div className="ic-name">{inv.clientName || "Unnamed"}</div>
                <div className="ic-meta">{inv.clientEmail || "no email"}</div>
              </div>
            </div>
            <div className="ic-desc">{inv.description || "—"}</div>
            <div className="ic-foot">
              <div className="ic-due">
                <Mono className="eyebrow">DUE</Mono>
                <div className="ic-due-date">{fmtDate(inv.paymentDue)}</div>
                <div className={"ic-due-rel" + (d < 0 && inv.status !== "paid" ? " ic-due-late" : "")}>{dueLabel}</div>
              </div>
              <div className="ic-amt">
                <Mono className="eyebrow">AMOUNT</Mono>
                <div className="ic-amt-value mono">{fmtMoney(inv.total)}</div>
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}

// ─── Invoice compact rows ────────────────────────────────────────────────
function InvoiceCompact({ invoices, onOpen }) {
  return (
    <div className="invoice-compact">
      {invoices.map(inv => {
        const d = daysUntil(inv.paymentDue);
        return (
          <button key={inv.id} className="invoice-compact-row" onClick={() => onOpen(inv.id)}>
            <Mono className="icr-id">#{inv.id}</Mono>
            <span className="icr-client">{inv.clientName || "Unnamed"}</span>
            <span className="icr-due mono">{fmtDateShort(inv.paymentDue)}</span>
            <StatusPill status={inv.status} size="sm" />
            <span className="mono icr-amt">{fmtMoney(inv.total)}</span>
            <Icon name="chevronRight" size={14} className="icr-arrow" />
          </button>
        );
      })}
    </div>
  );
}

// ─── Empty state ─────────────────────────────────────────────────────────────
function EmptyState({ onCreate, accent }) {
  return (
    <div className="empty">
      <div className="empty-art">
        <svg viewBox="0 0 220 160" width="220" height="160" fill="none">
          <rect x="30" y="20" width="120" height="130" rx="10" stroke="var(--border)" strokeWidth="1.5" fill="var(--bg-2)" />
          <line x1="50" y1="46" x2="130" y2="46" stroke="var(--border)" />
          <line x1="50" y1="62" x2="110" y2="62" stroke="var(--border)" />
          <line x1="50" y1="78" x2="125" y2="78" stroke="var(--border)" />
          <line x1="50" y1="94" x2="100" y2="94" stroke="var(--border)" />
          <rect x="50" y="110" width="50" height="22" rx="6" fill={accent} opacity=".15" />
          <rect x="50" y="110" width="50" height="22" rx="6" stroke={accent} opacity=".55" strokeWidth="1" />
          <rect x="100" y="60" width="90" height="80" rx="10" stroke="var(--border)" strokeWidth="1.5" fill="var(--bg-1)" />
          <circle cx="170" cy="80" r="6" fill={accent} />
          <line x1="115" y1="100" x2="175" y2="100" stroke="var(--border)" />
          <line x1="115" y1="114" x2="160" y2="114" stroke="var(--border)" />
          <line x1="115" y1="128" x2="170" y2="128" stroke="var(--border)" />
        </svg>
      </div>
      <Mono className="eyebrow">NOTHING HERE YET</Mono>
      <h2 className="display-3">Create your first invoice.</h2>
      <p className="subtle" style={{ maxWidth: 380 }}>Send a professional invoice in under a minute — add line items, terms, and your branding, then share with a single link.</p>
      <Button variant="primary" size="lg" icon="plus" onClick={onCreate}>New invoice</Button>
    </div>
  );
}

Object.assign(window, { Sidebar, LoginScreen, KpiRow, FiltersBar, InvoiceList, InvoiceCards, InvoiceCompact, EmptyState });
