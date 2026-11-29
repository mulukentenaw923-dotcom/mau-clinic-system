import { useEffect, useMemo, useState } from "react";
import Login from "./components/Login";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import AdminDashboard from "./components/dashboards/AdminDashboard";
import DirectorDashboard from "./components/dashboards/DirectorDashboard";
import ReceptionDashboard from "./components/dashboards/ReceptionDashboard";
import TriageDashboard from "./components/dashboards/TriageDashboard";
import DoctorDashboard from "./components/dashboards/DoctorDashboard";
import NursingDashboard from "./components/dashboards/NursingDashboard";
import LaboratoryDashboard from "./components/dashboards/LaboratoryDashboard";
import PharmacyDashboard from "./components/dashboards/PharmacyDashboard";
import EmergencyDashboard from "./components/dashboards/EmergencyDashboard";
import RecordsDashboard from "./components/dashboards/RecordsDashboard";
import PortalDashboard from "./components/dashboards/PortalDashboard";
import { createInitialClinicData, dashboardItems } from "./data/mockClinicData";
import { initializeDemoAccounts, listDemoAccounts, restoreDemoSession, signOutDemo } from "./services/mockClinicAuth";
import { safeStorage } from "./services/safeStorage";
import "./ClinicWorkspace.css";

const DATA_KEY = "mau_clinic_data_v1";
const STORAGE_WARNING = "Browser storage is restricted. Changes are kept in memory and will be lost when this page closes.";

const dashboardComponents = {
  admin: AdminDashboard,
  director: DirectorDashboard,
  reception: ReceptionDashboard,
  triage: TriageDashboard,
  doctor: DoctorDashboard,
  nursing: NursingDashboard,
  laboratory: LaboratoryDashboard,
  pharmacy: PharmacyDashboard,
  emergency: EmergencyDashboard,
  records: RecordsDashboard,
  portal: PortalDashboard,
};

function loadClinicData() {
  try {
    const saved = safeStorage.getItem(DATA_KEY);
    if (!saved) return { data: createInitialClinicData(), warning: "" };
    const data = JSON.parse(saved);
    if (!data || !Array.isArray(data.patients) || !Array.isArray(data.appointments) || !Array.isArray(data.visits)) {
      throw new Error("The saved demo records are missing required clinic data.");
    }
    return { data, warning: "" };
  } catch (error) {
    return {
      data: createInitialClinicData(),
      warning: error.message || "Saved demo records could not be loaded. Reset to sample data to continue.",
    };
  }
}

function HomePage({ onLogin, onWorkspace, signedIn, notify }) {
  const demoEmail = import.meta.env.VITE_DEMO_EMAIL || "mulu@gmail.com";
  const demoUsername = import.meta.env.VITE_DEMO_USERNAME || "mulu";
  const demoPassword = import.meta.env.VITE_DEMO_PASSWORD || "12345678";
  const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

  const copyCredentials = async () => {
    if (!demoPassword) {
      notify("No demo credentials are configured. Create a local account to continue.", "error");
      return;
    }
    try {
      await navigator.clipboard.writeText(`Email: ${demoEmail}\nUsername: ${demoUsername}\nPassword: ${demoPassword}`);
      notify("Demo credentials copied to clipboard.");
    } catch {
      notify("Clipboard access is unavailable. Use the configured demo email and password.", "error");
    }
  };

  return (
    <div className="public-home">
      <header className="home-topbar">
        <button type="button" className="home-brand" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
          <span className="brand-mark brand-mark-small">MAU</span>
          <span><strong>Mekdela Amba University Clinic</strong><small>Care, connected.</small></span>
        </button>
        <nav className="home-nav" aria-label="Main navigation">
          <button type="button" onClick={() => scrollTo("home")}>Home</button>
          <button type="button" onClick={() => scrollTo("about")}>About</button>
          <button type="button" onClick={() => scrollTo("services")}>Services</button>
          <button type="button" onClick={() => scrollTo("contact")}>Contact</button>
        </nav>
        <div className="home-actions">
          <span className="demo-pill"><span /> LOCAL DEMO</span>
          {signedIn
            ? <button type="button" className="primary-button home-login-button" onClick={onWorkspace}>Open workspace <span aria-hidden="true">→</span></button>
            : <button type="button" className="primary-button home-login-button" onClick={onLogin}>Sign in <span aria-hidden="true">→</span></button>}
        </div>
      </header>

      <main>
        <section className="home-hero" id="home">
          <div className="hero-ambient hero-ambient-a" /><div className="hero-ambient hero-ambient-b" />
          <div className="home-hero-copy">
            <p className="eyebrow"><span className="eyebrow-line" /> MEKDELA AMBA UNIVERSITY · STUDENT HEALTH SERVICES</p>
            <h1>Better care starts<br />with <span>being connected.</span></h1>
            <p className="home-hero-description">A unified clinic workspace for patient services, clinical teams, and campus health. Designed to keep every step of care moving together.</p>
            <div className="hero-actions">
              <button type="button" className="primary-button hero-primary" onClick={signedIn ? onWorkspace : onLogin}>{signedIn ? "Go to workspace" : "Access clinic workspace"} <span aria-hidden="true">→</span></button>
              <button type="button" className="hero-secondary" onClick={() => scrollTo("services")}><span className="play-symbol">⌄</span> Explore clinic services</button>
            </div>
            <div className="hero-trust"><span className="trust-dot" /><span>Connected teams</span><i /><span>Coordinated care</span><i /><span>Campus focused</span></div>
          </div>
          <div className="hero-visual" aria-hidden="true">
            <div className="hero-orbit orbit-outer" /><div className="hero-orbit orbit-inner" />
            <div className="hero-cross-card"><div className="hero-cross">✚</div><span>MAU CLINIC</span><strong>Care, connected.</strong><div className="hero-card-line" /><small>STUDENT & STAFF HEALTH</small></div>
            <div className="floating-stat floating-stat-one"><span className="floating-icon">♡</span><span><small>Connected services</small><strong>11 workspaces</strong></span></div>
            <div className="floating-stat floating-stat-two"><span className="floating-icon">✓</span><span><small>Clinic status</small><strong>Ready to serve</strong></span></div>
          </div>
          <div className="hero-bottom-note"><span>01</span><span>HEALTHCARE FOR THE MAU COMMUNITY</span><span className="hero-note-line" /></div>
        </section>

        <section className="home-metrics" aria-label="Clinic highlights">
          <div><strong>11</strong><span>Connected dashboards</span></div>
          <div><strong>01</strong><span>Unified clinic workspace</span></div>
          <div><strong>∞</strong><span>Care at every step</span></div>
          <div><strong>MAU</strong><span>Our campus community</span></div>
        </section>

        <section className="home-about home-section" id="about">
          <div className="section-intro"><p className="eyebrow">ABOUT THE CLINIC</p><h2>One campus.<br /><span>Connected care.</span></h2></div>
          <div className="about-copy"><p className="about-lead">The Mekdela Amba University Clinic supports the wellbeing of students, staff, and visitors with coordinated health services.</p><p>This demonstration brings clinic operations together in one place: from patient registration and triage to consultation, diagnostics, pharmacy, and health records. Each team can focus on the next step in care.</p><div className="about-note"><span>✦</span><p>This site runs as a local-only demo with synthetic records. It is not connected to a live clinic or patient database.</p></div></div>
        </section>

        <section className="home-services home-section" id="services">
          <div className="section-heading-row"><div><p className="eyebrow">CLINIC SERVICES</p><h2>Every service, in sync.</h2><p>Explore the teams and tools that make up the clinic workspace.</p></div><button type="button" className="text-arrow" onClick={signedIn ? onWorkspace : onLogin}>Explore all workspaces <span>→</span></button></div>
          <div className="service-showcase-grid">
            {[
              ["01", "Patient services", "Registration, reception, and appointment coordination.", "♙", "teal"],
              ["02", "Clinical care", "Triage, physician consultation, and nursing observation.", "✚", "blue"],
              ["03", "Diagnostics", "Laboratory workflows, results, and medical records.", "⌕", "amber"],
              ["04", "Medication", "Prescription review, dispensing, and stock visibility.", "▤", "purple"],
              ["05", "Urgent response", "Emergency arrival tracking and care coordination.", "!", "red"],
              ["06", "Campus portal", "Student and staff appointment self-service.", "◎", "teal"],
            ].map(([number, title, copy, icon, tone]) => <article className="service-showcase-card" key={number}><div className="service-card-top"><span className={`service-icon ${tone}`}>{icon}</span><span>{number}</span></div><h3>{title}</h3><p>{copy}</p><button type="button" aria-label={`Open ${title}`} onClick={signedIn ? onWorkspace : onLogin}>Open workspace <span>↗</span></button></article>)}
          </div>
        </section>

        <section className="home-demo-access" id="contact">
          <div className="demo-access-visual"><div className="demo-access-mark">MAU</div><div className="demo-access-orbit" /><span>LOCAL WORKSPACE</span></div>
          <div className="demo-access-copy"><p className="eyebrow">GET STARTED</p><h2>Explore the clinic workspace.</h2><p>Sign in with the local demo account or create an account to see every clinic dashboard and interaction.</p>
            {demoPassword && <div className="demo-credential-card"><div><span>DEMO EMAIL</span><strong>{demoEmail}</strong></div><div><span>DEMO USERNAME</span><strong>{demoUsername || "Use your email"}</strong></div><div><span>DEMO PASSWORD</span><strong>{demoPassword}</strong></div><button type="button" onClick={copyCredentials}>Copy credentials</button></div>}
            <div className="demo-warning"><span>i</span><p>Demo authentication is browser-only and is <strong>not secure for production.</strong> Never enter real patient information.</p></div>
            <button type="button" className="primary-button demo-access-button" onClick={signedIn ? onWorkspace : onLogin}>{signedIn ? "Open your workspace" : "Sign in or create account"} <span>→</span></button>
          </div>
        </section>
      </main>
      <footer className="home-footer"><div className="footer-brand"><span className="brand-mark brand-mark-small">MAU</span><span><strong>Mekdela Amba University Clinic</strong><small>Local demo workspace</small></span></div><span>© {new Date().getFullYear()} · Built for the MAU campus community</span><button type="button" onClick={onLogin}>Clinic workspace <span>→</span></button></footer>
    </div>
  );
}

function Toast({ toast, onDismiss }) {
  if (!toast) return null;
  return <div className={`toast-message toast-${toast.type || "success"}`} role="status"><span>{toast.type === "error" ? "!" : "✓"}</span><p>{toast.message}</p><button type="button" onClick={onDismiss} aria-label="Dismiss notification">×</button></div>;
}

function StartupError({ message, onReset }) {
  return <main className="startup-screen"><div className="startup-card"><span className="brand-mark">MAU</span><p className="eyebrow">LOCAL DEMO STORAGE</p><h1>Unable to load clinic workspace</h1><p>{message}</p><button type="button" className="primary-button" onClick={onReset}>Clear local demo data and reload</button><small>This removes local demo accounts, session, and sample records from this browser.</small></div></main>;
}

export default function App() {
  const [authReady, setAuthReady] = useState(false);
  const [startupError, setStartupError] = useState("");
  const [session, setSession] = useState(null);
  const [accounts, setAccounts] = useState([]);
  const [page, setPage] = useState("home");
  const [activeDashboard, setActiveDashboard] = useState("director");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [clinicData, setClinicData] = useState(() => loadClinicData().data);
  const [dataWarning, setDataWarning] = useState(() => loadClinicData().warning);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    let active = true;
    async function initialize() {
      try {
        const users = await initializeDemoAccounts();
        const savedSession = restoreDemoSession();
        if (active) {
          setAccounts(users);
          setSession(savedSession);
          if (savedSession) setPage("workspace");
        }
      } catch (error) {
        if (active) setStartupError(error.message || "Could not read the local demo account or session.");
      } finally {
        if (active) setAuthReady(true);
      }
    }
    initialize();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (dataWarning && dataWarning !== STORAGE_WARNING) return;

    const persisted = safeStorage.setItem(DATA_KEY, JSON.stringify(clinicData));
    if (!persisted) {
      setDataWarning(STORAGE_WARNING);
    } else if (dataWarning === STORAGE_WARNING) {
      setDataWarning("");
    }
  }, [clinicData, dataWarning]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(null), 4200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const notify = (message, type = "success") => setToast({ id: Date.now(), message, type });
  const onDataUpdate = (update, action = "Updated clinic data") => {
    const timestamp = new Date();
    const auditEntry = {
      id: `AU-${timestamp.getTime()}`,
      time: timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      actor: session?.user?.name || "Clinic demo user",
      action,
      target: "Clinic workspace",
    };
    setClinicData((current) => {
      const next = update(current);
      return { ...next, auditLogs: [auditEntry, ...(next.auditLogs || current.auditLogs || [])].slice(0, 120) };
    });
  };

  const notifications = useMemo(() => [
    ...clinicData.notices.map((notice) => ({ title: notice.title, detail: notice.detail, tone: notice.tone })),
    ...clinicData.emergencyCases.filter((item) => item.disposition === "Awaiting decision").map((item) => ({ title: `${item.severity} arrival · ${item.patientName}`, detail: item.complaint, tone: "red" })),
    ...clinicData.inventory.filter((item) => item.stock <= item.lowStock).map((item) => ({ title: `Low stock · ${item.name}`, detail: `${item.stock} ${item.unit} available`, tone: "amber" })),
  ], [clinicData]);

  const sidebarCounts = {
    reception: clinicData.patients.filter((patient) => patient.checkedIn).length,
    triage: clinicData.appointments.filter((item) => item.status === "Waiting").length,
    laboratory: clinicData.labOrders.filter((item) => item.status !== "Completed").length,
    pharmacy: clinicData.prescriptions.filter((item) => item.status === "Pending").length,
    emergency: clinicData.emergencyCases.filter((item) => item.disposition === "Awaiting decision").length,
  };

  const activeDashboardName = dashboardItems.find((item) => item.id === activeDashboard)?.label || "Clinic dashboard";
  const Dashboard = dashboardComponents[activeDashboard];

  const clearDemoStorage = () => {
    ["mau_clinic_accounts_v1", "mau_clinic_session_v1", "mau_clinic_remembered_id", "mau_clinic_data_v1", "token", "user"].forEach((key) => safeStorage.removeItem(key));
    window.location.reload();
  };

  const resetClinicData = () => {
    setClinicData(createInitialClinicData());
    setDataWarning("");
    notify("Sample clinic data restored.");
  };

  const onLoginSuccess = (nextSession, message) => {
    setSession(nextSession);
    setPage("workspace");
    setActiveDashboard("director");
    setAccounts(listDemoAccounts());
    if (message) notify(message);
    else notify(`Welcome, ${nextSession.user.name}.`);
  };

  const onSignOut = () => {
    signOutDemo();
    setSession(null);
    setPage("home");
    setMobileMenuOpen(false);
    notify("You have signed out of the local demo.");
  };

  if (startupError) return <StartupError message={startupError} onReset={clearDemoStorage} />;
  if (!authReady) return <div className="startup-screen"><div className="startup-loading"><span className="brand-mark">MAU</span><span className="button-spinner" /><p>Preparing your local clinic workspace…</p></div></div>;

  if (!session && page === "login") {
    return <><Login onSuccess={onLoginSuccess} onBackHome={() => setPage("home")} /><Toast toast={toast} onDismiss={() => setToast(null)} /></>;
  }

  if (!session || page === "home") {
    return <><HomePage onLogin={() => setPage("login")} onWorkspace={() => setPage("workspace")} signedIn={Boolean(session)} notify={notify} /><Toast toast={toast} onDismiss={() => setToast(null)} /></>;
  }

  return (
    <div className="clinic-app-shell">
      <Navbar
        user={session.user}
        activeDashboard={activeDashboard}
        onDashboardChange={setActiveDashboard}
        onSignOut={onSignOut}
        onHome={() => setPage("home")}
        notifications={notifications}
        onMenuClick={() => setMobileMenuOpen((open) => !open)}
      />
      <div className="workspace-body">
        <Sidebar
          activeDashboard={activeDashboard}
          onDashboardChange={setActiveDashboard}
          isOpen={mobileMenuOpen}
          onClose={() => setMobileMenuOpen(false)}
          counts={sidebarCounts}
        />
        <main className="workspace-main">
          <div className="workspace-crumb"><span>Workspace</span><b>/</b><strong>{activeDashboardName}</strong><span className="crumb-demo">LOCAL DEMO</span></div>
          {dataWarning && <div className="data-warning-banner" role="alert"><span>!</span><p>{dataWarning}</p><button type="button" onClick={resetClinicData}>Restore sample data</button></div>}
          <Dashboard
            data={clinicData}
            onUpdate={onDataUpdate}
            accounts={accounts}
            onAccountsChange={setAccounts}
            user={session.user}
            notify={notify}
          />
          <footer className="workspace-footer"><span>MAU Clinic Management System</span><span>LOCAL DEMO · Synthetic data only · Not for clinical use</span></footer>
        </main>
      </div>
      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
