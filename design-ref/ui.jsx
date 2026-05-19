/* global React */
// UI primitives: Button, StatusPill, Pill, Modal, MonoLabel, Avatar, Icon

const Icon = ({ name, size = 16, stroke = 1.6, className = "" }) => {
  const paths = {
    plus: <><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></>,
    chevronLeft: <polyline points="15 18 9 12 15 6" />,
    chevronRight: <polyline points="9 18 15 12 9 6" />,
    chevronDown: <polyline points="6 9 12 15 18 9" />,
    arrowUpRight: <><line x1="7" y1="17" x2="17" y2="7" /><polyline points="7 7 17 7 17 17" /></>,
    search: <><circle cx="11" cy="11" r="7" /><line x1="16.5" y1="16.5" x2="21" y2="21" /></>,
    invoice: <><path d="M6 3h9l3 3v15a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"/><line x1="8" y1="9" x2="14" y2="9" /><line x1="8" y1="13" x2="16" y2="13" /><line x1="8" y1="17" x2="13" y2="17" /></>,
    client: <><circle cx="12" cy="8" r="3.5" /><path d="M5 20a7 7 0 0 1 14 0" /></>,
    settings: <><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06A2 2 0 1 1 4.27 16.94l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06A2 2 0 1 1 7.06 4.27l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" /></>,
    insights: <><line x1="3" y1="20" x2="21" y2="20"/><rect x="6" y="12" width="3" height="6"/><rect x="11" y="8" width="3" height="10"/><rect x="16" y="4" width="3" height="14"/></>,
    moon: <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />,
    sun: <><circle cx="12" cy="12" r="4"/><line x1="12" y1="2" x2="12" y2="4"/><line x1="12" y1="20" x2="12" y2="22"/><line x1="4.93" y1="4.93" x2="6.34" y2="6.34"/><line x1="17.66" y1="17.66" x2="19.07" y2="19.07"/><line x1="2" y1="12" x2="4" y2="12"/><line x1="20" y1="12" x2="22" y2="12"/><line x1="4.93" y1="19.07" x2="6.34" y2="17.66"/><line x1="17.66" y1="6.34" x2="19.07" y2="4.93"/></>,
    trash: <><polyline points="3 6 5 6 21 6"/><path d="M19 6l-2 14a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2L5 6"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></>,
    edit: <><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></>,
    download: <><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></>,
    filter: <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />,
    calendar: <><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></>,
    x: <><line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/></>,
    check: <polyline points="20 6 9 17 4 12" />,
    dot: <circle cx="12" cy="12" r="4" />,
    logo: <><path d="M4 4l8 16 8-16-8 6z" fill="currentColor" stroke="none" /></>,
    bell: <><path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></>,
    bank: <><polyline points="3 21 21 21"/><polyline points="3 10 21 10"/><polyline points="5 6 12 3 19 6"/><line x1="4" y1="10" x2="4" y2="21"/><line x1="9" y1="10" x2="9" y2="21"/><line x1="15" y1="10" x2="15" y2="21"/><line x1="20" y1="10" x2="20" y2="21"/></>,
    user: <><circle cx="12" cy="8" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/></>,
    building: <><rect x="4" y="3" width="16" height="18" rx="1.5"/><line x1="9" y1="8" x2="9" y2="8"/><line x1="15" y1="8" x2="15" y2="8"/><line x1="9" y1="12" x2="9" y2="12"/><line x1="15" y1="12" x2="15" y2="12"/><line x1="9" y1="16" x2="9" y2="16"/><line x1="15" y1="16" x2="15" y2="16"/></>,
    receipt: <><path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3z"/><line x1="9" y1="9" x2="15" y2="9"/><line x1="9" y1="13" x2="15" y2="13"/></>,
    shield: <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>,
    copy: <><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></>,
    mail: <><rect x="3" y="5" width="18" height="14" rx="2"/><polyline points="3 7 12 13 21 7"/></>,
    phone: <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.9.34 1.78.65 2.62a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.46-1.46a2 2 0 0 1 2.11-.45c.84.31 1.72.53 2.62.65A2 2 0 0 1 22 16.92z"/>,
    chart: <><line x1="3" y1="20" x2="3" y2="4"/><line x1="3" y1="20" x2="21" y2="20"/><polyline points="6 16 11 11 14 13 20 7" fill="none"/></>,
    trendUp: <><polyline points="3 17 9 11 13 15 21 7"/><polyline points="14 7 21 7 21 14"/></>,
    info: <><circle cx="12" cy="12" r="9"/><line x1="12" y1="11" x2="12" y2="16"/><line x1="12" y1="8" x2="12" y2="8"/></>,
    upload: <><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></>,
    fileText: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="9" y1="13" x2="15" y2="13"/><line x1="9" y1="17" x2="13" y2="17"/></>,
    home: <><path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/></>,
    alert: <><circle cx="12" cy="12" r="9"/><line x1="12" y1="8" x2="12" y2="13"/><line x1="12" y1="16.5" x2="12" y2="16.6"/></>,
    sparkle: <><path d="M12 3 14 9 20 11 14 13 12 19 10 13 4 11 10 9z"/></>,
    arrowRight: <><line x1="5" y1="12" x2="19" y2="12"/><polyline points="13 6 19 12 13 18"/></>,
    clock: <><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/></>,
    grid: <><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/></>,
    list: <><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3.5" y1="6" x2="3.6" y2="6"/><line x1="3.5" y1="12" x2="3.6" y2="12"/><line x1="3.5" y1="18" x2="3.6" y2="18"/></>,
    rows: <><rect x="3" y="4" width="18" height="5" rx="1"/><rect x="3" y="11" width="18" height="3" rx="1"/><rect x="3" y="16" width="18" height="3" rx="1"/></>,
    archive: <><rect x="3" y="3" width="18" height="5" rx="1"/><path d="M5 8v11a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8"/><line x1="10" y1="13" x2="14" y2="13"/></>,
    mapPin: <><path d="M12 22s7-7 7-13a7 7 0 0 0-14 0c0 6 7 13 7 13z"/><circle cx="12" cy="9" r="2.5"/></>,
    tag: <><path d="M20.59 13.41 12 22l-9-9V3h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><circle cx="8" cy="8" r="1.2" fill="currentColor"/></>,
    sortDesc: <><line x1="6" y1="6" x2="6" y2="18"/><polyline points="3 14 6 18 9 14"/><line x1="13" y1="6" x2="19" y2="6"/><line x1="13" y1="11" x2="17" y2="11"/><line x1="13" y1="16" x2="15" y2="16"/></>,
  };
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24"
         fill="none" stroke="currentColor" strokeWidth={stroke}
         strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  );
};

const Mono = ({ children, className = "", style }) => (
  <span className={"mono " + className} style={style}>{children}</span>
);

const Button = ({ variant = "primary", size = "md", icon, iconRight, children, onClick, type = "button", style, full }) => {
  const cls = `btn btn-${variant} btn-${size}` + (full ? " btn-full" : "");
  return (
    <button type={type} className={cls} onClick={onClick} style={style}>
      {icon && <Icon name={icon} size={size === "sm" ? 14 : 16} />}
      {children && <span>{children}</span>}
      {iconRight && <Icon name={iconRight} size={size === "sm" ? 14 : 16} />}
    </button>
  );
};

const STATUS_META = {
  paid:    { label: "Paid",    dot: "var(--st-paid)",    bg: "var(--st-paid-bg)",    fg: "var(--st-paid-fg)" },
  pending: { label: "Pending", dot: "var(--st-pend)",    bg: "var(--st-pend-bg)",    fg: "var(--st-pend-fg)" },
  draft:   { label: "Draft",   dot: "var(--st-draft)",   bg: "var(--st-draft-bg)",   fg: "var(--st-draft-fg)" },
  overdue: { label: "Overdue", dot: "var(--st-over)",    bg: "var(--st-over-bg)",    fg: "var(--st-over-fg)" },
};

const StatusPill = ({ status, size = "md" }) => {
  const m = STATUS_META[status] || STATUS_META.draft;
  return (
    <span className={`status-pill status-${size}`} style={{ background: m.bg, color: m.fg }}>
      <span className="status-dot" style={{ background: m.dot }} />
      {m.label}
    </span>
  );
};

const Avatar = ({ name = "OL", color }) => {
  const initials = name.split(" ").slice(0, 2).map(s => s[0]).join("").toUpperCase();
  return <div className="avatar" style={{ background: color }}>{initials}</div>;
};

const Modal = ({ open, onClose, children }) => {
  React.useEffect(() => {
    if (!open) return;
    const k = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>{children}</div>
    </div>
  );
};

// Format helpers
const fmtMoney = (n) => "$" + Number(n).toLocaleString("en-AU", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmtMoneyShort = (n) => {
  const v = Number(n);
  if (v >= 1000) return "$" + (v / 1000).toLocaleString("en-AU", { maximumFractionDigits: 1 }) + "k";
  return "$" + v.toLocaleString("en-AU", { maximumFractionDigits: 0 });
};
const fmtDate = (iso) => {
  const d = new Date(iso);
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
};
const fmtDateShort = (iso) => {
  const d = new Date(iso);
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short" });
};
const daysUntil = (iso) => {
  const d = new Date(iso); const now = new Date();
  return Math.round((d - now) / 86400000);
};

// ─── Pagination ─────────────────────────────────────────────────────────
function pageNumbers(current, total) {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const set = new Set([1, total, current, current - 1, current + 1]);
  if (current <= 3) { set.add(2); set.add(3); set.add(4); }
  if (current >= total - 2) { set.add(total - 1); set.add(total - 2); set.add(total - 3); }
  const arr = [...set].filter(n => n >= 1 && n <= total).sort((a, b) => a - b);
  const out = [];
  for (let i = 0; i < arr.length; i++) {
    out.push(arr[i]);
    if (i < arr.length - 1 && arr[i + 1] - arr[i] > 1) out.push("…");
  }
  return out;
}

const Pagination = ({ total, page, pageSize, onPage, onPageSize, sizes = [6, 12, 24, 48], label = "items" }) => {
  if (total === 0) return null;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(Math.max(1, page), pageCount);
  const from = (safePage - 1) * pageSize + 1;
  const to = Math.min(total, safePage * pageSize);
  const pages = pageNumbers(safePage, pageCount);

  return (
    <div className="pagination">
      <div className="pagination-meta">
        <span className="mono">{from}–{to}</span>
        <span className="pagination-sep">of</span>
        <span className="mono pagination-total">{total}</span>
        <span className="pagination-label">{label}</span>
      </div>
      <div className="pagination-controls">
        <div className="pagination-size">
          <Mono className="eyebrow">PER PAGE</Mono>
          <div className="pagination-select-wrap">
            <select className="pagination-select" value={pageSize} onChange={(e) => onPageSize(Number(e.target.value))}>
              {sizes.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            <Icon name="chevronDown" size={11} />
          </div>
        </div>
        <div className="pagination-nav" role="navigation" aria-label="Pagination">
          <button className="page-btn page-arrow" disabled={safePage <= 1}
                  onClick={() => onPage(safePage - 1)} aria-label="Previous page">
            <Icon name="chevronLeft" size={14} />
          </button>
          {pages.map((p, i) =>
            p === "…"
              ? <span key={"e" + i} className="page-ellipsis" aria-hidden="true">…</span>
              : <button key={p} aria-current={p === safePage ? "page" : undefined}
                       className={"page-btn page-num" + (p === safePage ? " on" : "")}
                       onClick={() => onPage(p)}>{p}</button>
          )}
          <button className="page-btn page-arrow" disabled={safePage >= pageCount}
                  onClick={() => onPage(safePage + 1)} aria-label="Next page">
            <Icon name="chevronRight" size={14} />
          </button>
        </div>
      </div>
    </div>
  );
};

Object.assign(window, { Icon, Mono, Button, StatusPill, Avatar, Modal, fmtMoney, fmtMoneyShort, fmtDate, fmtDateShort, daysUntil, STATUS_META, Pagination, LayoutSwitcher });

// ─── Layout switcher (cards / list / compact) ─────────────────────────
function LayoutSwitcher({ value, onChange, options }) {
  const opts = options || [
    { id: "cards", icon: "grid", label: "Cards" },
    { id: "list", icon: "list", label: "List" },
    { id: "compact", icon: "rows", label: "Compact" },
  ];
  return (
    <div className="layout-switcher" role="tablist" aria-label="Layout">
      {opts.map(o => (
        <button key={o.id} role="tab" aria-selected={value === o.id}
                className={"layout-btn" + (value === o.id ? " on" : "")}
                onClick={() => onChange(o.id)}
                title={o.label}>
          <Icon name={o.icon} size={14} />
          <span>{o.label}</span>
        </button>
      ))}
    </div>
  );
}
