import { useMemo, useState } from "react";
import { Button, Card, DataTable, Field, Modal, PageHeader, SearchInput, StatGrid, Status } from "./DashboardPrimitives";

const blankVitals = { bp: "", temp: "", pulse: "", spo2: "", weight: "" };

export default function TriageDashboard({ data, onUpdate, notify }) {
  const [query, setQuery] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("All priorities");
  const [selected, setSelected] = useState(null);
  const [triageForm, setTriageForm] = useState(null);
  const [showAppointmentForm, setShowAppointmentForm] = useState(false);
  const [appointmentForm, setAppointmentForm] = useState({ patientId: "", type: "Scheduled", time: "10:30", chiefComplaint: "" });

  const activeQueue = useMemo(() => data.appointments.filter((appointment) => {
    if (appointment.status === "Completed" || appointment.status === "Cancelled") return false;
    const textMatch = `${appointment.patientName} ${appointment.id} ${appointment.chiefComplaint}`.toLowerCase().includes(query.toLowerCase());
    const priorityMatch = priorityFilter === "All priorities" || appointment.priority === priorityFilter;
    return textMatch && priorityMatch;
  }), [data.appointments, query, priorityFilter]);

  const openTriage = (appointment) => {
    setSelected(appointment);
    setTriageForm({ priority: appointment.priority, status: appointment.status, doctor: appointment.doctor, room: appointment.room, ...appointment.vitals });
  };

  const saveTriage = (event) => {
    event.preventDefault();
    onUpdate((current) => ({
      ...current,
      appointments: current.appointments.map((appointment) => appointment.id === selected.id
        ? { ...appointment, priority: triageForm.priority, status: triageForm.status, doctor: triageForm.doctor, room: triageForm.room, vitals: { bp: triageForm.bp, temp: triageForm.temp, pulse: triageForm.pulse, spo2: triageForm.spo2, weight: triageForm.weight } }
        : appointment),
    }), `Updated triage for ${selected.patientName} · ${triageForm.priority}`);
    notify(`Triage details updated for ${selected.patientName}.`);
    setSelected(null);
  };

  const addAppointment = (event) => {
    event.preventDefault();
    const patient = data.patients.find((item) => item.id === appointmentForm.patientId);
    if (!patient) return;
    const occupiedQueueNumbers = new Set([
      ...data.patients.map((item) => item.queueNumber),
      ...data.appointments.map((item) => item.queueNumber),
    ]);
    let queueNumber = "—";
    if (appointmentForm.type === "Walk-in") {
      let sequence = 1;
      do {
        queueNumber = `Q-${String(sequence).padStart(3, "0")}`;
        sequence += 1;
      } while (occupiedQueueNumbers.has(queueNumber));
    }
    const appointment = {
      id: `AP-${Date.now().toString().slice(-5)}`,
      patientId: patient.id,
      patientName: patient.name,
      type: appointmentForm.type,
      time: appointmentForm.time,
      queueNumber,
      priority: "Routine",
      status: "Waiting",
      doctor: "Unassigned",
      room: "Triage",
      waitMinutes: 0,
      chiefComplaint: appointmentForm.chiefComplaint,
      vitals: { ...blankVitals },
    };
    onUpdate((current) => ({
      ...current,
      appointments: [appointment, ...current.appointments],
      patients: appointmentForm.type === "Walk-in"
        ? current.patients.map((item) => item.id === patient.id ? { ...item, checkedIn: true, queueNumber } : item)
        : current.patients,
    }), `Created appointment for ${patient.name}`);
    setShowAppointmentForm(false);
    setAppointmentForm({ patientId: "", type: "Scheduled", time: "10:30", chiefComplaint: "" });
    notify("Appointment added to the triage queue.");
  };

  const queueColumns = [
    { key: "patient", label: "Patient", render: (row) => <div className="person-cell"><span className="avatar">{row.patientName.slice(0, 1)}</span><div><strong>{row.patientName}</strong><small>{row.id} · {row.type}</small></div></div> },
    { key: "time", label: "Arrival" },
    { key: "chiefComplaint", label: "Chief complaint" },
    { key: "priority", label: "Priority", render: (row) => <Status>{row.priority}</Status> },
    { key: "status", label: "Queue status", render: (row) => <Status>{row.status}</Status> },
    { key: "doctor", label: "Assigned clinician" },
    { key: "actions", label: "", render: (row) => <Button variant="secondary" className="table-button" onClick={() => openTriage(row)}>Triage</Button> },
  ];

  return (
    <div className="dashboard-page">
      <PageHeader eyebrow="FRONTLINE CARE" title="Appointments & triage" description="Prioritize arrivals, capture observations, and route patients to the right care team." action={<Button onClick={() => setShowAppointmentForm(true)}>＋ Add appointment</Button>} />
      <StatGrid stats={[
        { label: "In queue", value: data.appointments.filter((item) => item.status === "Waiting").length, icon: "◷", tone: "amber", detail: "Awaiting clinical review" },
        { label: "Emergency priority", value: data.appointments.filter((item) => item.priority === "Emergency").length, icon: "!", tone: "red", detail: "Immediate assessment" },
        { label: "Urgent priority", value: data.appointments.filter((item) => item.priority === "Urgent").length, icon: "↗", tone: "amber", detail: "Expedited assessment" },
        { label: "In consultation", value: data.appointments.filter((item) => item.status === "In consultation").length, icon: "✚", tone: "blue", detail: "With a clinician" },
      ]} />
      <Card title="Live appointment queue" subtitle="Select an arrival to update priority, vitals, clinician, and room." action={<div className="table-toolbar"><SearchInput value={query} onChange={setQuery} placeholder="Search patient or complaint" /><select className="select-control" value={priorityFilter} onChange={(event) => setPriorityFilter(event.target.value)}><option>All priorities</option><option>Routine</option><option>Urgent</option><option>Emergency</option></select></div>}>
        <DataTable columns={queueColumns} rows={activeQueue} />
      </Card>
      <div className="content-grid two-column">
        <Card title="Priority guide" subtitle="Use clinical judgment and local protocols.">
          <div className="priority-guide"><div><Status>Emergency</Status><p>Immediate assessment and escalation.</p></div><div><Status>Urgent</Status><p>Prompt assessment ahead of routine cases.</p></div><div><Status>Routine</Status><p>Standard queue and scheduled care.</p></div></div>
        </Card>
        <Card title="Triage workflow" subtitle="Keep handoffs clear and observations current.">
          <div className="workflow-steps"><div className="workflow-step done"><span>1</span><strong>Arrive</strong></div><div className="workflow-step active"><span>2</span><strong>Assess</strong></div><div className="workflow-step"><span>3</span><strong>Assign</strong></div><div className="workflow-step"><span>4</span><strong>Consult</strong></div></div>
          <p className="workflow-note">Document available vitals and route patients to an appropriate clinician and room.</p>
        </Card>
      </div>
      {selected && triageForm && <Modal title={`Triage · ${selected.patientName}`} description={`${selected.id} · ${selected.chiefComplaint}`} onClose={() => setSelected(null)} size="modal-wide"><form className="modal-form" onSubmit={saveTriage}>
        <div className="form-grid-two"><Field label="Priority" value={triageForm.priority} options={["Routine", "Urgent", "Emergency"]} onChange={(value) => setTriageForm({ ...triageForm, priority: value })} /><Field label="Queue status" value={triageForm.status} options={["Waiting", "In consultation", "Completed"]} onChange={(value) => setTriageForm({ ...triageForm, status: value })} /></div>
        <div className="vitals-form-grid">{[["bp", "Blood pressure"], ["temp", "Temperature °C"], ["pulse", "Pulse bpm"], ["spo2", "SpO₂ %"], ["weight", "Weight kg"]].map(([key, label]) => <Field key={key} label={label} value={triageForm[key]} onChange={(value) => setTriageForm({ ...triageForm, [key]: value })} placeholder="—" />)}</div>
        <div className="form-grid-two"><Field label="Assign clinician" value={triageForm.doctor} options={["Unassigned", "Dr. Meron", "Dr. Dawit", "Nurse on duty"]} onChange={(value) => setTriageForm({ ...triageForm, doctor: value })} /><Field label="Room / care area" value={triageForm.room} options={["Triage", "Room 01", "Room 02", "Emergency bay", "Observation bay"]} onChange={(value) => setTriageForm({ ...triageForm, room: value })} /></div>
        <div className="form-actions"><Button type="button" variant="secondary" onClick={() => setSelected(null)}>Cancel</Button><Button type="submit">Save triage</Button></div>
      </form></Modal>}
      {showAppointmentForm && <Modal title="Add appointment" description="Create a scheduled or walk-in item in the live demo queue." onClose={() => setShowAppointmentForm(false)}><form className="modal-form" onSubmit={addAppointment}>
        <Field label="Patient" value={appointmentForm.patientId} options={[{ value: "", label: "Select a patient..." }, ...data.patients.map((patient) => ({ value: patient.id, label: `${patient.name} · ${patient.id}` }))]} onChange={(value) => setAppointmentForm({ ...appointmentForm, patientId: value })} required />
        <div className="form-grid-two"><Field label="Appointment type" value={appointmentForm.type} options={["Scheduled", "Walk-in"]} onChange={(value) => setAppointmentForm({ ...appointmentForm, type: value })} /><Field label="Time" type="time" value={appointmentForm.time} onChange={(value) => setAppointmentForm({ ...appointmentForm, time: value })} required /></div>
        <Field label="Chief complaint" value={appointmentForm.chiefComplaint} onChange={(value) => setAppointmentForm({ ...appointmentForm, chiefComplaint: value })} required placeholder="Reason for visit" />
        <div className="form-actions"><Button type="button" variant="secondary" onClick={() => setShowAppointmentForm(false)}>Cancel</Button><Button type="submit">Add to queue</Button></div>
      </form></Modal>}
    </div>
  );
}
