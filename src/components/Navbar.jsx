import { useState } from "react";
import { dashboardItems } from "../data/mockClinicData";

export default function Navbar({
  user,
  activeDashboard,
  onDashboardChange,
  onSignOut,
  onHome,
  notifications = [],
  onMenuClick,
}) {
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const active = dashboardItems.find((item) => item.id === activeDashboard);

  return (
    <header className="topbar">
      <div className="topbar-brand">
        <button type="button" className="mobile-menu-button" onClick={onMenuClick} aria-label="Open dashboard menu">
          <span />
          <span />
          <span />
        </button>
        <div className="brand-mark brand-mark-small">MAU</div>
        <div className="brand-copy">
          <strong>Mekdela Amba University Clinic</strong>
          <span>Care, connected.</span>
        </div>
      </div>

      <nav className="topbar-links" aria-label="Quick navigation">
        <button type="button" className="topbar-link" onClick={onHome}>Home</button>
        <span className="topbar-divider" />
        <label className="dashboard-switcher">
          <span className="switcher-label">Workspace</span>
          <select
            value={activeDashboard}
            onChange={(event) => onDashboardChange(event.target.value)}
            aria-label="Switch dashboard"
          >
            {dashboardItems.map((item) => (
              <option key={item.id} value={item.id}>{item.label}</option>
            ))}
          </select>
          <span className="switcher-chevron" aria-hidden="true">⌄</span>
        </label>
      </nav>

      <div className="topbar-actions">
        <span className="demo-pill"><span /> DEMO</span>
        <div className="topbar-popover-anchor">
          <button
            type="button"
            className={`icon-button notification-button${notificationsOpen ? " selected" : ""}`}
            onClick={() => {
              setNotificationsOpen((open) => !open);
              setUserMenuOpen(false);
            }}
            aria-label={`Notifications${notifications.length ? `, ${notifications.length} updates` : ""}`}
            aria-expanded={notificationsOpen}
          >
            <span aria-hidden="true">♧</span>
            {notifications.length > 0 && <span className="notification-count">{notifications.length}</span>}
          </button>
          {notificationsOpen && (
            <div className="popover notification-popover">
              <div className="popover-heading">
                <strong>Clinic updates</strong>
                <span>{notifications.length} new</span>
              </div>
              {notifications.length ? notifications.slice(0, 5).map((notification, index) => (
                <div className="notification-item" key={`${notification.title}-${index}`}>
                  <span className={`notification-bullet ${notification.tone || "teal"}`} />
                  <div><strong>{notification.title}</strong><p>{notification.detail}</p></div>
                </div>
              )) : <p className="popover-empty">You're all caught up.</p>}
            </div>
          )}
        </div>
        <div className="topbar-popover-anchor">
          <button
            type="button"
            className="user-control"
            onClick={() => {
              setUserMenuOpen((open) => !open);
              setNotificationsOpen(false);
            }}
            aria-expanded={userMenuOpen}
          >
            <span className="avatar">{(user?.name || "U").slice(0, 1).toUpperCase()}</span>
            <span className="user-copy"><strong>{user?.name || "Clinic User"}</strong><small>{user?.role || "Clinic User"}</small></span>
            <span className="user-chevron" aria-hidden="true">⌄</span>
          </button>
          {userMenuOpen && (
            <div className="popover user-popover">
              <div className="user-popover-summary">
                <strong>{user?.name}</strong>
                <span>{user?.email}</span>
              </div>
              <button type="button" className="popover-action" onClick={() => { setUserMenuOpen(false); onHome(); }}>Back to home</button>
              <button type="button" className="popover-action signout-action" onClick={onSignOut}>Sign out</button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
