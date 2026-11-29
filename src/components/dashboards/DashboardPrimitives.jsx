export function PageHeader({ eyebrow, title, description, action }) {
  return (
    <div className="page-header">
      <div>
        <p className="eyebrow">{eyebrow || "CLINIC OVERVIEW"}</p>
        <h1>{title}</h1>
        {description && <p className="page-description">{description}</p>}
      </div>
      {action && <div className="page-header-action">{action}</div>}
    </div>
  );
}

export function Button({ children, variant = "primary", className = "", ...props }) {
  return <button className={`button button-${variant} ${className}`.trim()} {...props}>{children}</button>;
}

export function Card({ title, subtitle, action, children, className = "" }) {
  return (
    <section className={`surface-card ${className}`.trim()}>
      {(title || action) && (
        <div className="card-heading">
          <div>
            {title && <h2>{title}</h2>}
            {subtitle && <p>{subtitle}</p>}
          </div>
          {action && <div className="card-heading-action">{action}</div>}
        </div>
      )}
      {children}
    </section>
  );
}

export function StatGrid({ stats }) {
  return (
    <div className="stat-grid">
      {stats.map((stat) => (
        <div className="stat-card" key={stat.label}>
          <div className="stat-card-top">
            <span className={`stat-icon ${stat.tone || "teal"}`} aria-hidden="true">{stat.icon || "•"}</span>
            {stat.trend && <span className="stat-trend">{stat.trend}</span>}
          </div>
          <p className="stat-label">{stat.label}</p>
          <div className="stat-value">{stat.value}</div>
          {stat.detail && <p className="stat-detail">{stat.detail}</p>}
        </div>
      ))}
    </div>
  );
}

export function Status({ children, tone }) {
  const value = String(children || "");
  const normalized = value.toLowerCase();
  const chosenTone = tone || (
    normalized.includes("emergency") || normalized.includes("urgent") || normalized.includes("low") || normalized.includes("cancel")
      ? "red"
      : normalized.includes("complete") || normalized.includes("available") || normalized.includes("active") || normalized.includes("dispensed")
        ? "green"
        : normalized.includes("process") || normalized.includes("occupied") || normalized.includes("consult") || normalized.includes("collected")
          ? "blue"
          : normalized.includes("pending") || normalized.includes("waiting") || normalized.includes("routine") || normalized.includes("await")
            ? "amber"
            : "neutral"
  );
  return <span className={`status-badge status-${chosenTone}`}><span />{value}</span>;
}

export function DataTable({ columns, rows, emptyMessage = "No records to display." }) {
  return (
    <div className="table-scroll">
      <table className="data-table">
        <thead>
          <tr>{columns.map((column) => <th key={column.key}>{column.label}</th>)}</tr>
        </thead>
        <tbody>
          {rows.length ? rows.map((row, rowIndex) => (
            <tr key={row.id || row.key || rowIndex}>
              {columns.map((column) => (
                <td key={column.key}>
                  {column.render ? column.render(row) : row[column.key] ?? "—"}
                </td>
              ))}
            </tr>
          )) : (
            <tr><td className="table-empty" colSpan={columns.length}>{emptyMessage}</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export function SearchInput({ value, onChange, placeholder = "Search..." }) {
  return (
    <label className="search-input">
      <span aria-hidden="true">⌕</span>
      <input value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} />
      {value && <button type="button" onClick={() => onChange("")} aria-label="Clear search">×</button>}
    </label>
  );
}

export function Field({
  label,
  value,
  onChange,
  options,
  placeholder,
  type = "text",
  required = false,
  disabled = false,
  min,
  max,
  step,
  as,
}) {
  const commonProps = {
    value,
    required,
    disabled,
    placeholder,
    onChange: (event) => onChange(event.target.value),
    min,
    max,
    step,
  };
  return (
    <label className="form-field">
      <span>{label}</span>
      {options ? (
        <select {...commonProps}>
          {options.map((option) => (
            <option key={typeof option === "string" ? option : option.value} value={typeof option === "string" ? option : option.value}>
              {typeof option === "string" ? option : option.label}
            </option>
          ))}
        </select>
      ) : as === "textarea" ? (
        <textarea {...commonProps} rows="3" />
      ) : (
        <input type={type} {...commonProps} />
      )}
    </label>
  );
}

export function Modal({ title, description, onClose, children, size = "" }) {
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <section className={`modal-card ${size}`.trim()} role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div className="modal-heading">
          <div><p className="eyebrow">CLINIC WORKSPACE</p><h2 id="modal-title">{title}</h2>{description && <p>{description}</p>}</div>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Close dialog">×</button>
        </div>
        {children}
      </section>
    </div>
  );
}

export function EmptyState({ title, detail }) {
  return <div className="empty-state"><span className="empty-state-mark">⌕</span><strong>{title}</strong><p>{detail}</p></div>;
}

export function Progress({ label, value, max, tone = "teal" }) {
  const percent = max ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div className="progress-row">
      <div className="progress-meta"><span>{label}</span><strong>{value}{max ? ` / ${max}` : ""}</strong></div>
      <div className="progress-track"><span className={`progress-fill ${tone}`} style={{ width: `${percent}%` }} /></div>
    </div>
  );
}

export function IconLabel({ icon, children }) {
  return <span className="icon-label"><span aria-hidden="true">{icon}</span>{children}</span>;
}
