/* global React, ReactDOM, INVOICES, Sidebar, LoginScreen, KpiRow, FiltersBar, InvoiceList, InvoiceCards, InvoiceCompact, EmptyState, InvoiceDetail, InvoiceForm, DeleteConfirm, ClientsPage, InsightsPage, SettingsPage, TemplateBuilderPage, OverviewPage, Button, Icon, Mono, useTweaks, TweaksPanel, TweakSection, TweakColor, TweakToggle, TweakRadio, fmtMoney, Pagination */

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "accent": "#7C5DFA",
  "density": "comfortable",
  "dark": false,
  "showEmpty": false,
  "sidebarCollapsed": false
}/*EDITMODE-END*/;

function App() {
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);
  const [authed, setAuthed] = React.useState(true);
  const [active, setActive] = React.useState("overview");
  const [invoices, setInvoices] = React.useState(window.INVOICES);
  const [openId, setOpenId] = React.useState(null);
  const [editingId, setEditingId] = React.useState(null);
  const [creating, setCreating] = React.useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = React.useState(null);

  const [q, setQ] = React.useState("");
  const [statuses, setStatuses] = React.useState([]);
  const [sort, setSort] = React.useState("newest");
  const [dateRange, setDateRange] = React.useState("All time");
  const [invPage, setInvPage] = React.useState(1);
  const [invPageSize, setInvPageSize] = React.useState(6);
  const [invLayout, setInvLayout] = React.useState("list"); // list | cards | compact

  // Reset page when filters change
  React.useEffect(() => { setInvPage(1); }, [q, statuses, sort, dateRange, t.showEmpty]);

  // Derive unique clients for the picker
  const clientDirectory = React.useMemo(() => {
    const map = new Map();
    invoices.forEach(inv => {
      if (!inv.clientName) return;
      if (!map.has(inv.clientName)) {
        map.set(inv.clientName, {
          name: inv.clientName,
          email: inv.clientEmail || "",
          address: { ...inv.clientAddress },
        });
      }
    });
    return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
  }, [invoices]);

  // Apply accent + theme to :root
  React.useEffect(() => {
    document.documentElement.style.setProperty("--accent", t.accent);
    document.documentElement.dataset.theme = t.dark ? "dark" : "light";
  }, [t.accent, t.dark]);

  const toggleStatus = (s) => setStatuses(curr => curr.includes(s) ? curr.filter(x => x !== s) : [...curr, s]);

  // Filtered + sorted
  const visible = React.useMemo(() => {
    let list = invoices;
    if (statuses.length) list = list.filter(i => statuses.includes(i.status));
    if (q.trim()) {
      const k = q.toLowerCase().trim();
      list = list.filter(i =>
        i.id.toLowerCase().includes(k) ||
        (i.clientName || "").toLowerCase().includes(k) ||
        (i.description || "").toLowerCase().includes(k)
      );
    }
    if (dateRange === "Last 30 days") {
      const cut = Date.now() - 30 * 86400000;
      list = list.filter(i => new Date(i.createdAt).getTime() >= cut);
    } else if (dateRange === "This year") {
      const y = new Date().getFullYear();
      list = list.filter(i => new Date(i.createdAt).getFullYear() === y);
    } else if (dateRange === "This quarter") {
      const now = new Date();
      const qStart = new Date(now.getFullYear(), Math.floor(now.getMonth() / 3) * 3, 1).getTime();
      list = list.filter(i => new Date(i.createdAt).getTime() >= qStart);
    }
    list = [...list].sort((a, b) => {
      if (sort === "newest") return b.createdAt.localeCompare(a.createdAt);
      if (sort === "oldest") return a.createdAt.localeCompare(b.createdAt);
      if (sort === "amount-desc") return b.total - a.total;
      if (sort === "amount-asc") return a.total - b.total;
      if (sort === "due") return a.paymentDue.localeCompare(b.paymentDue);
      return 0;
    });
    return list;
  }, [invoices, q, statuses, sort, dateRange]);

  const openInvoice = invoices.find(i => i.id === openId) || null;
  const editingInvoice = invoices.find(i => i.id === editingId) || null;
  const confirmInvoice = invoices.find(i => i.id === confirmDeleteId) || null;

  const handleSave = (next) => {
    setInvoices(curr => {
      const exists = curr.find(i => i.id === next.id);
      if (exists) return curr.map(i => i.id === next.id ? next : i);
      return [next, ...curr];
    });
    setCreating(false); setEditingId(null);
  };

  const handleDelete = () => {
    setInvoices(curr => curr.filter(i => i.id !== confirmDeleteId));
    if (openId === confirmDeleteId) setOpenId(null);
    setConfirmDeleteId(null);
  };

  const markPaid = (id) => setInvoices(curr => curr.map(i => i.id === id ? { ...i, status: "paid" } : i));

  if (!authed) return (
    <>
      <LoginScreen onLogin={() => setAuthed(true)} accent={t.accent} />
      <TweaksPanelMount t={t} setTweak={setTweak} />
    </>
  );

  // Empty state override (via tweak)
  const listToShow = t.showEmpty ? [] : visible;

  return (
    <div className="app" data-density={t.density}>
      <Sidebar active={active} setActive={(k) => { setActive(k); setOpenId(null); }} dark={t.dark}
               setDark={(v) => setTweak("dark", v)} accent={t.accent}
               collapsed={t.sidebarCollapsed} setCollapsed={(v) => setTweak("sidebarCollapsed", v)} />
      <main className="main" key={active}>
        {openInvoice ? (
          <InvoiceDetail invoice={openInvoice}
                         onBack={() => setOpenId(null)}
                         onEdit={() => setEditingId(openInvoice.id)}
                         onDelete={() => setConfirmDeleteId(openInvoice.id)}
                         onMarkPaid={() => markPaid(openInvoice.id)} />
        ) : active === "clients" ? (
          <ClientsPage invoices={invoices} onOpenInvoice={(id) => { setActive("invoices"); setOpenId(id); }} />
        ) : active === "overview" ? (
          <OverviewPage
            invoices={invoices}
            onOpenInvoice={(id) => { setActive("invoices"); setOpenId(id); }}
            onNavigate={setActive}
            onNewInvoice={() => setCreating(true)}
            onMarkPaid={markPaid}
          />
        ) : active === "insights" ? (
          <InsightsPage invoices={invoices} />
        ) : active === "template" ? (
          <TemplateBuilderPage />
        ) : active === "settings" ? (
          <SettingsPage />
        ) : (
          <>
            <div className="page-head">
              <div>
                <Mono className="eyebrow">WORKSPACE · Q2 2026</Mono>
                <h1>Invoices</h1>
                <div className="page-head-meta">
                  {invoices.length} total · {fmtMoney(invoices.filter(i => i.status !== "paid").reduce((s, i) => s + i.total, 0))} outstanding across {invoices.filter(i => i.status !== "paid" && i.status !== "draft").length} live invoices.
                </div>
              </div>
              <div className="page-head-actions">
                <Button variant="ghost" icon="download">Export</Button>
                <Button variant="primary" icon="plus" onClick={() => setCreating(true)}>New invoice</Button>
              </div>
            </div>

            <KpiRow invoices={invoices} />

            <FiltersBar q={q} setQ={setQ}
                        statuses={statuses} toggleStatus={toggleStatus}
                        sort={sort} setSort={setSort}
                        dateRange={dateRange} setDateRange={setDateRange}
                        layout={invLayout} setLayout={setInvLayout} />

            {listToShow.length === 0 ? (
              <EmptyState onCreate={() => { setTweak("showEmpty", false); setCreating(true); }} accent={t.accent} />
            ) : (
              <>
                {invLayout === "cards" ? (
                  <InvoiceCards invoices={listToShow.slice((invPage - 1) * invPageSize, invPage * invPageSize)} onOpen={setOpenId} />
                ) : invLayout === "compact" ? (
                  <InvoiceCompact invoices={listToShow.slice((invPage - 1) * invPageSize, invPage * invPageSize)} onOpen={setOpenId} />
                ) : (
                  <InvoiceList invoices={listToShow.slice((invPage - 1) * invPageSize, invPage * invPageSize)} onOpen={setOpenId} />
                )}
                <Pagination total={listToShow.length} page={invPage} pageSize={invPageSize}
                            onPage={setInvPage}
                            onPageSize={(s) => { setInvPageSize(s); setInvPage(1); }}
                            label="invoices" />
              </>
            )}
          </>
        )}
      </main>

      {(creating || editingId) && (
        <InvoiceForm existing={editingInvoice}
                     clients={clientDirectory}
                     mode={editingId ? "edit" : "create"}
                     onClose={() => { setCreating(false); setEditingId(null); }}
                     onSave={handleSave} />
      )}

      <DeleteConfirm open={!!confirmDeleteId}
                     invoice={confirmInvoice}
                     onCancel={() => setConfirmDeleteId(null)}
                     onConfirm={handleDelete} />

      <TweaksPanelMount t={t} setTweak={setTweak} setAuthed={setAuthed} authed={authed} />
    </div>
  );
}

function TweaksPanelMount({ t, setTweak, setAuthed, authed }) {
  const accents = [
    "#7C5DFA", // signature purple
    "#0EA5E9", // sky
    "#1F9D75", // emerald
    "#F97316", // tangerine
    "#E11D74", // magenta
    "#111827", // graphite
  ];
  return (
    <TweaksPanel title="Tweaks">
      <TweakSection label="Theme">
        <TweakColor label="Accent" value={t.accent} options={accents}
                    onChange={(v) => setTweak("accent", v)} />
        <TweakToggle label="Dark mode" value={t.dark} onChange={(v) => setTweak("dark", v)} />
      </TweakSection>
      <TweakSection label="State">
        <TweakToggle label="Show empty state" value={t.showEmpty}
                     onChange={(v) => setTweak("showEmpty", v)} />
        {setAuthed && (
          <TweakToggle label="Signed in" value={authed}
                       onChange={(v) => setAuthed(v)} />
        )}
      </TweakSection>
    </TweaksPanel>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
