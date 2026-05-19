/* global React, Icon, Mono, Button, StatusPill, Avatar, fmtMoney, fmtMoneyShort, fmtDate, fmtDateShort, daysUntil, Pagination, LayoutSwitcher */

// ─── Clients page (directory + detail) ────────────────────────────────────
function ClientsPage({ invoices, onOpenInvoice }) {
  const [addedClients, setAddedClients] = React.useState([]);
  const [archived, setArchived] = React.useState(new Set());
  const [layout, setLayout] = React.useState("grid"); // grid | list | compact
  const [q, setQ] = React.useState("");
  const [region, setRegion] = React.useState("All regions");
  const [sort, setSort] = React.useState("lifetime");
  const [openName, setOpenName] = React.useState(null);
  const [drawerMode, setDrawerMode] = React.useState(null); // null | "create" | "edit"
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(6);

  // Aggregate
  const clients = React.useMemo(() => {
    const map = new Map();
    invoices.forEach(i => {
      const k = i.clientName || "Unnamed";
      if (!map.has(k)) {
        map.set(k, {
          name: k,
          email: i.clientEmail || "",
          phone: "",
          address: { ...(i.clientAddress || {}) },
          city: i.clientAddress?.city || "",
          country: i.clientAddress?.country || "",
          tags: [],
          notes: "",
          since: i.createdAt,
          count: 0, total: 0, outstanding: 0, lastDate: "",
          invoices: [],
        });
      }
      const c = map.get(k);
      c.count++;
      c.total += i.total;
      if (i.status === "pending" || i.status === "overdue") c.outstanding += i.total;
      if (!c.lastDate || i.createdAt > c.lastDate) c.lastDate = i.createdAt;
      if (!c.since || i.createdAt < c.since) c.since = i.createdAt;
      c.invoices.push(i);
    });
    addedClients.forEach(c => {
      const existing = map.get(c.name);
      if (existing) {
        // Edits — overlay, preserve invoice-derived counts
        map.set(c.name, {
          ...existing,
          email: c.email ?? existing.email,
          phone: c.phone ?? existing.phone,
          address: { ...existing.address, ...c.address },
          city: c.address?.city ?? existing.city,
          country: c.address?.country ?? existing.country,
          tags: c.tags ?? existing.tags,
          notes: c.notes ?? existing.notes,
        });
      } else {
        map.set(c.name, {
          ...c,
          city: c.address?.city || "",
          country: c.address?.country || "",
          count: 0, total: 0, outstanding: 0, lastDate: "",
          invoices: [],
        });
      }
    });
    return Array.from(map.values()).map(c => ({ ...c, archived: archived.has(c.name) }));
  }, [invoices, addedClients, archived]);

  const regions = React.useMemo(() => {
    const s = new Set();
    clients.forEach(c => c.country && s.add(c.country));
    return ["All regions", ...Array.from(s).sort()];
  }, [clients]);

  const visible = clients
    .filter(c => !c.archived)
    .filter(c => !q.trim() || c.name.toLowerCase().includes(q.toLowerCase()) || (c.email || "").toLowerCase().includes(q.toLowerCase()))
    .filter(c => region === "All regions" || c.country === region)
    .sort((a, b) => {
      if (sort === "lifetime") return b.total - a.total;
      if (sort === "outstanding") return b.outstanding - a.outstanding;
      if (sort === "recent") return (b.lastDate || "").localeCompare(a.lastDate || "");
      if (sort === "name") return a.name.localeCompare(b.name);
      return 0;
    });

  const totalBilled = clients.filter(c => !c.archived).reduce((s, c) => s + c.total, 0);
  const totalOutstanding = clients.filter(c => !c.archived).reduce((s, c) => s + c.outstanding, 0);
  const visibleCount = clients.filter(c => !c.archived).length;

  // Reset page on filter / sort change
  React.useEffect(() => { setPage(1); }, [q, region, sort]);
  const paged = visible.slice((page - 1) * pageSize, page * pageSize);

  // Save handler
  const saveClient = (data) => {
    setAddedClients(prev => {
      const idx = prev.findIndex(c => c.name === data.name);
      if (idx >= 0) {
        const next = [...prev]; next[idx] = data; return next;
      }
      // If editing renamed an existing
      const oldName = drawerMode === "edit" && openName && openName !== data.name ? openName : null;
      if (oldName) {
        const j = prev.findIndex(c => c.name === oldName);
        if (j >= 0) { const next = [...prev]; next[j] = data; return next; }
      }
      return [data, ...prev];
    });
    if (drawerMode === "edit" && openName) setOpenName(data.name);
    setDrawerMode(null);
  };

  const archiveClient = (name) => {
    setArchived(s => { const n = new Set(s); n.add(name); return n; });
    if (openName === name) setOpenName(null);
  };

  // ── Detail view ─────────────────────────────────────────────────────────
  if (openName) {
    const client = clients.find(c => c.name === openName);
    if (!client) { setOpenName(null); return null; }
    return (
      <>
        <ClientDetail
          client={client}
          onBack={() => setOpenName(null)}
          onOpenInvoice={onOpenInvoice}
          onEdit={() => setDrawerMode("edit")}
          onArchive={() => archiveClient(client.name)}
        />
        {drawerMode && (
          <ClientForm
            mode={drawerMode}
            existing={drawerMode === "edit" ? client : null}
            onClose={() => setDrawerMode(null)}
            onSave={saveClient}
          />
        )}
      </>
    );
  }

  // ── Directory ───────────────────────────────────────────────────────────
  return (
    <>
      <div className="page-head">
        <div>
          <Mono className="eyebrow">DIRECTORY</Mono>
          <h1>Clients</h1>
          <div className="page-head-meta">
            {visibleCount} clients · {fmtMoney(totalBilled)} billed lifetime · {fmtMoney(totalOutstanding)} outstanding.
          </div>
        </div>
        <div className="page-head-actions">
          <Button variant="ghost" icon="download">Export CSV</Button>
          <Button variant="primary" icon="plus" onClick={() => setDrawerMode("create")}>Add client</Button>
        </div>
      </div>

      <div className="filters clients-filters">
        <div className="search">
          <Icon name="search" size={16} />
          <input className="search-input" placeholder="Search by name or email…" value={q} onChange={(e) => setQ(e.target.value)} />
          {q && <button className="search-clear" onClick={() => setQ("")}><Icon name="x" size={12} /></button>}
        </div>
        <RegionPicker value={region} options={regions} onChange={setRegion} />
        <SortPicker value={sort} onChange={setSort} />
        <LayoutSwitcher value={layout} onChange={setLayout}
                        options={[
                          { id: "grid", icon: "grid", label: "Cards" },
                          { id: "list", icon: "list", label: "List" },
                          { id: "compact", icon: "rows", label: "Compact" },
                        ]} />
      </div>

      {visible.length === 0 ? (
        <div className="clients-empty">
          <div className="clients-empty-illu"><Icon name="client" size={26} /></div>
          <h3 className="display-3">No clients match</h3>
          <p className="subtle" style={{ marginTop: 6 }}>
            {q.trim() || region !== "All regions" ? "Try clearing the filters above, or " : "Get started by "}
            adding a client manually.
          </p>
          <Button variant="primary" icon="plus" onClick={() => setDrawerMode("create")}>Add client</Button>
        </div>
      ) : (
        <>
          {layout === "list" ? (
            <ClientTable clients={paged} onOpen={setOpenName} />
          ) : layout === "compact" ? (
            <div className="client-compact-grid">
              {paged.map(c => <ClientCompact key={c.name} client={c} onOpen={() => setOpenName(c.name)} />)}
            </div>
          ) : (
            <div className="client-grid">
              {paged.map(c => <ClientCard key={c.name} client={c} onOpen={() => setOpenName(c.name)} onOpenInvoice={onOpenInvoice} />)}
            </div>
          )}
          <Pagination total={visible.length} page={page} pageSize={pageSize}
                      onPage={setPage}
                      onPageSize={(s) => { setPageSize(s); setPage(1); }}
                      label="clients" />
        </>
      )}

      {drawerMode && (
        <ClientForm
          mode={drawerMode}
          existing={null}
          onClose={() => setDrawerMode(null)}
          onSave={saveClient}
        />
      )}
    </>
  );
}

// ─── Filter / layout chrome ────────────────────────────────────────────────

function RegionPicker({ value, options, onChange }) {
  const [open, setOpen] = React.useState(false);
  const ref = React.useRef(null);
  React.useEffect(() => {
    if (!open) return;
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [open]);
  return (
    <div className="picker" ref={ref}>
      <button className="chip chip-outline" onClick={() => setOpen(o => !o)}>
        <Icon name="filter" size={12} /> <span>{value}</span> <Icon name="chevronDown" size={12} />
      </button>
      {open && (
        <div className="picker-menu">
          {options.map(o => (
            <button key={o} className={"picker-item" + (value === o ? " on" : "")}
                    onClick={() => { onChange(o); setOpen(false); }}>
              <Icon name="mapPin" size={12} /><span>{o}</span>
              {value === o && <Icon name="check" size={12} className="picker-check" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function SortPicker({ value, onChange }) {
  const opts = [
    { id: "lifetime", label: "Lifetime value" },
    { id: "outstanding", label: "Outstanding" },
    { id: "recent", label: "Recent activity" },
    { id: "name", label: "Name A → Z" },
  ];
  const [open, setOpen] = React.useState(false);
  const ref = React.useRef(null);
  React.useEffect(() => {
    if (!open) return;
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [open]);
  const current = opts.find(o => o.id === value);
  return (
    <div className="picker" ref={ref}>
      <button className="chip chip-outline" onClick={() => setOpen(o => !o)}>
        <Icon name="sortDesc" size={12} /> <span>{current?.label || "Sort"}</span> <Icon name="chevronDown" size={12} />
      </button>
      {open && (
        <div className="picker-menu">
          {opts.map(o => (
            <button key={o.id} className={"picker-item" + (value === o.id ? " on" : "")}
                    onClick={() => { onChange(o.id); setOpen(false); }}>
              <span>{o.label}</span>
              {value === o.id && <Icon name="check" size={12} className="picker-check" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Card layouts ──────────────────────────────────────────────────────────
function ClientCard({ client, onOpen, onOpenInvoice }) {
  const recent = [...client.invoices].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 2);
  return (
    <div className="client-card" onClick={onOpen} role="button" tabIndex={0}
         onKeyDown={(e) => { if (e.key === "Enter") onOpen(); }}>
      <div className="cc-head">
        <Avatar name={client.name} />
        <div style={{ minWidth: 0, flex: 1 }}>
          <div className="cc-name">{client.name}</div>
          <div className="cc-meta">{client.email || "—"}</div>
        </div>
        <button className="btn-icon" aria-label="Open"
                onClick={(e) => { e.stopPropagation(); onOpen(); }}>
          <Icon name="arrowUpRight" size={14} />
        </button>
      </div>
      <div className="cc-stats">
        <div>
          <Mono className="eyebrow">LIFETIME</Mono>
          <div className="cc-stat mono">{fmtMoney(client.total)}</div>
        </div>
        <div>
          <Mono className="eyebrow">OUTSTANDING</Mono>
          <div className={"cc-stat mono" + (client.outstanding > 0 ? " text-danger" : "")}>{fmtMoney(client.outstanding)}</div>
        </div>
        <div>
          <Mono className="eyebrow">INVOICES</Mono>
          <div className="cc-stat">{client.count}</div>
        </div>
      </div>
      <div className="cc-region">
        <Mono className="eyebrow">REGION</Mono>
        <span>{[client.city, client.country].filter(Boolean).join(", ") || "—"}</span>
      </div>
      {recent.length > 0 ? (
        <div className="cc-recent">
          <Mono className="eyebrow">RECENT</Mono>
          <ul>
            {recent.map(inv => (
              <li key={inv.id}>
                <button className="cc-recent-row"
                        onClick={(e) => { e.stopPropagation(); onOpenInvoice(inv.id); }}>
                  <Mono>#{inv.id}</Mono>
                  <span className="cc-recent-desc">{inv.description}</span>
                  <StatusPill status={inv.status} />
                  <span className="mono cc-recent-amt">{fmtMoney(inv.total)}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="cc-recent cc-recent-empty">
          <Mono className="eyebrow">RECENT</Mono>
          <span className="subtle" style={{ fontSize: 13 }}>No invoices yet</span>
        </div>
      )}
    </div>
  );
}

function ClientCompact({ client, onOpen }) {
  return (
    <button className="client-compact" onClick={onOpen}>
      <Avatar name={client.name} />
      <div className="client-compact-text">
        <div className="cc-name">{client.name}</div>
        <div className="cc-meta">{client.email || "—"}</div>
      </div>
      <div className="client-compact-stats">
        <div>
          <Mono className="eyebrow">LIFETIME</Mono>
          <div className="mono compact-amt">{fmtMoneyShort(client.total)}</div>
        </div>
        <div>
          <Mono className="eyebrow">OUTSTANDING</Mono>
          <div className={"mono compact-amt" + (client.outstanding > 0 ? " text-danger" : "")}>{fmtMoneyShort(client.outstanding)}</div>
        </div>
        <div>
          <Mono className="eyebrow">INVOICES</Mono>
          <div className="compact-amt mono">{String(client.count).padStart(2, "0")}</div>
        </div>
      </div>
      <Icon name="chevronRight" size={14} className="client-compact-arrow" />
    </button>
  );
}

function ClientTable({ clients, onOpen }) {
  return (
    <div className="client-table">
      <div className="client-table-head">
        <div><Mono>CLIENT</Mono></div>
        <div><Mono>REGION</Mono></div>
        <div style={{ textAlign: "right" }}><Mono>LIFETIME</Mono></div>
        <div style={{ textAlign: "right" }}><Mono>OUTSTANDING</Mono></div>
        <div style={{ textAlign: "center" }}><Mono>INVOICES</Mono></div>
        <div><Mono>LAST ACTIVITY</Mono></div>
        <div />
      </div>
      <ul>
        {clients.map(c => (
          <li key={c.name}>
            <button className="client-table-row" onClick={() => onOpen(c.name)}>
              <div className="ctr-client">
                <Avatar name={c.name} />
                <div style={{ minWidth: 0 }}>
                  <div className="cc-name">{c.name}</div>
                  <div className="cc-meta">{c.email || "—"}</div>
                </div>
              </div>
              <div className="ctr-region">
                <Icon name="mapPin" size={12} />
                <span>{[c.city, c.country].filter(Boolean).join(", ") || "—"}</span>
              </div>
              <div className="ctr-amt mono">{fmtMoney(c.total)}</div>
              <div className={"ctr-amt mono" + (c.outstanding > 0 ? " text-danger" : "")}>{fmtMoney(c.outstanding)}</div>
              <div className="ctr-count mono">{c.count}</div>
              <div className="ctr-date">
                <span className="mono">{c.lastDate ? fmtDateShort(c.lastDate) : "—"}</span>
              </div>
              <Icon name="chevronRight" size={14} className="ctr-arrow" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

// ─── Client detail page ───────────────────────────────────────────────────
function ClientDetail({ client, onBack, onOpenInvoice, onEdit, onArchive }) {
  const sortedInv = [...client.invoices].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const paidCount = client.invoices.filter(i => i.status === "paid").length;
  const avgInv = client.count > 0 ? client.total / client.count : 0;
  const collected = client.invoices.filter(i => i.status === "paid").reduce((s, i) => s + i.total, 0);
  const collectionRate = client.total > 0 ? Math.round((collected / client.total) * 100) : 0;

  return (
    <>
      <button className="back-link" onClick={onBack}>
        <Icon name="chevronLeft" size={14} /> <span>Back to clients</span>
      </button>

      <div className="cd-head">
        <div className="cd-head-id">
          <Avatar name={client.name} />
          <div style={{ minWidth: 0 }}>
            <Mono className="eyebrow">CLIENT · since {client.since ? fmtDateShort(client.since) : "—"}</Mono>
            <h1 className="cd-name">{client.name}</h1>
            <div className="cd-meta">
              {client.email && <span><Icon name="mail" size={12} /> {client.email}</span>}
              {client.phone && <span><Icon name="phone" size={12} /> {client.phone}</span>}
              {(client.city || client.country) && <span><Icon name="mapPin" size={12} /> {[client.city, client.country].filter(Boolean).join(", ")}</span>}
            </div>
          </div>
        </div>
        <div className="page-head-actions">
          <Button variant="ghost" icon="archive" onClick={onArchive}>Archive</Button>
          <Button variant="ghost" icon="edit" onClick={onEdit}>Edit</Button>
        </div>
      </div>

      <div className="cd-kpis">
        <CdKpi label="LIFETIME" value={fmtMoney(client.total)} hint={`${client.count} invoice${client.count === 1 ? "" : "s"}`} />
        <CdKpi label="OUTSTANDING" value={fmtMoney(client.outstanding)} hint={client.outstanding > 0 ? "Awaiting payment" : "All settled"} danger={client.outstanding > 0} />
        <CdKpi label="AVG. INVOICE" value={client.count > 0 ? fmtMoney(avgInv) : "—"} hint={`${paidCount} paid`} />
        <CdKpi label="COLLECTION RATE" value={client.total > 0 ? collectionRate + "%" : "—"} hint={fmtMoney(collected) + " collected"} />
      </div>

      <div className="cd-layout">
        <section className="cd-card">
          <header className="cd-card-head">
            <div>
              <Mono className="eyebrow">INVOICES</Mono>
              <h3 className="display-3" style={{ marginTop: 4 }}>{client.count} total</h3>
            </div>
          </header>
          {sortedInv.length === 0 ? (
            <div className="cd-inv-empty">
              <p className="subtle">No invoices for this client yet.</p>
            </div>
          ) : (
            <ul className="cd-inv-list">
              {sortedInv.map(inv => (
                <li key={inv.id}>
                  <button className="cd-inv-row" onClick={() => onOpenInvoice(inv.id)}>
                    <Mono className="cd-inv-id">#{inv.id}</Mono>
                    <div className="cd-inv-desc">
                      <div className="cd-inv-title">{inv.description || "—"}</div>
                      <div className="subtle cd-inv-sub">
                        Issued {fmtDateShort(inv.createdAt)} · Due {fmtDateShort(inv.paymentDue)}
                      </div>
                    </div>
                    <StatusPill status={inv.status} />
                    <span className="mono cd-inv-amt">{fmtMoney(inv.total)}</span>
                    <Icon name="chevronRight" size={14} className="cd-inv-arrow" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <aside className="cd-side">
          <section className="cd-card cd-side-card">
            <header className="cd-card-head"><Mono className="eyebrow">CONTACT</Mono></header>
            <dl className="cd-contact">
              <dt><Mono>EMAIL</Mono></dt>
              <dd>{client.email ? <a className="text-link" href={`mailto:${client.email}`}>{client.email}</a> : <span className="subtle">—</span>}</dd>
              <dt><Mono>PHONE</Mono></dt>
              <dd>{client.phone ? <span className="mono">{client.phone}</span> : <span className="subtle">—</span>}</dd>
              <dt><Mono>ADDRESS</Mono></dt>
              <dd>
                {client.address?.street || client.address?.city ? (
                  <>
                    {client.address.street && <div>{client.address.street}</div>}
                    <div>{[client.address.city, client.address.postCode].filter(Boolean).join(" ")}</div>
                    {client.address.country && <div className="subtle">{client.address.country}</div>}
                  </>
                ) : (
                  <span className="subtle">—</span>
                )}
              </dd>
            </dl>
          </section>

          {client.tags && client.tags.length > 0 && (
            <section className="cd-card cd-side-card">
              <header className="cd-card-head"><Mono className="eyebrow">TAGS</Mono></header>
              <div className="cd-tags">
                {client.tags.map(t => <span key={t} className="tag"><Icon name="tag" size={10} /> {t}</span>)}
              </div>
            </section>
          )}

          {client.notes && (
            <section className="cd-card cd-side-card">
              <header className="cd-card-head"><Mono className="eyebrow">NOTES</Mono></header>
              <p className="cd-notes">{client.notes}</p>
            </section>
          )}
        </aside>
      </div>
    </>
  );
}

function CdKpi({ label, value, hint, danger }) {
  return (
    <div className="cd-kpi">
      <Mono className="eyebrow">{label}</Mono>
      <div className={"cd-kpi-value" + (danger ? " text-danger" : "")}>{value}</div>
      <div className="cd-kpi-hint subtle">{hint}</div>
    </div>
  );
}

// ─── Add / Edit client drawer ─────────────────────────────────────────────
function ClientForm({ existing, mode, onClose, onSave }) {
  const blank = {
    name: "",
    email: "",
    phone: "",
    tags: [],
    notes: "",
    since: new Date().toISOString().slice(0, 10),
    address: { street: "", city: "", postCode: "", country: "Australia" },
  };
  const [draft, setDraft] = React.useState(() => {
    if (!existing) return blank;
    return {
      name: existing.name || "",
      email: existing.email || "",
      phone: existing.phone || "",
      tags: existing.tags || [],
      notes: existing.notes || "",
      since: existing.since || blank.since,
      address: { ...blank.address, ...(existing.address || {}) },
    };
  });
  const [tagInput, setTagInput] = React.useState("");

  const update = (path, val) => {
    setDraft(d => {
      const next = JSON.parse(JSON.stringify(d));
      const parts = path.split(".");
      let cur = next;
      for (let i = 0; i < parts.length - 1; i++) cur = cur[parts[i]];
      cur[parts[parts.length - 1]] = val;
      return next;
    });
  };

  const addTag = () => {
    const v = tagInput.trim();
    if (!v) return;
    if (draft.tags.includes(v)) { setTagInput(""); return; }
    setDraft(d => ({ ...d, tags: [...d.tags, v] }));
    setTagInput("");
  };
  const removeTag = (t) => setDraft(d => ({ ...d, tags: d.tags.filter(x => x !== t) }));

  const valid = draft.name.trim().length > 0;

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <div className="drawer drawer-narrow" onClick={(e) => e.stopPropagation()}>
        <header className="drawer-head">
          <div>
            <Mono className="eyebrow">{mode === "edit" ? "EDITING CLIENT" : "NEW CLIENT"}</Mono>
            <h2 className="display-3">{mode === "edit" ? draft.name || "Client" : "Add a client"}</h2>
          </div>
          <button className="btn-icon" onClick={onClose} aria-label="Close"><Icon name="x" size={18} /></button>
        </header>

        <div className="drawer-body">
          <section className="form-section">
            <Mono className="form-section-title">PRIMARY CONTACT</Mono>
            <div className="form-grid">
              <CField label="NAME" wide>
                <input className="input" autoFocus value={draft.name} onChange={(e) => update("name", e.target.value)} placeholder="e.g. Alex Grim" />
              </CField>
              <CField label="EMAIL">
                <input className="input" type="email" value={draft.email} onChange={(e) => update("email", e.target.value)} placeholder="alex@grim.co" />
              </CField>
              <CField label="PHONE">
                <input className="input" value={draft.phone} onChange={(e) => update("phone", e.target.value)} placeholder="+61 4XX XXX XXX" />
              </CField>
            </div>
          </section>

          <section className="form-section">
            <Mono className="form-section-title">BILLING ADDRESS</Mono>
            <div className="form-grid">
              <CField label="STREET ADDRESS" wide>
                <input className="input" value={draft.address.street} onChange={(e) => update("address.street", e.target.value)} />
              </CField>
              <CField label="CITY"><input className="input" value={draft.address.city} onChange={(e) => update("address.city", e.target.value)} /></CField>
              <CField label="POST CODE"><input className="input" value={draft.address.postCode} onChange={(e) => update("address.postCode", e.target.value)} /></CField>
              <CField label="COUNTRY"><input className="input" value={draft.address.country} onChange={(e) => update("address.country", e.target.value)} /></CField>
            </div>
          </section>

          <section className="form-section">
            <Mono className="form-section-title">TAGS</Mono>
            <div className="tag-row">
              {draft.tags.map(t => (
                <span key={t} className="tag tag-removable">
                  <Icon name="tag" size={10} /> {t}
                  <button onClick={() => removeTag(t)} aria-label={`Remove ${t}`}><Icon name="x" size={10} /></button>
                </span>
              ))}
              <div className="tag-input-wrap">
                <input
                  className="tag-input"
                  placeholder="Add tag…"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addTag(); } }}
                />
                {tagInput && <button className="tag-add" onClick={addTag}>Add</button>}
              </div>
            </div>
            <div className="tag-suggest">
              {["retainer", "agency", "VIP", "agency contact", "creative"].map(s => (
                draft.tags.includes(s) ? null : (
                  <button key={s} className="chip chip-soft" onClick={() => setDraft(d => ({ ...d, tags: [...d.tags, s] }))}>
                    <Icon name="plus" size={10} /> <span>{s}</span>
                  </button>
                )
              ))}
            </div>
          </section>

          <section className="form-section">
            <Mono className="form-section-title">NOTES</Mono>
            <textarea
              className="input textarea"
              rows={4}
              value={draft.notes}
              onChange={(e) => update("notes", e.target.value)}
              placeholder="Internal notes — preferred contact times, project context, anything useful for next time."
            />
          </section>
        </div>

        <footer className="drawer-foot">
          <div className="drawer-foot-total">
            <Mono className="eyebrow">{mode === "edit" ? "EDITING" : "NEW CLIENT"}</Mono>
            <span className="cd-name" style={{ fontSize: 15 }}>{draft.name || "Unnamed"}</span>
          </div>
          <div className="drawer-foot-actions">
            <Button variant="ghost" onClick={onClose}>Cancel</Button>
            <Button variant="primary" icon="check"
                    onClick={valid ? () => onSave(draft) : undefined}
                    style={valid ? null : { opacity: 0.5, pointerEvents: "none" }}>
              {mode === "edit" ? "Save changes" : "Add client"}
            </Button>
          </div>
        </footer>
      </div>
    </div>
  );
}

function CField({ label, children, wide }) {
  return (
    <label className={"field" + (wide ? " field-wide" : "")}>
      <Mono className="field-label">{label}</Mono>
      {children}
    </label>
  );
}

Object.assign(window, { ClientsPage });
