/* global React, Icon, Mono, Button, StatusPill, Avatar, fmtMoney, fmtMoneyShort, fmtDate, fmtDateShort, daysUntil */

// ─── Overview / Home ──────────────────────────────────────────────────────
function OverviewPage({ invoices, onOpenInvoice, onNavigate, onNewInvoice, onMarkPaid }) {
  const now = new Date();
  const hour = now.getHours();
  const greeting = hour < 5 ? "Working late," : hour < 12 ? "Good morning," : hour < 18 ? "Good afternoon," : "Good evening,";
  const monthLabel = now.toLocaleDateString("en-AU", { month: "long", year: "numeric" });

  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const monthStartMs = monthStart.getTime();
  const lastMonthStartMs = lastMonthStart.getTime();

  // ── Derived metrics ────────────────────────────────────────────────────
  const collectedThisMonth = invoices
    .filter(i => i.status === "paid" && new Date(i.createdAt).getTime() >= monthStartMs)
    .reduce((s, i) => s + i.total, 0);
  const collectedLastMonth = invoices
    .filter(i => i.status === "paid" && new Date(i.createdAt).getTime() >= lastMonthStartMs && new Date(i.createdAt).getTime() < monthStartMs)
    .reduce((s, i) => s + i.total, 0);
  const monthDelta = collectedLastMonth === 0 ? null : Math.round(((collectedThisMonth - collectedLastMonth) / collectedLastMonth) * 100);

  const outstanding = invoices
    .filter(i => i.status === "pending" || i.status === "overdue")
    .reduce((s, i) => s + i.total, 0);
  const outstandingCount = invoices.filter(i => i.status === "pending" || i.status === "overdue").length;

  const overdueList = invoices.filter(i => i.status === "overdue").sort((a, b) => a.paymentDue.localeCompare(b.paymentDue));
  const overdueAmt = overdueList.reduce((s, i) => s + i.total, 0);

  const drafts = invoices.filter(i => i.status === "draft");

  // Coming up: pending due in next 14 days
  const upcoming = invoices
    .filter(i => i.status === "pending")
    .map(i => ({ inv: i, days: daysUntil(i.paymentDue) }))
    .filter(x => x.days >= 0 && x.days <= 14)
    .sort((a, b) => a.days - b.days)
    .slice(0, 5);

  // Top clients this month
  const clientTotals = {};
  invoices.forEach(i => {
    if (new Date(i.createdAt).getTime() < monthStartMs) return;
    clientTotals[i.clientName] = (clientTotals[i.clientName] || 0) + i.total;
  });
  const topClients = Object.entries(clientTotals).sort((a, b) => b[1] - a[1]).slice(0, 3);
  const topMax = topClients[0] ? topClients[0][1] : 1;

  // Activity feed — synthesise events
  const events = buildActivity(invoices).slice(0, 7);

  // Cash inflow sparkline (last 30 days, daily)
  const sparkData = buildSparkline(invoices, 30);

  return (
    <>
      {/* ── Hero greeting ───────────────────────────────────────────────── */}
      <div className="page-head ov-head">
        <div>
          <Mono className="eyebrow">OVERVIEW · {monthLabel.toUpperCase()}</Mono>
          <h1 className="ov-greeting">
            {greeting} <span className="ov-name">Olivia</span>
          </h1>
          <div className="page-head-meta">
            {collectedThisMonth > 0
              ? <>You've collected <span className="ov-strong mono">{fmtMoney(collectedThisMonth)}</span> this month{monthDelta !== null && <> · <span className={monthDelta >= 0 ? "ov-delta-up" : "ov-delta-down"}>{monthDelta >= 0 ? "▲" : "▼"} {Math.abs(monthDelta)}%</span> vs. last month</>}.</>
              : <>No payments collected yet this month. Time to send some invoices.</>}
          </div>
        </div>
        <div className="page-head-actions">
          <Button variant="ghost" icon="client" onClick={() => onNavigate("clients")}>Clients</Button>
          <Button variant="primary" icon="plus" onClick={onNewInvoice}>New invoice</Button>
        </div>
      </div>

      {/* ── KPI strip ────────────────────────────────────────────────────── */}
      <div className="ov-kpis">
        <OvKpi label="COLLECTED · MTD" value={fmtMoney(collectedThisMonth)}
               delta={monthDelta} sub={"vs. " + fmtMoney(collectedLastMonth) + " last"} />
        <OvKpi label="OUTSTANDING" value={fmtMoney(outstanding)}
               sub={`${outstandingCount} live invoice${outstandingCount === 1 ? "" : "s"}`} />
        <OvKpi label="OVERDUE" value={fmtMoney(overdueAmt)}
               sub={overdueList.length === 0 ? "All caught up" : `${overdueList.length} need attention`}
               tone={overdueList.length > 0 ? "danger" : "ok"} />
        <OvKpi label="DRAFTS" value={String(drafts.length).padStart(2, "0")}
               sub={drafts.length === 0 ? "Nothing in progress" : "Ready to send"}
               valueClass="ov-kpi-count" />
      </div>

      {/* ── Two-column body ─────────────────────────────────────────────── */}
      <div className="ov-grid">
        {/* Left column */}
        <div className="ov-col">
          <AttentionCard overdueList={overdueList} onOpen={onOpenInvoice} onMarkPaid={onMarkPaid} />

          <ComingUpCard upcoming={upcoming} onOpen={onOpenInvoice} onNavigate={onNavigate} />

          <CashflowCard data={sparkData} total={collectedThisMonth} />
        </div>

        {/* Right column */}
        <div className="ov-col">
          <ActivityCard events={events} onOpen={onOpenInvoice} />

          <TopClientsCard top={topClients} max={topMax} onNavigate={onNavigate} />

          <QuickActionsCard onNewInvoice={onNewInvoice} onNavigate={onNavigate} drafts={drafts.length} />
        </div>
      </div>
    </>
  );
}

// ─── Building blocks ──────────────────────────────────────────────────────
function OvKpi({ label, value, sub, delta, tone, valueClass }) {
  return (
    <div className={"ov-kpi" + (tone === "danger" ? " ov-kpi-danger" : tone === "ok" ? " ov-kpi-ok" : "")}>
      <Mono className="eyebrow">{label}</Mono>
      <div className={"ov-kpi-value " + (valueClass || "")}>{value}</div>
      <div className="ov-kpi-foot">
        {delta != null && (
          <span className={"ov-delta " + (delta >= 0 ? "ov-delta-up" : "ov-delta-down")}>
            {delta >= 0 ? "▲" : "▼"} {Math.abs(delta)}%
          </span>
        )}
        <span className="ov-kpi-sub subtle">{sub}</span>
      </div>
    </div>
  );
}

function OvCard({ title, action, children, tone, eyebrow }) {
  return (
    <section className={"ov-card" + (tone ? " ov-card-" + tone : "")}>
      <header className="ov-card-head">
        <div>
          {eyebrow && <Mono className="eyebrow">{eyebrow}</Mono>}
          <h3 className="display-3 ov-card-title">{title}</h3>
        </div>
        {action}
      </header>
      {children}
    </section>
  );
}

function AttentionCard({ overdueList, onOpen, onMarkPaid }) {
  if (overdueList.length === 0) {
    return (
      <section className="ov-card ov-card-ok">
        <div className="ov-allgood">
          <div className="ov-allgood-icon"><Icon name="check" size={20} /></div>
          <div>
            <h3 className="display-3">All caught up</h3>
            <p className="subtle" style={{ marginTop: 4 }}>No overdue invoices. Nice work.</p>
          </div>
        </div>
      </section>
    );
  }
  return (
    <OvCard
      eyebrow="NEEDS ATTENTION"
      title={`${overdueList.length} overdue invoice${overdueList.length === 1 ? "" : "s"}`}
      tone="danger"
      action={<Button variant="ghost" size="sm" iconRight="arrowRight">View all</Button>}
    >
      <ul className="ov-overdue-list">
        {overdueList.slice(0, 4).map(inv => {
          const overBy = -daysUntil(inv.paymentDue);
          return (
            <li key={inv.id}>
              <button className="ov-overdue-row" onClick={() => onOpen(inv.id)}>
                <div className="ov-overdue-left">
                  <Avatar name={inv.clientName} />
                  <div className="ov-overdue-meta">
                    <div className="ov-overdue-name">{inv.clientName}</div>
                    <div className="subtle ov-overdue-sub">
                      <Mono>#{inv.id}</Mono> · {inv.description || "—"}
                    </div>
                  </div>
                </div>
                <div className="ov-overdue-right">
                  <span className="ov-overdue-days">{overBy}d overdue</span>
                  <span className="mono ov-overdue-amt">{fmtMoney(inv.total)}</span>
                </div>
              </button>
              <div className="ov-overdue-actions">
                <Button variant="ghost" size="sm" icon="mail">Send reminder</Button>
                <Button variant="secondary" size="sm" icon="check"
                        onClick={() => onMarkPaid(inv.id)}>Mark paid</Button>
              </div>
            </li>
          );
        })}
      </ul>
    </OvCard>
  );
}

function ComingUpCard({ upcoming, onOpen, onNavigate }) {
  return (
    <OvCard
      eyebrow="COMING UP · NEXT 14 DAYS"
      title="Due soon"
      action={<button className="text-link" onClick={() => onNavigate("invoices")} style={{ fontSize: 13 }}>All invoices</button>}
    >
      {upcoming.length === 0 ? (
        <p className="subtle ov-card-empty">No invoices due in the next two weeks.</p>
      ) : (
        <ul className="ov-due-list">
          {upcoming.map(({ inv, days }) => (
            <li key={inv.id}>
              <button className="ov-due-row" onClick={() => onOpen(inv.id)}>
                <div className="ov-due-when">
                  <span className="ov-due-days mono">{days === 0 ? "Today" : days === 1 ? "Tomorrow" : `In ${days}d`}</span>
                  <span className="ov-due-date mono">{fmtDateShort(inv.paymentDue)}</span>
                </div>
                <div className="ov-due-meta">
                  <div className="ov-due-name">{inv.clientName}</div>
                  <div className="subtle ov-due-sub"><Mono>#{inv.id}</Mono> · {inv.description}</div>
                </div>
                <span className="mono ov-due-amt">{fmtMoney(inv.total)}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </OvCard>
  );
}

function CashflowCard({ data, total }) {
  const max = Math.max(...data.map(d => d.amount), 1);
  return (
    <OvCard
      eyebrow="CASH IN · LAST 30 DAYS"
      title={fmtMoney(total)}
      action={<Mono className="ov-spark-legend"><span className="ov-spark-dot" /> Payments received</Mono>}
    >
      <div className="ov-spark">
        {data.map((d, i) => (
          <div key={i} className="ov-spark-col" title={`${d.label} · ${fmtMoney(d.amount)}`}>
            <div className="ov-spark-bar" style={{ height: `${(d.amount / max) * 100}%` }} />
          </div>
        ))}
      </div>
      <div className="ov-spark-axis">
        <span className="mono">{data[0]?.label || ""}</span>
        <span className="mono">{data[Math.floor(data.length / 2)]?.label || ""}</span>
        <span className="mono">{data[data.length - 1]?.label || ""}</span>
      </div>
    </OvCard>
  );
}

function ActivityCard({ events, onOpen }) {
  if (events.length === 0) {
    return null;
  }
  return (
    <OvCard
      eyebrow="ACTIVITY"
      title="Recent"
    >
      <ul className="ov-activity">
        {events.map((e, i) => (
          <li key={i} className="ov-activity-row">
            <span className={"ov-activity-dot ov-activity-" + e.type}>
              <Icon name={iconFor(e.type)} size={11} />
            </span>
            <div className="ov-activity-body">
              <button className="ov-activity-text" onClick={() => onOpen(e.invoice.id)}>
                <span className="ov-activity-verb">{verbFor(e.type)}</span>
                <span className="ov-activity-target">
                  {e.type === "paid" ? <>from <strong>{e.invoice.clientName}</strong> · <Mono>#{e.invoice.id}</Mono></>
                  : e.type === "created" ? <><Mono>#{e.invoice.id}</Mono> to <strong>{e.invoice.clientName}</strong></>
                  : e.type === "overdue" ? <><Mono>#{e.invoice.id}</Mono> · <strong>{e.invoice.clientName}</strong></>
                  : <Mono>#{e.invoice.id}</Mono>}
                </span>
                <span className="mono ov-activity-amt">{fmtMoney(e.invoice.total)}</span>
              </button>
              <div className="ov-activity-time mono">{relTime(e.date)}</div>
            </div>
          </li>
        ))}
      </ul>
    </OvCard>
  );
}

function TopClientsCard({ top, max, onNavigate }) {
  if (top.length === 0) {
    return (
      <OvCard eyebrow="TOP CLIENTS · MTD" title="No billing yet this month">
        <p className="subtle ov-card-empty">Send some invoices and they'll show up here.</p>
      </OvCard>
    );
  }
  return (
    <OvCard
      eyebrow="TOP CLIENTS · MTD"
      title="By revenue"
      action={<button className="text-link" onClick={() => onNavigate("clients")} style={{ fontSize: 13 }}>All clients</button>}
    >
      <ul className="ov-top">
        {top.map(([name, amt], i) => (
          <li key={name} className="ov-top-row">
            <span className="mono ov-top-rank">{String(i + 1).padStart(2, "0")}</span>
            <Avatar name={name} />
            <div className="ov-top-meta">
              <div className="ov-top-name">{name}</div>
              <div className="ov-top-bar"><div style={{ width: `${(amt / max) * 100}%` }} /></div>
            </div>
            <span className="mono ov-top-amt">{fmtMoney(amt)}</span>
          </li>
        ))}
      </ul>
    </OvCard>
  );
}

function QuickActionsCard({ onNewInvoice, onNavigate, drafts }) {
  return (
    <OvCard eyebrow="SHORTCUTS" title="Quick actions">
      <div className="ov-actions">
        <button className="ov-action" onClick={onNewInvoice}>
          <span className="ov-action-icon" style={{ background: "var(--accent-soft)", color: "var(--accent-ink)" }}>
            <Icon name="plus" size={18} />
          </span>
          <div>
            <div className="ov-action-title">New invoice</div>
            <div className="subtle ov-action-sub">Send a fresh invoice</div>
          </div>
          <Icon name="chevronRight" size={14} className="ov-action-arrow" />
        </button>
        <button className="ov-action" onClick={() => onNavigate("clients")}>
          <span className="ov-action-icon" style={{ background: "rgba(31, 157, 117, 0.12)", color: "var(--st-paid-fg)" }}>
            <Icon name="client" size={18} />
          </span>
          <div>
            <div className="ov-action-title">Add client</div>
            <div className="subtle ov-action-sub">Manage your roster</div>
          </div>
          <Icon name="chevronRight" size={14} className="ov-action-arrow" />
        </button>
        <button className="ov-action" onClick={() => onNavigate("invoices")}>
          <span className="ov-action-icon" style={{ background: "rgba(255, 143, 0, 0.12)", color: "var(--st-pend-fg)" }}>
            <Icon name="invoice" size={18} />
          </span>
          <div>
            <div className="ov-action-title">{drafts > 0 ? `Finish ${drafts} draft${drafts === 1 ? "" : "s"}` : "Review drafts"}</div>
            <div className="subtle ov-action-sub">Pick up where you left off</div>
          </div>
          <Icon name="chevronRight" size={14} className="ov-action-arrow" />
        </button>
        <button className="ov-action" onClick={() => onNavigate("template")}>
          <span className="ov-action-icon" style={{ background: "rgba(124, 93, 250, 0.10)", color: "var(--accent-ink)" }}>
            <Icon name="fileText" size={18} />
          </span>
          <div>
            <div className="ov-action-title">Customise paper</div>
            <div className="subtle ov-action-sub">Tweak invoice template</div>
          </div>
          <Icon name="chevronRight" size={14} className="ov-action-arrow" />
        </button>
      </div>
    </OvCard>
  );
}

// ─── Helpers ──────────────────────────────────────────────────────────────
function buildActivity(invoices) {
  const events = [];
  invoices.forEach(i => {
    events.push({ type: "created", date: i.createdAt, invoice: i });
    if (i.status === "paid") {
      // Synthetic paid date: somewhere between issue and due
      const issued = new Date(i.createdAt).getTime();
      const due = new Date(i.paymentDue).getTime();
      const paid = new Date(issued + (due - issued) * 0.55).toISOString().slice(0, 10);
      events.push({ type: "paid", date: paid, invoice: i });
    } else if (i.status === "overdue") {
      events.push({ type: "overdue", date: i.paymentDue, invoice: i });
    }
  });
  return events.sort((a, b) => b.date.localeCompare(a.date));
}

function buildSparkline(invoices, days) {
  const out = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today.getTime() - i * 86400000);
    const key = d.toISOString().slice(0, 10);
    const amount = invoices
      .filter(inv => inv.status === "paid")
      .filter(inv => {
        // Use createdAt as proxy + scatter a bit
        const issued = new Date(inv.createdAt).getTime();
        const due = new Date(inv.paymentDue).getTime();
        const synthetic = issued + (due - issued) * 0.55;
        return new Date(synthetic).toISOString().slice(0, 10) === key;
      })
      .reduce((s, inv) => s + inv.total, 0);
    out.push({
      label: d.toLocaleDateString("en-AU", { day: "2-digit", month: "short" }),
      amount,
    });
  }
  return out;
}

function iconFor(type) {
  return { paid: "check", created: "plus", overdue: "alert", viewed: "client" }[type] || "dot";
}
function verbFor(type) {
  return {
    paid: "Payment received",
    created: "Invoice sent",
    overdue: "Invoice overdue",
    viewed: "Invoice viewed",
  }[type] || "Activity";
}
function relTime(iso) {
  const then = new Date(iso).getTime();
  const diff = Date.now() - then;
  if (diff < 0) return new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short" });
  const days = Math.floor(diff / 86400000);
  if (days === 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 7) return `${days}d ago`;
  if (days < 30) return `${Math.floor(days / 7)}w ago`;
  return new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short" });
}

Object.assign(window, { OverviewPage });
