import { useMemo, useState } from "react";
import { Button, Card, DataTable, Field, Modal, PageHeader, SearchInput, StatGrid, Status } from "./DashboardPrimitives";

const blankPatient = { name: "", category: "Student", mauId: "", department: "Computer Science", phone: "", emergencyContact: "" };

export default function ReceptionDashboard({ data, onUpdate, notify }) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All patients");
  const [showForm, setShowForm] = useState(false);
  const [patientForm, setPatientForm] = useState(blankPatient);
  const [visitPatientId, setVisitPatientId] = useState("");

  const filteredPatients = useMemo(() => data.patients.filter((patient) => {
    const matchesText = `${patient.name} ${patient.mauId} ${patient.phone} ${patient.department}`.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = filter === "All patients" || (filter === "Checked in" ? patient.checkedIn : !patient.checkedIn);
    return matchesText && matchesStatus;
  }), [data.patients, search, filter]);

  const registerPatient = (event) => {
    event.preventDefault();
    const patientId = `PT-${Date.now().toString().slice(-6)}`;
    const patient = { ...patientForm, id: patientId, checkedIn: false, queueNumber: "—", createdAt: new Date().toISOString().slice(0, 10) };
    onUpdate((current) => ({ ...current, patients: [patient, ...current.patients] }), `Registered patient ${patient.name}`);
    setPatientForm(blankPatient);
    setShowForm(false);
    notify("Patient registered successfully.");
  };

  const checkIn = (patient) => {
    if (patient.checkedIn) {
      onUpdate((current) => ({
        ...current,
        patients: current.patients.map((item) => item.id === patient.id ? { ...item, checkedIn: false, queueNumber: "—" } : item),
        appointments: current.appointments.map((item) => item.patientId === patient.id && item.status === "Waiting" ? { ...item, status: "Cancelled" } : item),
      }), `Checked out ${patient.name}`);
      notify(`${patient.name} checked out.`);
      return;
    }
    const waitingCount = data.appointments.filter((item) => item.status === "Waiting").length;
    const queueNumber = `Q-${String(waitingCount + 16).padStart(3, "0")}`;
    const appointment = {
      id: `AP-${Date.now().toString().slice(-5)}`,
      patientId: patient.id,
      patientName: patient.name,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false }),
      type: "Walk-in",
      priority: "Routine",
      status: "Waiting",
      doctor: "Unassigned",
      room: "Triage",
      waitMinutes: 0,
      chiefComplaint: "Walk-in visit",
      vitals: { bp: "—", temp: "—", pulse: "—", spo2: "—", weight: "—" },
    };
    onUpdate((current) => ({
      ...current,
      patients: current.patients.map((item) => item.id === patient.id ? { ...item, checkedIn: true, queueNumber } : item),
      appointments: [appointment, ...current.appointments],
    }), `Checked in ${patient.name} · ${queueNumber}`);
    notify(`${patient.name} checked in and received queue number ${queueNumber}.`);
  };

  const issueQueueNumber = () => {
    const patient = data.patients.find((item) => item.id === visitPatientId);
    if (!patient) {
      notify("Select a patient before issuing a queue number.", "error");
      return;
    }
    checkIn(patient);
    setVisitPatientId("");
  };

  const columns = [
    { key: "patient", label: "Patient", render: (patient) => <div className="person-cell"><span className="avatar">{patient.name.slice(0, 1)}</span><div><strong>{patient.name}</strong><small>{patient.id} · {patient.category}</small></div></div> },
    { key: "mauId", label: "MAU / Visitor ID" },
    { key: "department", label: "Department" },
    { key: "phone", label: "Phone" },
    { key: "queueNumber", label: "Queue no." },
    { key: "checkin", label: "Visit status", render: (patient) => <Status>{patient.checkedIn ? "Checked in" : "Not checked in"}</Status> },
    { key: "actions", label: "Action", render: (patient) => <button type="button" className="link-button" onClick={() => checkIn(patient)}>{patient.checkedIn ? "Check out" : "Check in"}</button> },
  ];

  return (
    <div className="dashboard-page">
      <PageHeader eyebrow="PATIENT SERVICES" title="Registration & reception" description="Register patients, look up their details, and manage arrival check-in." action={<Button onClick={() => setShowForm(true)}>＋ Register patient</Button>} />
      <StatGrid stats={[
        { label: "Registered patients", value: data.patients.length, icon: "♙", detail: "Synthetic demo records" },
        { label: "Checked in today", value: data.patients.filter((patient) => patient.checkedIn).length, icon: "✓", tone: "green", detail: "Currently at the clinic" },
        { label: "Waiting in queue", value: data.appointments.filter((item) => item.status === "Waiting").length, icon: "◷", tone: "amber", detail: "Ready for triage" },
        { label: "Walk-ins", value: data.appointments.filter((item) => item.type === "Walk-in").length, icon: "＋", tone: "blue", detail: "Today's appointments" },
      ]} />
      <Card title="Patient directory" subtitle={`${filteredPatients.length} patient records`} action={<div className="table-toolbar"><SearchInput value={search} onChange={setSearch} placeholder="Search patient, MAU ID, phone" /><select className="select-control" value={filter} onChange={(event) => setFilter(event.target.value)}><option>All patients</option><option>Checked in</option><option>Not checked in</option></select></div>}>
        <DataTable columns={columns} rows={filteredPatients} />
      </Card>
      <Card title="Issue a queue number" subtitle="Check in a registered patient and add them to the live triage queue." className="queue-issue-card">
        <div className="queue-issue-form"><Field label="Select patient" value={visitPatientId} options={[{ value: "", label: "Choose a patient..." }, ...data.patients.filter((patient) => !patient.checkedIn).map((patient) => ({ value: patient.id, label: `${patient.name} · ${patient.id}` }))]} onChange={setVisitPatientId} /><Button onClick={issueQueueNumber}>Check in & issue number</Button></div>
      </Card>
      {showForm && <Modal title="Register a patient" description="Add a synthetic patient profile to the local demo directory." onClose={() => setShowForm(false)}><form className="modal-form" onSubmit={registerPatient}>
        <Field label="Patient full name" value={patientForm.name} onChange={(value) => setPatientForm({ ...patientForm, name: value })} required />
        <div className="form-grid-two"><Field label="Patient type" value={patientForm.category} options={["Student", "Staff", "Visitor"]} onChange={(value) => setPatientForm({ ...patientForm, category: value })} /><Field label="MAU ID / visitor ID" value={patientForm.mauId} onChange={(value) => setPatientForm({ ...patientForm, mauId: value })} required /></div>
        <Field label="Department" value={patientForm.department} options={data.units} onChange={(value) => setPatientForm({ ...patientForm, department: value })} />
        <Field label="Phone number" type="tel" value={patientForm.phone} onChange={(value) => setPatientForm({ ...patientForm, phone: value })} required />
        <Field label="Emergency contact · name and phone" value={patientForm.emergencyContact} onChange={(value) => setPatientForm({ ...patientForm, emergencyContact: value })} required />
        <div className="form-actions"><Button type="button" variant="secondary" onClick={() => setShowForm(false)}>Cancel</Button><Button type="submit">Save patient</Button></div>
      </form></Modal>}
    </div>
  );
}
