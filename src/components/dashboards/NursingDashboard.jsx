import { useState } from "react";
import { Button, Card, DataTable, Field, Modal, PageHeader, StatGrid, Status } from "./DashboardPrimitives";

export default function NursingDashboard({ data, onUpdate, notify }) {
  const [showVitals, setShowVitals] = useState(false);
  const [showCare, setShowCare] = useState(false);
  const [selectedBed, setSelectedBed] = useState(null);
  const [vitals, setVitals] = useState({ patientId: "", bp: "", temp: "", pulse: "", spo2: "", weight: "" });
  const [care, setCare] = useState({ patientId: "", type: "Medication", detail: "" });

  const toggleTask = (task) => {
    onUpdate((current) => ({ ...current, nurseTasks: current.nurseTasks.map((item) => item.id === task.id ? { ...item, done: !item.done } : item) }), `${task.done ? "Reopened" : "Completed"} nursing task: ${task.task}`);
    notify(task.done ? "Task reopened." : "Nursing task completed.");
  };

  const saveVitals = (event) => {
    event.preventDefault();
    const patient = data.patients.find((item) => item.id === vitals.patientId);
    if (!patient) return;
    const reading = { id: `VT-${Date.now().toString().slice(-5)}`, patientName: patient.name, patientId: patient.id, time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }), bp: vitals.bp, temp: vitals.temp, pulse: vitals.pulse, spo2: vitals.spo2, weight: vitals.weight };
    onUpdate((current) => ({ ...current, vitalLog: [reading, ...(current.vitalLog || [])] }), `Recorded vital signs for ${patient.name}`);
    setVitals({ patientId: "", bp: "", temp: "", pulse: "", spo2: "", weight: "" });
    setShowVitals(false);
    notify("Vital signs added to the monitoring log.");
  };

  const recordCare = (event) => {
    event.preventDefault();
    const patient = data.patients.find((item) => item.id === care.patientId);
    if (!patient) return;
    const task = { id: `NTK-${Date.now().toString().slice(-5)}`, patientName: patient.name, task: `${care.type}: ${care.detail}`, due: "Now", done: true };
    onUpdate((current) => ({ ...current, nurseTasks: [task, ...current.nurseTasks] }), `Recorded ${care.type.toLowerCase()} care for ${patient.name}`);
    setShowCare(false);
    setCare({ patientId: "", type: "Medication", detail: "" });
    notify(`${care.type} administration recorded.`);
  };

  const saveBed = (event) => {
    event.preventDefault();
    const patient = data.patients.find((item) => item.id === vitals.patientId);
    onUpdate((current) => ({
      ...current,
      observationBeds: current.observationBeds.map((bed) => bed.id === selectedBed.id
        ? { ...bed, patient: patient?.name || "—", status: patient ? "Occupied" : "Available" }
        : bed),
    }), `${patient ? "Assigned" : "Released"} ${selectedBed.label}${patient ? ` for ${patient.name}` : ""}`);
    setSelectedBed(null);
    setVitals({ patientId: "", bp: "", temp: "", pulse: "", spo2: "", weight: "" });
    notify(patient ? `${patient.name} assigned to ${selectedBed.label}.` : `${selectedBed.label} marked available.`);
  };

  const vitalsRows = data.vitalLog || [];

  return (
    <div className="dashboard-page">
      <PageHeader eyebrow="NURSING SERVICES" title="Nursing & observation" description="Coordinate nursing tasks, document monitoring, and manage observation spaces." action={<div className="header-button-group"><Button variant="secondary" onClick={() => setShowCare(true)}>＋ Record care</Button><Button onClick={() => setShowVitals(true)}>＋ Add vitals</Button></div>} />
      <StatGrid stats={[
        { label: "Open nursing tasks", value: data.nurseTasks.filter((task) => !task.done).length, icon: "☷", tone: "amber", detail: "Awaiting completion" },
        { label: "Vitals logged", value: vitalsRows.length, icon: "♡", tone: "blue", detail: "Monitoring entries" },
        { label: "Observation beds", value: `${data.observationBeds.filter((bed) => bed.status === "Occupied").length}/${data.observationBeds.length}`, icon: "▣", detail: "Currently occupied" },
        { label: "Care activities", value: data.nurseTasks.filter((task) => task.done).length, icon: "✓", tone: "green", detail: "Recorded as complete" },
      ]} />
      <div className="content-grid two-column nursing-grid">
        <Card title="Nursing task checklist" subtitle="Mark tasks complete as care is delivered.">
          <div className="task-list">{data.nurseTasks.map((task) => <div className={`task-item${task.done ? " task-done" : ""}`} key={task.id}><button type="button" className="task-checkbox" onClick={() => toggleTask(task)} aria-label={task.done ? "Reopen task" : "Complete task"}>{task.done ? "✓" : ""}</button><div className="task-copy"><strong>{task.task}</strong><span>{task.patientName} · Due {task.due}</span></div><Status>{task.done ? "Completed" : "Pending"}</Status></div>)}</div>
        </Card>
        <Card title="Observation beds & bays" subtitle="Assign or release a patient in the observation area.">
          <div className="bed-grid">{data.observationBeds.map((bed) => <button type="button" className={`bed-card ${bed.status === "Occupied" ? "bed-occupied" : "bed-available"}`} key={bed.id} onClick={() => { setSelectedBed(bed); setVitals({ ...vitals, patientId: "" }); }}><span className="bed-icon">▣</span><span className="bed-label">{bed.label}</span><Status>{bed.status}</Status><strong>{bed.patient}</strong><small>{bed.status === "Occupied" ? "Click to manage" : "Available for assignment"}</small></button>)}</div>
        </Card>
      </div>
      <Card title="Vital monitoring log" subtitle="Recent patient observations documented by the nursing team.">
        <DataTable columns={[{ key: "patient", label: "Patient", render: (row) => <div className="person-cell"><span className="avatar">{row.patientName.slice(0, 1)}</span><div><strong>{row.patientName}</strong><small>{row.patientId}</small></div></div> }, { key: "time", label: "Time" }, { key: "bp", label: "BP" }, { key: "temp", label: "Temp °C" }, { key: "pulse", label: "Pulse bpm" }, { key: "spo2", label: "SpO₂ %" }, { key: "weight", label: "Weight kg" }]} rows={vitalsRows} emptyMessage="No additional vital observations have been recorded yet." />
      </Card>
      <Card title="Administration record" subtitle="Medication, injection, and dressing activities are captured in the task list." className="care-note"><div className="care-note-content"><span>♡</span><p>Record administration with the patient, care type, and brief details so the activity is visible in the nursing checklist.</p><Button variant="secondary" onClick={() => setShowCare(true)}>Record medication / care</Button></div></Card>
      {showVitals && <Modal title="Record vital signs" description="Add a monitoring entry for a registered patient." onClose={() => setShowVitals(false)}><form className="modal-form" onSubmit={saveVitals}>
        <Field label="Patient" value={vitals.patientId} options={[{ value: "", label: "Select a patient..." }, ...data.patients.map((patient) => ({ value: patient.id, label: `${patient.name} · ${patient.id}` }))]} onChange={(value) => setVitals({ ...vitals, patientId: value })} required />
        <div className="vitals-form-grid">{[["bp", "Blood pressure"], ["temp", "Temperature °C"], ["pulse", "Pulse bpm"], ["spo2", "SpO₂ %"], ["weight", "Weight kg"]].map(([key, label]) => <Field key={key} label={label} value={vitals[key]} onChange={(value) => setVitals({ ...vitals, [key]: value })} required />)}</div>
        <div className="form-actions"><Button type="button" variant="secondary" onClick={() => setShowVitals(false)}>Cancel</Button><Button type="submit">Save observations</Button></div>
      </form></Modal>}
      {showCare && <Modal title="Record nursing care" description="Record medication, injection, or dressing administration." onClose={() => setShowCare(false)}><form className="modal-form" onSubmit={recordCare}>
        <Field label="Patient" value={care.patientId} options={[{ value: "", label: "Select a patient..." }, ...data.patients.map((patient) => ({ value: patient.id, label: `${patient.name} · ${patient.id}` }))]} onChange={(value) => setCare({ ...care, patientId: value })} required />
        <Field label="Care activity" value={care.type} options={["Medication", "Injection", "Dressing"]} onChange={(value) => setCare({ ...care, type: value })} />
        <Field label="Medicine / care details" value={care.detail} onChange={(value) => setCare({ ...care, detail: value })} required placeholder="Name, dose, site, or dressing note" />
        <div className="form-actions"><Button type="button" variant="secondary" onClick={() => setShowCare(false)}>Cancel</Button><Button type="submit">Record activity</Button></div>
      </form></Modal>}
      {selectedBed && <Modal title={`Manage ${selectedBed.label}`} description={`Current status: ${selectedBed.status} · ${selectedBed.patient}`} onClose={() => setSelectedBed(null)}><form className="modal-form" onSubmit={saveBed}>
        <Field label={selectedBed.status === "Occupied" ? "Assign patient / leave blank to release" : "Assign patient"} value={vitals.patientId} options={[{ value: "", label: selectedBed.status === "Occupied" ? "Release bed" : "Select a patient..." }, ...data.patients.map((patient) => ({ value: patient.id, label: `${patient.name} · ${patient.id}` }))]} onChange={(value) => setVitals({ ...vitals, patientId: value })} />
        <div className="form-actions"><Button type="button" variant="secondary" onClick={() => setSelectedBed(null)}>Cancel</Button><Button type="submit">Save bed status</Button></div>
      </form></Modal>}
    </div>
  );
}
