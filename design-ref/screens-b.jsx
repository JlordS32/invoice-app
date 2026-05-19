/* global React, Icon, Mono, Button, StatusPill, Modal, fmtMoney, fmtDate, daysUntil */

// ─── Invoice Detail ──────────────────────────────────────────────────────────
function InvoiceDetail({ invoice, onBack, onEdit, onDelete, onMarkPaid }) {
  if (!invoice) return null;
  const d = daysUntil(invoice.paymentDue);
  const dueLabel = invoice.status === "paid" ? "Settled in full"
                : d < 0 ? `${Math.abs(d)} days overdue`
                : d === 0 ? "Due today"
                : `Due in ${d} days`;
  const [composing, setComposing] = React.useState(false);
  const [sentToast, setSentToast] = React.useState(false);
  return (
    <div className="detail">
      <button className="back-link" onClick={onBack}>
        <Icon name="chevronLeft" size={14} /> <span>Back to invoices</span>
      </button>

      <div className="detail-hero">
        <div>
          <Mono className="eyebrow">INVOICE</Mono>
          <h1 className="display-2 inv-id-display">#{invoice.id}</h1>
          <p className="detail-sub">{invoice.description} · for {invoice.clientName}</p>
        </div>
        <div className="detail-actions">
          <div className="detail-status">
            <Mono className="eyebrow">STATUS</Mono>
            <StatusPill status={invoice.status} size="lg" />
          </div>
          <div className="action-cluster">
            <Button variant="ghost" icon="download">Download</Button>
            <Button variant="ghost" icon="mail" onClick={() => setComposing(true)}>Send email</Button>
            <Button variant="ghost" icon="edit" onClick={onEdit}>Edit</Button>
            <Button variant="danger" icon="trash" onClick={onDelete}>Delete</Button>
            {invoice.status !== "paid" && (
              <Button variant="primary" icon="check" onClick={onMarkPaid}>Mark as paid</Button>
            )}
          </div>
        </div>
      </div>

      <div className="detail-card">
        {/* Meta block */}
        <div className="detail-meta">
          <div className="meta-item">
            <Mono className="eyebrow">INVOICE NO.</Mono>
            <div className="meta-value mono">#{invoice.id}</div>
            <div className="meta-sub">{invoice.description}</div>
          </div>
          <div className="meta-item">
            <Mono className="eyebrow">ISSUED</Mono>
            <div className="meta-value">{fmtDate(invoice.createdAt)}</div>
            <div className="meta-sub">Net {invoice.paymentTerms} days</div>
          </div>
          <div className="meta-item">
            <Mono className="eyebrow">PAYMENT DUE</Mono>
            <div className="meta-value">{fmtDate(invoice.paymentDue)}</div>
            <div className={"meta-sub" + (d < 0 && invoice.status !== "paid" ? " text-danger" : "")}>{dueLabel}</div>
          </div>
          <div className="meta-item">
            <Mono className="eyebrow">AMOUNT</Mono>
            <div className="meta-value">{fmtMoney(invoice.total)}</div>
            <div className="meta-sub">USD</div>
          </div>
        </div>

        <hr className="hairline" />

        {/* Addresses */}
        <div className="detail-addresses">
          <div className="addr">
            <Mono className="eyebrow">FROM</Mono>
            <div className="addr-name">Olivia Park Studio</div>
            <div className="addr-lines">
              {invoice.senderAddress.street}<br />
              {invoice.senderAddress.city}, {invoice.senderAddress.postCode}<br />
              {invoice.senderAddress.country}
            </div>
          </div>
          <div className="addr">
            <Mono className="eyebrow">BILL TO</Mono>
            <div className="addr-name">{invoice.clientName || "—"}</div>
            <div className="addr-lines">
              {invoice.clientAddress.street && <>{invoice.clientAddress.street}<br /></>}
              {invoice.clientAddress.city && <>{invoice.clientAddress.city}, {invoice.clientAddress.postCode}<br /></>}
              {invoice.clientAddress.country}
            </div>
          </div>
          <div className="addr">
            <Mono className="eyebrow">SENT TO</Mono>
            <div className="addr-name">{invoice.clientEmail || "—"}</div>
            <div className="addr-lines subtle">Delivered · viewed 2 days ago</div>
          </div>
        </div>

        <hr className="hairline" />

        {/* Line items */}
        <div className="line-items">
          <div className="li-head">
            <div><Mono>ITEM</Mono></div>
            <div style={{ textAlign: "center" }}><Mono>QTY</Mono></div>
            <div style={{ textAlign: "right" }}><Mono>UNIT PRICE</Mono></div>
            <div style={{ textAlign: "right" }}><Mono>TOTAL</Mono></div>
          </div>
          {invoice.items.map((it, i) => (
            <div key={i} className="li-row">
              <div className="li-name">{it.name}</div>
              <div className="mono" style={{ textAlign: "center" }}>{it.quantity}</div>
              <div className="mono" style={{ textAlign: "right" }}>{fmtMoney(it.price)}</div>
              <div className="mono li-total" style={{ textAlign: "right" }}>{fmtMoney(it.total)}</div>
            </div>
          ))}
        </div>

        <div className="grand-total">
          <div>
            <Mono className="eyebrow on-dark">AMOUNT DUE</Mono>
            <div className="grand-sub">{invoice.items.length} line item{invoice.items.length === 1 ? "" : "s"} · USD</div>
          </div>
          <div className="grand-value mono">{fmtMoney(invoice.total)}</div>
        </div>

        <div className="detail-note">
          <Mono className="eyebrow">NOTES</Mono>
          <p>Thank you for the continued partnership. Payment via bank transfer or card link in the original email. Late payments accrue 1.5% per month after 14 days.</p>
        </div>
      </div>

      {/* Timeline / activity */}
      <div className="timeline">
        <div className="timeline-head">
          <Mono className="eyebrow">ACTIVITY</Mono>
          <span className="subtle">Synced just now</span>
        </div>
        <ul className="timeline-list">
          <li><span className="t-dot" /> <span className="t-date mono">today · 09:12</span><span>Reminder email scheduled for {invoice.clientName}.</span></li>
          <li><span className="t-dot" /> <span className="t-date mono">2 days ago</span><span>Client opened the invoice from London, UK.</span></li>
          <li><span className="t-dot" /> <span className="t-date mono">{fmtDate(invoice.createdAt)}</span><span>Invoice issued and sent to <a href="#" className="text-link">{invoice.clientEmail || "no recipient"}</a>.</span></li>
        </ul>
      </div>

      {composing && (
        <SendEmailDrawer invoice={invoice}
                         onClose={() => setComposing(false)}
                         onSent={() => { setComposing(false); setSentToast(true); setTimeout(() => setSentToast(false), 3200); }} />
      )}
      {sentToast && (
        <div className="email-toast email-toast-ok">
          <Icon name="check" size={14} />
          <span>Email sent to {invoice.clientName}.</span>
        </div>
      )}
    </div>
  );
}

// ─── Send-email drawer (compose) ─────────────────────────────────────────
function SendEmailDrawer({ invoice, onClose, onSent }) {
  const firstName = (invoice.clientName || "").split(" ")[0] || "there";
  const [to, setTo] = React.useState(invoice.clientEmail || "");
  const [cc, setCc] = React.useState("");
  const [bcc, setBcc] = React.useState("olivia@parkstudio.com.au");
  const [subject, setSubject] = React.useState(`Invoice #${invoice.id} from Park Studio`);
  const [body, setBody] = React.useState(
    `Hi ${firstName},\n\n` +
    `Please find attached invoice #${invoice.id} for ${invoice.description || "the recent work"}, due ${fmtDate(invoice.paymentDue)}.\n\n` +
    `You can pay by bank transfer using the details on the invoice, or with the card link below.\n\n` +
    `Thanks for the work — much appreciated.\n\n` +
    `— Olivia\nPark Studio · parkstudio.com.au`
  );
  const [attachPdf, setAttachPdf] = React.useState(true);
  const [bccSelf, setBccSelf] = React.useState(true);
  const [from] = React.useState({
    name: "Olivia Park",
    email: "olivia@parkstudio.com.au",
    provider: "Google",
    providerMark: "G",
    providerColor: "#3B5BDB",
  });

  const canSend = to.trim().length > 0 && subject.trim().length > 0;

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <div className="drawer drawer-narrow" onClick={(e) => e.stopPropagation()}>
        <header className="drawer-head">
          <div>
            <Mono className="eyebrow">SEND INVOICE</Mono>
            <h2 className="display-3">Email <span className="mono">#{invoice.id}</span></h2>
          </div>
          <button className="btn-icon" onClick={onClose} aria-label="Close"><Icon name="x" size={18} /></button>
        </header>

        <div className="drawer-body">
          <div className="compose-from">
            <Mono className="eyebrow">FROM</Mono>
            <div className="compose-from-card">
              <div className="oauth-mark" style={{ background: from.providerColor, width: 32, height: 32, fontSize: 14, borderRadius: 8 }}>{from.providerMark}</div>
              <div>
                <div className="compose-from-name">{from.name} <span className="subtle" style={{ fontWeight: 400 }}>&lt;{from.email}&gt;</span></div>
                <div className="subtle" style={{ fontSize: 11, marginTop: 2 }}>Sending via {from.provider} · OAuth 2.0</div>
              </div>
            </div>
          </div>

          <section className="form-section">
            <Mono className="form-section-title">RECIPIENTS</Mono>
            <div className="form-grid">
              <Field label="TO" wide>
                <input className="input" value={to} onChange={(e) => setTo(e.target.value)} placeholder="client@example.com" />
              </Field>
              <Field label="CC" wide>
                <input className="input" value={cc} onChange={(e) => setCc(e.target.value)} placeholder="Optional" />
              </Field>
              <Field label="BCC" wide>
                <input className="input" value={bcc} onChange={(e) => setBcc(e.target.value)} />
              </Field>
            </div>
          </section>

          <section className="form-section">
            <Mono className="form-section-title">MESSAGE</Mono>
            <Field label="SUBJECT" wide>
              <input className="input" value={subject} onChange={(e) => setSubject(e.target.value)} />
            </Field>
            <Field label="BODY" wide>
              <textarea className="input textarea" rows={9} value={body} onChange={(e) => setBody(e.target.value)} />
            </Field>
          </section>

          <section className="form-section">
            <Mono className="form-section-title">OPTIONS</Mono>
            <div className="compose-attach">
              <Icon name="receipt" size={16} />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 500 }}>Invoice-{invoice.id}.pdf <span className="subtle" style={{ fontWeight: 400 }}>· 92 KB</span></div>
                <div className="subtle" style={{ fontSize: 11 }}>Generated from your template</div>
              </div>
              <button className="toggle" data-on={attachPdf ? "1" : "0"} onClick={() => setAttachPdf(!attachPdf)} aria-label="Attach PDF"><i /></button>
            </div>
            <div className="compose-toggle">
              <span style={{ fontSize: 13 }}>BCC myself for record-keeping</span>
              <button className="toggle" data-on={bccSelf ? "1" : "0"} onClick={() => setBccSelf(!bccSelf)}><i /></button>
            </div>
          </section>
        </div>

        <footer className="drawer-foot">
          <div className="drawer-foot-total">
            <Mono className="eyebrow">SENDING TO</Mono>
            <span className="mono" style={{ fontSize: 14 }}>{to || "—"}</span>
          </div>
          <div className="drawer-foot-actions">
            <Button variant="ghost" onClick={onClose}>Cancel</Button>
            <Button variant="primary" icon="mail"
                    onClick={canSend ? onSent : undefined}
                    style={canSend ? null : { opacity: 0.5, pointerEvents: "none" }}>
              Send email
            </Button>
          </div>
        </footer>
      </div>
    </div>
  );
}

// ─── Create / Edit form ──────────────────────────────────────────────────────
function InvoiceForm({ existing, onClose, onSave, mode = "create", clients = [] }) {
  const blank = {
    id: "X" + Math.random().toString(36).slice(2, 7).toUpperCase(),
    createdAt: new Date().toISOString().slice(0, 10),
    paymentDue: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
    description: "",
    paymentTerms: 7,
    clientName: "",
    clientEmail: "",
    status: "pending",
    senderAddress: { street: "19 Union Terrace", city: "London", postCode: "E1 3EZ", country: "United Kingdom" },
    clientAddress: { street: "", city: "", postCode: "", country: "" },
    items: [{ name: "", quantity: 1, price: 0, total: 0 }],
    total: 0,
  };
  const [draft, setDraft] = React.useState(existing || blank);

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
  const updateItem = (i, key, val) => {
    setDraft(d => {
      const items = d.items.map((it, idx) => {
        if (idx !== i) return it;
        const next = { ...it, [key]: val };
        next.total = Number(next.quantity || 0) * Number(next.price || 0);
        return next;
      });
      return { ...d, items, total: items.reduce((s, it) => s + Number(it.total || 0), 0) };
    });
  };
  const addItem = () => setDraft(d => ({ ...d, items: [...d.items, { name: "", quantity: 1, price: 0, total: 0 }] }));
  const removeItem = (i) => setDraft(d => {
    const items = d.items.filter((_, idx) => idx !== i);
    return { ...d, items, total: items.reduce((s, it) => s + Number(it.total || 0), 0) };
  });

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <div className="drawer" onClick={(e) => e.stopPropagation()}>
        <header className="drawer-head">
          <div>
            <Mono className="eyebrow">{mode === "edit" ? "EDITING" : "NEW"}</Mono>
            <h2 className="display-3">{mode === "edit" ? <>Editing <span className="mono">#{draft.id}</span></> : "New invoice"}</h2>
          </div>
          <button className="btn-icon" onClick={onClose} aria-label="Close"><Icon name="x" size={18} /></button>
        </header>

        <div className="drawer-body">
          {/* Bill from */}
          <section className="form-section">
            <Mono className="form-section-title">BILL FROM</Mono>
            <div className="form-grid">
              <Field label="STREET ADDRESS" wide>
                <input className="input" value={draft.senderAddress.street} onChange={(e) => update("senderAddress.street", e.target.value)} />
              </Field>
              <Field label="CITY"><input className="input" value={draft.senderAddress.city} onChange={(e) => update("senderAddress.city", e.target.value)} /></Field>
              <Field label="POST CODE"><input className="input" value={draft.senderAddress.postCode} onChange={(e) => update("senderAddress.postCode", e.target.value)} /></Field>
              <Field label="COUNTRY"><input className="input" value={draft.senderAddress.country} onChange={(e) => update("senderAddress.country", e.target.value)} /></Field>
            </div>
          </section>

          {/* Bill to */}
          <section className="form-section">
            <div className="form-section-head">
              <Mono className="form-section-title">BILL TO</Mono>
              <ClientPicker clients={clients}
                            onPick={(c) => {
                              setDraft(d => ({
                                ...d,
                                clientName: c.name,
                                clientEmail: c.email || "",
                                clientAddress: { ...c.address }
                              }));
                            }} />
            </div>
            <div className="form-grid">
              <Field label="CLIENT'S NAME" wide>
                <input className="input" value={draft.clientName} onChange={(e) => update("clientName", e.target.value)} placeholder="e.g. Alex Grim" />
              </Field>
              <Field label="CLIENT'S EMAIL" wide>
                <input className="input" type="email" value={draft.clientEmail} onChange={(e) => update("clientEmail", e.target.value)} placeholder="alex@grim.co" />
              </Field>
              <Field label="STREET ADDRESS" wide>
                <input className="input" value={draft.clientAddress.street} onChange={(e) => update("clientAddress.street", e.target.value)} />
              </Field>
              <Field label="CITY"><input className="input" value={draft.clientAddress.city} onChange={(e) => update("clientAddress.city", e.target.value)} /></Field>
              <Field label="POST CODE"><input className="input" value={draft.clientAddress.postCode} onChange={(e) => update("clientAddress.postCode", e.target.value)} /></Field>
              <Field label="COUNTRY"><input className="input" value={draft.clientAddress.country} onChange={(e) => update("clientAddress.country", e.target.value)} /></Field>
            </div>
          </section>

          {/* Meta */}
          <section className="form-section">
            <Mono className="form-section-title">DETAILS</Mono>
            <div className="form-grid">
              <Field label="INVOICE DATE">
                <input className="input" type="date" value={draft.createdAt} onChange={(e) => update("createdAt", e.target.value)} />
              </Field>
              <Field label="PAYMENT TERMS">
                <select className="input" value={draft.paymentTerms} onChange={(e) => update("paymentTerms", Number(e.target.value))}>
                  <option value={1}>Net 1 day</option>
                  <option value={7}>Net 7 days</option>
                  <option value={14}>Net 14 days</option>
                  <option value={30}>Net 30 days</option>
                </select>
              </Field>
              <Field label="PROJECT DESCRIPTION" wide>
                <input className="input" value={draft.description} onChange={(e) => update("description", e.target.value)} placeholder="e.g. Graphic Design Service" />
              </Field>
            </div>
          </section>

          {/* Items */}
          <section className="form-section">
            <Mono className="form-section-title">ITEM LIST</Mono>
            <div className="items-table">
              <div className="items-head">
                <div><Mono>ITEM NAME</Mono></div>
                <div><Mono>QTY.</Mono></div>
                <div><Mono>PRICE</Mono></div>
                <div style={{ textAlign: "right" }}><Mono>TOTAL</Mono></div>
                <div />
              </div>
              {draft.items.map((it, i) => (
                <div key={i} className="items-row">
                  <input className="input" value={it.name} onChange={(e) => updateItem(i, "name", e.target.value)} placeholder="Item description" />
                  <input className="input input-narrow" type="number" min={1} value={it.quantity} onChange={(e) => updateItem(i, "quantity", Number(e.target.value))} />
                  <input className="input" type="number" min={0} step={0.01} value={it.price} onChange={(e) => updateItem(i, "price", Number(e.target.value))} />
                  <div className="items-total mono">{fmtMoney(it.total || 0)}</div>
                  <button className="btn-icon btn-icon-danger" onClick={() => removeItem(i)} aria-label="Remove"><Icon name="trash" size={16} /></button>
                </div>
              ))}
              <button className="btn btn-ghost btn-md btn-full" onClick={addItem}>
                <Icon name="plus" size={14} /> <span>Add another item</span>
              </button>
            </div>
          </section>
        </div>

        <footer className="drawer-foot">
          <div className="drawer-foot-total">
            <Mono className="eyebrow">GRAND TOTAL</Mono>
            <span className="mono grand-mini">{fmtMoney(draft.total)}</span>
          </div>
          <div className="drawer-foot-actions">
            <Button variant="ghost" onClick={onClose}>Discard</Button>
            {mode === "create" && <Button variant="secondary" onClick={() => onSave({ ...draft, status: "draft" })}>Save as draft</Button>}
            <Button variant="primary" icon="check" onClick={() => onSave(draft)}>{mode === "edit" ? "Save changes" : "Save & send"}</Button>
          </div>
        </footer>
      </div>
    </div>
  );
}

function Field({ label, children, wide }) {
  return (
    <label className={"field" + (wide ? " field-wide" : "")}>
      <Mono className="field-label">{label}</Mono>
      {children}
    </label>
  );
}

// ─── Client picker (typeahead) ────────────────────────────────────────────
function ClientPicker({ clients, onPick }) {
  const [open, setOpen] = React.useState(false);
  const [q, setQ] = React.useState("");
  const ref = React.useRef(null);

  React.useEffect(() => {
    if (!open) return;
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    const k = (e) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", h);
    window.addEventListener("keydown", k);
    return () => { document.removeEventListener("mousedown", h); window.removeEventListener("keydown", k); };
  }, [open]);

  const filtered = clients.filter(c =>
    !q.trim() || c.name.toLowerCase().includes(q.toLowerCase()) ||
    (c.email || "").toLowerCase().includes(q.toLowerCase()) ||
    (c.address.city || "").toLowerCase().includes(q.toLowerCase())
  );

  return (
    <div className="client-picker" ref={ref}>
      <button type="button" className="chip chip-outline" onClick={() => setOpen(o => !o)}>
        <Icon name="client" size={14} /> <span>Pick from clients</span> <Icon name="chevronDown" size={12} />
      </button>
      {open && (
        <div className="client-picker-menu">
          <div className="client-picker-search">
            <Icon name="search" size={14} />
            <input autoFocus placeholder="Search clients…" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <div className="client-picker-list">
            {filtered.length === 0 && (
              <div className="client-picker-empty">
                No clients match "{q}".
              </div>
            )}
            {filtered.map(c => (
              <button key={c.name} className="client-picker-item"
                      onClick={() => { onPick(c); setOpen(false); setQ(""); }}>
                <Avatar name={c.name} />
                <div className="client-picker-text">
                  <div className="client-picker-name">{c.name}</div>
                  <div className="client-picker-sub">{c.email || "no email"} · {c.address.city || "—"}</div>
                </div>
                <Icon name="chevronRight" size={14} className="client-picker-arrow" />
              </button>
            ))}
          </div>
          <div className="client-picker-foot">
            <button className="client-picker-new" onClick={() => setOpen(false)}>
              <Icon name="plus" size={12} /> <span>Or enter a new client below</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Delete confirmation modal ───────────────────────────────────────────────
function DeleteConfirm({ open, invoice, onCancel, onConfirm }) {
  return (
    <Modal open={open} onClose={onCancel}>
      <div className="confirm">
        <div className="confirm-icon"><Icon name="trash" size={22} /></div>
        <h3 className="display-3">Delete this invoice?</h3>
        <p className="subtle">Are you sure you want to delete invoice <span className="mono">#{invoice?.id}</span>? This action cannot be undone and the client will no longer be able to view it.</p>
        <div className="confirm-actions">
          <Button variant="ghost" onClick={onCancel}>Cancel</Button>
          <Button variant="danger" icon="trash" onClick={onConfirm}>Delete invoice</Button>
        </div>
      </div>
    </Modal>
  );
}

// Need Avatar in client picker
const { Avatar: _AvAlias } = window; // no-op import marker

Object.assign(window, { InvoiceDetail, InvoiceForm, DeleteConfirm, ClientPicker });
