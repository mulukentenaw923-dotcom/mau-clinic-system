import { useMemo, useState } from "react";
import { Button, Card, DataTable, Field, Modal, PageHeader, StatGrid, Status } from "./DashboardPrimitives";

export default function PortalDashboard({ data, onUpdate, user, notify }) {
  const [showBooking, setShowBooking] = useState(false);
  const [booking, setBooking] = useState({ date: "", time: "09:00", department: "General Medicine" });
  const appointments = useMemo(() => data.portalAppointments.filter((item) => item.patientName === user.name || item.patientName === "Abebe Bekele"), [data.portalAppointments, user.name]);
  const upcoming = appointments.filter((item) => item.status === "Upcoming");
  const past = appointments.filter((item) => item.status !== "Upcoming");
  const labSummary = data.labOrders.slice(0, 3);
  const prescriptions = data.prescriptions.slice(0, 3);

  const bookAppointment = (event) => {
    event.preventDefault();
    const newAppointment = { id: `PA-${Date.now().toString().slice(-5)}`, patientName: user.name, date: booking.date, time: booking.time, department: booking.department, status: "Upcoming" };
    onUpdate((current) => ({ ...current, portalAppointments: [newAppointment, ...current.portalAppointments] }), `Booked patient portal appointment for ${user.name}`);
    setBooking({ date: "", time: "09:00", department: "General Medicine" });
    setShowBooking(false);
    notify("Appointment booked successfully.");
  };

  const cancelAppointment = (appointment) => {
    onUpdate((current) => ({ ...current, portalAppointments: current.portalAppointments.map((item) => item.id === appointment.id ? { ...item, status: "Cancelled" } : item) }), `Cancelled patient appointment ${appointment.id}`);
    notify("Appointment cancelled.");
  };

  return (
    <div className="dashboard-page">
      <PageHeader eyebrow="PATIENT SELF-SERVICE" title="Student & staff portal" description="View appointments, clinic summaries, and helpful campus health information." action={<Button onClick={() => setShowBooking(true)}>＋ Book appointment</Button>} />
      <section className="portal-profile-card"><div className="portal-profile-avatar">{(user.name || "U").slice(0, 1).toUpperCase()}</div><div className="portal-profile-copy"><p className="eyebrow">WELCOME TO YOUR CLINIC PORTAL</p><h2>{user.name}</h2><p>{user.email} · {user.role}</p></div><div className="portal-profile-meta"><span>DEMO PROFILE</span><strong>Local account</strong><small>This is not connected to a medical record.</small></div></section>
      <StatGrid stats={[
        { label: "Upcoming appointments", value: upcoming.length, icon: "◷", tone: "blue", detail: "Scheduled clinic visits" },
        { label: "Past appointments", value: past.length, icon: "✓", tone: "green", detail: "Previous appointments" },
        { label: "Lab summaries", value: labSummary.length, icon: "⌕", detail: "Synthetic order summaries" },
        { label: "Prescription summaries", value: prescriptions.length, icon: "▤", tone: "amber", detail: "Synthetic prescription list" },
      ]} />
      <div className="content-grid two-column">
        <Card title="Upcoming appointments" subtitle="Manage your scheduled appointments.">
          {upcoming.length ? <div className="portal-appointment-list">{upcoming.map((item) => <div className="portal-appointment" key={item.id}><div className="appointment-date-block"><strong>{new Date(`${item.date}T00:00:00`).toLocaleDateString(undefined, { day: "2-digit" })}</strong><span>{new Date(`${item.date}T00:00:00`).toLocaleDateString(undefined, { month: "short" })}</span></div><div className="portal-appointment-copy"><strong>{item.department}</strong><span>{item.date} · {item.time}</span></div><Status>{item.status}</Status><button type="button" className="link-button cancel-link" onClick={() => cancelAppointment(item)}>Cancel</button></div>)}</div> : <div className="inline-empty">No upcoming appointments. Book a visit when you need care.</div>}
        </Card>
        <Card title="Clinic guidelines" subtitle="Helpful information for your visit.">
          <div className="guideline-list">{[
            ["Before your visit", "Bring your university ID and arrive a few minutes before your appointment."],
            ["At the clinic", "Check in at reception so your arrival is added to the care queue."],
            ["Need urgent care?", "Go directly to the clinic reception or contact local emergency services."],
            ["Privacy reminder", "This demo portal uses synthetic records only. Do not submit real health information."],
          ].map(([title, detail], index) => <div className="guideline-item" key={title}><span className={`guideline-number guideline-${index + 1}`}>0{index + 1}</span><div><strong>{title}</strong><p>{detail}</p></div></div>)}</div>
        </Card>
      </div>
      <div className="content-grid two-column">
        <Card title="Past appointments" subtitle="Visit history in the patient portal."><DataTable columns={[{ key: "date", label: "Date" }, { key: "time", label: "Time" }, { key: "department", label: "Department" }, { key: "status", label: "Status", render: (item) => <Status>{item.status}</Status> }]} rows={past} emptyMessage="No past visits are available." /></Card>
        <Card title="Health summaries" subtitle="Latest synthetic lab and prescription summaries."><div className="portal-summary-groups"><div><h3>Lab results</h3>{labSummary.map((item) => <div className="compact-record" key={item.id}><div><strong>{item.test}</strong><span>{item.patientName}</span></div><Status>{item.status}</Status></div>)}</div><div><h3>Prescriptions</h3>{prescriptions.map((item) => <div className="compact-record" key={item.id}><div><strong>{item.medication}</strong><span>{item.instructions}</span></div><Status>{item.status}</Status></div>)}</div></div></Card>
      </div>
      {showBooking && <Modal title="Book a clinic appointment" description="Choose an available date and clinic unit." onClose={() => setShowBooking(false)}><form className="modal-form" onSubmit={bookAppointment}>
        <Field label="Clinic unit" value={booking.department} options={data.units.filter((unit) => unit !== "Administration")} onChange={(value) => setBooking({ ...booking, department: value })} />
        <div className="form-grid-two"><Field label="Appointment date" type="date" value={booking.date} min={new Date().toISOString().slice(0, 10)} onChange={(value) => setBooking({ ...booking, date: value })} required /><Field label="Preferred time" type="time" value={booking.time} onChange={(value) => setBooking({ ...booking, time: value })} required /></div>
        <p className="form-note">Booking a demo appointment updates the local portal list only and does not reserve a real clinic slot.</p>
        <div className="form-actions"><Button type="button" variant="secondary" onClick={() => setShowBooking(false)}>Cancel</Button><Button type="submit">Confirm appointment</Button></div>
      </form></Modal>}
    </div>
  );
}
