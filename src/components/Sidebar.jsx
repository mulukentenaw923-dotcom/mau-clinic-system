import { dashboardItems } from "../data/mockClinicData";

export default function Sidebar({ activeDashboard, onDashboardChange, isOpen, onClose, counts }) {
  return (
    <>
      {isOpen && <button type="button" className="sidebar-backdrop" onClick={onClose} aria-label="Close dashboard menu" />}
      <aside className={`sidebar${isOpen ? " sidebar-open" : ""}`}>
        <div className="sidebar-section-label">CLINIC WORKSPACE</div>
        <nav className="sidebar-nav" aria-label="Clinic dashboards">
          {dashboardItems.map((item, index) => (
            <button
              type="button"
              key={item.id}
              className={`sidebar-link${activeDashboard === item.id ? " active" : ""}`}
              onClick={() => {
                onDashboardChange(item.id);
                onClose();
              }}
            >
              <span className="sidebar-icon" aria-hidden="true">{item.icon}</span>
              <span className="sidebar-link-label">{item.label}</span>
              {counts?.[item.id] > 0 && <span className="sidebar-count">{counts[item.id]}</span>}
              {index === 0 && <span className="sidebar-active-mark" />}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-support-icon">?</div>
          <div><strong>Need assistance?</strong><span>Contact the clinic admin</span></div>
        </div>
        <div className="sidebar-version">LOCAL DEMO · v1.0</div>
      </aside>
    </>
  );
}
